import { NextRequest, NextResponse } from 'next/server';

// ──────────────────────────────────────────────────────────────
//  POST Route Handler
// ──────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  let promptText = '';
  let styleVal = '';
  
  try {
    const body = await req.json();
    const { prompt, style = '' } = body;
    promptText = prompt || '';
    styleVal = style || '';

    if (!promptText.trim()) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const rawApiKey = process.env.POLLINATIONS_API_KEY || '';
    const apiKey = (rawApiKey && rawApiKey !== 'your_pollinations_api_key_here') ? rawApiKey : '';

    // If API key is missing, return simple fallback locally
    if (!apiKey) {
      const enhanced = styleVal 
        ? `${promptText}, cinematic composition, 8k resolution, highly detailed, styled in ${styleVal} aesthetic`
        : `${promptText}, cinematic composition, 8k resolution, highly detailed, photorealistic`;
      return NextResponse.json({ enhancedPrompt: enhanced, isMock: true });
    }

    const systemPrompt = `You are an expert AI image prompt engineer. Your job is to take a short, simple user prompt and expand it into a detailed, descriptive, and highly visual prompt optimized for diffusion models like Stable Diffusion, Midjourney, and Flux. 
Keep it under 60 words. Focus on:
1. Clear description of the main subject and setting.
2. Artistic style, lighting (e.g., volumetric, cinematic, neon), and camera details (e.g., shot on 35mm, macro, close-up).
3. Rich details, textures, and mood.
Do not output any introductory or concluding text. Output ONLY the enhanced prompt itself.`;

    const userMessage = styleVal 
      ? `Enhance this prompt: "${promptText}" for a style of "${styleVal}".`
      : `Enhance this prompt: "${promptText}".`;

    console.log('[enhance-prompt] Requesting text completion from Pollinations...');
    const response = await fetch('https://gen.pollinations.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 150
      })
    });

    if (!response.ok) {
      throw new Error(`Pollinations AI text completion failed with status ${response.status}`);
    }

    const data = await response.json();
    const enhancedPrompt = data.choices?.[0]?.message?.content?.trim() || promptText;

    return NextResponse.json({ enhancedPrompt, isMock: false });

  } catch (err: any) {
    console.error('[enhance-prompt] Error:', err);
    // Graceful fallback
    const fallbackPrompt = styleVal 
      ? `${promptText}, highly detailed, cinematic lighting, ${styleVal} style`
      : `${promptText}, highly detailed, cinematic lighting, 8k`;
      
    return NextResponse.json({ 
      enhancedPrompt: fallbackPrompt, 
      isMock: true, 
      warning: `Prompt enhancement fell back: ${err.message || err}` 
    });
  }
}

export const runtime = 'nodejs';
