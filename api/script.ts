import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export type ScriptType =
  | 'conversational'
  | 'emotional'
  | 'news'
  | 'storytelling';

export interface ScriptTypeInfo {
  labelKm?: string;
  labelEn?: string;
  guidance?: string;
}

export interface ScriptRequestBody {
  lang?: 'all' | 'km' | 'en';
  uiLang?: 'km' | 'en';
  currentText?: string;
  scriptType?: ScriptType;
  scriptTypeInfo?: ScriptTypeInfo;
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

const SCRIPT_THEMES_BY_TYPE: Record<ScriptType, string[]> = {
  conversational: [
    'a warm morning coffee shop chat in Phnom Penh with a genuine happy laugh',
    'two friends catching up on weekend plans and sharing a funny surprise',
    'an upbeat creator greeting listeners casually and chatting about daily life',
    'a lively everyday conversation about discovering a favorite local street food spot',
  ],
  emotional: [
    'a heartfelt, deeply touching message thanking a loved one after a long time apart',
    'a tender, sentimental reflection watching sunset rain and remembering cherished memories',
    'an emotional confession of gratitude, warmth, and longing spoken softly from the heart',
    'a poignant farewell and encouraging promise spoken with genuine feeling',
  ],
  news: [
    'latest today news highlights in Cambodia or ASEAN economy, technology, and community updates',
    'recent weather, transport, or major public interest news update in Phnom Penh and Cambodia',
    'latest global and regional technology, clean energy, or education news headline today',
    'recent cultural, sports, or tourism news development worth broadcasting in a news bulletin',
  ],
  storytelling: [
    'an atmospheric folk-inspired tale opening at dawn beside Angkor Wat',
    'a vivid short narrative about a fisherman navigating the Mekong river under golden evening skies',
    'a captivating mystery opening in an old quiet library during a tropical thunderstorm',
    'a soothing traditional story about courage, kindness, and family heritage across generations',
  ],
};

const SCRIPT_INSTRUCTIONS_BY_TYPE: Record<ScriptType, string> = {
  conversational:
    'Genre: Natural Conversation (ការសន្ទនា). Sound relaxed, friendly, spontaneous, and relatable like real everyday speech. Include 1 natural expressive cue like [laughs] or [chuckles] where a human speaker genuinely reacts.',
  emotional:
    'Genre: Emotional / Sentimental (មនោសញ្ចេតនា). Sound deeply heartfelt, tender, romantic or nostalgic, and sincere. Include 1 subtle emotional cue like [sighs] or [chuckles] where genuine feeling breaks through.',
  news:
    'Genre: Broadcast News (ព័ត៌មាន). Act as a professional TV/radio news anchor delivering a real, current news bulletin based on grounded facts. Sound clear, credible, objective, and authoritative. Do NOT include [laughs], slang, or fictional stories.',
  storytelling:
    'Genre: Storytelling / Narration (និទានរឿង). Sound vivid, immersive, and captivating like an audiobook narrator setting a rich scene. Optionally include 1 fitting narrative cue like [sighs] or [gasps].',
};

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
  const scriptType: ScriptType =
    body?.scriptType === 'emotional' ||
    body?.scriptType === 'news' ||
    body?.scriptType === 'storytelling' ||
    body?.scriptType === 'conversational'
      ? body.scriptType
      : 'conversational';
  const currentText =
    typeof body?.currentText === 'string' ? body.currentText.trim() : '';

  const themes = SCRIPT_THEMES_BY_TYPE[scriptType];
  const theme = themes[Math.floor(Math.random() * themes.length)];

  const clientTypeInfo = body?.scriptTypeInfo;
  const typeLabel = [clientTypeInfo?.labelKm, clientTypeInfo?.labelEn]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(' / ');
  const extraGuidance =
    typeof clientTypeInfo?.guidance === 'string' &&
    clientTypeInfo.guidance.trim().length > 0
      ? clientTypeInfo.guidance.trim()
      : '';

  const languageRequirement =
    lang === 'km'
      ? 'Write the entire script in natural, authentic everyday Cambodian Khmer (អក្សរខ្មែរ).'
      : lang === 'en'
      ? 'Write the entire script in natural, expressive spoken English.'
      : 'Write the script primarily in natural, authentic Cambodian Khmer (អក្សរខ្មែរ), optionally blending 1-2 short everyday English phrases if natural.';

  const avoidRepeatNote = currentText
    ? `Do NOT repeat or closely paraphrase this previous text: "${currentText.slice(0, 180)}".`
    : '';

  const systemInstruction = [
    'You are an expert voiceover scriptwriter.',
    'Always strictly follow the requested script type and genre.',
    'Write 2 to 3 natural spoken sentences (around 25 to 60 words) ready to be read aloud by a voice actor.',
    'Output ONLY the spoken script text itself — no quotation marks, no speaker labels, no markdown, no URLs or citations inside the spoken text, and no explanations.',
  ].join(' ');

  const prompt = [
    typeLabel ? `Selected Script Type from user: ${typeLabel}.` : '',
    SCRIPT_INSTRUCTIONS_BY_TYPE[scriptType],
    extraGuidance ? `Additional script-type guidance: ${extraGuidance}` : '',
    `Topic / focus: ${theme}.`,
    scriptType === 'news'
      ? 'Use current real-world news information from search results to write an accurate, timely short news report.'
      : '',
    languageRequirement,
    avoidRepeatNote,
  ]
    .filter(Boolean)
    .join('\n');

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
  let lastError: unknown = null;

  for (const model of modelsToTry) {
    const isGemini4 = model.startsWith('gemini-4');
    const attemptWithSearch = scriptType === 'news' && isGemini4;

    const runGenerate = async (withSearch: boolean) => {
      const config: Record<string, unknown> = {
        systemInstruction,
        maxOutputTokens: 1024,
      };
      if (isGemini4) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      } else {
        config.temperature = 0.9;
      }
      if (withSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      return ai.models.generateContent({
        model,
        contents: prompt,
        config,
      });
    };

    try {
      let response;
      try {
        response = await runGenerate(attemptWithSearch);
      } catch (searchErr) {
        if (attemptWithSearch) {
          response = await runGenerate(false);
        } else {
          throw searchErr;
        }
      }

      const raw = (response.text ?? '')
        .trim()
        .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
        .replace(/\*\*|__/g, '')
        .trim();

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = groundingChunks
        .map((c) => {
          const web = (c as { web?: { uri?: string; title?: string } })?.web;
          if (!web?.uri) return null;
          return {
            uri: web.uri,
            title: web.title || web.uri,
          };
        })
        .filter((s): s is { uri: string; title: string } => s !== null)
        .slice(0, 3);

      if (raw.length >= 8) {
        return {
          status: 200,
          payload: {
            script: raw.slice(0, 2800),
            scriptType,
            sources,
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
