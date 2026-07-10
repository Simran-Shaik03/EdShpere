import { NextRequest, NextResponse } from 'next/server';

// ──────────────────────────────────────────────────────────────
//  POST Route Handler
// ──────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const { prompt, model = 'veo', duration = 4, aspectRatio = '9:16' } = body;

    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const rawApiKey = process.env.POLLINATIONS_API_KEY || '';
    const apiKey = (rawApiKey && rawApiKey !== 'your_pollinations_api_key_here') ? rawApiKey : '';

    const fallbackVideoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4';

    // If API key is missing, run in mock simulation fallback mode
    if (!apiKey) {
      console.log('[generate-video] No Pollinations API key detected. Running in mock simulation mode.');
      // Return a clean public nature video as fallback
      await new Promise((r) => setTimeout(r, 1000));
      return NextResponse.json({
        videoUrl: fallbackVideoUrl,
        isMock: true,
        warning: 'Your Pollinations API Key is missing or invalid. The app has fallen back to a template video to allow testing.'
      });
    }

    console.log(`[generate-video] Generating video using Pollinations model: ${model}...`);
    // Format aspect ratio parameter as expected by the Pollinations video endpoint
    const generationUrl = `https://gen.pollinations.ai/video/${encodeURIComponent(prompt)}?model=${model}&duration=${duration}&aspectRatio=${aspectRatio}`;

    const videoResponse = await fetch(generationUrl, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    if (!videoResponse.ok) {
      throw new Error(`Pollinations AI responded with status ${videoResponse.status}: ${videoResponse.statusText}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();

    console.log('[generate-video] Uploading generated video to Pollinations Media Storage...');
    const formData = new FormData();
    const blob = new Blob([videoBuffer], { type: 'video/mp4' });
    formData.append('file', blob, 'generated.mp4');

    const uploadResponse = await fetch('https://media.pollinations.ai/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`
      },
      body: formData
    });

    if (!uploadResponse.ok) {
      throw new Error(`Media storage upload failed: ${uploadResponse.statusText}`);
    }

    const uploadResult = await uploadResponse.json();
    console.log('[generate-video] Upload successful, result:', uploadResult);

    const publicVideoUrl = uploadResult.url || uploadResult.path || (uploadResult.hash ? `https://media.pollinations.ai/${uploadResult.hash}` : null);

    if (publicVideoUrl) {
      return NextResponse.json({
        videoUrl: publicVideoUrl,
        isMock: false
      });
    }

    throw new Error('Failed to resolve uploaded video URL');

  } catch (err: any) {
    console.error('[generate-video] Error:', err);
    const fallbackVideoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4';
    return NextResponse.json({
      videoUrl: fallbackVideoUrl,
      isMock: true,
      warning: `Video generation failed: ${err.message || err}. Fell back to template video.`
    });
  }
}

export const runtime = 'nodejs';
