import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

interface ATSCheckRequest {
  resumeData: any;
  targetRole: string;
  jobDescription?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: ATSCheckRequest = await req.json();
    const { resumeData, targetRole, jobDescription } = body;

    if (!resumeData) {
      return NextResponse.json({ error: 'resumeData is required' }, { status: 400 });
    }
    if (!targetRole?.trim()) {
      return NextResponse.json({ error: 'targetRole is required' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY || '';
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      return NextResponse.json({ error: 'Groq API Key is not configured. Get one free at https://console.groq.com' }, { status: 500 });
    }

    const groq = new Groq({ apiKey });

    // Truncate inputs to prevent exceeding Groq's free tier token limits (6000 TPM is ~24,000 characters)
    const MAX_JOB_DESC_CHARS = 4000;
    const MAX_RESUME_CHARS = 12000;
    
    const safeJobDesc = jobDescription ? jobDescription.slice(0, MAX_JOB_DESC_CHARS) : '';
    const rawResumeString = JSON.stringify(resumeData, null, 2);
    const safeResumeString = rawResumeString.slice(0, MAX_RESUME_CHARS) + (rawResumeString.length > MAX_RESUME_CHARS ? '\n...[TRUNCATED]' : '');

    const prompt = `You are an expert Applicant Tracking System (ATS) evaluator and corporate recruiter. Your task is to perform a deep-dive analysis on the provided resume data and evaluate its compatibility against the target role and job description.

Target Role: ${targetRole}
${safeJobDesc ? `Job Description:\n"""\n${safeJobDesc}\n"""\n` : ''}

Resume JSON Data:
"""
${safeResumeString}
"""

Evaluate the resume on the following dimensions:
1. Keyword Density: Compare skills and experience against the target role. List which keywords are found and which critical industry-specific keywords are missing.
2. Structure & Completeness: Assess if standard resume sections are present and fully formed (e.g. Contact, Profile/Summary, Experience, Education, Skills).
3. Bullet Point Impact & Metrics: Evaluate if bullet points use strong action verbs and quantify achievements (have percentages, dollar values, user counts, time frames).
4. Formatting & Readability: Check if locations, dates, and names are well-structured for standard parser software.

Return your evaluation as a strict JSON object matching this schema:
{
  "atsScore": 85,
  "verdict": "excellent",
  "keywordAnalysis": {
    "found": ["React", "TypeScript", "Next.js"],
    "missing": ["Redux", "CI/CD", "AWS"]
  },
  "sections": [
    {
      "title": "Contact Details",
      "score": 95,
      "passed": true,
      "feedback": "Contact details are complete and parsed successfully.",
      "recommendations": []
    },
    {
      "title": "Professional Summary",
      "score": 80,
      "passed": true,
      "feedback": "Concise summary outlining experience, but could feature more specific target role alignment.",
      "recommendations": ["Align summary verbs with the job description keywords."]
    },
    {
      "title": "Work Experience",
      "score": 75,
      "passed": true,
      "feedback": "Good company names and roles, but several bullet points lack quantified impact.",
      "recommendations": [
        "Add numerical achievements to experience bullets (e.g. percentage improvements, cost reductions).",
        "Start all bullets with powerful action verbs."
      ]
    },
    {
      "title": "Education & Certifications",
      "score": 100,
      "passed": true,
      "feedback": "Education and certifications are complete and correctly formatted.",
      "recommendations": []
    },
    {
      "title": "Skills & Keyword Matching",
      "score": 60,
      "passed": false,
      "feedback": "Missed several core technologies listed in the job description.",
      "recommendations": [
        "Integrate missing keywords such as 'AWS' and 'CI/CD' into your skill categories."
      ]
    }
  ]
}

The verdict should be: "excellent" (score >= 80), "good" (60 - 79), "needs_work" (< 60).
Ensure the output is ONLY a valid JSON object. Do not include markdown wraps or code block wrappers.`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are an expert ATS evaluator. Always respond with valid JSON only, no markdown formatting.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.2,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const responseText = response.choices[0]?.message?.content || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch (parseError) {
      console.error('[check-ats] JSON parse error:', responseText, parseError);
      return NextResponse.json({ error: 'Failed to generate valid JSON structure' }, { status: 500 });
    }

    return NextResponse.json(parsedData);
  } catch (error) {
    console.error('[check-ats] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
