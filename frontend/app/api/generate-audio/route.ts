import { NextRequest, NextResponse } from 'next/server';

// ──────────────────────────────────────────────────────────────
//  POST Route Handler
// ──────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = await req.json();
    const { text, voice = 'nova', model = 'elevenlabs' } = body;

    if (!text?.trim()) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const rawApiKey = process.env.POLLINATIONS_API_KEY || '';
    const apiKey = (rawApiKey && rawApiKey !== 'your_pollinations_api_key_here') ? rawApiKey : '';

    const fallbackAudioUrl = 'https://www.w3schools.com/html/horse.mp3';

    // If API key is missing, run in mock simulation fallback mode
    if (!apiKey) {
      console.log('[generate-audio] No Pollinations API key detected. Running in mock simulation mode.');
      await new Promise((r) => setTimeout(r, 600));
      return NextResponse.json({
        audioUrl: fallbackAudioUrl,
        isMock: true,
        warning: 'Your Pollinations API Key is missing or invalid. The app has fallen back to a template audio to allow testing.'
      });
    }

    console.log(`[generate-audio] Generating audio using Pollinations voice: ${voice}...`);
    // Note: Clean up the text input to ensure a safe URL segment
    const cleanText = text.substring(0, 150).replace(/["']/g, '');
    const generationUrl = `https://gen.pollinations.ai/audio/${encodeURIComponent(cleanText)}?voice=${voice}&model=${model}`;

    const audioResponse = await fetch(generationUrl, {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });

    if (!audioResponse.ok) {
      throw new Error(`Pollinations AI responded with status ${audioResponse.status}: ${audioResponse.statusText}`);
    }

    const audioBuffer = await audioResponse.arrayBuffer();

    console.log('[generate-audio] Uploading generated audio to Pollinations Media Storage...');
    const formData = new FormData();
    const blob = new Blob([audioBuffer], { type: 'audio/mp3' });
    formData.append('file', blob, 'speech.mp3');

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
    console.log('[generate-audio] Upload successful, result:', uploadResult);

    const publicAudioUrl = uploadResult.url || uploadResult.path || (uploadResult.hash ? `https://media.pollinations.ai/${uploadResult.hash}` : null);

    if (publicAudioUrl) {
      return NextResponse.json({
        audioUrl: publicAudioUrl,
        isMock: false
      });
    }

    throw new Error('Failed to resolve uploaded audio URL');

  } catch (err: any) {
    console.error('[generate-audio] Error:', err);
    const fallbackAudioUrl = 'https://www.w3schools.com/html/horse.mp3';
    return NextResponse.json({
      audioUrl: fallbackAudioUrl,
      isMock: true,
      warning: `Audio generation failed: ${err.message || err}. Fell back to template audio.`
    });
  }
}

export const runtime = 'nodejs';
