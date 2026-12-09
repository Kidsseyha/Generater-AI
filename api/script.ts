import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

export interface ScriptRequestBody {
  lang?: 'all' | 'km' | 'en';
  uiLang?: 'km' | 'en';
  currentText?: string;
}

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SCRIPT_THEMES = [
  'a warm morning coffee shop conversation in Phnom Penh with a genuine happy moment',
  'an inspiring short documentary narration about Mekong river life at sunset',
  'an excited announcement sharing good news with a close friend',
  'a vivid travel story discovering Angkor Wat at dawn',
  'a cheerful podcast intro welcoming listeners and sharing a funny surprise',
  'a heartfelt thank-you message filled with warmth and encouragement',
  'a lively tech & creative lifestyle tip for modern content creators',
  'a soothing evening storytelling moment about family traditions',
];

export async function processScriptRequest(
  body: ScriptRequestBody
): Promise<{ status: number; payload: Record<string, unknown> }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      status: 503,
      payload: {
        error:
          'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in your environment variables to generate real scripts.',
      },
    };
  }

  const lang = body?.lang === 'km' || body?.lang === 'en' ? body.lang : 'all';
  const currentText =
    typeof body?.currentText === 'string' ? body.currentText.trim() : '';

  const theme =
    SCRIPT_THEMES[Math.floor(Math.random() * SCRIPT_THEMES.length)];

  const languageRequirement =
    lang === 'km'
      ? 'Write the entire script in natural, authentic everyday Cambodian Khmer (អក្សរខ្មែរ).'
      : lang === 'en'
      ? 'Write the entire script in natural, expressive spoken English.'
      : 'Write the script primarily in natural, authentic Cambodian Khmer (អក្សរខ្មែរ), optionally blending 1-2 short everyday English phrases if natural.';

  const avoidRepeatNote = currentText
    ? `Do NOT repeat or closely paraphrase this previous text: "${currentText.slice(0, 180)}".`
    : '';

  const prompt = [
    'Write one short, realistic spoken voiceover script (2 to 3 natural sentences, about 25 to 60 words) meant to be read aloud by a human voice actor.',
    `Topic/scene inspiration: ${theme}.`,
    languageRequirement,
    'Include 1 natural expressive cue like [laughs], [chuckles], or [sighs] where a real human speaker would genuinely express emotion.',
    avoidRepeatNote,
    'Output ONLY the spoken script itself. Do not add quotation marks, speaker names, titles, bullet points, or explanations.',
  ]
    .filter(Boolean)
    .join('\n');

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
  let lastError: unknown = null;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 1.0,
          maxOutputTokens: 260,
        },
      });

      const raw = (response.text ?? '')
        .trim()
        .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
        .replace(/\*\*|__/g, '')
        .trim();

      if (raw.length >= 8) {
        return {
          status: 200,
          payload: {
            script: raw.slice(0, 2800),
            model,
          },
        };
      }
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        continue;
      }
      break;
    }
  }

  const errMsg =
    lastError instanceof Error
      ? lastError.message
      : 'Failed to generate spoken script from Gemini.';
  return {
    status: 502,
    payload: {
      error: errMsg.length > 200 ? `${errMsg.slice(0, 200)}…` : errMsg,
    },
  };
}

async function readRequestBody(req: VercelLikeRequest): Promise<ScriptRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as ScriptRequestBody;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as ScriptRequestBody;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as ScriptRequestBody;
  } catch {
    return {};
  }
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (req.method !== 'POST') {
    const errPayload = { error: 'Method Not Allowed. Use POST /api/script.' };
    if (typeof res.status === 'function' && typeof res.json === 'function') {
      res.status(405).json?.(errPayload);
      return;
    }
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(errPayload));
    return;
  }

  const body = await readRequestBody(req);
  const { status, payload } = await processScriptRequest(body);

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(status).json?.(payload);
    return;
  }

  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
