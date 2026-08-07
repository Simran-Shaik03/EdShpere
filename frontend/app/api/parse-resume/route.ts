import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

interface ParseRequest {
  fileBase64?: string;
  mimeType?: string;
  rawText?: string;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: ParseRequest = await req.json();
    const { fileBase64, mimeType, rawText } = body;

    if (!fileBase64 && !rawText) {
      return NextResponse.json({ error: 'Either fileBase64 or rawText is required' }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY || '';
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      return NextResponse.json({ error: 'Groq API Key is not configured' }, { status: 500 });
    }

    const groq = new Groq({ apiKey });

    let extractedText = rawText || '';

    // If PDF base64 is provided, parse it locally using pdf-parse
    if (!extractedText && fileBase64 && mimeType === 'application/pdf') {
      try {
        const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
        const buffer = Buffer.from(cleanBase64, 'base64');
        const pdfParseModule = await import('pdf-parse/lib/pdf-parse.js');
        const pdfParse = pdfParseModule.default || pdfParseModule;
        const pdfData = await pdfParse(buffer);
        extractedText = pdfData.text;
      } catch (pdfErr) {
        console.error('[parse-resume] PDF parse error:', pdfErr);
        return NextResponse.json({ error: 'Failed to extract text from PDF locally' }, { status: 500 });
      }
    }

    if (!extractedText.trim()) {
      return NextResponse.json({ error: 'No text could be extracted from the document' }, { status: 400 });
    }

    const systemPrompt = `You are a professional ATS resume parser. Your task is to extract resume details from the input document and return it as a structured JSON object matching the ResumeData schema.

Ensure all elements have unique string IDs (e.g. "exp-1", "edu-1", "sk-1", "proj-1").
Do not invent information. If a field is not present in the document, omit it or set it to a default (empty string or empty array).

Strict JSON Output Schema:
{
  "fullName": "Candidate Name",
  "title": "Professional Title (e.g., Senior Full-Stack Engineer)",
  "email": "Email address",
  "phone": "Phone number",
  "location": "Location (City, State)",
  "website": "URL (optional)",
  "linkedIn": "URL (optional)",
  "github": "URL (optional)",
  "summary": "Brief professional summary of the candidate",
  "experience": [
    {
      "id": "exp-1",
      "company": "Company Name",
      "role": "Role Title",
      "startDate": "Jan 2022",
      "endDate": "Present",
      "location": "City, State",
      "bullets": [
        "Key accomplishment 1",
        "Key accomplishment 2"
      ]
    }
  ],
  "education": [
    {
      "id": "edu-1",
      "institution": "School/University Name",
      "degree": "Degree (e.g., B.S.)",
      "field": "Field of Study (e.g., Computer Science)",
      "startDate": "Start Year",
      "endDate": "End Year",
      "gpa": "GPA (optional)",
      "honors": "Honors/Distinctions (optional)"
    }
  ],
  "skills": [
    {
      "id": "sk-1",
      "category": "Frontend",
      "skills": ["React", "Next.js", "TypeScript"]
    }
  ],
  "certifications": [
    {
      "id": "cert-1",
      "name": "AWS Certified Solutions Architect",
      "issuer": "Amazon Web Services",
      "date": "2023"
    }
  ],
  "projects": [
    {
      "id": "proj-1",
      "name": "Project Name",
      "description": "Short description of the project and its impact",
      "technologies": ["React", "Go", "WebSocket"],
      "url": "Project URL/repo link (optional)"
    }
  ]
}

Return ONLY the valid JSON object directly. Do not include markdown wraps or code block wrappers.`;

    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `RAW RESUME TEXT EXTRACTED:\n"""\n${extractedText.substring(0, 15000)}\n"""`,
        },
      ],
      temperature: 0.1,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const responseText = response.choices[0]?.message?.content || '{}';
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch (parseError) {
      console.error('[parse-resume] JSON parse error:', responseText, parseError);
      return NextResponse.json({ error: 'Failed to generate valid JSON structure' }, { status: 500 });
    }

    return NextResponse.json(parsedData);
  } catch (error) {
    console.error('[parse-resume] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
