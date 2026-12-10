import { BASE_MODELS, VoiceModelRow } from '../data/moniData';

export interface CharacterCastMember {
  speaker: string;
  voiceName: string;
}

export interface SynthesizedVoiceClip {
  peaks: number[];
  duration: number;
  seed: number;
  pitchBase: number;
  warmth: number;
  text: string;
  style?: string | null;
  category?: string | null;
  lang?: 'km' | 'en' | 'mix';
  audioUrl?: string;
  mimeType?: string;
  voiceName?: string;
  characterCast?: CharacterCastMember[];
}

export type VoiceAudioClip = SynthesizedVoiceClip;

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Inspects a standard 16-bit PCM WAV byte array to extract exact duration
 * and 52 true amplitude envelope peaks for the waveform player.
 */
function extractWavWaveform(
  wavBytes: Uint8Array,
  barCount = 52
): { peaks: number[]; duration: number } {
  if (wavBytes.length < 44) {
    return {
      peaks: Array.from({ length: barCount }, () => 0.25),
      duration: 3.0,
    };
  }

  const view = new DataView(
    wavBytes.buffer,
    wavBytes.byteOffset,
    wavBytes.byteLength
  );

  // Locate 'data' chunk in WAV header (standard 44 bytes, or scan safely)
  let sampleRate = view.getUint32(24, true) || 24000;
  let numChannels = view.getUint16(22, true) || 1;
  let bitsPerSample = view.getUint16(34, true) || 16;

  let offset = 12;
  let dataStart = 44;
  let dataSize = wavBytes.length - 44;

  while (offset + 8 <= wavBytes.length) {
    const id = String.fromCharCode(
      wavBytes[offset],
      wavBytes[offset + 1],
      wavBytes[offset + 2],
      wavBytes[offset + 3]
    );
    const size = view.getUint32(offset + 4, true);
    if (id === 'fmt ' && offset + 24 <= wavBytes.length) {
      numChannels = view.getUint16(offset + 10, true) || numChannels;
      sampleRate = view.getUint32(offset + 12, true) || sampleRate;
      bitsPerSample = view.getUint16(offset + 22, true) || bitsPerSample;
    } else if (id === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(size, wavBytes.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  const bytesPerSample = Math.max(1, bitsPerSample / 8);
  const totalSamples = Math.floor(dataSize / (bytesPerSample * numChannels));
  const duration = Number(Math.max(0.4, totalSamples / sampleRate).toFixed(2));

  const samplesPerBar = Math.max(1, Math.floor(totalSamples / barCount));
  const rawPeaks: number[] = [];

  for (let b = 0; b < barCount; b++) {
    const startSample = b * samplesPerBar;
    const endSample = Math.min(totalSamples, startSample + samplesPerBar);
    let maxAmp = 0;
    const step = Math.max(1, Math.floor((endSample - startSample) / 64));

    for (let s = startSample; s < endSample; s += step) {
      const bytePos = dataStart + s * bytesPerSample * numChannels;
      if (bytePos + 1 < wavBytes.length) {
        const val = Math.abs(view.getInt16(bytePos, true)) / 32768;
        if (val > maxAmp) maxAmp = val;
      }
    }
    rawPeaks.push(maxAmp);
  }

  const globalMax = Math.max(...rawPeaks, 0.08);
  const peaks = rawPeaks.map((p) => {
    const norm = Math.pow(p / globalMax, 0.72);
    return Math.max(0.12, Math.min(0.98, norm));
  });

  return { peaks, duration };
}

export function generateVoiceClip(
  modelOrId: VoiceModelRow | string,
  textInput: string,
  sideSalt = 'A'
): SynthesizedVoiceClip {
  const model: VoiceModelRow =
    typeof modelOrId === 'string'
      ? BASE_MODELS.find(
          (m) =>
            m.id === modelOrId ||
            m.name.toLowerCase().replace(/\s+/g, '-') === modelOrId.toLowerCase()
        ) ?? BASE_MODELS[0]
      : modelOrId;

  const cleanText = textInput.replace(/<[^>]+>|\[[^\]]+\]/g, '').trim();
  const charLen = Math.max(12, cleanText.length);
  const duration = Number(
    Math.min(5.2, Math.max(2.6, 2.1 + charLen * 0.025)).toFixed(2)
  );

  let hash = 2166136261;
  const seedStr = `${model.id}:${sideSalt}:${cleanText}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const seed = Math.abs(hash);

  const barCount = 52;
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i++) {
    const pos = i / (barCount - 1);
    const fadeEdge = Math.sin(pos * Math.PI);
    const syllable1 = Math.abs(Math.sin((pos * 7.5 + (seed % 17) * 0.2) * Math.PI));
    const syllable2 = Math.abs(Math.cos((pos * 13.0 + (seed % 23) * 0.3) * Math.PI));
    const pauseMask = i === 15 || i === 16 || i === 33 || i === 34 ? 0.22 : 1.0;
    const raw =
      (0.28 + 0.45 * syllable1 + 0.27 * syllable2) *
      (0.4 + 0.6 * fadeEdge) *
      pauseMask;
    peaks.push(Math.max(0.14, Math.min(0.98, raw)));
  }

  return {
    peaks,
    duration,
    seed,
    pitchBase: model.pitchBase ?? 185,
    warmth: model.warmth ?? 0.75,
    text: cleanText,
  };
}

export interface VoiceSynthesisOptions {
  style?: string | null;
  category?: string | null;
  lang?: 'km' | 'en' | 'mix';
  voiceName?: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
  avoidVoice?: string;
  avoidModelId?: string;
  multiCharacter?: boolean;
  characterVoices?: Array<{
    modelId?: string;
    voiceName?: 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';
    style?: string;
  }>;
}

export async function synthesizeRealVoiceClip(
  modelOrId: VoiceModelRow | string,
  textInput: string,
  sideSalt = 'A',
  options?: VoiceSynthesisOptions
): Promise<SynthesizedVoiceClip> {
  const requestedId = typeof modelOrId === 'string' ? modelOrId : modelOrId.id;
  const model: VoiceModelRow =
    typeof modelOrId === 'string'
      ? BASE_MODELS.find(
          (m) =>
            m.id === modelOrId ||
            m.name.toLowerCase().replace(/\s+/g, '-') === modelOrId.toLowerCase()
        ) ?? {
          ...BASE_MODELS[0],
          id: requestedId,
        }
      : modelOrId;

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: textInput,
      modelId: requestedId,
      voiceName: options?.voiceName ?? undefined,
      side: sideSalt,
      style: options?.style ?? undefined,
      category: options?.category ?? undefined,
      lang: options?.lang ?? undefined,
      avoidVoice: options?.avoidVoice,
      avoidModelId: options?.avoidModelId,
      multiCharacter: options?.multiCharacter,
      characterVoices: options?.characterVoices,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || typeof payload?.audioBase64 !== 'string' || !payload.audioBase64) {
    throw new Error(
      typeof payload?.error === 'string'
        ? payload.error
        : `TTS synthesis failed (HTTP ${res.status}). Ensure GEMINI_API_KEY is set in your server environment.`
    );
  }

  const audioBase64 = payload.audioBase64 as string;
  const mimeType = (payload.mimeType as string) || 'audio/wav';
  const wavBytes = base64ToUint8Array(audioBase64);
  const blob = new Blob([wavBytes.slice()], { type: mimeType });
  const audioUrl = URL.createObjectURL(blob);

  const { peaks, duration } = extractWavWaveform(wavBytes, 52);

  return {
    peaks,
    duration,
    seed: 0,
    pitchBase: model.pitchBase ?? 185,
    warmth: model.warmth ?? 0.75,
    text: textInput,
    style: options?.style ?? null,
    category: options?.category ?? null,
    lang: options?.lang,
    audioUrl,
    mimeType,
    voiceName: payload.voiceName,
    characterCast: Array.isArray(payload.characterCast)
      ? payload.characterCast
      : undefined,
  };
}

export function revokeVoiceClip(clip: SynthesizedVoiceClip | null): void {
  if (clip?.audioUrl) {
    try {
      URL.revokeObjectURL(clip.audioUrl);
    } catch {
      // ignore
    }
  }
}

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

class KhmerProsodySynthesizer {
  private sharedAudio: HTMLAudioElement | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private rafId: number | null = null;
  private onCompleteCb: (() => void) | null = null;
  private onProgressCb: ((progress: number) => void) | null = null;
  private unlocked = false;

  private getOrCreateSharedAudio(): HTMLAudioElement {
    if (!this.sharedAudio) {
      this.sharedAudio = new Audio();
      this.sharedAudio.preload = 'auto';
    }
    return this.sharedAudio;
  }

  /**
   * Call synchronously inside a click/key event handler before awaiting network synthesis
   * so the browser unlocks audio playback across async fetch calls in iframes.
   */
  public unlock(): void {
    if (typeof window === 'undefined') return;
    const audio = this.getOrCreateSharedAudio();
    if (this.unlocked && !audio.paused) return;
    try {
      audio.src = SILENT_WAV_DATA_URI;
      audio.volume = 0.01;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (audio.src === SILENT_WAV_DATA_URI) {
            audio.pause();
            audio.currentTime = 0;
          }
          audio.volume = 1.0;
          this.unlocked = true;
        }).catch(() => {
          audio.volume = 1.0;
        });
      } else {
        audio.volume = 1.0;
      }
    } catch {
      audio.volume = 1.0;
    }
  }

  public pause(): number {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        const dur =
          Number.isFinite(this.audioEl.duration) && this.audioEl.duration > 0
            ? this.audioEl.duration
            : 0;
        return dur > 0
          ? Math.min(1, Math.max(0, this.audioEl.currentTime / dur))
          : 0;
      } catch {
        // ignore
      }
    }
    return 0;
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
        this.audioEl.onended = null;
        this.audioEl.onerror = null;
        this.audioEl.onloadedmetadata = null;
      } catch {
        // ignore
      }
      this.audioEl = null;
      this.currentUrl = null;
    }
    this.onCompleteCb = null;
    this.onProgressCb = null;
  }

  public seek(fraction: number, clip: SynthesizedVoiceClip): void {
    const safeFrac = Math.max(0, Math.min(1, fraction));
    if (
      this.audioEl &&
      this.currentUrl === clip.audioUrl &&
      Number.isFinite(this.audioEl.duration) &&
      this.audioEl.duration > 0
    ) {
      this.audioEl.currentTime = Math.max(
        0,
        Math.min(Math.max(0, this.audioEl.duration - 0.02), safeFrac * this.audioEl.duration)
      );
      this.onProgressCb?.(safeFrac);
    }
  }

  public play(
    clip: SynthesizedVoiceClip,
    onProgress?: (progress: number) => void,
    onComplete?: () => void,
    options?: {
      playbackRate?: number;
      startFraction?: number;
      resumeIfSameClip?: boolean;
      onAutoplayBlocked?: () => void;
    }
  ): void {
    if (!clip.audioUrl) {
      this.stop();
      onProgress?.(0);
      onComplete?.();
      return;
    }

    const canResumeInPlace =
      options?.resumeIfSameClip &&
      this.audioEl &&
      this.currentUrl === clip.audioUrl &&
      !this.audioEl.ended;

    if (canResumeInPlace && this.audioEl) {
      const audio = this.audioEl;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      audio.volume = 1.0;
      audio.playbackRate = options?.playbackRate ?? 1.0;
      this.onProgressCb = onProgress ?? null;
      this.onCompleteCb = onComplete ?? null;

      const tick = () => {
        if (!this.audioEl || this.audioEl !== audio) return;
        const dur =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : clip.duration;
        if (dur > 0) {
          this.onProgressCb?.(Math.min(1, audio.currentTime / dur));
        }
        if (!audio.paused && !audio.ended) {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      audio.onended = () => {
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        const done = this.onCompleteCb;
        this.onProgressCb?.(1);
        this.audioEl = null;
        this.currentUrl = null;
        this.onCompleteCb = null;
        this.onProgressCb = null;
        done?.();
      };

      audio.play().then(
        () => {
          this.rafId = requestAnimationFrame(tick);
        },
        () => {
          this.stop();
          options?.onAutoplayBlocked?.();
        }
      );
      return;
    }

    this.stop();

    const audio = this.getOrCreateSharedAudio();
    audio.volume = 1.0;
    audio.src = clip.audioUrl;
    audio.playbackRate = options?.playbackRate ?? 1.0;
    this.audioEl = audio;
    this.currentUrl = clip.audioUrl;
    this.onProgressCb = onProgress ?? null;
    this.onCompleteCb = onComplete ?? null;

    const targetFrac =
      options?.startFraction !== undefined &&
      options.startFraction > 0 &&
      options.startFraction <= 0.995
        ? options.startFraction
        : 0;
    let seekApplied = targetFrac === 0;

    const applyInitialSeek = () => {
      if (
        !seekApplied &&
        Number.isFinite(audio.duration) &&
        audio.duration > 0
      ) {
        audio.currentTime = Math.max(
          0,
          Math.min(Math.max(0, audio.duration - 0.02), targetFrac * audio.duration)
        );
        seekApplied = true;
      }
    };

    const tick = () => {
      if (!this.audioEl || this.audioEl !== audio) return;
      applyInitialSeek();
      const dur =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : clip.duration;
      if (dur > 0 && seekApplied) {
        this.onProgressCb?.(Math.min(1, audio.currentTime / dur));
      }
      if (!audio.paused && !audio.ended) {
        this.rafId = requestAnimationFrame(tick);
      }
    };

    audio.onloadedmetadata = () => {
      applyInitialSeek();
    };

    audio.onended = () => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const done = this.onCompleteCb;
      this.onProgressCb?.(1);
      this.audioEl = null;
      this.currentUrl = null;
      this.onCompleteCb = null;
      this.onProgressCb = null;
      done?.();
    };

    audio.play().then(
      () => {
        this.unlocked = true;
        applyInitialSeek();
        this.rafId = requestAnimationFrame(tick);
      },
      () => {
        // Do NOT call onComplete when autoplay is blocked so progress stays at 0
        // and user is prompted to tap the Play button.
        this.stop();
        options?.onAutoplayBlocked?.();
      }
    );
  }
}

export const voiceSynth = new KhmerProsodySynthesizer();
