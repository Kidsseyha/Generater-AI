import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// speechMetadata, speechConfig, and Live API require v1beta on @google/genai 3.x
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const liveAi = ttsAi;

interface VoiceProfile {
  voiceName: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  style: string;
}

const VOICE_PROFILES: Record<string, VoiceProfile> = {
  // Ella & Ella Turbo
  'v-a99afe': {
    voiceName: 'Kore',
    style:
      'Warm, natural, expressive Cambodian female narrator with clear Khmer and English articulation',
  },
  ella: {
    voiceName: 'Kore',
    style:
      'Warm, natural, expressive Cambodian female narrator with clear Khmer and English articulation',
  },
  'v-534607': {
    voiceName: 'Zephyr',
    style:
      'Bright, crisp, responsive young female voice speaking naturally in Khmer and English',
  },
  'ella-turbo': {
    voiceName: 'Zephyr',
    style:
      'Bright, crisp, responsive young female voice speaking naturally in Khmer and English',
  },
  // Gemini TTS models
  'v-349b23': {
    voiceName: 'Puck',
    style:
      'Clear, balanced, conversational speaker fluent in Khmer and English',
  },
  'v-18f2f8': {
    voiceName: 'Zephyr',
    style:
      'Fast, articulate, helpful studio assistant reading Khmer and English smoothly',
  },
  // Community / Open & Commercial models mapped to distinct acoustic personas
  'v-b69ae6': {
    voiceName: 'Charon',
    style: 'Calm, steady, grounded male narrator with measured pacing',
  },
  'v-2026ee': {
    voiceName: 'Fenrir',
    style: 'Confident, energetic male broadcaster with crisp consonant clarity',
  },
  'v-fd3815': {
    voiceName: 'Kore',
    style: 'Gentle, friendly storytelling voice with soft emotional warmth',
  },
  'v-26ae87': {
    voiceName: 'Puck',
    style: 'Casual, everyday conversational speaker with natural rhythm',
  },
  'v-f8e1b9': {
    voiceName: 'Fenrir',
    style: 'Polished commercial voiceover talent, rich and composed',
  },
  'v-ee3547': {
    voiceName: 'Charon',
    style: 'Neutral, brisk documentary reader with minimal flourish',
  },
  'v-a285ac': {
    voiceName: 'Puck',
    style: 'Straightforward, even-toned informational speech synthesizer',
  },
  'v-cbbbda': {
    voiceName: 'Kore',
    style: 'Steady, earnest community speaker reading carefully',
  },
  'v-dc6a6d': {
    voiceName: 'Fenrir',
    style: 'Low, dry, deadpan speaker with unhurried cadence',
  },
  'v-14b4e1': {
    voiceName: 'Charon',
    style: 'Deliberate, theatrical narrator with pronounced pauses',
  },
};

const DISTINCT_VOICES: Array<'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir'> = [
  'Kore',
  'Puck',
  'Zephyr',
  'Charon',
  'Fenrir',
];

function containsKhmer(text: string): boolean {
  return /[\u1780-\u17FF]/.test(text);
}

function containsLatin(text: string): boolean {
  return /[A-Za-z]/.test(text);
}

function normalizeExpressiveMarkup(input: string): {
  text: string;
  cleanSpeechText: string;
  hasExpressiveTags: boolean;
  hasWhisper: boolean;
  extractedCues: string[];
} {
  let hasExpressiveTags = false;
  let hasWhisper = false;
  const extractedCues: string[] = [];

  let text = input
    .replace(/\[laughs?\]/gi, () => {
      hasExpressiveTags = true;
      extractedCues.push('brief natural laugh');
      return '<laugh>';
    })
    .replace(/\[chuckles?\]/gi, () => {
      hasExpressiveTags = true;
      extractedCues.push('light chuckle');
      return '<laugh>';
    })
    .replace(/\[sighs?\]/gi, () => {
      hasExpressiveTags = true;
      extractedCues.push('soft sigh');
      return '<breath>';
    })
    .replace(/\[breaths?|breathes?\]/gi, () => {
      hasExpressiveTags = true;
      return '<breath>';
    })
    .replace(/\[gasps?\]/gi, () => {
      hasExpressiveTags = true;
      extractedCues.push('quick gasp');
      return '<gasp>';
    })
    .replace(/<whisper>([\s\S]*?)<\/whisper>/gi, (_m, inner: string) => {
      hasExpressiveTags = true;
      hasWhisper = true;
      return inner.trim();
    })
    .replace(/<([a-zA-Z_-]+)>([\s\S]*?)<\/\1>/g, (full, tag: string, inner: string) => {
      const lower = tag.toLowerCase();
      if (lower === 'laugh' || lower === 'gasp' || lower === 'breath') {
        hasExpressiveTags = true;
        return full;
      }
      hasExpressiveTags = true;
      extractedCues.push(lower.replace(/[_-]+/g, ' '));
      return inner.trim();
    })
    .replace(/\[([a-zA-Z_-]+)\]/g, (_m, tag: string) => {
      hasExpressiveTags = true;
      extractedCues.push(tag.toLowerCase().replace(/[_-]+/g, ' '));
      return '';
    });

  if (/<\s*(laugh|gasp|breath)\s*>/i.test(text)) {
    hasExpressiveTags = true;
  }

  const normalizedText = text.replace(/[ \t]+/g, ' ').trim();
  const cleanSpeechText = normalizedText
    .replace(/<\s*(laugh|gasp|breath)\s*>/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    text: normalizedText,
    cleanSpeechText: cleanSpeechText || normalizedText,
    hasExpressiveTags,
    hasWhisper,
    extractedCues,
  };
}

/**
 * Splits multi-line or long paragraph text into sentence-aligned segments
 * so TTS models read 100% of every sentence and line without dropping or truncating.
 */
function splitTextIntoTtsSegments(input: string, maxSegmentChars = 240): string[] {
  const lines = input
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return [];
  const singleJoined = lines.join(' ');
  if (singleJoined.length <= maxSegmentChars) {
    return [singleJoined];
  }

  const atomicSentences: string[] = [];
  for (const line of lines) {
    const parts =
      line.match(/[^។៕!?]+(?:[។៕!?]+|\.(?=\s|$)|$)/g) ?? [line];
    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      if (trimmed.length <= maxSegmentChars) {
        atomicSentences.push(trimmed);
      } else {
        const words = trimmed.split(/\s+/);
        let current = '';
        for (const w of words) {
          if (current.length + w.length + 1 > maxSegmentChars && current.length > 0) {
            atomicSentences.push(current.trim());
            current = w;
          } else {
            current = current ? `${current} ${w}` : w;
          }
        }
        if (current.trim()) atomicSentences.push(current.trim());
      }
    }
  }

  const segments: string[] = [];
  let buffer = '';
  for (const sent of atomicSentences) {
    if (!buffer) {
      buffer = sent;
    } else if (buffer.length + 1 + sent.length <= maxSegmentChars) {
      buffer = `${buffer} ${sent}`;
    } else {
      segments.push(buffer);
      buffer = sent;
    }
  }
  if (buffer) segments.push(buffer);

  return segments.length > 0 ? segments : [singleJoined];
}

interface ParsedWavPcm {
  pcm: Buffer;
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
}

/**
 * Extracts exact PCM audio bytes from a RIFF WAV buffer, stripping the 44-byte header
 * and any trailing metadata chunks (such as C2PA watermarks).
 */
function extractPcmFromWav(wavBuf: Buffer): ParsedWavPcm {
  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;

  if (wavBuf.length < 44 || wavBuf.toString('ascii', 0, 4) !== 'RIFF') {
    return { pcm: wavBuf, sampleRate, numChannels, bitsPerSample };
  }

  sampleRate = wavBuf.readUInt32LE(24) || 24000;
  numChannels = wavBuf.readUInt16LE(22) || 1;
  bitsPerSample = wavBuf.readUInt16LE(34) || 16;

  let offset = 12;
  let dataStart = 44;
  let dataSize = wavBuf.length - 44;

  while (offset + 8 <= wavBuf.length) {
    const id = wavBuf.toString('ascii', offset, offset + 4);
    const size = wavBuf.readUInt32LE(offset + 4);
    if (id === 'fmt ' && offset + 24 <= wavBuf.length) {
      numChannels = wavBuf.readUInt16LE(offset + 10) || numChannels;
      sampleRate = wavBuf.readUInt32LE(offset + 12) || sampleRate;
      bitsPerSample = wavBuf.readUInt16LE(offset + 22) || bitsPerSample;
    } else if (id === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(size, wavBuf.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  return {
    pcm: wavBuf.subarray(dataStart, dataStart + Math.max(0, dataSize)),
    sampleRate,
    numChannels,
    bitsPerSample,
  };
}

/**
 * Wraps one or more raw PCM buffers into a single standard 44-byte RIFF WAV buffer.
 */
function buildWavFromPcmBuffers(
  pcmChunks: Buffer[],
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16,
  insertSilenceGap = true
): Buffer {
  const bytesPerSample = Math.max(1, bitsPerSample / 8);
  const pauseSamples = insertSilenceGap ? Math.floor(sampleRate * 0.14) : 0;
  const pauseBytes =
    pauseSamples > 0
      ? Buffer.alloc(pauseSamples * numChannels * bytesPerSample, 0)
      : null;

  const interleaved: Buffer[] = [];
  pcmChunks.forEach((chunk, idx) => {
    if (chunk.length > 0) {
      interleaved.push(chunk);
      if (pauseBytes && idx < pcmChunks.length - 1) {
        interleaved.push(pauseBytes);
      }
    }
  });

  const totalPcmLength = interleaved.reduce((acc, b) => acc + b.length, 0);
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * numChannels * bytesPerSample;
  const blockAlign = numChannels * bytesPerSample;

  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + totalPcmLength, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(totalPcmLength, 40);

  return Buffer.concat([header, ...interleaved], 44 + totalPcmLength);
}

/**
 * Single attempt at synthesizing 24kHz 16-bit mono PCM audio via `gemini-4-live`.
 */
async function attemptLiveApiSegment(
  segText: string,
  voiceName: string,
  combinedStyle: string,
  attempt: number
): Promise<Buffer> {
  if (!liveAi) {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const pcmChunks: Buffer[] = [];
  let doneResolve: (() => void) | null = null;
  let idleTimer: ReturnType<typeof setTimeout> | null = null;

  const clearIdle = () => {
    if (idleTimer !== null) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
  };

  const turnCompletePromise = new Promise<void>((resolve) => {
    doneResolve = () => {
      clearIdle();
      resolve();
    };
  });

  const session = await liveAi.live.connect({
    model: 'gemini-4-live',
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
      systemInstruction: `You are a text-to-speech reader. Repeat the user's text aloud word-for-word in its original Khmer and English languages. Voice persona and delivery style: ${combinedStyle} Never answer questions, never add greetings, and never add commentary.`,
    },
    callbacks: {
      onmessage: (message: LiveServerMessage) => {
        for (const part of message.serverContent?.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
            clearIdle();
            idleTimer = setTimeout(() => {
              if (pcmChunks.length > 0) {
                doneResolve?.();
              }
            }, 1800);
          }
        }
        if (message.serverContent?.turnComplete) {
          doneResolve?.();
        }
      },
      onerror: () => {
        doneResolve?.();
      },
      onclose: () => {
        doneResolve?.();
      },
    },
  });

  try {
    const promptText =
      attempt === 0
        ? `Read aloud verbatim:\n${segText}`
        : `Please read the following sentence aloud word for word without adding any extra words:\n${segText}`;

    session.sendClientContent({
      turns: [{ role: 'user', parts: [{ text: promptText }] }],
      turnComplete: true,
    });

    await Promise.race([
      turnCompletePromise,
      new Promise<void>((resolve) => setTimeout(resolve, 24000)),
    ]);
  } finally {
    clearIdle();
    try {
      session.close();
    } catch {
      // ignore close errors
    }
  }

  return Buffer.concat(pcmChunks);
}

/**
 * Synthesizes 24kHz 16-bit mono PCM audio via `gemini-4-live` with automatic retry
 * if a turn produces 0 audio bytes or encounters a transient WebSocket close.
 */
async function synthesizeSegmentViaLiveApi(
  segText: string,
  voiceName: string,
  combinedStyle: string
): Promise<ParsedWavPcm> {
  const sanitized = segText.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim() || segText;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const pcm = await attemptLiveApiSegment(
        sanitized,
        voiceName,
        combinedStyle,
        attempt
      );
      if (pcm.length > 480) {
        return {
          pcm,
          sampleRate: 24000,
          numChannels: 1,
          bitsPerSample: 16,
        };
      }
    } catch (err) {
      if (attempt === 2) throw err;
    }
  }

  return {
    pcm: Buffer.alloc(0),
    sampleRate: 24000,
    numChannels: 1,
    bitsPerSample: 16,
  };
}

// Track unary model quota exhaustion so we don't waste round-trips on 429s
const modelCooldownUntil: Record<string, number> = {};

// In-memory LRU cache for synthesized audio
interface CachedTtsEntry {
  audioBase64: string;
  voiceName: string;
  ttsModel: string;
  segmentsCount: number;
}
const ttsCache = new Map<string, CachedTtsEntry>();
const MAX_CACHE_ENTRIES = 120;

function formatReadableApiError(err: unknown): { status: number; message: string } {
  const status =
    typeof (err as { status?: number })?.status === 'number'
      ? (err as { status: number }).status
      : 500;
  const raw = err instanceof Error ? err.message : String(err);

  if (status === 429 || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('"code":429')) {
    return {
      status: 429,
      message:
        'Free-tier daily TTS quota reached. Please retry shortly or select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (status === 403 || status === 401 || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: status >= 400 ? status : 403,
      message:
        'Invalid or unauthorized Gemini API key. Please check your key in Settings > Secrets.',
    };
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.error?.message === 'string') {
      return {
        status: status >= 400 && status < 600 ? status : 500,
        message: parsed.error.message.split('\n')[0],
      };
    }
  } catch {
    // not JSON
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: raw.length > 220 ? `${raw.slice(0, 220)}…` : raw,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/tts', async (req, res) => {
    if (!ttsAi) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to enable Khmer & English voice synthesis.',
      });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const modelId = typeof req.body?.modelId === 'string' ? req.body.modelId : 'ella';
    const customStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const sideSalt = typeof req.body?.side === 'string' ? req.body.side : '';
    const avoidVoice = typeof req.body?.avoidVoice === 'string' ? req.body.avoidVoice : '';
    const avoidModelId = typeof req.body?.avoidModelId === 'string' ? req.body.avoidModelId : '';

    if (rawText.length < 2 || rawText.length > 3000) {
      res.status(400).json({
        error: 'Text must be between 2 and 3000 characters.',
      });
      return;
    }

    const profile = VOICE_PROFILES[modelId] ?? VOICE_PROFILES.ella;
    let voiceName = profile.voiceName;

    const resolvedAvoidVoice =
      avoidVoice ||
      (avoidModelId ? (VOICE_PROFILES[avoidModelId] ?? VOICE_PROFILES.ella).voiceName : '');

    // Ensure Voice A and Voice B always use audibly distinct speakers in blind matchups
    if (resolvedAvoidVoice && voiceName === resolvedAvoidVoice) {
      const altIndex =
        (DISTINCT_VOICES.indexOf(voiceName) + (sideSalt === 'B' ? 2 : 1)) %
        DISTINCT_VOICES.length;
      voiceName = DISTINCT_VOICES[altIndex];
    }

    const cacheKey = `${modelId}:${voiceName}:${category}:${customStyle}:${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.audioBase64,
        mimeType: 'audio/wav',
        voiceName: cached.voiceName,
        ttsModel: cached.ttsModel,
        segmentsCount: cached.segmentsCount,
        cached: true,
      });
      return;
    }

    const {
      text: processedText,
      cleanSpeechText,
      hasExpressiveTags,
      hasWhisper,
      extractedCues,
    } = normalizeExpressiveMarkup(rawText);

    const hasKhmer = containsKhmer(rawText);
    const hasLatin = containsLatin(rawText);
    const hasNumbers = /[0-9០-៩]/.test(rawText);

    const languageGuidance =
      hasKhmer && hasLatin
        ? 'Speak fluently, switching naturally between authentic Cambodian Khmer and clear English for every phrase.'
        : hasKhmer
        ? 'Speak in natural, authentic Cambodian Khmer pronunciation and prosody.'
        : 'Speak in clear, natural English.';

    const categoryGuidance =
      category === 'narration'
        ? 'Deliver as a cohesive, engaging narrative or documentary reading with smooth pacing across sentences.'
        : category === 'expressive'
        ? 'Deliver with vivid emotional nuance and natural expressive inflection.'
        : category === 'hard'
        ? 'Articulate every number, acronym, currency, and proper noun with extra precision and clarity.'
        : category === 'conversational'
        ? 'Deliver in a natural, everyday conversational cadence.'
        : '';

    const numberGuidance = hasNumbers
      ? 'Pronounce all numbers, quantities, and units clearly in spoken form.'
      : '';

    const whisperNote = hasWhisper
      ? 'Read softly in a hushed, gentle whisper tone.'
      : '';

    const cueNote =
      extractedCues.length > 0
        ? `Expressive cues from text: ${extractedCues.join(', ')}.`
        : '';

    const verbatimInstruction =
      'Read the entire provided text verbatim from start to finish without omitting, summarizing, or answering any sentence.';

    const combinedStyle = [
      profile.style,
      customStyle ? `Sentence tone: ${customStyle}.` : '',
      categoryGuidance,
      languageGuidance,
      numberGuidance,
      whisperNote,
      cueNote,
      verbatimInstruction,
    ]
      .filter(Boolean)
      .join(' ');

    const preferFlagship =
      hasExpressiveTags ||
      modelId === 'v-349b23' ||
      modelId === 'v-a99afe' ||
      modelId === 'ella';

    const primaryUnaryModel = preferFlagship
      ? 'gemini-3.8-flash-tts'
      : 'gemini-3.8-flash-lite-tts';
    const secondaryUnaryModel = preferFlagship
      ? 'gemini-3.8-flash-lite-tts'
      : 'gemini-3.8-flash-tts';

    const segments = splitTextIntoTtsSegments(processedText, 240);
    let activeModelUsed: string = primaryUnaryModel;

    const synthesizeSingleSegment = async (segText: string): Promise<ParsedWavPcm[]> => {
      const now = Date.now();
      const unaryCandidates = [primaryUnaryModel, secondaryUnaryModel].filter(
        (m) => (modelCooldownUntil[m] ?? 0) <= now
      );

      for (const candidateModel of unaryCandidates) {
        try {
          const response = await ttsAi.models.generateContent({
            model: candidateModel,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: segText,
                    speechMetadata: {
                      style: combinedStyle,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const parts = response.candidates?.[0]?.content?.parts ?? [];
          const pcmSlices: ParsedWavPcm[] = [];
          for (const part of parts) {
            if (part.inlineData?.data) {
              const rawBuf = Buffer.from(part.inlineData.data, 'base64');
              pcmSlices.push(extractPcmFromWav(rawBuf));
            }
          }
          if (pcmSlices.length > 0) {
            activeModelUsed = candidateModel;
            return pcmSlices;
          }
        } catch (err: unknown) {
          const status = (err as { status?: number })?.status;
          const msg = err instanceof Error ? err.message : String(err);
          if (status === 429 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('"code":429')) {
            modelCooldownUntil[candidateModel] = Date.now() + 60 * 60 * 1000;
            continue;
          }
          throw err;
        }
      }

      // Unary TTS models are on 429 free-tier daily quota cooldown -> use gemini-4-live
      activeModelUsed = 'gemini-4-live';
      const liveCleanSeg = segText
        .replace(/<\s*(laugh|gasp|breath)\s*>/gi, '')
        .replace(/\s+/g, ' ')
        .trim() || cleanSpeechText;
      const livePcm = await synthesizeSegmentViaLiveApi(
        liveCleanSeg,
        voiceName,
        combinedStyle
      );
      return [livePcm];
    };

    try {
      const segmentWavs = await Promise.all(
        segments.map((segText) => synthesizeSingleSegment(segText))
      );

      const allParsed = segmentWavs.flat().filter((p) => p.pcm.length > 0);

      if (allParsed.length === 0) {
        res.status(502).json({
          error: 'No audio was returned by the speech synthesis model.',
        });
        return;
      }

      const first = allParsed[0];
      const combinedWav = buildWavFromPcmBuffers(
        allParsed.map((p) => p.pcm),
        first.sampleRate,
        first.numChannels,
        first.bitsPerSample
      );
      const audioBase64 = combinedWav.toString('base64');

      if (ttsCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, {
        audioBase64,
        voiceName,
        ttsModel: activeModelUsed,
        segmentsCount: segments.length,
      });

      res.json({
        audioBase64,
        mimeType: 'audio/wav',
        voiceName,
        ttsModel: activeModelUsed,
        segmentsCount: segments.length,
      });
    } catch (err: unknown) {
      const formatted = formatReadableApiError(err);
      res.status(formatted.status).json({
        error: formatted.message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`moni server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
