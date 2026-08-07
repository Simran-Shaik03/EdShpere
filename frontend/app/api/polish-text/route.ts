import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

interface PolishRequest {
  originalText: string;
  context: 'summary' | 'experience_bullet' | 'project_description' | 'cover_letter' | 'bio';
  targetRole?: string;
  targetIndustry?: string;
  tone: 'professional' | 'concise' | 'impactful' | 'creative';
}

interface PolishResult {
  polished: string;
  changes: string[];
  keywords: string[];
  atsScore: number;
}

function buildPrompt(req: PolishRequest): string {
  const contextLabel: Record<PolishRequest['context'], string> = {
    summary: 'professional summary',
    experience_bullet: 'work experience bullet point',
    project_description: 'project description',
    cover_letter: 'cover letter paragraph',
    bio: 'short professional bio',
  };

  const toneLabel: Record<PolishRequest['tone'], string> = {
    professional: 'professional and formal',
    concise: 'extremely concise and direct',
    impactful: 'high-impact with strong action verbs and quantified achievements',
    creative: 'creative and engaging while remaining professional',
  };

  const targetContext = [
    req.targetRole && `Target Role: ${req.targetRole}`,
    req.targetIndustry && `Target Industry: ${req.targetIndustry}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `You are an expert career coach and ATS (Applicant Tracking System) optimization specialist.

Your task is to polish the following ${contextLabel[req.context]} to make it ${toneLabel[req.tone]}, ATS-optimized, and highly compelling.

${targetContext ? `Context:\n${targetContext}\n` : ''}

ORIGINAL TEXT:
"""
${req.originalText}
"""

Instructions:
1. Rewrite the text to be ${toneLabel[req.tone]}
2. Optimize for ATS keyword density relevant to the role/industry
3. Use strong action verbs (e.g., "Architected", "Spearheaded", "Optimized")
4. Quantify achievements where possible (add realistic placeholder numbers if none exist)
5. Remove filler words and passive voice
6. Keep the same general meaning and facts

Respond with ONLY a valid JSON object in this exact format (no markdown, no backticks):
{
  "polished": "The improved text here",
  "changes": ["Change 1 description", "Change 2 description", "Change 3 description"],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "atsScore": 85
}

The atsScore should be a realistic integer between 40 and 98 based on keyword density, action verb usage, and quantification.`;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: PolishRequest = await req.json();

    if (!body.originalText?.trim()) {
      return NextResponse.json({ error: 'originalText is required' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY || '';
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      return NextResponse.json({ error: 'Groq API Key is not configured' }, { status: 500 });
    }

    const groq = new Groq({ apiKey });
    const prompt = buildPrompt(body);

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are an expert career coach. Always respond with valid JSON only, no markdown formatting.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    });

    const rawText = response.choices[0]?.message?.content || '';
    let result: PolishResult;
    try {
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      result = JSON.parse(cleaned) as PolishResult;
    } catch {
      result = {
        polished: rawText,
        changes: ['Text improved by AI'],
        keywords: [],
        atsScore: 70,
      };
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('[polish-text] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
