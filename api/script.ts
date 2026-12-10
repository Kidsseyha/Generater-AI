import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export type ScriptType =
  | 'conversational'
  | 'emotional'
  | 'news'
  | 'storytelling'
  | 'movie';

export type StoryLength = 'short' | 'long';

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
  storyLength?: StoryLength;
  topic?: string;
  scriptTypeInfo?: ScriptTypeInfo;
  stream?: boolean;
}

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
}

let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined = undefined;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;
  if (cachedAiClient && cachedApiKey === apiKey) {
    return cachedAiClient;
  }
  cachedApiKey = apiKey;
  cachedAiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedAiClient;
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
    'an atmospheric folk-inspired tale at dawn beside Angkor Wat with 3 characters (សុភា, ដារ៉ា, តាគ្រូ)',
    'a vivid narrative on the Mekong river under golden evening skies with 3 characters (ដារ៉ា, ម៉ាលី, សំណាង)',
    'a captivating mystery in an old quiet library during a tropical thunderstorm involving 3 characters (សុភ័ក្ត្រ, រតនា, លោកគ្រូ)',
    'a heartfelt family heritage story with 3 characters (លោកយាយ, បុប្ផា, វណ្ណៈ) sharing courage and kindness',
    'a warm lantern-lit village market tale with 3 characters (នារី, សំណាង, តាគ្រូ) discovering an ancient craft',
    'a mountain forest journey at misty sunrise with 3 characters (តាគ្រូ, កញ្ញា, វិបុល) seeking a hidden waterfall',
  ],
  movie: [
    'a gripping cinema drama scene with 3 characters (សូភីយ៉ា, ដារ៉ា, ម៉ាលី) reuniting at a rainy Phnom Penh station over an urgent secret',
    'a suspenseful mystery movie confrontation between 2 characters (វណ្ណៈ, បុប្ផា) inside an ancient candlelit gallery',
    'an emotional movie scene with 3 characters (ម្ដាយ, រិទ្ធី, នារី) sharing a life-changing promise before sunrise',
    'an adventure film scene with 3 characters (ដារ៉ា, ម៉ាលី, សំណាង) racing against rising river waters to protect a sacred heirloom',
    'a dramatic courtroom or detective thriller scene with 3 characters (ស៊ើបអង្កេត, ពេជ្រ, កញ្ញា) uncovering a long-hidden truth',
    'a heartfelt coming-of-age cinema scene with 3 characters (លោកពូ, វាសនា, សុភា) on the final night before leaving home',
  ],
};

const STORY_THEMES_EN: Record<'storytelling' | 'movie', string[]> = {
  storytelling: [
    'an atmospheric folk-inspired tale at dawn beside Angkor Wat with 3 characters (Sophea, Dara, Elder)',
    'a vivid narrative on the Mekong river under golden evening skies with 3 characters (Dara, Maly, Samnang)',
    'a captivating mystery in an old quiet library during a tropical thunderstorm involving 3 characters (Daniel, Maya, Keeper)',
    'a heartfelt family heritage story with 3 characters (Grandmother, Clara, Leo) sharing courage and kindness',
    'a coastal lighthouse tale at twilight with 3 characters (Hannah, Sam, Captain) braving an unexpected storm',
  ],
  movie: [
    'a gripping cinema drama scene with 3 characters (Sophie, Marcus, Elena) reuniting at a rainy train station over an urgent secret',
    'a suspenseful mystery movie confrontation between 2 characters (Detective Cole, Evelyn) inside a candlelit gallery',
    'an emotional movie scene with 3 characters (Mother, Liam, Maya) sharing a life-changing promise before sunrise',
    'an adventure film scene with 3 characters (Alex, Sam, Priya) racing against rising river waters to save a lost artifact',
    'a tense sci-fi or thriller movie scene with 3 characters (Captain Reyes, Dr. Lin, Noah) receiving a mysterious midnight signal',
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
    'Genre: Storytelling with Characters. Line 1 MUST show ONLY the short story title (NO narrator summary paragraph). Lines 2+ MUST feature 2 to 3 distinct named speaking characters interacting directly so each gets a separate voice actor. Do NOT write "អ្នកនិទាន៖" or "Narrator:" lines. Optionally include 1-2 vocal cues like [sighs] or [gasps].',
  movie:
    'Genre: Story Movie / Cinema Script. Line 1 MUST show ONLY the short story/movie title (NO narrator summary paragraph). Lines 2+ MUST feature 2 to 3 clearly named characters interacting dramatically on separate lines ("CharacterName: line"). Do NOT write "អ្នកនិទាន៖" or "Narrator:" lines. Plain text only, NO markdown. Include 1-2 vocal acting cues like [sighs], [gasps], or [chuckles].',
};

function buildPromptAndConfig(body: ScriptRequestBody) {
  const lang = body?.lang === 'km' || body?.lang === 'en' ? body.lang : 'all';
  const scriptType: ScriptType =
    body?.scriptType === 'emotional' ||
    body?.scriptType === 'news' ||
    body?.scriptType === 'storytelling' ||
    body?.scriptType === 'movie' ||
    body?.scriptType === 'conversational'
      ? body.scriptType
      : 'conversational';
  const isStoryOrMovie = scriptType === 'storytelling' || scriptType === 'movie';
  const storyLength: StoryLength =
    body?.storyLength === 'long' ? 'long' : 'short';
  const currentText =
    typeof body?.currentText === 'string' ? body.currentText.trim() : '';
  const customTopic =
    typeof body?.topic === 'string' ? body.topic.trim().slice(0, 300) : '';

  const themes =
    lang === 'en' && isStoryOrMovie
      ? STORY_THEMES_EN[scriptType]
      : SCRIPT_THEMES_BY_TYPE[scriptType];
  const theme = themes[Math.floor(Math.random() * themes.length)];

  const clientTypeInfo = body?.scriptTypeInfo;
  const typeLabel =
    lang === 'en'
      ? clientTypeInfo?.labelEn?.trim() || scriptType
      : [clientTypeInfo?.labelKm, clientTypeInfo?.labelEn]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .join(' / ');
  const extraGuidance =
    typeof clientTypeInfo?.guidance === 'string' &&
    clientTypeInfo.guidance.trim().length > 0
      ? clientTypeInfo.guidance.trim()
      : '';

  const languageRequirement =
    lang === 'km'
      ? 'Language: 100% natural Cambodian Khmer (អក្សរខ្មែរ), including Khmer character names (e.g. សុភា៖, ដារ៉ា៖, រតនា៖).'
      : lang === 'en'
      ? 'Language: 100% natural spoken English ONLY—use English character names (e.g. Sophie:, Marcus:, Elena:) and ZERO Khmer characters.'
      : 'Language: primarily natural Cambodian Khmer (អក្សរខ្មែរ) with Khmer character names (e.g. ដារ៉ា៖, ម៉ាលី៖, សំណាង៖), optionally 1-2 brief English words if natural.';

  const avoidRepeatNote = currentText
    ? `Avoid repeating: "${currentText.slice(0, 120)}".`
    : '';

  const lengthRule = isStoryOrMovie
    ? storyLength === 'long'
      ? 'Length: Line 1 = short title ONLY, followed by LONG STORY (7-9 character dialogue lines, ~140-220 words) developing a complete dramatic scene with beginning, turning point, and emotional ending.'
      : 'Length: Line 1 = short title ONLY, followed by SHORT STORY (4-5 crisp character dialogue lines, ~50-90 words) forming a complete, punchy multi-character mini-scene.'
    : 'Output ONLY 2-3 natural spoken sentences (25-55 words).';

  const characterRule = isStoryOrMovie
    ? lang === 'en'
      ? 'MANDATORY FORMAT: Line 1 MUST be ONLY "Story Title: <3-7 word title>". Every following line MUST start with "CharacterName: " for 2 or 3 distinct English-named characters. NEVER include "Narrator:" or an opening summary paragraph. Plain text only—NO markdown **, NO bullets, NO # headings, NO URLs.'
      : 'MANDATORY FORMAT: Line 1 MUST be ONLY "ចំណងជើងនៃរឿងនិទាន៖ <ចំណងជើងខ្លី ៣-៨ ពាក្យ>". Every following line MUST start with "ឈ្មោះតួអង្គ៖ " for 2 or 3 distinct named Khmer characters. NEVER include "អ្នកនិទាន៖" or an opening narrator summary paragraph. Plain text only—NO markdown **, NO bullets, NO # headings, NO URLs.'
    : 'Ready to read aloud—no quotes, labels, markdown, or URLs.';

  const systemInstruction = `Expert voiceover & movie scriptwriter. Follow the requested genre strictly. ${lengthRule} ${characterRule}`;

  const topicPromptLine = customTopic
    ? `Topic (USER PROVIDED—write the script directly around this exact topic/idea): ${customTopic}.`
    : `Topic: ${theme}.`;

  const prompt = [
    typeLabel ? `Type: ${typeLabel}.` : '',
    isStoryOrMovie
      ? `Story Length Mode: ${storyLength === 'long' ? 'Long Story' : 'Short Story'}. Start Line 1 with ONLY the story title label, then 2-3 named characters speaking directly.`
      : '',
    SCRIPT_INSTRUCTIONS_BY_TYPE[scriptType],
    extraGuidance ? `Style: ${extraGuidance}` : '',
    topicPromptLine,
    scriptType === 'news'
      ? 'Use current grounded news search facts for an accurate timely report.'
      : '',
    languageRequirement,
    avoidRepeatNote,
  ]
    .filter(Boolean)
    .join('\n');

  const modelsToTry =
    scriptType === 'news'
      ? (['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const)
      : (['gemini-3.1-flash-lite', 'gemini-4-hydrogen'] as const);

  const maxTokens =
    isStoryOrMovie && storyLength === 'long'
      ? 1024
      : isStoryOrMovie
      ? 450
      : scriptType === 'news'
      ? 640
      : 320;

  return { scriptType, storyLength, systemInstruction, prompt, modelsToTry, maxTokens };
}

function cleanScriptText(raw: string): string {
  return raw
    .trim()
    .replace(/\*\*|__/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[\-\*•]\s+/gm, '')
    .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const scriptModelCooldownUntil: Record<string, number> = {};

function isQuotaError(err: unknown): boolean {
  const status = (err as { status?: number })?.status;
  const msg = err instanceof Error ? err.message : String(err);
  return (
    status === 429 ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('"code":429')
  );
}

export type ScriptStreamEvent =
  | { type: 'chunk'; text: string }
  | {
      type: 'done';
      script: string;
      scriptType: ScriptType;
      sources: { uri: string; title: string }[];
      model: string;
    }
  | { type: 'error'; error: string; status: number };

export async function streamScriptRequest(
  body: ScriptRequestBody,
  onEvent: (event: ScriptStreamEvent) => void
): Promise<void> {
  const ai = getGeminiClient();
  if (!ai) {
    onEvent({
      type: 'error',
      status: 503,
      error:
        'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in your environment variables to generate real scripts.',
    });
    return;
  }

  const { scriptType, systemInstruction, prompt, modelsToTry, maxTokens } =
    buildPromptAndConfig(body);
  let lastError: unknown = null;

  const now = Date.now();
  const activeModels = modelsToTry.filter(
    (m) => (scriptModelCooldownUntil[m] ?? 0) <= now
  );
  const candidates = activeModels.length > 0 ? activeModels : [...modelsToTry];

  for (const model of candidates) {
    const isGemini4 = model.startsWith('gemini-4');
    const attemptWithSearch = scriptType === 'news' && isGemini4;

    const runStream = async (withSearch: boolean) => {
      const config: Record<string, unknown> = {
        systemInstruction,
        maxOutputTokens: withSearch ? Math.max(640, maxTokens) : maxTokens,
        thinkingConfig: {
          thinkingLevel: isGemini4 ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
        },
      };
      if (withSearch) {
        config.tools = [{ googleSearch: {} }];
      }
      return ai.models.generateContentStream({
        model,
        contents: prompt,
        config,
      });
    };

    try {
      let responseStream;
      try {
        responseStream = await runStream(attemptWithSearch);
      } catch (searchErr) {
        if (attemptWithSearch && !isQuotaError(searchErr)) {
          responseStream = await runStream(false);
        } else {
          throw searchErr;
        }
      }

      let fullRaw = '';
      let sources: { uri: string; title: string }[] = [];

      for await (const chunk of responseStream) {
        const piece = chunk.text ?? '';
        if (piece) {
          fullRaw += piece;
          onEvent({ type: 'chunk', text: cleanScriptText(fullRaw) });
        }
        const groundingChunks =
          chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (Array.isArray(groundingChunks) && groundingChunks.length > 0) {
          sources = groundingChunks
            .map((c) => {
              const web = (c as { web?: { uri?: string; title?: string } })?.web;
              if (!web?.uri) return null;
              return { uri: web.uri, title: web.title || web.uri };
            })
            .filter((s): s is { uri: string; title: string } => s !== null)
            .slice(0, 3);
        }
      }

      const finalScript = cleanScriptText(fullRaw);
      if (finalScript.length >= 8) {
        onEvent({
          type: 'done',
          script: finalScript.slice(0, 2800),
          scriptType,
          sources,
          model,
        });
        return;
      }
    } catch (err: unknown) {
      lastError = err;
      if (isQuotaError(err)) {
        scriptModelCooldownUntil[model] = Date.now() + 90 * 1000;
        continue;
      }
      break;
    }
  }

  const errMsg =
    lastError instanceof Error
      ? lastError.message
      : 'Failed to generate spoken script from Gemini.';
  onEvent({
    type: 'error',
    status: 502,
    error: errMsg.length > 200 ? `${errMsg.slice(0, 200)}…` : errMsg,
  });
}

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

  const { scriptType, systemInstruction, prompt, modelsToTry, maxTokens } =
    buildPromptAndConfig(body);
  let lastError: unknown = null;

  const now = Date.now();
  const activeModels = modelsToTry.filter(
    (m) => (scriptModelCooldownUntil[m] ?? 0) <= now
  );
  const candidates = activeModels.length > 0 ? activeModels : [...modelsToTry];

  for (const model of candidates) {
    const isGemini4 = model.startsWith('gemini-4');
    const attemptWithSearch = scriptType === 'news' && isGemini4;

    const runGenerate = async (withSearch: boolean) => {
      const config: Record<string, unknown> = {
        systemInstruction,
        maxOutputTokens: withSearch ? Math.max(640, maxTokens) : maxTokens,
        thinkingConfig: {
          thinkingLevel: isGemini4 ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
        },
      };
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
        if (attemptWithSearch && !isQuotaError(searchErr)) {
          response = await runGenerate(false);
        } else {
          throw searchErr;
        }
      }

      const raw = cleanScriptText(response.text ?? '');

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
      if (isQuotaError(err)) {
        scriptModelCooldownUntil[model] = Date.now() + 90 * 1000;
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

  if (body.stream === true) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    await streamScriptRequest(body, (ev) => {
      res.write(`${JSON.stringify(ev)}\n`);
    });
    res.end();
    return;
  }

  const { status, payload } = await processScriptRequest(body);

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(status).json?.(payload);
    return;
  }

  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
