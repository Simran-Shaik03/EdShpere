import express from 'express';
import multer from 'multer';
// @ts-ignore
import pdf from 'pdf-parse/lib/pdf-parse.js';
import mammoth from 'mammoth';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/extract-file', upload.single('file'), async (req: any, res: any) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const ext = file.originalname.split('.').pop()?.toLowerCase();
    let text = '';

    if (ext === 'pdf') {
      const data = await pdf(file.buffer);
      text = data.text;
    } else if (ext === 'docx') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      text = result.value;
    } else if (ext === 'txt') {
      text = file.buffer.toString('utf-8');
    } else {
      return res.status(400).json({ error: 'Unsupported file type. Use PDF, DOCX, or TXT.' });
    }

    res.json({ text: text.substring(0, 50000) }); // Limit extraction to avoid massive payloads
  } catch (err: any) {
    console.error('Extraction error:', err);
    res.status(500).json({ error: 'Failed to extract text from file' });
  }
});

router.post('/generate', async (req: any, res: any) => {
  try {
    const { text, slideCount, tone, apiKey } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Source text is required' });
    }

    let parsed: any = null;

    const prompt = `
      You are an expert presentation designer and data synthesizer. Your task is to extract key insights, statistics, and takeaways from the provided text and organize them into a visually diverse, high-impact slide presentation.
      
      Requirements:
      - Tone: ${tone || 'Professional'}
      - Slide Count: ${slideCount === 'Auto' ? 'Decide based on content length, usually 5-10 slides' : `Exactly ${slideCount} slides`}
      
      Use a variety of slide types to make the presentation dynamic:
      - "title": Cover slide with presentation title and subtitle.
      - "content": Standard takeaway slide with structured bullet points and a category tag.
      - "stat": Highlight major metrics, numerical data, or key percentages (include "statValue" e.g. "85%", "$4.2M", "10X" and "statLabel").
      - "quote": Feature an impactful core insight or quote (include "subtitle" as the quote and "quoteAuthor" as attribution).
      - "closing": Conclusion slide.

      Structure the output exactly as JSON:
      {
        "presentationTitle": "Main Title of the Presentation",
        "slides": [
          {
            "type": "title",
            "title": "Main Title",
            "subtitle": "Subtitle or summary description",
            "categoryTag": "EXECUTIVE SUMMARY"
          },
          {
            "type": "content",
            "title": "Topic Title",
            "categoryTag": "KEY TAKEAWAY",
            "bullets": ["Structured insight 1", "Structured insight 2", "Structured insight 3"],
            "speakerNotes": "Details for the presenter"
          },
          {
            "type": "stat",
            "title": "Metric Highlight Title",
            "categoryTag": "DATA INSIGHT",
            "statValue": "+84%",
            "statLabel": "Increase in Productivity",
            "subtitle": "Brief explanation of the metric impact",
            "speakerNotes": "Details on data source"
          },
          {
            "type": "quote",
            "title": "Core Strategic Insight",
            "categoryTag": "KEY INSIGHT",
            "subtitle": "The exact quote or primary core finding from the document",
            "quoteAuthor": "Source Document / Executive Report"
          },
          {
            "type": "closing",
            "title": "Conclusion & Next Steps",
            "categoryTag": "SUMMARY",
            "subtitle": "Key takeaway wrap-up"
          }
        ]
      }
      
      Input text:
      ---
      ${text}
      ---
    `;

    try {
      const finalKey = apiKey || process.env.GEMINI_API_KEY;
      if (!finalKey) throw new Error("No Gemini API key available");
      
      const genAI = new GoogleGenerativeAI(finalKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash', generationConfig: { responseMimeType: "application/json" } });
      const result = await model.generateContent(prompt);
      
      let responseText = result.response.text();
      if (responseText.startsWith('```json')) {
        responseText = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
      }
      parsed = JSON.parse(responseText);
    } catch (geminiError: any) {
      console.warn('Gemini generation failed, falling back to OpenRouter API:', geminiError.message);
      
      try {
        if (!process.env.OPENROUTER_API_KEY) {
          throw new Error('OPENROUTER_API_KEY is not configured for fallback.');
        }

        const openRouterRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'EdSphere Slide Studio'
          },
          body: JSON.stringify({
            model: 'meta-llama/llama-3.3-70b-instruct:free',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' }
          })
        });

        if (!openRouterRes.ok) {
          const openRouterErr = await openRouterRes.json().catch(() => ({}));
          throw new Error(`OpenRouter fallback failed: ${openRouterErr.error?.message || openRouterRes.statusText}`);
        }

        const openRouterData = await openRouterRes.json();
        let responseText = openRouterData.choices[0].message.content;
        parsed = JSON.parse(responseText);
      } catch (openRouterError: any) {
        console.warn('OpenRouter generation failed, falling back to Groq API:', openRouterError.message);

        try {
          if (!process.env.GROQ_API_KEY) {
            throw new Error('GROQ_API_KEY is not configured for fallback.');
          }

          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [{ role: 'user', content: prompt }],
              response_format: { type: 'json_object' }
            })
          });

          if (!groqRes.ok) {
            const groqErr = await groqRes.json().catch(() => ({}));
            throw new Error(`Groq fallback failed: ${groqErr.error?.message || groqRes.statusText}`);
          }

          const groqData = await groqRes.json();
          let responseText = groqData.choices[0].message.content;
          parsed = JSON.parse(responseText);
        } catch (groqError: any) {
          console.warn('Groq generation failed, falling back to Pollinations AI (Unlimited/Free):', groqError.message);
          
          // Final Fallback: Pollinations AI (Requires no API key, completely free)
          const pollinationsPrompt = prompt + "\n\nCRITICAL: You MUST respond ONLY with the raw JSON object. Do not include markdown formatting or any other text.";
          const pollHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
          if (process.env.POLLINATIONS_API_KEY) {
            pollHeaders['Authorization'] = `Bearer ${process.env.POLLINATIONS_API_KEY}`;
          }

          const pollRes = await fetch(`https://text.pollinations.ai/`, {
            method: 'POST',
            headers: pollHeaders,
            body: JSON.stringify({
              messages: [
                { role: 'user', content: pollinationsPrompt }
              ],
              model: 'mistral'
            })
          });

          if (!pollRes.ok) {
            throw new Error(`All AI providers failed. Last error (Pollinations): ${pollRes.statusText}`);
          }

          let responseText = await pollRes.text();
          if (responseText.startsWith('```json')) {
            responseText = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
          }
          parsed = JSON.parse(responseText);
        }
      }
    }

    res.json(parsed);
  } catch (err: any) {
    console.error('AI Generation Error Pipeline:', err);
    res.status(500).json({ error: err.message || 'Failed to generate slides after exhausting all AI fallbacks.' });
  }
});

export default router;
