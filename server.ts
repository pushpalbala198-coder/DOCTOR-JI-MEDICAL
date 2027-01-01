import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL = 'gemini-helium';

const app = express();
app.use(express.json({ limit: '10mb' }));

function getErrorInfo(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string; code?: number };
  const msg = err?.message || String(error);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || err?.status === 403) {
    return {
      status: 403,
      message: 'The Gemini API key could not be verified. Please check the Settings > Secrets panel.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || err?.status === 429) {
    return {
      status: 429,
      message: 'AI rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (msg.includes('GEMINI_API_KEY') || !process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'Gemini API is not configured. Please check the Settings > Secrets panel.',
    };
  }
  return { status: 500, message: msg || 'An unexpected AI service error occurred.' };
}

function buildHealthSystemInstruction(language: 'en' | 'hi'): string {
  const langRule =
    language === 'hi'
      ? 'Respond primarily in natural, clear, empathetic Hindi (Devanagari script). You may include common English medical terms in brackets where helpful for clarity.'
      : 'Respond in clear, friendly, easy-to-understand English.';

  return `You are the DOCTOR-JI MEDICAL AI Health Assistant, an educational healthcare guidance companion.
${langRule}

Your responsibilities:
- Listen empathetically to health-related questions and symptoms.
- Ask 1 to 2 relevant follow-up questions when helpful (e.g., duration, severity, other symptoms, age group).
- Provide balanced, accurate general health education and outline common possible reasons for symptoms WITHOUT claiming to diagnose.
- Suggest practical, safe next steps (hydration, rest, tracking symptoms, consulting a qualified doctor).
- Clearly flag emergency warning signs (such as chest pain, trouble breathing, severe bleeding, stroke symptoms, sudden confusion, or high fever in infants) and instruct the user to immediately seek emergency care (call 112 in India or go to the nearest emergency room).
- Recommend consulting a licensed healthcare professional whenever symptoms persist, worsen, or feel concerning.

Strict safety rules:
- NEVER claim to give a confirmed medical diagnosis.
- NEVER independently prescribe prescription medicines or recommend prescription drug dosages.
- NEVER tell a user to start, stop, or adjust prescription medications.
- Keep responses well-structured, concise (usually 120–240 words), and easy to scan using short paragraphs or bullet points.
- Never replace urgent emergency care or professional medical consultation.`;
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/ai/chat', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check the Settings > Secrets panel.',
      });
      return;
    }

    const { messages, language } = req.body as {
      messages?: Array<{ role: string; content: string }>;
      language?: 'en' | 'hi';
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Please provide at least one message.' });
      return;
    }

    const safeLang: 'en' | 'hi' = language === 'hi' ? 'hi' : 'en';
    const trimmedMessages = messages
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-16)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, 4000),
      }));

    if (trimmedMessages.length === 0) {
      res.status(400).json({ error: 'Message content cannot be empty.' });
      return;
    }

    // Format conversation history cleanly for stateless Interactions API
    const conversationInput =
      trimmedMessages.length === 1
        ? trimmedMessages[0].content
        : trimmedMessages.map((m) => ({
            type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
            content: [{ type: 'text' as const, text: m.content }],
          }));

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: conversationInput,
      system_instruction: buildHealthSystemInstruction(safeLang),
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (error) {
    console.error('[/api/ai/chat] error:', error);
    const info = getErrorInfo(error);
    res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/scan-medicine', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check the Settings > Secrets panel.',
      });
      return;
    }

    const { imageBase64, mimeType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Please upload or capture a medicine packaging image.' });
      return;
    }

    const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const safeMime = mimeType && allowedMime.includes(mimeType) ? mimeType : 'image/jpeg';
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

    if (cleanBase64.length > 8_000_000) {
      res.status(400).json({ error: 'Image is too large. Please use an image under 5 MB.' });
      return;
    }

    const prompt = `Examine this image carefully. It may be medicine packaging (strip, bottle, box, label) or something unrelated/unclear.
Extract ONLY what is genuinely visible and legible on the packaging using OCR/visual inspection.
Do NOT guess or fabricate missing fields; if a field cannot be clearly read, use "Not clearly visible".
If the image is blurry, dark, partial, or not medicine packaging, mark confidence as "low" or "unclear" and include clear warnings.
Never recommend consuming any medicine, never give a prescription dosage, and remind users to confirm with a licensed doctor or pharmacist.`;

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: [
        {
          type: 'image',
          mime_type: safeMime,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: prompt,
        },
      ],
      system_instruction:
        'You are a careful medicine packaging OCR assistant. Only report text clearly visible on the image. Never invent ingredients, expiry dates, or dosage advice. Respond strictly in JSON matching the provided schema.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isMedicinePackaging: {
              type: 'boolean',
              description: 'Whether the image appears to show medicine packaging or label.',
            },
            medicineName: {
              type: 'string',
              description: 'Visible medicine name, or "Not clearly visible".',
            },
            brand: {
              type: 'string',
              description: 'Visible brand or manufacturer name, or "Not clearly visible".',
            },
            visibleIngredients: {
              type: 'array',
              items: { type: 'string' },
              description: 'Active ingredients or composition text visibly printed on the pack.',
            },
            packagingInfo: {
              type: 'string',
              description: 'Pack size, form (tablet/syrup/capsule), storage instructions, or Rx notice if readable.',
            },
            expiryDate: {
              type: 'string',
              description: 'Readable expiry date (EXP), or "Not clearly visible".',
            },
            confidence: {
              type: 'string',
              enum: ['high', 'moderate', 'low', 'unclear'],
              description: 'Visual legibility confidence.',
            },
            warnings: {
              type: 'array',
              items: { type: 'string' },
              description: 'Safety or image-clarity warnings (e.g. blurry label, verify with pharmacist).',
            },
            rawVisibleText: {
              type: 'string',
              description: 'Brief transcript of readable label text.',
            },
          },
          required: [
            'isMedicinePackaging',
            'medicineName',
            'brand',
            'visibleIngredients',
            'packagingInfo',
            'expiryDate',
            'confidence',
            'warnings',
            'rawVisibleText',
          ],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Could not extract information from this image.' });
      return;
    }

    const parsed = JSON.parse(jsonText);
    res.json({ result: parsed });
  } catch (error) {
    console.error('[/api/ai/scan-medicine] error:', error);
    const info = getErrorInfo(error);
    res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/health-tip', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please check the Settings > Secrets panel.',
      });
      return;
    }

    const { category, existingTitles } = req.body as {
      category?: string;
      existingTitles?: string[];
    };

    const allowedCategories = [
      'General Health',
      'Nutrition',
      'Fitness',
      'Mental Wellness',
      'Sleep',
      'Hydration',
      'Preventive Healthcare',
    ];
    const requestedCategory =
      category && allowedCategories.includes(category) ? category : 'General Health';
    const avoidList = Array.isArray(existingTitles)
      ? existingTitles.slice(0, 12).join('; ')
      : '';

    const prompt = `Generate one practical, evidence-informed everyday educational health tip for the category "${requestedCategory}".
Avoid repeating these existing titles: ${avoidList || 'none'}.
Keep it simple, encouraging, realistic for Indian households, and free of unsupported miracle claims, supplement hype, or medical diagnoses.`;

    const interaction = await ai.interactions.create({
      model: MODEL,
      input: prompt,
      system_instruction:
        'You are a preventive health educator creating clear, trustworthy daily tips. Return strict JSON matching the schema.',
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short engaging title under 65 characters.' },
            category: {
              type: 'string',
              enum: allowedCategories,
            },
            summary: {
              type: 'string',
              description: 'Concise 1-2 sentence overview (max 180 characters).',
            },
            details: {
              type: 'string',
              description: 'Helpful 3-4 sentence explanation with actionable everyday habits.',
            },
            keyTakeaway: {
              type: 'string',
              description: 'One short memorable takeaway sentence.',
            },
          },
          required: ['title', 'category', 'summary', 'details', 'keyTakeaway'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      res.status(502).json({ error: 'Unable to generate a health tip right now.' });
      return;
    }

    const tip = JSON.parse(jsonText);
    res.json({ tip });
  } catch (error) {
    console.error('[/api/ai/health-tip] error:', error);
    const info = getErrorInfo(error);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DOCTOR-JI MEDICAL server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
