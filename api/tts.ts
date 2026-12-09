import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

export interface TtsRequestBody {
  text?: string;
  modelId?: string;
  voiceName?: string;
  style?: string;
  category?: string;
  lang?: string;
  side?: string;
  avoidVoice?: string;
  avoidModelId?: string;
}

interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
}

interface VoiceProfile {
  voiceName: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  style: string;
}

const VOICE_PROFILES: Record<string, VoiceProfile> = {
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
  'kiri-maly': {
    voiceName: 'Kore',
    style:
      'Maly: signature sweet, warm, genuine human Cambodian Khmer female voice with natural organic breathing and crystal-clear native pronunciation',
  },
  'kiri-bora': {
    voiceName: 'Charon',
    style:
      'Bora: calm, resonant, real-human Cambodian Khmer male speaker with natural chest warmth and unhurried breath phrasing',
  },
  'kiri-nita': {
    voiceName: 'Zephyr',
    style:
      'Nita: bright, friendly young Cambodian Khmer woman speaking naturally with lively human rhythm and authentic Phnom Penh intonation',
  },
  'kiri-bosba': {
    voiceName: 'Kore',
    style:
      'Bosba: poetic, gentle, deeply human Cambodian Khmer female storyteller with soft breathy warmth and heartfelt emotion',
  },
  'kiri-kunthea': {
    voiceName: 'Kore',
    style:
      'Kunthea: ultra-realistic human Cambodian woman speaking everyday Khmer in a relaxed Phnom Penh café tone, with gentle audible breaths, warm smile, and natural micro-pauses',
  },
  'kiri-vannak': {
    voiceName: 'Charon',
    style:
      'Vannak: authentic real-human Cambodian male podcast host voice with warm chest resonance, relaxed conversational pacing, and natural chuckles',
  },
  'kiri-leakhena': {
    voiceName: 'Zephyr',
    style:
      'Leakhena: deeply lifelike, empathetic human Cambodian Khmer woman speaking softly with natural emotional tenderness and subtle breath inflections',
  },
  'kiri-pich': {
    voiceName: 'Puck',
    style:
      'Pich: spontaneous, natural young Cambodian Khmer male speaker like a real close friend talking with lively pitch curves and genuine warmth',
  },
  'kiri-sreypov': {
    voiceName: 'Kore',
    style:
      'Sreypov: intimate, sincere human Cambodian female voice for heartfelt messages and emotional narration with rich warmth and gentle sighs',
  },
  'kiri-visal': {
    voiceName: 'Fenrir',
    style:
      'Visal: poised, realistic human Cambodian male presenter with clear Khmer consonants and natural breathing between sentences',
  },
  'kiri-sophea': {
    voiceName: 'Kore',
    style:
      'Sophea: polished real-human Cambodian Khmer female newsreader with crisp, authoritative broadcast diction',
  },
  'kiri-channary': {
    voiceName: 'Zephyr',
    style:
      'Channary: expressive, heartfelt human Cambodian Khmer female storyteller with natural emotional cadence',
  },
  'kiri-dara': {
    voiceName: 'Fenrir',
    style:
      'Dara: energetic, confident real-human Cambodian Khmer male voiceover artist with lively inflection',
  },
  'kiri-sovann': {
    voiceName: 'Charon',
    style:
      'Sovann: deep, calm real-human Cambodian Khmer documentary narrator with warm organic pauses',
  },
  'kiri-vicheka': {
    voiceName: 'Zephyr',
    style:
      'Vicheka: cheerful, natural human Cambodian Khmer young woman voice for podcasts and social stories',
  },
  'kiri-rathana': {
    voiceName: 'Puck',
    style:
      'Rathana: friendly, approachable real-human Cambodian Khmer male speaker with relaxed everyday cadence',
  },
  'kiri-sreyneang': {
    voiceName: 'Kore',
    style:
      'Sreyneang: articulate, warm human Cambodian Khmer female educator voice with patient natural pacing',
  },
  'kiri-sokha': {
    voiceName: 'Charon',
    style:
      'Sokha: calm, credible real-human Cambodian Khmer male broadcast anchor with natural breath rhythm',
  },
  'kiri-chanthou': {
    voiceName: 'Kore',
    style:
      'Chanthou: calm, melodic real-human Cambodian Khmer female storyteller with soft emotional phrasing',
  },
  'kiri-kiri': {
    voiceName: 'Puck',
    style:
      'Kiri: balanced, warm real-human Cambodian Khmer male studio speaker with crisp native pronunciation',
  },
  'kiri-arun': {
    voiceName: 'Fenrir',
    style:
      'Arun: warm, upbeat real-human Cambodian Khmer male speaker with friendly natural phrasing',
  },
  'kiri-emma': {
    voiceName: 'Kore',
    style:
      'Emma: polished British-inflected English female narrator with refined, warm studio delivery',
  },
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
    style:
      'Polished real-human voiceover talent, warm chest resonance and natural breath rhythm',
  },
  'v-ee3547': {
    voiceName: 'Charon',
    style:
      'Warm, thoughtful human documentary storyteller speaking naturally with organic breath pauses',
  },
  'v-a285ac': {
    voiceName: 'Puck',
    style:
      'Relaxed, genuine everyday human speaker with natural phrasing and conversational warmth',
  },
  'v-cbbbda': {
    voiceName: 'Kore',
    style: 'Warm, earnest real-human speaker with gentle natural inflection',
  },
  'v-dc6a6d': {
    voiceName: 'Fenrir',
    style:
      'Deep, calm, grounded human male speaker with intimate close-mic warmth and unhurried breath cadence',
  },
  'v-14b4e1': {
    voiceName: 'Charon',
    style:
      'Expressive, soulful human stage actor with rich emotional pauses and natural vocal texture',
  },
};

const DISTINCT_VOICES: Array<'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir'> = [
  'Kore',
  'Puck',
  'Zephyr',
  'Charon',
  'Fenrir',
];

let cachedTtsAiClient: GoogleGenAI | null = null;
let cachedTtsApiKey: string | undefined = undefined;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY;
  if (!apiKey) return null;
  if (cachedTtsAiClient && cachedTtsApiKey === apiKey) {
    return cachedTtsAiClient;
  }
  cachedTtsApiKey = apiKey;
  cachedTtsAiClient = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedTtsAiClient;
}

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
  hasLaugh: boolean;
  hasEmotionShift: boolean;
  extractedCues: string[];
} {
  let hasExpressiveTags = false;
  let hasWhisper = false;
  let hasLaugh = false;
  let hasEmotionShift = false;
  const extractedCues: string[] = [];

  let text = input
    .replace(/\[laughs?\]|\[laughing\]|\[haha+\]|<laugh>/gi, () => {
      hasExpressiveTags = true;
      hasLaugh = true;
      hasEmotionShift = true;
      extractedCues.push('genuine warm human laughter with smiling vocal inflection');
      return ' <laugh> ';
    })
    .replace(/\[chuckles?\]|\[giggles?\]/gi, () => {
      hasExpressiveTags = true;
      hasLaugh = true;
      hasEmotionShift = true;
      extractedCues.push('light, genuine amused chuckle with playful warmth');
      return ' <laugh> ';
    })
    .replace(/\[sighs?\]|\[breaths?|breathes?\]|<breath>/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('soft audible human breath and reflective sigh');
      return ' <breath> ';
    })
    .replace(/\[gasps?\]|<gasp>/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('audible surprised gasp with genuine emotional energy');
      return ' <gasp> ';
    })
    .replace(/\[(?:cries|crying|sobs?)\]/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('deeply moved, tender, emotional human voice');
      return ' <breath> ';
    })
    .replace(/\[(?:excited|excitedly|happy|joyful)\]/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('bright, enthusiastic, joyful energy');
      return '';
    })
    .replace(/\[(?:sad|sadly)\]/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('tender, melancholic softness and gentle slow phrasing');
      return ' <breath> ';
    })
    .replace(/\[(?:angry|frustrated)\]/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('passionate emotional weight and firm emphasis');
      return '';
    })
    .replace(/\[(?:surprised|amazed)\]/gi, () => {
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push('animated surprise and rising human intonation');
      return ' <gasp> ';
    })
    .replace(/\[whisper(?:s|ing)?\]/gi, () => {
      hasExpressiveTags = true;
      hasWhisper = true;
      hasEmotionShift = true;
      extractedCues.push('soft, intimate, close-mic breathy whisper');
      return ' <breath> ';
    })
    .replace(/<whisper>([\s\S]*?)<\/whisper>/gi, (_m, inner: string) => {
      hasExpressiveTags = true;
      hasWhisper = true;
      hasEmotionShift = true;
      extractedCues.push('intimate, soft, breathy close-mic whisper');
      return `<whisper>${inner.trim()}</whisper>`;
    })
    .replace(/<laugh>([\s\S]*?)<\/laugh>/gi, (_m, inner: string) => {
      hasExpressiveTags = true;
      hasLaugh = true;
      hasEmotionShift = true;
      extractedCues.push('speaking while smiling and chuckling warmly');
      return `<laugh> ${inner.trim()}`;
    })
    .replace(/<([a-zA-Z_-]+)>([\s\S]*?)<\/\1>/g, (_full, tag: string, inner: string) => {
      const lower = tag.toLowerCase();
      if (lower === 'whisper') return `<whisper>${inner.trim()}</whisper>`;
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push(`genuine ${lower.replace(/[_-]+/g, ' ')} emotion`);
      return inner.trim();
    })
    .replace(/\[([a-zA-Z_-]+)\]/g, (_full, tag: string) => {
      const lower = tag.toLowerCase();
      hasExpressiveTags = true;
      hasEmotionShift = true;
      extractedCues.push(`natural ${lower.replace(/[_-]+/g, ' ')} emotion`);
      return ' <breath> ';
    });

  // Add subtle natural human breath pause between long sentences when none exists
  if (!text.includes('<breath>') && text.length > 95) {
    let addedBreath = false;
    text = text.replace(/([។៕.!?])\s+(?=[^\s])/g, (match, punct: string) => {
      if (!addedBreath) {
        addedBreath = true;
        return `${punct} <breath> `;
      }
      return match;
    });
  }

  const normalizedText = text.replace(/[ \t]+/g, ' ').trim();
  const cleanSpeechText = normalizedText
    .replace(/<\/?(?:laugh|breath|gasp|whisper)>/gi, '')
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    text: normalizedText,
    cleanSpeechText: cleanSpeechText || normalizedText,
    hasExpressiveTags,
    hasWhisper,
    hasLaugh,
    hasEmotionShift,
    extractedCues: Array.from(new Set(extractedCues)),
  };
}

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

function applySmoothEdgeFades16Bit(
  pcmBuf: Buffer,
  sampleRate: number,
  numChannels: number
): Buffer {
  const out = Buffer.from(pcmBuf);
  const totalFrames = Math.floor(out.length / (2 * numChannels));
  const fadeFrames = Math.min(Math.floor(totalFrames / 8), Math.floor(sampleRate * 0.008));
  if (fadeFrames <= 0) return out;

  for (let f = 0; f < fadeFrames; f++) {
    const gainIn = f / fadeFrames;
    const gainOut = (fadeFrames - 1 - f) / fadeFrames;
    const endFrame = totalFrames - fadeFrames + f;
    for (let ch = 0; ch < numChannels; ch++) {
      const inIdx = (f * numChannels + ch) * 2;
      const outIdx = (endFrame * numChannels + ch) * 2;
      if (inIdx + 1 < out.length) {
        out.writeInt16LE(Math.round(out.readInt16LE(inIdx) * gainIn), inIdx);
      }
      if (outIdx + 1 < out.length) {
        out.writeInt16LE(Math.round(out.readInt16LE(outIdx) * gainOut), outIdx);
      }
    }
  }
  return out;
}

function buildWavFromPcmBuffers(
  pcmChunks: Buffer[],
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16,
  insertSilenceGap = true
): Buffer {
  const bytesPerSample = Math.max(1, bitsPerSample / 8);
  const pauseSamples = insertSilenceGap ? Math.floor(sampleRate * 0.07) : 0;
  const pauseBytes =
    pauseSamples > 0
      ? Buffer.alloc(pauseSamples * numChannels * bytesPerSample, 0)
      : null;

  const interleaved: Buffer[] = [];
  pcmChunks.forEach((chunk, idx) => {
    if (chunk.length > 0) {
      const smoothed =
        bitsPerSample === 16
          ? applySmoothEdgeFades16Bit(chunk, sampleRate, numChannels)
          : chunk;
      interleaved.push(smoothed);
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

async function attemptLiveApiSegment(
  liveAi: GoogleGenAI,
  segText: string,
  voiceName: string,
  combinedStyle: string,
  attempt: number
): Promise<Buffer> {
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
      systemInstruction: `You are an authentic, lifelike human voice actor—not a robotic text-to-speech engine. Read the user's text aloud in its original Cambodian Khmer or English language with warm organic breath, natural micro-pauses between phrases, authentic Phnom Penh Khmer vowel openness and consonant clarity, and rich emotional prosody. Whenever you encounter bracketed expression tags like [laughs], [chuckles], [sighs], [gasps], [whispers], or [sobs softly], NEVER pronounce the bracketed words aloud—instead, audibly ACT OUT the real vocal sound (e.g. let out a genuine, warm natural laugh for [laughs], a soft chuckle for [chuckles], an audible sigh for [sighs], a surprised gasp for [gasps]) and infuse the surrounding speech with authentic matching emotion and pitch variation. Voice persona and delivery style: ${combinedStyle} Never answer questions, never add greetings, and never add commentary.`,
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
            }, 650);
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
        ? `Perform and read aloud verbatim with real human emotion (act out any [laughs]/[sighs]/[gasps]/[whispers] cues audibly without speaking the tag words):\n${segText}`
        : `Read the following script aloud word-for-word with natural emotion, performing any [laughs] or bracketed expression cues as real vocal emotion rather than reading the tag words:\n${segText}`;

    session.sendClientContent({
      turns: [{ role: 'user', parts: [{ text: promptText }] }],
      turnComplete: true,
    });

    await Promise.race([
      turnCompletePromise,
      new Promise<void>((resolve) => setTimeout(resolve, 12000)),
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

function formatSegmentForLiveApi(segText: string): string {
  return segText
    .replace(/<laugh>/gi, '[laughs]')
    .replace(/<\/laugh>/gi, '')
    .replace(/<breath>/gi, ', ')
    .replace(/<\/breath>/gi, '')
    .replace(/<gasp>/gi, '[gasps]')
    .replace(/<\/gasp>/gi, '')
    .replace(/<whisper>([\s\S]*?)<\/whisper>/gi, '[whispers] $1')
    .replace(/<\/?[a-zA-Z_-]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function synthesizeSegmentViaLiveApi(
  liveAi: GoogleGenAI,
  segText: string,
  voiceName: string,
  combinedStyle: string
): Promise<ParsedWavPcm> {
  const sanitized = formatSegmentForLiveApi(segText) || segText;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const pcm = await attemptLiveApiSegment(
        liveAi,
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
      if (attempt === 1) throw err;
    }
  }

  return {
    pcm: Buffer.alloc(0),
    sampleRate: 24000,
    numChannels: 1,
    bitsPerSample: 16,
  };
}

const modelCooldownUntil: Record<string, number> = {};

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
        'Free-tier daily TTS quota reached. Please retry shortly or configure a billing-enabled GEMINI_API_KEY.',
    };
  }
  if (status === 403 || status === 401 || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: status >= 400 ? status : 403,
      message:
        'Invalid or unauthorized GEMINI_API_KEY. Please verify your key in your environment variables.',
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

export async function processTtsRequest(
  body: TtsRequestBody
): Promise<{ status: number; payload: Record<string, unknown> }> {
  const ttsAi = getGeminiClient();
  if (!ttsAi) {
    return {
      status: 503,
      payload: {
        error:
          'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in your Vercel Project Settings > Environment Variables (or AI Studio Secrets) to enable voice synthesis.',
      },
    };
  }

  const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
  const modelId = typeof body?.modelId === 'string' ? body.modelId : 'ella';
  const customStyle = typeof body?.style === 'string' ? body.style.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const sideSalt = typeof body?.side === 'string' ? body.side : '';
  const avoidVoice = typeof body?.avoidVoice === 'string' ? body.avoidVoice : '';
  const avoidModelId = typeof body?.avoidModelId === 'string' ? body.avoidModelId : '';

  if (rawText.length < 2 || rawText.length > 3000) {
    return {
      status: 400,
      payload: {
        error: 'Text must be between 2 and 3000 characters.',
      },
    };
  }

  const requestedVoiceName =
    typeof body?.voiceName === 'string' &&
    DISTINCT_VOICES.includes(
      body.voiceName as 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir'
    )
      ? (body.voiceName as 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir')
      : null;

  const profile = VOICE_PROFILES[modelId] ?? VOICE_PROFILES.ella;
  let voiceName = requestedVoiceName ?? profile.voiceName;

  const resolvedAvoidVoice =
    avoidVoice ||
    (avoidModelId ? (VOICE_PROFILES[avoidModelId] ?? VOICE_PROFILES.ella).voiceName : '');

  if (resolvedAvoidVoice && voiceName === resolvedAvoidVoice) {
    const altIndex =
      (DISTINCT_VOICES.indexOf(voiceName) + (sideSalt === 'B' ? 2 : 1)) %
      DISTINCT_VOICES.length;
    voiceName = DISTINCT_VOICES[altIndex];
  }

  const cacheKey = `v4-real-human:${modelId}:${voiceName}:${category}:${customStyle}:${rawText}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    return {
      status: 200,
      payload: {
        audioBase64: cached.audioBase64,
        mimeType: 'audio/wav',
        voiceName: cached.voiceName,
        ttsModel: cached.ttsModel,
        segmentsCount: cached.segmentsCount,
        cached: true,
      },
    };
  }

  const {
    text: processedText,
    cleanSpeechText,
    hasWhisper,
    hasLaugh,
    extractedCues,
  } = normalizeExpressiveMarkup(rawText);

  const hasKhmer = containsKhmer(rawText);
  const hasLatin = containsLatin(rawText);
  const hasNumbers = /[0-9០-៩]/.test(rawText);

  const acousticPersona =
    hasKhmer && hasLatin
      ? 'Authentic human Cambodian bilingual speaker talking naturally into a warm studio condenser microphone with organic breath, relaxed conversational rhythm, and zero robotic monotone'
      : hasKhmer
      ? 'Authentic real-human Cambodian Khmer native speaker in an intimate quiet room—warm chest resonance, natural Phnom Penh vowel flow, gentle subtle breathing between thoughts, genuine emotional rise and fall, zero synthetic or robotic cadence'
      : 'Authentic real-human speaker talking naturally into a warm close-mic studio room with organic breath pacing, emotional warmth, and zero synthetic cadence';

  const categoryActing =
    category === 'narration'
      ? 'Engaging, unhurried human storyteller flow'
      : category === 'expressive' || hasLaugh || hasWhisper
      ? 'Deeply expressive, heartfelt human acting with natural vocal dynamics'
      : category === 'hard'
      ? 'Clear, confident human presenter articulating every number and term naturally'
      : 'Relaxed, genuine everyday human conversation';

  const numberGuidance = hasNumbers ? 'Speak numbers smoothly as natural words.' : '';
  const laughNote = hasLaugh ? 'Let out warm genuine laughter at <laugh> cues.' : '';
  const whisperNote = hasWhisper ? 'Speak <whisper> parts softly and intimately.' : '';
  const cueNote =
    extractedCues.length > 0 ? `Emotion: ${extractedCues.slice(0, 3).join(', ')}.` : '';

  const combinedStyle = [
    profile.style,
    customStyle,
    acousticPersona,
    categoryActing,
    numberGuidance,
    laughNote,
    whisperNote,
    cueNote,
  ]
    .filter(Boolean)
    .join('. ');

  const primaryUnaryModel = 'gemini-3.8-flash-tts';
  const secondaryUnaryModel = 'gemini-3.8-flash-lite-tts';

  const segments = splitTextIntoTtsSegments(processedText, 760);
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
          modelCooldownUntil[candidateModel] = Date.now() + 90 * 1000;
          continue;
        }
        throw err;
      }
    }

    activeModelUsed = 'gemini-4-live';
    const liveSegText = segText.trim() || cleanSpeechText;
    const livePcm = await synthesizeSegmentViaLiveApi(
      ttsAi,
      liveSegText,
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
      return {
        status: 502,
        payload: {
          error: 'No audio was returned by the speech synthesis model.',
        },
      };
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

    return {
      status: 200,
      payload: {
        audioBase64,
        mimeType: 'audio/wav',
        voiceName,
        ttsModel: activeModelUsed,
        segmentsCount: segments.length,
      },
    };
  } catch (err: unknown) {
    const formatted = formatReadableApiError(err);
    return {
      status: formatted.status,
      payload: {
        error: formatted.message,
      },
    };
  }
}

async function readRequestBody(req: VercelLikeRequest): Promise<TtsRequestBody> {
  if (req.body && typeof req.body === 'object') {
    return req.body as TtsRequestBody;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as TtsRequestBody;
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
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as TtsRequestBody;
  } catch {
    return {};
  }
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (req.method !== 'POST') {
    const errPayload = { error: 'Method Not Allowed. Use POST /api/tts.' };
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
  const { status, payload } = await processTtsRequest(body);

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(status).json?.(payload);
    return;
  }

  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
