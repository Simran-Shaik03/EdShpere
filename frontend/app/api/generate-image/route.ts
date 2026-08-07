import { NextRequest, NextResponse } from 'next/server';

// ──────────────────────────────────────────────────────────────
//  Fallback Presets Map (when API Key is missing/mock mode)
// ──────────────────────────────────────────────────────────────
const MOCK_PRESET_IMAGES = {
  classroom: '/ai-studio/smart_classroom.png',
  office: '/ai-studio/office_banner.png',
  ai: '/ai-studio/educational_ai.png',
  linkedin: '/ai-studio/linkedin_cover.png',
};

const FALLBACK_UNSPLASH_ASSETS = [
  'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1606159068539-43f36b99d1b2?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
];

// Helper to select a mock image based on prompt content
function getMockImage(prompt: string): string {
  const pLower = prompt.toLowerCase();
  if (pLower.includes('classroom') || pLower.includes('school') || pLower.includes('class')) {
    return MOCK_PRESET_IMAGES.classroom;
  } else if (pLower.includes('office') || pLower.includes('workplace') || pLower.includes('corporate') || pLower.includes('banner')) {
    return MOCK_PRESET_IMAGES.office;
  } else if (pLower.includes('ai') || pLower.includes('education') || pLower.includes('educational') || pLower.includes('poster')) {
    return MOCK_PRESET_IMAGES.ai;
  } else if (pLower.includes('linkedin') || pLower.includes('cover') || pLower.includes('profile')) {
    return MOCK_PRESET_IMAGES.linkedin;
  }
  const index = Math.floor(Math.random() * FALLBACK_UNSPLASH_ASSETS.length);
  return FALLBACK_UNSPLASH_ASSETS[index];
}

// ──────────────────────────────────────────────────────────────
//  POST Route Handler
// ──────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const { prompt, aspectRatio = '1:1', style = '', model = 'flux' } = body;

    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const rawApiKey = process.env.POLLINATIONS_API_KEY || '';
    const apiKey = (rawApiKey && rawApiKey !== 'your_pollinations_api_key_here') ? rawApiKey : '';

    // ──────────────────────────────────────────────────────────────
    //  1. Demo Fallback Mode (No API Key Configured)
    // ──────────────────────────────────────────────────────────────
    if (!apiKey) {
      console.log('[generate-image] No Pollinations API key detected. Running in mock simulation mode.');
      const selectedUrl = getMockImage(prompt);
      // Add a slight artificial delay to make the loader feel realistic
      await new Promise((r) => setTimeout(r, 600));

      return NextResponse.json({
        imageUrl: selectedUrl,
        isMock: true,
        warning: 'Your Pollinations API Key is missing or invalid. The app has fallen back to a mock template to allow testing.'
      });
    }

    // ──────────────────────────────────────────────────────────────
    //  2. Real AI Image Generation via Pollinations
    // ──────────────────────────────────────────────────────────────
    // Format prompt based on active style settings
    const finalPrompt = style ? `${prompt}, styled in ${style} aesthetic` : prompt;

    // Map client aspect ratio to dimensions
    let width = 1024;
    let height = 1024;
    if (aspectRatio === '16:9') {
      width = 1024;
      height = 576;
    } else if (aspectRatio === '4:5') {
      width = 800;
      height = 1000;
    } else if (aspectRatio === '9:16') {
      width = 576;
      height = 1024;
    }

    const seed = Math.floor(Math.random() * 10000000);

    try {
      console.log(`[generate-image] Attempting image generation using Pollinations AI model: ${model}...`);
      
      const generationUrl = `https://gen.pollinations.ai/image/${encodeURIComponent(finalPrompt)}?model=${model}&width=${width}&height=${height}&seed=${seed}&nologo=true&private=true`;
      
      const imageResponse = await fetch(generationUrl, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        cache: 'no-store'
      });

      if (!imageResponse.ok) {
        throw new Error(`Pollinations AI responded with status ${imageResponse.status}: ${imageResponse.statusText}`);
      }

      const imageBuffer = await imageResponse.arrayBuffer();

      console.log('[generate-image] Uploading generated image to Pollinations Media Storage...');
      const formData = new FormData();
      const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
      formData.append('file', blob, 'generated.jpg');

      const uploadResponse = await fetch('https://media.pollinations.ai/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        body: formData,
        cache: 'no-store'
      });

      if (!uploadResponse.ok) {
        throw new Error(`Media storage upload failed: ${uploadResponse.statusText}`);
      }

      const uploadResult = await uploadResponse.json();
      console.log('[generate-image] Upload successful, result:', uploadResult);

      const publicImageUrl = uploadResult.url || uploadResult.path || (uploadResult.hash ? `https://media.pollinations.ai/${uploadResult.hash}` : null);

      if (publicImageUrl) {
        return NextResponse.json({
          imageUrl: publicImageUrl,
          isMock: false,
        });
      }

      throw new Error('Failed to resolve uploaded image URL');

    } catch (apiError: any) {
      console.warn('[generate-image] Pollinations live pipeline failed. Falling back to mock simulation.', apiError);
      
      const errorMsg = apiError instanceof Error ? apiError.message : String(apiError);
      const errorCause = apiError?.cause ? ` (Cause: ${apiError.cause.message || apiError.cause})` : '';
      const selectedUrl = getMockImage(prompt);
      await new Promise((r) => setTimeout(r, 600));

      return NextResponse.json({
        imageUrl: selectedUrl,
        isMock: true,
        warning: `Live AI pipeline failed: ${errorMsg}${errorCause}. Returned fallback mock asset.`
      });
    }

  } catch (err) {
    console.error('[generate-image] Global endpoint error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error during image generation' },
      { status: 500 }
    );
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
