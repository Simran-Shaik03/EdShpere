import { NextRequest, NextResponse } from 'next/server';

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';

interface CaptionRequest {
  brandName: string;
  productName: string;
  tagline: string;
  platform: 'instagram' | 'linkedin' | 'twitter' | 'tiktok';
  tone: string;
  mode?: 'post' | 'bio';
  userPrompt?: string;
}

const PLATFORM_NOTES: Record<string, string> = {
  instagram: 'Instagram post caption (max 2200 chars). Use emojis. Include 10-15 trending hashtags at the end.',
  linkedin: 'LinkedIn post (professional tone, no hashtag spam). Max 700 chars. No more than 3-5 hashtags.',
  twitter: 'Twitter/X post (max 280 chars). Punchy and concise. Include 2-3 hashtags inline.',
  tiktok: 'TikTok caption (max 150 chars). Ultra-casual, Gen-Z friendly, include 4-5 trending hashtags.',
};

const TONE_NOTES: Record<string, string> = {
  professional: 'formal, authoritative, credibility-focused',
  casual: 'friendly, approachable, conversational',
  energetic: 'exciting, high-energy, motivational, lots of exclamation',
  educational: 'informative, insightful, value-driven, teach something',
  executive: 'executive-level, visionary, strategic, impactful',
  inspiring: 'inspiring, passionate, mission-driven',
};

async function generateWithGroq(body: CaptionRequest): Promise<string> {
  const { brandName, productName, tagline, platform, tone, mode, userPrompt: customInfo } = body;

  const isBio = mode === 'bio';
  const systemPrompt = isBio
    ? `You are an executive LinkedIn personal brand strategist. Write compelling, executive-level LinkedIn "About" section bios. Return ONLY the bio text with structured paragraphs. No explanations, no meta comments.`
    : `You are an expert social media copywriter. Write viral social media captions. Return ONLY the caption text. No explanations, no quotes, no "Caption:" prefix.`;

  const userPrompt = isBio
    ? `Write a professional, high-impact LinkedIn Bio / About summary based on the following details:

User Background & Information: ${customInfo || `${brandName} founder & leader creating ${productName} - ${tagline}`}
Target Tone: ${TONE_NOTES[tone] || tone}

Format with 2-3 short, engaging paragraphs followed by a "Core Expertise:" bullet list and a contact call-to-action.`
    : `Write a ${PLATFORM_NOTES[platform] || 'LinkedIn post'}

Brand: ${brandName}
Product/Service: ${productName}
Tagline: "${tagline}"
Post Context / Topic: ${customInfo || 'General product announcement'}
Tone: ${TONE_NOTES[tone] || tone}

Write the caption now:`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 512,
      temperature: 0.85,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq error: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

async function generateWithOpenRouter(body: CaptionRequest): Promise<string> {
  const { brandName, productName, tagline, platform, tone } = body;

  const prompt = `Write a ${PLATFORM_NOTES[platform]} for:
Brand: ${brandName}, Product: ${productName}, Tagline: "${tagline}", Tone: ${TONE_NOTES[tone]}
Return ONLY the caption text:`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'HTTP-Referer': 'https://edsphere.app',
      'X-Title': 'EdSphere Social Studio',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.2-3b-instruct:free',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenRouter error: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

export async function POST(req: NextRequest) {
  try {
    const body: CaptionRequest = await req.json();

    const { brandName, productName, platform, tone } = body;
    if (!brandName || !productName || !platform || !tone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let caption = '';
    let provider = '';

    // Try Groq first (fastest)
    if (GROQ_API_KEY) {
      try {
        caption = await generateWithGroq(body);
        provider = 'groq';
      } catch (e) {
        console.warn('Groq caption failed, falling back to OpenRouter:', e);
      }
    }

    // Fallback to OpenRouter
    if (!caption && OPENROUTER_API_KEY) {
      try {
        caption = await generateWithOpenRouter(body);
        provider = 'openrouter';
      } catch (e) {
        console.warn('OpenRouter caption failed:', e);
      }
    }

    // Last resort: template-based fallback
    if (!caption) {
      if (body.mode === 'bio') {
        caption = `Passionate ${body.tone || 'professional'} leader with expertise driving innovation in ${body.brandName}.\n\nFocused on building high-impact solutions with ${body.productName} and ${body.tagline}.\n\nCore Expertise:\n• Strategic Brand Development & Product Innovation\n• EdTech & Digital Transformation\n• Cross-Functional Leadership & Ecosystem Building\n\nLet's connect to collaborate on groundbreaking educational tech!`;
      } else {
        const hashtags = {
          instagram: '#EdTech #LearningInnovation #AIEducation #FutureOfLearning #EdSphere #DigitalLearning #OnlineLearning #CareerGrowth #ProfessionalDevelopment #SkillUp',
          linkedin: '#EdTech #AI #ProfessionalDevelopment',
          twitter: '#EdTech #AI #Learning',
          tiktok: '#LearnOnTikTok #EdTech #FYP',
        };
        caption = `🚀 Introducing ${productName} by ${brandName}!\n\n${body.tagline}\n\n${body.userPrompt || ''}\n\nReady to transform the way you learn? Start your journey today! 🎓✨\n\n${hashtags[platform as keyof typeof hashtags] || ''}`;
      }
      provider = 'template';
    }

    return NextResponse.json({ caption, provider });
  } catch (e: any) {
    console.error('Caption generation error:', e);
    return NextResponse.json({ error: e.message || 'Failed to generate caption' }, { status: 500 });
  }
}
