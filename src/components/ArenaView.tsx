import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  VOICE_MODELS,
  KHMER_SENTENCES,
  POSITIVE_REASONS,
  ISSUE_REASONS,
  VoiceModel,
  KhmerSentence,
  PromptCategory,
} from '../data/moniData';
import { VoiceLogo } from './Icons';
import {
  synthesizeRealVoiceClip,
  revokeVoiceClip,
  voiceSynth,
  VoiceAudioClip,
} from '../utils/audioEngine';
import {
  SystemVoiceEntry,
  getAllSystemVoices,
  getVoicesGroupedByLanguage,
  subscribeToVoiceLibrary,
} from '../utils/voiceLibrary';

interface ArenaViewProps {
  lang: 'km' | 'en';
  onVoteRecorded: (winnerId: string, loserId: string, isTie?: boolean) => void;
  onShowToast: (msg: string) => void;
}

// Formats Khmer/English sentence tags like [laughs] and <whisper>...</whisper> just like moni.cam's tL/tN
export const FormattedKhmerText: React.FC<{ text: string }> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  const regex = /(\[[a-zA-Z_-]+\])|(<([a-zA-Z_-]+)>([\s\S]*?)<\/\3>)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    if (match[1]) {
      parts.push(
        <span
          key={key++}
          className="inline-block font-mono text-[0.72em] font-medium text-accent-ink bg-accent-soft rounded-md px-1.5 py-0.5 mx-0.5 align-baseline leading-none"
        >
          {match[1]}
        </span>
      );
    } else if (match[2]) {
      const tag = match[3];
      const inner = match[4];
      parts.push(
        <span key={key++} className="inline">
          <span className="inline-block font-mono text-[0.68em] font-medium text-accent-ink bg-accent-soft rounded-l-md px-1.5 py-0.5 ml-0.5 align-baseline leading-none">
            {tag}:
          </span>
          <span className="underline decoration-accent/55 decoration-dotted underline-offset-4 px-1">
            {inner}
          </span>
        </span>
      );
    }
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return <>{parts}</>;
};

export function extractSentenceInfo(
  rawText: string,
  baseSentence?: KhmerSentence | null
): KhmerSentence {
  const trimmed = rawText.trim();
  const matchedPreset =
    (baseSentence && baseSentence.text.trim() === trimmed ? baseSentence : null) ??
    KHMER_SENTENCES.find((s) => s.text.trim() === trimmed) ??
    null;

  if (matchedPreset) {
    return matchedPreset;
  }

  const hasKm = /[\u1780-\u17FF]/.test(trimmed);
  const hasEn = /[A-Za-z]/.test(trimmed);
  const lang: 'km' | 'en' | 'mix' =
    hasKm && hasEn ? 'mix' : hasKm ? 'km' : 'en';

  const hasWhisper = /<whisper>[\s\S]*?<\/whisper>|\[whisper(?:s|ing)?\]/i.test(trimmed);
  const hasLaugh =
    /\[laughs?\]|\[laughing\]|\[haha+\]|\[chuckles?\]|\[giggles?\]|<laugh>/i.test(
      trimmed
    );
  const hasSigh = /\[sighs?\]|<breath>/i.test(trimmed);
  const hasGasp = /\[gasps?\]|\[surprised\]|\[amazed\]|<gasp>/i.test(trimmed);
  const hasCry = /\[(?:cries|crying|sobs?)\]|\[sad(?:ly)?\]/i.test(trimmed);
  const hasExcited = /\[(?:excited|excitedly|happy|joyful)\]/i.test(trimmed);
  const hasAngry = /\[(?:angry|frustrated)\]/i.test(trimmed);
  const hasAnyTag =
    hasWhisper ||
    hasLaugh ||
    hasSigh ||
    hasGasp ||
    hasCry ||
    hasExcited ||
    hasAngry ||
    /\[[a-zA-Z_-]+\]|<([a-zA-Z_-]+)>[\s\S]*?<\/\1>/.test(trimmed);

  const hasExclamation = /[!！]/.test(trimmed);
  const hasQuestion = /[?？]/.test(trimmed);
  const hasNumbersOrAcronyms = /[0-9០-៩]|[$%៛]|\b[A-Z]{2,}\b/.test(trimmed);
  const sentenceCount =
    (trimmed.match(/[។៕.!?]+/g) || []).length ||
    trimmed.split(/\r?\n+/).filter(Boolean).length ||
    1;
  const isParagraphOrNarration =
    trimmed.includes('\n') || trimmed.length > 135 || sentenceCount >= 2;

  let category: PromptCategory = 'conversational';
  if (hasAnyTag) {
    category = 'expressive';
  } else if (hasNumbersOrAcronyms && !isParagraphOrNarration) {
    category = 'hard';
  } else if (isParagraphOrNarration) {
    category = 'narration';
  }

  const styleParts: string[] = [];
  if (hasWhisper) styleParts.push('intimate, soft, breathy whisper');
  if (hasLaugh)
    styleParts.push(
      'real emotional voice with genuine natural laughter, warm amusement, and smiling vocal inflection'
    );
  if (hasSigh)
    styleParts.push('heartfelt audible sigh with reflective emotional warmth');
  if (hasGasp)
    styleParts.push('genuine surprised gasp with animated emotional energy');
  if (hasCry)
    styleParts.push('tender, deeply moved emotional voice with soft warmth');
  if (hasExcited)
    styleParts.push('bright, joyful, enthusiastic emotional inflection');
  if (hasAngry)
    styleParts.push('intense, passionate emotional emphasis');
  if (styleParts.length === 0) {
    if (hasAnyTag) {
      styleParts.push('rich, lifelike emotional voice acting');
    } else if (isParagraphOrNarration) {
      styleParts.push('narration, cohesive multi-sentence flow');
    } else if (hasExclamation) {
      styleParts.push('enthusiastic, expressive');
    } else if (hasQuestion) {
      styleParts.push('inquisitive, natural');
    } else {
      styleParts.push('warm, conversational');
    }
  }
  if (hasNumbersOrAcronyms) {
    styleParts.push('clear number & term articulation');
  }

  const question: KhmerSentence['question'] =
    category === 'expressive'
      ? 'style'
      : category === 'hard' || category === 'narration'
      ? 'pron'
      : 'natural';

  return {
    id: `custom-${Date.now()}`,
    text: trimmed,
    sentence: trimmed,
    lang,
    category,
    style: styleParts.join(', '),
    question,
    exp: category === 'expressive',
  };
}

interface WaveformPlayerProps {
  clip: VoiceAudioClip | null;
  canSynthesizeOnPlay?: boolean;
  isPlaying: boolean;
  progress: number;
  nudgePlay?: boolean;
  onTogglePlay: () => void;
  onSeek: (fraction: number, commit?: boolean) => void;
  lang: 'km' | 'en';
}

function formatAudioSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const WaveformPlayer: React.FC<WaveformPlayerProps> = ({
  clip,
  canSynthesizeOnPlay = false,
  isPlaying,
  progress,
  nudgePlay,
  onTogglePlay,
  onSeek,
  lang,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverFrac, setHoverFrac] = useState<number | null>(null);

  const getFractionFromClientX = (clientX: number): number => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!clip) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }
    isDraggingRef.current = true;
    setIsDragging(true);
    const frac = getFractionFromClientX(e.clientX);
    setHoverFrac(frac);
    onSeek(frac, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!clip) return;
    const frac = getFractionFromClientX(e.clientX);
    setHoverFrac(frac);
    if (isDraggingRef.current) {
      onSeek(frac, false);
    }
  };

  const finishScrub = (e: React.PointerEvent<HTMLDivElement>, commit: boolean) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (commit && clip) {
      const frac = getFractionFromClientX(e.clientX);
      onSeek(frac, true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!clip) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      const step = e.key === 'ArrowRight' ? 0.05 : -0.05;
      const nextFrac = Math.max(0, Math.min(1, progress + step));
      onSeek(nextFrac, true);
    }
  };

  const peaks = clip?.peaks ?? Array.from({ length: 52 }, () => 0.12);
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const activePreviewFrac = isDragging ? clampedProgress : hoverFrac;

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onTogglePlay}
        disabled={!clip && !canSynthesizeOnPlay}
        aria-label={
          isPlaying
            ? lang === 'km'
              ? 'ផ្អាក'
              : 'Pause'
            : progress > 0.01 && progress < 0.98
            ? lang === 'km'
              ? 'បន្ត'
              : 'Continue'
            : lang === 'km'
            ? 'ចាក់'
            : 'Play'
        }
        title={
          isPlaying
            ? lang === 'km'
              ? 'ផ្អាក'
              : 'Pause'
            : progress > 0.01 && progress < 0.98
            ? lang === 'km'
              ? 'បន្តស្ដាប់'
              : 'Continue'
            : lang === 'km'
            ? 'ចាក់'
            : 'Play'
        }
        className={`relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
          nudgePlay && !isPlaying
            ? 'bg-accent text-on-accent shadow-[0_0_0_6px_rgba(48,209,88,0.18)] animate-pulse'
            : 'bg-ink text-surface hover:opacity-85'
        }`}
      >
        {isPlaying ? (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <rect x="2" y="1.5" width="3" height="9" rx="0.8" />
            <rect x="7" y="1.5" width="3" height="9" rx="0.8" />
          </svg>
        ) : (
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="currentColor"
            className="translate-x-[0.5px]"
          >
            <path d="M2.5 1.8a.7.7 0 0 1 1.07-.6l6.7 4.2a.7.7 0 0 1 0 1.2l-6.7 4.2a.7.7 0 0 1-1.07-.6V1.8Z" />
          </svg>
        )}
      </button>

      <div
        ref={containerRef}
        role="slider"
        tabIndex={clip ? 0 : -1}
        aria-label={lang === 'km' ? 'ទីតាំងសំឡេង (អូសដើម្បីប្ដូរទីតាំង)' : 'Audio position (drag or click to move)'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clampedProgress * 100)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishScrub(e, true)}
        onPointerCancel={(e) => finishScrub(e, false)}
        onPointerLeave={() => {
          if (!isDraggingRef.current) setHoverFrac(null);
        }}
        onKeyDown={handleKeyDown}
        title={
          clip
            ? lang === 'km'
              ? 'ចុច ឬអូសដើម្បីផ្លាស់ទីសំឡេងទៅកន្លែងដែលអ្នកចង់បាន'
              : 'Click or drag anywhere to move audio position'
            : undefined
        }
        className={`relative flex-1 min-w-0 h-9 flex items-center justify-between gap-[2px] select-none touch-none py-1 group ${
          clip ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      >
        {peaks.map((peak, idx) => {
          const barFrac = idx / peaks.length;
          const isPlayed = clampedProgress > barFrac;
          const isHoverAhead =
            hoverFrac !== null && !isPlayed && hoverFrac > barFrac;
          const heightPx = Math.max(4, Math.round(peak * 30));
          return (
            <div
              key={idx}
              className="flex-1 rounded-full transition-colors duration-75"
              style={{
                height: `${heightPx}px`,
                minWidth: '2px',
                backgroundColor: isPlayed
                  ? 'var(--color-wave)'
                  : isHoverAhead
                  ? 'var(--color-ink-3)'
                  : 'var(--color-ink-4)',
              }}
            />
          );
        })}

        {clip && (clampedProgress > 0 || isPlaying || isDragging) && (
          <div
            className="pointer-events-none absolute top-0.5 bottom-0.5 w-[2px] bg-ink rounded-full"
            style={{ left: `calc(${clampedProgress * 100}% - 1px)` }}
          >
            <span
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 left-1/2 rounded-full bg-ink border-2 border-surface shadow-xs transition-transform ${
                isDragging ? 'w-3.5 h-3.5 scale-110' : 'w-2.5 h-2.5 group-hover:scale-125'
              }`}
            />
          </div>
        )}

        {clip && activePreviewFrac !== null && (
          <span
            className="pointer-events-none absolute -top-5 -translate-x-1/2 px-1.5 py-0.5 rounded bg-ink text-surface text-[10px] font-mono tabular-nums whitespace-nowrap shadow-xs z-10"
            style={{
              left: `${Math.max(8, Math.min(92, activePreviewFrac * 100))}%`,
            }}
          >
            {formatAudioSeconds(activePreviewFrac * clip.duration)} /{' '}
            {formatAudioSeconds(clip.duration)}
          </span>
        )}
      </div>
    </div>
  );
};

type ScriptGenreType =
  | 'conversational'
  | 'emotional'
  | 'news'
  | 'storytelling'
  | 'movie';

type StoryLengthMode = 'short' | 'long';

const SCRIPT_TYPE_PROFILES: Record<
  ScriptGenreType,
  {
    id: ScriptGenreType;
    labelKm: string;
    labelEn: string;
    guidance: string;
    styleHint: string;
    category: PromptCategory;
  }
> = {
  conversational: {
    id: 'conversational',
    labelKm: 'ការសន្ទនា',
    labelEn: 'Conversation',
    guidance:
      'Write a natural, friendly everyday conversation with spontaneous rhythm and 1 genuine cue like [laughs] or [chuckles].',
    styleHint: 'natural, relaxed everyday conversational tone',
    category: 'conversational',
  },
  emotional: {
    id: 'emotional',
    labelKm: 'មនោសញ្ចេតនា',
    labelEn: 'Emotional',
    guidance:
      'Write a deeply heartfelt, tender, sentimental or romantic spoken passage expressing genuine warmth, gratitude, nostalgia, or longing with a subtle cue like [sighs] or [chuckles].',
    styleHint: 'deeply heartfelt, tender, sentimental emotional vocal tone',
    category: 'expressive',
  },
  news: {
    id: 'news',
    labelKm: 'ព័ត៌មាន',
    labelEn: 'News',
    guidance:
      'Write a credible, factual, up-to-date TV or radio broadcast news bulletin based on real current events. Clear anchor delivery with no casual laughter cues.',
    styleHint: 'crisp, authoritative broadcast news anchor delivery',
    category: 'narration',
  },
  storytelling: {
    id: 'storytelling',
    labelKm: 'និទានរឿង (២–៣ តួអង្គ)',
    labelEn: 'Storytelling (2–3 chars)',
    guidance:
      'Start Line 1 with ONLY the short story title ("ចំណងជើងនៃរឿងនិទាន៖ ..." or "Story Title: ...") with NO narrator summary paragraph, followed by 2 to 3 distinct named characters speaking directly.',
    styleHint: 'dramatic story announcement for the title, followed by vivid multi-character storytelling voices',
    category: 'narration',
  },
  movie: {
    id: 'movie',
    labelKm: 'រឿងកុន (២–៣ តួអង្គ)',
    labelEn: 'Story Movie (2–3 chars)',
    guidance:
      'Start Line 1 with ONLY the short story/movie title ("ចំណងជើងនៃរឿងនិទាន៖ ..." or "Story Title: ...") with NO narrator summary paragraph, followed by 2 to 3 clearly named characters speaking dramatic dialogue with cues like [sighs] or [gasps].',
    styleHint: 'cinematic story announcement for the title, followed by dramatic character dialogue voices',
    category: 'expressive',
  },
};

function extractDetectedCharacters(text: string): string[] {
  const speakers: string[] = [];
  const seen = new Set<string>();
  const lines = text.split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const match = line.match(/^([^\n:៖]{1,30}?)\s*[:៖]\s*(.+)$/);
    if (!match) continue;
    const rawName = match[1].trim();
    const lower = rawName.toLowerCase();
    if (
      !rawName ||
      lower === 'http' ||
      lower === 'https' ||
      /^\d+$/.test(rawName) ||
      seen.has(lower)
    ) {
      continue;
    }
    seen.add(lower);
    speakers.push(rawName);
  }
  return speakers;
}

type HumanDeliveryMode = 'real-human' | 'warm-intimate' | 'lively-chat';

const HUMAN_DELIVERY_MODES: Record<
  HumanDeliveryMode,
  {
    id: HumanDeliveryMode;
    km: string;
    en: string;
    prompt: string;
  }
> = {
  'real-human': {
    id: 'real-human',
    km: 'សំឡេងមនុស្សពិត',
    en: 'Real Human',
    prompt:
      'Speak every word completely with crystal-clear pronunciation, natural human warmth, organic phrasing at punctuation, and full sentence meaning without rushing or dropping endings',
  },
  'warm-intimate': {
    id: 'warm-intimate',
    km: 'ស្និទ្ធស្នាល កក់ក្ដៅ',
    en: 'Warm & Intimate',
    prompt:
      'Speak warmly close to the microphone like a trusted friend—clear word-for-word articulation, tender heartfelt clarity, and unhurried full-meaning phrasing',
  },
  'lively-chat': {
    id: 'lively-chat',
    km: 'រស់រវើក ធម្មជាតិ',
    en: 'Lively & Natural',
    prompt:
      'Speak with spontaneous everyday energy, warm smiling tone, lively human inflection, clear words, and natural conversational rhythm',
  },
};

export const ArenaView: React.FC<ArenaViewProps> = ({
  lang,
  onVoteRecorded,
  onShowToast,
}) => {
  const isKm = lang === 'km';
  const [phase, setPhase] = useState<'idle' | 'generating' | 'listen' | 'revealed'>('idle');
  const [autoMode, setAutoMode] = useState<boolean>(false);
  const [promptLang, setPromptLang] = useState<'all' | 'km' | 'en'>('all');
  const [customMode, setCustomMode] = useState<boolean>(true);
  const [customText, setCustomText] = useState<string>(KHMER_SENTENCES[0].text);
  const [activeSentence, setActiveSentence] = useState<KhmerSentence>(KHMER_SENTENCES[0]);
  const [allVoices, setAllVoices] = useState<SystemVoiceEntry[]>(() =>
    getAllSystemVoices()
  );
  const [selectedVoiceAId, setSelectedVoiceAId] = useState<string>('kiri-kunthea');
  const [selectedVoiceBId, setSelectedVoiceBId] = useState<string>('kiri-vannak');
  const [selectedStoryVoice2Id, setSelectedStoryVoice2Id] = useState<string>('kiri-vannak');
  const [selectedStoryVoice3Id, setSelectedStoryVoice3Id] = useState<string>('kiri-nita');
  const [pair, setPair] = useState<[VoiceModel, VoiceModel]>(() => {
    const voices = getAllSystemVoices();
    const vA = voices.find((v) => v.id === 'kiri-kunthea');
    const vB = voices.find((v) => v.id === 'kiri-vannak');
    return [
      vA
        ? { ...VOICE_MODELS[0], id: vA.id, name: vA.name, provider: `${vA.language} · VocalAI` }
        : VOICE_MODELS[0],
      vB
        ? { ...VOICE_MODELS[2], id: vB.id, name: vB.name, provider: `${vB.language} · VocalAI` }
        : VOICE_MODELS[2],
    ];
  });
  const [humanModeA, setHumanModeA] = useState<HumanDeliveryMode>('real-human');
  const [humanModeB, setHumanModeB] = useState<HumanDeliveryMode>('real-human');
  const [clips, setClips] = useState<[VoiceAudioClip | null, VoiceAudioClip | null]>([
    null,
    null,
  ]);
  const [synthError, setSynthError] = useState<string | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [voicesDirty, setVoicesDirty] = useState<boolean>(false);
  const [scriptType, setScriptType] = useState<ScriptGenreType>('conversational');
  const [storyLength, setStoryLength] = useState<StoryLengthMode>('short');
  const [scriptTopic, setScriptTopic] = useState<string>('');
  const [scriptSources, setScriptSources] = useState<{ uri: string; title: string }[]>([]);
  const scriptTypeSelectRef = useRef<HTMLSelectElement | null>(null);

  const [playingSide, setPlayingSide] = useState<'A' | 'B' | null>(null);
  const [progressA, setProgressA] = useState<number>(0);
  const [progressB, setProgressB] = useState<number>(0);
  const [heardA, setHeardA] = useState<boolean>(false);
  const [heardB, setHeardB] = useState<boolean>(false);
  const [nudgeSide, setNudgeSide] = useState<'A' | 'B' | null>(null);

  const [choice, setChoice] = useState<'A' | 'B' | 'tie' | null>(null);
  const [eloDelta, setEloDelta] = useState<[number, number]>([0, 0]);

  // Post-vote feedback state
  const [feedbackOpen, setFeedbackOpen] = useState<boolean>(false);
  const [feedbackSent, setFeedbackSent] = useState<boolean>(false);
  const [positiveTags, setPositiveTags] = useState<string[]>([]);
  const [issueTags, setIssueTags] = useState<string[]>([]);
  const [feedbackNote, setFeedbackNote] = useState<string>('');

  const autoTimerRef = useRef<number | null>(null);
  const sentenceIndexRef = useRef<number>(-1);
  const requestSeqRef = useRef<number>(0);
  const clipsRef = useRef<[VoiceAudioClip | null, VoiceAudioClip | null]>([null, null]);

  useEffect(() => {
    clipsRef.current = clips;
  }, [clips]);

  const clearAutoTimer = () => {
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  };

  // Pick two distinct models weighted toward realistic arena matchups
  const pickRandomPair = useCallback((): [VoiceModel, VoiceModel] => {
    const pool = [...VOICE_MODELS];
    const idxA = Math.floor(Math.random() * pool.length);
    const modelA = pool[idxA];
    pool.splice(idxA, 1);
    const idxB = Math.floor(Math.random() * pool.length);
    const modelB = pool[idxB];
    return [modelA, modelB];
  }, []);

  const stopAudio = useCallback(() => {
    voiceSynth.stop();
    setPlayingSide(null);
  }, []);

  useEffect(() => {
    const unsub = subscribeToVoiceLibrary(() => {
      setAllVoices(getAllSystemVoices());
    });
    return () => {
      unsub();
      voiceSynth.stop();
      clearAutoTimer();
      revokeVoiceClip(clipsRef.current[0]);
      revokeVoiceClip(clipsRef.current[1]);
    };
  }, []);

  const resolveVoiceModelForSide = useCallback(
    (selectedId: string, fallbackModel: VoiceModel): {
      model: VoiceModel;
      sysVoice: SystemVoiceEntry | null;
    } => {
      if (selectedId === 'auto') {
        return { model: fallbackModel, sysVoice: null };
      }
      const sysVoice = allVoices.find((v) => v.id === selectedId) ?? null;
      if (!sysVoice) {
        return { model: fallbackModel, sysVoice: null };
      }
      const matchedArenaModel = VOICE_MODELS.find((m) => m.id === sysVoice.id);
      if (matchedArenaModel) {
        return { model: matchedArenaModel, sysVoice };
      }
      return {
        model: {
          ...fallbackModel,
          id: sysVoice.id,
          name: sysVoice.name,
          provider: `${sysVoice.language} · VocalAI`,
        },
        sysVoice,
      };
    },
    [allVoices]
  );

  const playClip = useCallback(
    (
      side: 'A' | 'B',
      clipToPlay?: VoiceAudioClip | null,
      chainToB = false,
      startFraction?: number
    ) => {
      const targetClip = clipToPlay ?? (side === 'A' ? clips[0] : clips[1]);
      if (!targetClip) return;

      if (playingSide === side && startFraction === undefined) {
        const pausedFrac = voiceSynth.pause();
        if (side === 'A') {
          setProgressA((prev) => (pausedFrac > 0 ? pausedFrac : prev));
        } else {
          setProgressB((prev) => (pausedFrac > 0 ? pausedFrac : prev));
        }
        setPlayingSide(null);
        return;
      }

      const currentProg = side === 'A' ? progressA : progressB;
      const effectiveStart =
        startFraction !== undefined
          ? startFraction
          : currentProg > 0.01 && currentProg < 0.98
          ? currentProg
          : 0;

      setNudgeSide(null);
      setPlayingSide(side);
      if (side === 'A') setProgressA(effectiveStart);
      else setProgressB(effectiveStart);

      voiceSynth.play(
        targetClip,
        (prog) => {
          if (side === 'A') {
            setProgressA(prog);
            if (prog > 0.25) setHeardA(true);
          } else {
            setProgressB(prog);
            if (prog > 0.25) setHeardB(true);
          }
        },
        () => {
          if (side === 'A') {
            setProgressA(1);
            setHeardA(true);
          } else {
            setProgressB(1);
            setHeardB(true);
          }
          setPlayingSide(null);
        },
        {
          startFraction: effectiveStart,
          resumeIfSameClip: startFraction === undefined && effectiveStart > 0,
        }
      );
    },
    [clips, playingSide, progressA, progressB]
  );

  const pickNextSentence = useCallback(
    (langFilter: 'all' | 'km' | 'en' = promptLang): KhmerSentence => {
      const filtered =
        langFilter === 'km'
          ? KHMER_SENTENCES.filter((s) => s.lang === 'km' || s.lang === 'mix')
          : langFilter === 'en'
          ? KHMER_SENTENCES.filter((s) => s.lang === 'en')
          : KHMER_SENTENCES;
      const list = filtered.length > 0 ? filtered : KHMER_SENTENCES;
      sentenceIndexRef.current = (sentenceIndexRef.current + 1) % list.length;
      return list[sentenceIndexRef.current];
    },
    [promptLang]
  );

  const startRound = useCallback(
    async (overrideText?: string, forceNextSample = false) => {
      clearAutoTimer();
      stopAudio();
      voiceSynth.unlock();
      setSynthError(null);
      setVoicesDirty(false);

      revokeVoiceClip(clipsRef.current[0]);
      revokeVoiceClip(clipsRef.current[1]);
      setClips([null, null]);

      const prevCustomMode = customMode;
      let sentence: KhmerSentence;
      const trimmed =
        overrideText !== undefined ? overrideText.trim().slice(0, 3000) : '';
      if (!forceNextSample && trimmed.length >= 2) {
        sentence = extractSentenceInfo(trimmed, activeSentence);
        setCustomText(trimmed);
        setCustomMode(false);
      } else {
        sentence = pickNextSentence();
        setCustomText(sentence.text);
        setCustomMode(false);
      }

      const randomPair = pickRandomPair();
      const resolvedA = resolveVoiceModelForSide(selectedVoiceAId, randomPair[0]);
      const resolvedB = resolveVoiceModelForSide(selectedVoiceBId, randomPair[1]);
      const newPair: [VoiceModel, VoiceModel] = [resolvedA.model, resolvedB.model];
      const seqId = ++requestSeqRef.current;

      setActiveSentence(sentence);
      setPair(newPair);
      setPhase('generating');
      setChoice(null);
      setHeardA(false);
      setHeardB(false);
      setProgressA(0);
      setProgressB(0);
      setNudgeSide(null);
      setFeedbackOpen(false);
      setFeedbackSent(false);
      setPositiveTags([]);
      setIssueTags([]);
      setFeedbackNote('');

      const deliveryA = HUMAN_DELIVERY_MODES[humanModeA].prompt;
      const deliveryB = HUMAN_DELIVERY_MODES[humanModeB].prompt;
      const styleA = [resolvedA.sysVoice?.stylePrompt, deliveryA, sentence.style]
        .filter(Boolean)
        .join('. ');
      const styleB = [resolvedB.sysVoice?.stylePrompt, deliveryB, sentence.style]
        .filter(Boolean)
        .join('. ');
      const detectedChars = extractDetectedCharacters(sentence.text);
      const isMultiCharStory =
        scriptType === 'storytelling' ||
        scriptType === 'movie' ||
        detectedChars.length >= 2;

      const resolvedV2 = resolveVoiceModelForSide(selectedStoryVoice2Id, randomPair[1]);
      const resolvedV3 = resolveVoiceModelForSide(selectedStoryVoice3Id, randomPair[0]);
      const characterVoices = isMultiCharStory
        ? [
            {
              modelId: newPair[0].id,
              voiceName: resolvedA.sysVoice?.voiceName,
              style: resolvedA.sysVoice?.stylePrompt || styleA || undefined,
            },
            selectedStoryVoice2Id !== 'auto'
              ? {
                  modelId: resolvedV2.model.id,
                  voiceName: resolvedV2.sysVoice?.voiceName,
                  style: resolvedV2.sysVoice?.stylePrompt,
                }
              : {},
            selectedStoryVoice3Id !== 'auto'
              ? {
                  modelId: resolvedV3.model.id,
                  voiceName: resolvedV3.sysVoice?.voiceName,
                  style: resolvedV3.sysVoice?.stylePrompt,
                }
              : {},
          ]
        : undefined;

      try {
        const clipA = await synthesizeRealVoiceClip(newPair[0].id, sentence.text, 'A', {
          voiceName: resolvedA.sysVoice?.voiceName,
          style: styleA || sentence.style,
          category: sentence.category,
          lang: sentence.lang,
          multiCharacter: isMultiCharStory,
          characterVoices,
        });
        if (requestSeqRef.current !== seqId) {
          revokeVoiceClip(clipA);
          return;
        }

        setClips([clipA, null]);
        setPhase('listen');

        // Auto-start playback of the synthesized voice
        window.setTimeout(() => {
          if (requestSeqRef.current !== seqId) return;
          setPlayingSide('A');
          voiceSynth.play(
            clipA,
            (pA) => {
              setProgressA(pA);
              if (pA > 0.25) setHeardA(true);
            },
            () => {
              setProgressA(1);
              setHeardA(true);
              setPlayingSide(null);
            },
            {
              onAutoplayBlocked: () => {
                setPlayingSide(null);
                setNudgeSide('A');
              },
            }
          );
        }, 80);
      } catch (err: unknown) {
        if (requestSeqRef.current !== seqId) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to synthesize speech audio.';
        setSynthError(message);
        if (prevCustomMode || trimmed.length >= 2) {
          setCustomMode(true);
        }
        setPhase('idle');
        onShowToast(message);
      }
    },
    [
      activeSentence,
      customMode,
      pickNextSentence,
      pickRandomPair,
      resolveVoiceModelForSide,
      selectedVoiceAId,
      selectedVoiceBId,
      selectedStoryVoice2Id,
      selectedStoryVoice3Id,
      humanModeA,
      humanModeB,
      scriptType,
      stopAudio,
      onShowToast,
    ]
  );

  const handleGenerateScript = useCallback(async () => {
    if (isGeneratingScript) return;
    const rawSelectVal = scriptTypeSelectRef.current?.value;
    const activeType: ScriptGenreType =
      rawSelectVal === 'conversational' ||
      rawSelectVal === 'emotional' ||
      rawSelectVal === 'news' ||
      rawSelectVal === 'storytelling' ||
      rawSelectVal === 'movie'
        ? rawSelectVal
        : scriptType;
    if (activeType !== scriptType) {
      setScriptType(activeType);
    }
    const typeProfile = SCRIPT_TYPE_PROFILES[activeType];

    setIsGeneratingScript(true);
    setSynthError(null);
    setScriptSources([]);
    setVoicesDirty(false);
    requestSeqRef.current++;
    stopAudio();
    clearAutoTimer();
    revokeVoiceClip(clipsRef.current[0]);
    revokeVoiceClip(clipsRef.current[1]);
    setClips([null, null]);
    setProgressA(0);
    setProgressB(0);
    setHeardA(false);
    setHeardB(false);
    setCustomMode(true);
    setPhase('idle');

    const applyFinalScript = (
      nextScriptRaw: string,
      rawSources: unknown
    ) => {
      const nextScript = nextScriptRaw.trim();
      const sources: { uri: string; title: string }[] = Array.isArray(rawSources)
        ? rawSources.filter(
            (s: unknown): s is { uri: string; title: string } =>
              Boolean(
                s &&
                  typeof (s as { uri?: unknown }).uri === 'string' &&
                  typeof (s as { title?: unknown }).title === 'string'
              )
          )
        : [];
      setScriptSources(sources);

      const baseInfo = extractSentenceInfo(nextScript);
      const info: KhmerSentence = {
        ...baseInfo,
        category: typeProfile.category,
        style: baseInfo.style
          ? `${baseInfo.style}, ${typeProfile.styleHint}`
          : typeProfile.styleHint,
      };
      setCustomText(nextScript);
      setActiveSentence(info);
      setCustomMode(true);
      setPhase('idle');
      onShowToast(
        isKm
          ? `បានបង្កើតស្គ្រីប «${typeProfile.labelKm}» រួចរាល់ — ចុច ចាប់ផ្ដើម ដើម្បីស្ដាប់!`
          : `${typeProfile.labelEn} script generated — click Start to hear voices speak it!`
      );
    };

    try {
      const res = await fetch('/api/script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang: promptLang,
          uiLang: lang,
          currentText: customText.slice(0, 120),
          scriptType: activeType,
          storyLength:
            activeType === 'storytelling' || activeType === 'movie'
              ? storyLength
              : 'short',
          topic: scriptTopic.trim() || undefined,
          scriptTypeInfo: {
            labelKm: typeProfile.labelKm,
            labelEn: typeProfile.labelEn,
            guidance: typeProfile.guidance,
          },
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('ndjson') && res.body) {
        setCustomMode(true);
        setPhase('idle');

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';
        let finished = false;

        const processLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed) return;
          const evt = JSON.parse(trimmed) as {
            type?: string;
            text?: string;
            script?: string;
            sources?: unknown;
            error?: string;
          };
          if (evt.type === 'chunk' && typeof evt.text === 'string') {
            streamedText = evt.text;
            setCustomText(evt.text);
          } else if (evt.type === 'done' && typeof evt.script === 'string') {
            finished = true;
            applyFinalScript(evt.script, evt.sources);
          } else if (evt.type === 'error') {
            throw new Error(
              evt.error ||
                (isKm
                  ? 'មិនអាចបង្កើតស្គ្រីបបានទេ សូមព្យាយាមម្ដងទៀត។'
                  : 'Unable to generate a real script. Please try again.')
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let newlineIdx = buffer.indexOf('\n');
          while (newlineIdx !== -1) {
            const line = buffer.slice(0, newlineIdx);
            buffer = buffer.slice(newlineIdx + 1);
            processLine(line);
            newlineIdx = buffer.indexOf('\n');
          }
        }
        buffer += decoder.decode();
        if (buffer.trim()) {
          processLine(buffer);
        }

        if (!finished) {
          if (streamedText.trim().length >= 8) {
            applyFinalScript(streamedText, []);
          } else {
            throw new Error(
              isKm
                ? 'មិនអាចបង្កើតស្គ្រីបបានទេ សូមព្យាយាមម្ដងទៀត។'
                : 'Unable to generate a real script. Please try again.'
            );
          }
        }
        return;
      }

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || typeof payload?.script !== 'string' || !payload.script.trim()) {
        throw new Error(
          typeof payload?.error === 'string'
            ? payload.error
            : isKm
            ? 'មិនអាចបង្កើតស្គ្រីបបានទេ សូមព្យាយាមម្ដងទៀត។'
            : 'Unable to generate a real script. Please try again.'
        );
      }

      applyFinalScript(payload.script, payload.sources);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : isKm
          ? 'បរាជ័យក្នុងការបង្កើតស្គ្រីប'
          : 'Failed to generate script.';
      onShowToast(message);
    } finally {
      setIsGeneratingScript(false);
    }
  }, [
    isGeneratingScript,
    promptLang,
    lang,
    customText,
    scriptType,
    storyLength,
    scriptTopic,
    stopAudio,
    clearAutoTimer,
    isKm,
    onShowToast,
  ]);

  const handleSelectSideVoice = useCallback(
    (side: 'A' | 'B', nextVoiceId: string) => {
      if (side === 'A') {
        setSelectedVoiceAId(nextVoiceId);
      } else {
        setSelectedVoiceBId(nextVoiceId);
      }

      const currentModel = side === 'A' ? pair[0] : pair[1];
      const resolved = resolveVoiceModelForSide(nextVoiceId, currentModel);
      setPair((prev) =>
        side === 'A' ? [resolved.model, prev[1]] : [prev[0], resolved.model]
      );

      if (phase === 'listen' || phase === 'revealed') {
        stopAudio();
        const sideIdx = side === 'A' ? 0 : 1;
        revokeVoiceClip(clipsRef.current[sideIdx]);
        setClips((prev) =>
          side === 'A' ? [null, prev[1]] : [prev[0], null]
        );
        if (side === 'A') {
          setProgressA(0);
          setHeardA(false);
        } else {
          setProgressB(0);
          setHeardB(false);
        }
        setVoicesDirty(true);
      }
    },
    [pair, resolveVoiceModelForSide, phase, stopAudio]
  );

  const handleSelectStoryVoice = useCallback(
    (slot: 2 | 3, nextVoiceId: string) => {
      if (slot === 2) setSelectedStoryVoice2Id(nextVoiceId);
      else setSelectedStoryVoice3Id(nextVoiceId);

      if (phase === 'listen' || phase === 'revealed') {
        stopAudio();
        revokeVoiceClip(clipsRef.current[0]);
        setClips([null, null]);
        setProgressA(0);
        setHeardA(false);
        setVoicesDirty(true);
      }
    },
    [phase, stopAudio]
  );

  const handleVote = useCallback(
    (picked: 'A' | 'B' | 'tie') => {
      if (phase !== 'listen') return;
      if (!heardA || !heardB) {
        const missing = !heardA ? 'A' : 'B';
        setNudgeSide(missing);
        onShowToast(
          isKm
            ? `សូមស្ដាប់សំឡេង ${missing} សិន មុននឹងជ្រើសរើស`
            : `Listen to Voice ${missing} before picking`
        );
        playClip(missing);
        return;
      }

      stopAudio();
      setChoice(picked);
      setPhase('revealed');

      // Calculate standard Elo delta (K=16)
      const [modelA, modelB] = pair;
      const expectedA = 1 / (1 + Math.pow(10, (modelB.elo - modelA.elo) / 400));
      const scoreA = picked === 'A' ? 1 : picked === 'B' ? 0 : 0.5;
      const deltaA = Math.max(1, Math.round(Math.abs(16 * (scoreA - expectedA))));
      const signedA =
        picked === 'A' ? deltaA : picked === 'B' ? -deltaA : scoreA >= expectedA ? 1 : -1;
      const signedB = -signedA;
      setEloDelta([signedA, signedB]);

      if (picked === 'A') {
        onVoteRecorded(modelA.id, modelB.id, false);
      } else if (picked === 'B') {
        onVoteRecorded(modelB.id, modelA.id, false);
      } else {
        onVoteRecorded(modelA.id, modelB.id, true);
      }

      if (autoMode) {
        clearAutoTimer();
        autoTimerRef.current = window.setTimeout(() => {
          startRound();
        }, 2800);
      }
    },
    [
      phase,
      heardA,
      heardB,
      pair,
      autoMode,
      isKm,
      onShowToast,
      onVoteRecorded,
      playClip,
      startRound,
      stopAudio,
    ]
  );

  // Keyboard shortcuts matching moni.cam: ←, →, Space, T, R, Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === ' ') {
        if (phase === 'listen' || phase === 'revealed') {
          e.preventDefault();
          playClip('A');
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (phase === 'listen' || phase === 'revealed') {
          e.preventDefault();
          playClip('A', clips[0], false, 0);
        }
      } else if (e.key === 'Enter') {
        if (phase === 'revealed') {
          e.preventDefault();
          startRound();
        } else if (phase === 'idle') {
          e.preventDefault();
          startRound(customText);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    phase,
    playingSide,
    progressA,
    progressB,
    heardA,
    heardB,
    clips,
    customText,
    activeSentence.category,
    handleVote,
    playClip,
    startRound,
  ]);

  const toggleTag = (tag: string, list: string[], setter: (v: string[]) => void) => {
    if (list.includes(tag)) {
      setter(list.filter((item) => item !== tag));
    } else {
      setter([...list, tag]);
    }
  };

  const handleSubmitFeedback = () => {
    setFeedbackSent(true);
    setFeedbackOpen(false);
    onShowToast(isKm ? 'អរគុណសម្រាប់មតិកែលម្អ!' : 'Feedback saved — thank you!');
  };

  const bothHeard = heardA && heardB;
  const inspectedSentence =
    customMode && phase === 'idle' && customText.trim().length > 0
      ? extractSentenceInfo(customText, activeSentence)
      : activeSentence;

  const questionLabel =
    inspectedSentence.question === 'pron'
      ? isKm
        ? 'ផ្នែកវាយតម្លៃ៖ ការបញ្ចេញសំឡេង និងភាពត្រឹមត្រូវនៃពាក្យទាំងអស់'
        : 'Evaluation focus: Full pronunciation & word accuracy'
      : inspectedSentence.question === 'style'
      ? isKm
        ? 'ផ្នែកវាយតម្លៃ៖ អារម្មណ៍ និងទឹកដមសំឡេងតាមប្រយោគ'
        : 'Evaluation focus: Emotion & expressive style from sentence'
      : isKm
      ? 'ផ្នែកវាយតម្លៃ៖ ភាពធម្មជាតិ និងចង្វាក់នៃការអាន'
      : 'Evaluation focus: Natural prosody & reading flow';

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Main prompt & controls card */}
      <div className="card p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="label truncate">
              {isKm ? 'ប្រយោគត្រូវអាន' : 'Sentence to read'}
            </span>

            {/* Prompt language filter */}
            <div className="inline-flex items-center rounded-md bg-sunk border border-line p-0.5 text-[10px]">
              {(
                [
                  { id: 'all', km: 'ទាំងអស់', en: 'All' },
                  { id: 'km', km: 'ខ្មែរ', en: 'KM' },
                  { id: 'en', km: 'EN', en: 'EN' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPromptLang(opt.id);
                    const nextSample = pickNextSentence(opt.id);
                    setActiveSentence(nextSample);
                    setCustomText(nextSample.text);
                  }}
                  className={`px-1.5 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                    promptLang === opt.id
                      ? 'bg-surface text-ink'
                      : 'text-ink-3 hover:text-ink'
                  }`}
                >
                  {isKm ? opt.km : opt.en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            {phase !== 'idle' && !customMode && (
              <button
                type="button"
                onClick={() => {
                  requestSeqRef.current++;
                  stopAudio();
                  clearAutoTimer();
                  setCustomText(activeSentence.text);
                  setCustomMode(true);
                  setPhase('idle');
                }}
                className="ctl text-[11px]"
              >
                {isKm ? 'កែប្រែ / វាយខ្លួនឯង' : 'Edit / Type your own'}
              </button>
            )}

            <select
              ref={scriptTypeSelectRef}
              aria-label={isKm ? 'ប្រភេទស្គ្រីប' : 'Script type'}
              title={isKm ? 'ជ្រើសរើសប្រភេទស្គ្រីប' : 'Choose script type'}
              value={scriptType}
              onChange={(e) => {
                const nextType = e.target.value as ScriptGenreType;
                setScriptType(nextType);
                const profile = SCRIPT_TYPE_PROFILES[nextType];
                setActiveSentence((prev) => ({
                  ...prev,
                  category: profile.category,
                  style: profile.styleHint,
                }));
              }}
              className="ctl bg-surface text-xs font-medium text-ink pr-6 cursor-pointer"
            >
              {(Object.keys(SCRIPT_TYPE_PROFILES) as ScriptGenreType[]).map((key) => {
                const item = SCRIPT_TYPE_PROFILES[key];
                return (
                  <option key={item.id} value={item.id}>
                    {isKm ? item.labelKm : item.labelEn}
                  </option>
                );
              })}
            </select>

            {(scriptType === 'storytelling' || scriptType === 'movie') && (
              <div
                role="group"
                aria-label={isKm ? 'ប្រវែងរឿង' : 'Story length'}
                className="inline-flex items-center rounded-md bg-sunk border border-line p-0.5 text-[11px]"
              >
                {(
                  [
                    { id: 'short', km: 'រឿងខ្លី', en: 'Short Story' },
                    { id: 'long', km: 'រឿងវែង', en: 'Long Story' },
                  ] as const
                ).map((lenOpt) => (
                  <button
                    key={lenOpt.id}
                    type="button"
                    onClick={() => setStoryLength(lenOpt.id)}
                    aria-pressed={storyLength === lenOpt.id}
                    className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                      storyLength === lenOpt.id
                        ? 'bg-surface text-ink shadow-2xs'
                        : 'text-ink-3 hover:text-ink'
                    }`}
                  >
                    {isKm ? lenOpt.km : lenOpt.en}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={isGeneratingScript}
              onClick={() => void handleGenerateScript()}
              title={
                isKm
                  ? `ប្រើ AI បង្កើតស្គ្រីបប្រភេទ «${SCRIPT_TYPE_PROFILES[scriptType].labelKm}»`
                  : `Generate a ${SCRIPT_TYPE_PROFILES[scriptType].labelEn} spoken script with AI`
              }
              className="ctl disabled:opacity-50"
            >
              {isGeneratingScript ? (
                <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              ) : (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
                  <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
                </svg>
              )}
              <span>
                {isGeneratingScript
                  ? isKm
                    ? 'កំពុងបង្កើត…'
                    : 'Generating…'
                  : isKm
                  ? 'បង្កើតស្គ្រីប'
                  : 'Generate Script'}
              </span>
            </button>
          </div>
        </div>

        {/* Extracted sentence metadata badges (language, evaluation focus) */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3 text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-sunk border border-line font-mono text-ink-3">
            {inspectedSentence.lang === 'mix'
              ? isKm
                ? 'ខ្មែរ + English'
                : 'Khmer + English'
              : inspectedSentence.lang === 'km'
              ? isKm
                ? 'ភាសាខ្មែរ'
                : 'Khmer'
              : 'English'}
          </span>
          <span className="text-ink-3 ml-auto hidden sm:inline">
            {questionLabel}
          </span>
        </div>

        {customMode && phase === 'idle' ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sunk border border-line focus-within:border-ink-3">
              <span className="text-xs font-medium text-ink-3 shrink-0">
                {isKm ? 'ប្រធានបទ៖' : 'Topic:'}
              </span>
              <input
                type="text"
                value={scriptTopic}
                onChange={(e) => setScriptTopic(e.target.value.slice(0, 300))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isGeneratingScript) {
                    e.preventDefault();
                    void handleGenerateScript();
                  }
                }}
                maxLength={300}
                aria-label={isKm ? 'ប្រធានបទស្គ្រីប' : 'Script topic'}
                placeholder={
                  isKm
                    ? 'បញ្ចូលប្រធានបទដើម្បីបង្កើតរឿង ឬការសន្ទនា (ឧ. ជួបគ្នានៅហាងកាហ្វេ, អាថ៌កំបាំងបណ្ណាល័យចាស់)…'
                    : 'Enter a topic to generate a story, movie, or conversation (optional)…'
                }
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-ink placeholder:text-ink-4 focus:outline-none"
              />
              {scriptTopic.length > 0 && (
                <button
                  type="button"
                  onClick={() => setScriptTopic('')}
                  aria-label={isKm ? 'សម្អាតប្រធានបទ' : 'Clear topic'}
                  className="text-xs text-ink-3 hover:text-ink px-1 cursor-pointer shrink-0"
                >
                  ×
                </button>
              )}
            </div>

            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value.slice(0, 3000))}
              rows={customText.length > 260 || storyLength === 'long' ? 7 : 4}
              maxLength={3000}
              placeholder={
                isKm
                  ? 'វាយ ឬបិទភ្ជាប់ប្រយោគ ឬកថាខណ្ឌខ្មែរ ឬអង់គ្លេសដើម្បីស្ដាប់សំឡេងទាំងពីរអាន…'
                  : 'Type or paste a Khmer or English sentence or paragraph to hear two voices read it…'
              }
              className="w-full min-h-[120px] max-h-[360px] px-3.5 py-2.5 rounded-lg bg-sunk border border-line text-base sm:text-lg text-ink placeholder:text-ink-4 focus:outline-none focus:border-ink-3 resize-y leading-[1.75]"
            />

            {/\[[a-zA-Z_-]+\]|<([a-zA-Z_-]+)>[\s\S]*?<\/\1>/.test(customText) && (
              <div className="text-xs text-ink-2 bg-sunk/60 border border-line rounded-lg px-3 py-2 leading-[1.75] whitespace-pre-line">
                <span className="text-[10px] font-mono uppercase tracking-wider text-ink-3 block mb-0.5">
                  {isKm ? 'ការបង្ហាញស្លាកអារម្មណ៍' : 'Expressive tag preview'}
                </span>
                <FormattedKhmerText text={customText} />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono text-ink-3 tabular-nums">
                  {customText.length}/3000
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextSample = pickNextSentence();
                    setActiveSentence(nextSample);
                    setCustomText(nextSample.text);
                  }}
                  className="text-[11px] text-ink-3 hover:text-ink underline underline-offset-2 cursor-pointer"
                >
                  {isKm ? 'ប្រយោគគំរូបន្ទាប់ ↻' : 'Next sample sentence ↻'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCustomText(
                      'សួស្ដី! តើថ្ងៃនេះអ្នកសុខសប្បាយជាទេ? Let us test Khmer and English speech together!'
                    )
                  }
                  className="text-[11px] text-ink-3 hover:text-ink underline underline-offset-2 cursor-pointer"
                >
                  {isKm ? 'សាកល្បងខ្មែរ + EN' : 'Try Khmer + EN'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {customText.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCustomText('')}
                    className="ctl text-[11px]"
                  >
                    {isKm ? 'សម្អាត' : 'Clear'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = customText.trim();
                    startRound(trimmed.length >= 2 ? customText : undefined);
                  }}
                  className="ctl ctl-dark font-medium px-3.5 py-1.5"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <path d="M2.5 6.5v3M5.5 4v8M8.5 2.5v11M11.5 4.5v7M14.5 6.5v3" />
                  </svg>
                  {isKm ? 'បង្កើតសំឡេង AI' : 'Generate AI Voices'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p
              className={`text-ink font-normal leading-[1.75] tracking-[-0.005em] whitespace-pre-line ${
                phase !== 'idle' && activeSentence.text.length > 220
                  ? 'text-base sm:text-lg'
                  : 'text-lg sm:text-2xl'
              } ${
                phase !== 'idle' && activeSentence.text.length > 360
                  ? 'max-h-[300px] overflow-y-auto pr-1'
                  : ''
              }`}
            >
              {phase === 'idle' && activeSentence.text.trim().length < 2 ? (
                <span className="text-ink-3">
                  {isKm
                    ? 'ចុច ចាប់ផ្ដើម ដើម្បីស្ដាប់សំឡេងពីរអានប្រយោគខ្មែរ ឬអង់គ្លេស។'
                    : 'Press Start to hear two voices read a Khmer or English sentence.'}
                </span>
              ) : (
                <FormattedKhmerText text={activeSentence.text} />
              )}
            </p>
            {phase === 'generating' ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent-soft text-accent-ink text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                <span>
                  {isKm
                    ? 'កំពុងបង្កើតសំឡេង AI…'
                    : 'Generating AI voice…'}
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span
                  className={`text-xs ${
                    voicesDirty ? 'text-accent-ink font-medium' : 'text-ink-3'
                  }`}
                >
                  {voicesDirty
                    ? isKm
                      ? `បានប្ដូរសំឡេង (${pair[0].name}) — ចុចប៊ូតុងដើម្បីបង្កើតម្ដងទៀត`
                      : `Voice changed (${pair[0].name}) — click to generate again`
                    : isKm
                    ? `សំឡេងបច្ចុប្បន្ន៖ ${pair[0].name}`
                    : `Current voice: ${pair[0].name}`}
                </span>

                <button
                  type="button"
                  disabled={isGeneratingScript}
                  onClick={() => {
                    const textToSpeak =
                      !customMode && activeSentence.text.trim().length >= 2
                        ? activeSentence.text
                        : customText.trim().length >= 2
                        ? customText
                        : activeSentence.text;
                    startRound(textToSpeak);
                  }}
                  className={`ctl ctl-dark font-medium px-3.5 py-1.5 cursor-pointer disabled:opacity-50 ${
                    voicesDirty
                      ? 'ring-2 ring-accent/60 shadow-sm'
                      : ''
                  }`}
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  >
                    <path d="M2.5 6.5v3M5.5 4v8M8.5 2.5v11M11.5 4.5v7M14.5 6.5v3" />
                  </svg>
                  {voicesDirty
                    ? isKm
                      ? 'បង្កើតសំឡេង AI ម្ដងទៀត'
                      : 'Generate AI Voices Again'
                    : isKm
                    ? 'បង្កើតសំឡេង AI'
                    : 'Generate AI Voices'}
                </button>
              </div>
            )}
          </div>
        )}

        {scriptSources.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-3">
            <span>{isKm ? 'ប្រភពព័ត៌មាន៖' : 'News sources:'}</span>
            {scriptSources.map((src) => (
              <a
                key={src.uri}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-0.5 rounded-md bg-sunk border border-line text-ink-2 hover:text-ink truncate max-w-[220px]"
              >
                {src.title}
              </a>
            ))}
          </div>
        )}

        {synthError && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-sunk border border-line text-xs text-ink-2 flex items-center justify-between gap-2">
            <span>{synthError}</span>
            <button
              type="button"
              onClick={() =>
                startRound(
                  customText.trim().length >= 2
                    ? customText
                    : activeSentence.text
                )
              }
              className="ctl text-[11px] shrink-0"
            >
              {isKm ? 'សាកល្បងម្ដងទៀត' : 'Retry'}
            </button>
          </div>
        )}
      </div>

      {/* Revealed result banner */}
      {phase === 'revealed' && choice && (
        <div className="view-in space-y-2.5">
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface border border-line">
            <div className="text-sm text-ink-2 min-w-0 truncate">
              {choice === 'tie' ? (
                <span>
                  {isKm ? 'ស្មើគ្នា រវាង ' : 'Tie between '}
                  <span className="font-semibold text-ink">{pair[0].name}</span>
                  {isKm ? ' និង ' : ' and '}
                  <span className="font-semibold text-ink">{pair[1].name}</span>
                </span>
              ) : (
                <span>
                  {isKm ? 'អ្នកបានជ្រើស ' : 'You picked '}
                  <span className="font-semibold text-ink">
                    {choice === 'A' ? pair[0].name : pair[1].name}
                  </span>
                  <span className="text-ink-3">
                    {isKm ? ' លើ ' : ' over '}
                    {choice === 'A' ? pair[1].name : pair[0].name}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!feedbackOpen && !feedbackSent && (
                <button
                  type="button"
                  onClick={() => {
                    clearAutoTimer();
                    setFeedbackOpen(true);
                  }}
                  className="ctl text-xs text-ink-2 hover:text-ink"
                >
                  {isKm ? 'ហេតុអ្វី?' : 'Why?'}
                </button>
              )}
              {feedbackSent && (
                <span className="text-xs text-accent-ink font-medium px-2">
                  {isKm ? 'បានរក្សាទុក ✓' : 'Saved ✓'}
                </span>
              )}
              <button
                type="button"
                onClick={() => startRound()}
                className="relative overflow-hidden ctl ctl-dark"
              >
                {autoMode && (
                  <span
                    className="auto-fill absolute inset-y-0 left-0 bg-accent/30 pointer-events-none"
                    style={{ animationDuration: '2800ms' }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {isKm ? 'បន្ទាប់' : 'Next'}
                  <span className="text-[11px] opacity-75">→</span>
                </span>
              </button>
            </div>
          </div>

          {/* Expandable post-vote feedback panel */}
          {feedbackOpen && (
            <div className="card p-4 sm:p-5 space-y-4 view-in">
              {choice !== 'tie' && (
                <div>
                  <div className="text-xs text-ink-2 mb-2">
                    {isKm ? 'អ្វីដែលធ្វើឱ្យ ' : 'What made '}
                    <span className="font-medium text-ink">
                      {choice === 'A' ? pair[0].name : pair[1].name}
                    </span>
                    {isKm ? ' ល្អជាង?' : ' better?'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {POSITIVE_REASONS.map((r) => {
                      const active = positiveTags.includes(r.id);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() =>
                            toggleTag(r.id, positiveTags, setPositiveTags)
                          }
                          aria-pressed={active}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-accent-soft text-accent-ink border-accent/40'
                              : 'bg-sunk text-ink-2 border-line hover:text-ink hover:border-ink-4'
                          }`}
                        >
                          {isKm ? r.km : r.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs text-ink-2 mb-2">
                  {choice === 'tie' ? (
                    <span>
                      {isKm
                        ? 'មានបញ្ហាអ្វីជាមួយសំឡេងទាំងពីរទេ?'
                        : 'Anything off with either voice?'}
                    </span>
                  ) : (
                    <span>
                      {isKm ? 'មានបញ្ហាអ្វីជាមួយ ' : 'Any issues with '}
                      <span className="font-medium text-ink">
                        {choice === 'A' ? pair[1].name : pair[0].name}
                      </span>
                      ?
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ISSUE_REASONS.map((r) => {
                    const active = issueTags.includes(r.id);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => toggleTag(r.id, issueTags, setIssueTags)}
                        aria-pressed={active}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-ink text-surface border-ink'
                            : 'bg-sunk text-ink-2 border-line hover:text-ink hover:border-ink-4'
                        }`}
                      >
                        {isKm ? r.km : r.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value.slice(0, 500))}
                  maxLength={500}
                  placeholder={
                    isKm
                      ? 'កំណត់ចំណាំខ្លី (ឧ. ពាក្យមួយណាអានខុស)…'
                      : 'Optional note (e.g. which word sounded wrong)…'
                  }
                  className="flex-1 px-3 py-1.5 rounded-lg bg-sunk border border-line text-xs text-ink placeholder:text-ink-4 focus:outline-none focus:border-ink-3"
                />
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(false)}
                    className="ctl text-xs"
                  >
                    {isKm ? 'បោះបង់' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={
                      positiveTags.length === 0 &&
                      issueTags.length === 0 &&
                      !feedbackNote.trim()
                    }
                    onClick={handleSubmitFeedback}
                    className="ctl ctl-dark text-xs disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isKm ? 'ផ្ញើ' : 'Send'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Single Voice card */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4">
        {(['A'] as const).map((side, idx) => {
          const model = pair[idx];
          const clip = clips[idx];
          const isWinner = phase === 'revealed' && choice === side;
          const isLoser =
            phase === 'revealed' && choice !== null && choice !== 'tie' && choice !== side;
          const isTie = phase === 'revealed' && choice === 'tie';
          const delta = eloDelta[idx];
          const isPlaying = playingSide === side;
          const progress = progressA;
          const heard = heardA;

          return (
            <div
              key={side}
              className={`card p-4 sm:p-6 transition-all duration-200 ${
                isWinner
                  ? 'ring-2 ring-accent border-accent/60'
                  : isTie
                  ? 'ring-1 ring-ink-3'
                  : isLoser
                  ? 'opacity-70'
                  : ''
              }`}
            >
              {/* Card top row: Voice badge + dropdown list + status/provider */}
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div
                    className={`w-7 h-7 mt-0.5 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      isPlaying
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-sunk text-ink-2 border-line'
                    }`}
                  >
                    <VoiceLogo model={model} size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    {(() => {
                      const activeScriptText =
                        customMode && phase === 'idle'
                          ? customText
                          : activeSentence.text;
                      const detectedChars = extractDetectedCharacters(activeScriptText);
                      const showStoryVoices =
                        scriptType === 'storytelling' ||
                        scriptType === 'movie' ||
                        detectedChars.length >= 2;
                      const groupedVoices = getVoicesGroupedByLanguage(allVoices);
                      const renderVoiceOptGroups = () =>
                        groupedVoices.map(({ group, voices }) => (
                          <optgroup
                            key={group.key}
                            label={`${group.flag} ${isKm ? group.km : group.en}`}
                          >
                            {voices.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name} — {isKm ? v.languageKm : v.language} (
                                {v.gender === 'female'
                                  ? isKm
                                    ? 'ស្រី'
                                    : 'Female'
                                  : isKm
                                  ? 'ប្រុស'
                                  : 'Male'}
                                )
                              </option>
                            ))}
                          </optgroup>
                        ));

                      const firstLower = (detectedChars[0] ?? '').toLowerCase();
                      const isFirstTitleSlot =
                        firstLower === 'ចំណងជើងនៃរឿងនិទាន' ||
                        firstLower === 'ចំណងជើងរឿង' ||
                        firstLower === 'ចំណងជើង' ||
                        firstLower === 'story title' ||
                        firstLower === 'movie title' ||
                        firstLower === 'title';

                      const char1Label = detectedChars[0]
                        ? isFirstTitleSlot
                          ? isKm
                            ? 'ការប្រកាសរឿង (ចំណងជើង)'
                            : 'Story Announcer (Title)'
                          : `${isKm ? 'តួអង្គ ១' : 'Voice 1'} (${detectedChars[0]})`
                        : isKm
                        ? 'ការប្រកាសរឿង / តួអង្គ ១'
                        : 'Story Announcer / Voice 1';
                      const char2Label = detectedChars[1]
                        ? `${isKm ? 'តួអង្គ ២' : 'Voice 2'} (${detectedChars[1]})`
                        : isKm
                        ? 'តួអង្គ ២ (សំឡេងបន្ថែម)'
                        : 'Character 2 Voice';
                      const char3Label = detectedChars[2]
                        ? `${isKm ? 'តួអង្គ ៣' : 'Voice 3'} (${detectedChars[2]})`
                        : isKm
                        ? 'តួអង្គ ៣ (សំឡេងបន្ថែម)'
                        : 'Character 3 Voice';

                      return (
                        <>
                          {showStoryVoices && (
                            <span className="block text-[10px] font-medium text-ink-3 mb-1 truncate">
                              {char1Label}
                            </span>
                          )}
                          <select
                            aria-label={isKm ? 'ជ្រើសរើសសំឡេង' : 'Select Voice'}
                            value={selectedVoiceAId}
                            onChange={(e) =>
                              void handleSelectSideVoice(side, e.target.value)
                            }
                            className={`w-full ${
                              showStoryVoices ? 'max-w-full' : 'max-w-[260px]'
                            } px-2.5 py-1.5 rounded-lg bg-sunk border border-line text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-ink cursor-pointer truncate`}
                          >
                            <option value="auto">
                              {isKm
                                ? '🎲 សំឡេងចៃដន្យ (Auto)'
                                : '🎲 Auto Random Voice'}
                            </option>
                            {renderVoiceOptGroups()}
                          </select>

                          {showStoryVoices && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-medium text-ink-3 mb-1 truncate">
                                  {char2Label}
                                </span>
                                <select
                                  aria-label={char2Label}
                                  value={selectedStoryVoice2Id}
                                  onChange={(e) =>
                                    handleSelectStoryVoice(2, e.target.value)
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-sunk border border-line text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-ink cursor-pointer truncate"
                                >
                                  <option value="auto">
                                    {isKm
                                      ? '🎲 តួអង្គ ២ (Auto)'
                                      : '🎲 Character 2 (Auto)'}
                                  </option>
                                  {renderVoiceOptGroups()}
                                </select>
                              </div>
                              <div className="min-w-0">
                                <span className="block text-[10px] font-medium text-ink-3 mb-1 truncate">
                                  {char3Label}
                                </span>
                                <select
                                  aria-label={char3Label}
                                  value={selectedStoryVoice3Id}
                                  onChange={(e) =>
                                    handleSelectStoryVoice(3, e.target.value)
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-sunk border border-line text-xs sm:text-sm font-medium text-ink focus:outline-none focus:border-ink cursor-pointer truncate"
                                >
                                  <option value="auto">
                                    {isKm
                                      ? '🎲 តួអង្គ ៣ (Auto)'
                                      : '🎲 Character 3 (Auto)'}
                                  </option>
                                  {renderVoiceOptGroups()}
                                </select>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                    {phase === 'revealed' && (
                      <div className="text-xs text-ink-3 flex items-center gap-1.5 font-mono tabular-nums mt-1">
                        <span>{model.provider}</span>
                        <span>·</span>
                        <span>{model.elo + delta}</span>
                        <span
                          className={
                            delta >= 0 ? 'text-accent-ink font-medium' : 'text-ink-3'
                          }
                        >
                          ({delta >= 0 ? `+${delta}` : delta})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {phase === 'revealed' && isWinner && (
                  <span className="tag bg-accent-soft text-accent-ink border border-accent/25">
                    {isKm ? 'ជម្រើសរបស់អ្នក' : 'Your pick'}
                  </span>
                )}
                {phase === 'revealed' && isTie && (
                  <span className="tag bg-sunk text-ink-2 border border-line">
                    {isKm ? 'ស្មើគ្នា' : 'Tie'}
                  </span>
                )}
                {phase !== 'revealed' && clip && (
                  <span className="text-xs font-mono text-ink-3 tabular-nums">
                    {heard ? '✓ ' : ''}
                    {clip.duration.toFixed(1)}s
                  </span>
                )}
              </div>

              {/* Real Human Voice Delivery Mode Selector inside Voice A / B card */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="inline-flex items-center gap-1 rounded-md bg-sunk border border-line p-0.5 text-[11px]">
                  {(Object.keys(HUMAN_DELIVERY_MODES) as HumanDeliveryMode[]).map(
                    (modeKey) => {
                      const mode = HUMAN_DELIVERY_MODES[modeKey];
                      const activeMode =
                        (side === 'A' ? humanModeA : humanModeB) === modeKey;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            if (side === 'A') setHumanModeA(mode.id);
                            else setHumanModeB(mode.id);
                            if (phase === 'listen' || phase === 'revealed') {
                              stopAudio();
                              const sideIdx = side === 'A' ? 0 : 1;
                              revokeVoiceClip(clipsRef.current[sideIdx]);
                              setClips((prev) =>
                                side === 'A' ? [null, prev[1]] : [prev[0], null]
                              );
                              if (side === 'A') {
                                setProgressA(0);
                                setHeardA(false);
                              } else {
                                setProgressB(0);
                                setHeardB(false);
                              }
                              setVoicesDirty(true);
                            }
                          }}
                          className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                            activeMode
                              ? 'bg-surface text-ink shadow-2xs'
                              : 'text-ink-3 hover:text-ink'
                          }`}
                        >
                          {isKm ? mode.km : mode.en}
                        </button>
                      );
                    }
                  )}
                </div>

                {(voicesDirty || phase === 'listen' || phase === 'revealed') && (
                  <button
                    type="button"
                    onClick={() =>
                      void startRound(customMode ? customText : activeSentence.text)
                    }
                    title={
                      isKm
                        ? 'បង្កើតសំឡេងមនុស្សពិតម្ដងទៀត'
                        : 'Re-generate with Real Human voice'
                    }
                    className="text-[11px] font-medium text-accent-ink hover:underline cursor-pointer shrink-0"
                  >
                    {isKm ? '↻ បង្កើតថ្មី' : '↻ Re-generate'}
                  </button>
                )}
              </div>

              {/* Waveform area */}
              <div className="py-1 mb-4">
                {phase === 'generating' ? (
                  <div className="h-9 flex items-center">
                    <div className="w-full h-7 rounded-lg shimmer" />
                  </div>
                ) : (
                  <WaveformPlayer
                    clip={clip}
                    canSynthesizeOnPlay={phase === 'idle' || voicesDirty}
                    isPlaying={isPlaying}
                    progress={progress}
                    nudgePlay={nudgeSide === side}
                    onTogglePlay={() => {
                      if (!clip) {
                        const trimmed = customText.trim();
                        void startRound(
                          trimmed.length >= 2 ? customText : activeSentence.text
                        );
                        return;
                      }
                      playClip(side);
                    }}
                    onSeek={(frac, commit = true) => {
                      if (!clip) return;
                      if (side === 'A') setProgressA(frac);
                      else setProgressB(frac);
                      if (isPlaying) {
                        voiceSynth.seek(frac, clip);
                      } else if (commit) {
                        playClip(side, clip, false, frac);
                      }
                    }}
                    lang={lang}
                  />
                )}
                {(() => {
                  const previewChars =
                    clip?.characterCast?.map((c) => `${c.speaker} (${c.voiceName})`) ??
                    (scriptType === 'storytelling' || scriptType === 'movie'
                      ? extractDetectedCharacters(
                          customMode && phase === 'idle'
                            ? customText
                            : activeSentence.text
                        )
                      : []);
                  if (previewChars.length < 2) return null;
                  return (
                    <p className="mt-2 text-[11px] text-ink-3 leading-snug truncate">
                      🎭{' '}
                      {clip?.characterCast
                        ? isKm
                          ? `សំឡេងតួអង្គ ${previewChars.length} នាក់៖ `
                          : `${previewChars.length} Character Voices: `
                        : isKm
                        ? `តួអង្គក្នុងរឿង (${previewChars.length})៖ `
                        : `Story Characters (${previewChars.length}): `}
                      <span className="text-ink-2 font-medium">
                        {previewChars.join(' · ')}
                      </span>
                    </p>
                  );
                })()}
              </div>

              {/* Download voice button */}
              <button
                type="button"
                disabled={!clip?.audioUrl || phase === 'generating'}
                onClick={() => {
                  if (!clip?.audioUrl) {
                    onShowToast(
                      isKm
                        ? 'សូមបង្កើតសំឡេង AI ជាមុនសិន មុននឹងទាញយក'
                        : 'Generate AI voices first before downloading'
                    );
                    return;
                  }
                  const a = document.createElement('a');
                  a.href = clip.audioUrl;
                  const fileSlug = `${model.name.toLowerCase().replace(/\s+/g, '-')}-voice`;
                  a.download = `${fileSlug}.wav`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  onShowToast(
                    isKm
                      ? 'កំពុងទាញយកសំឡេង (WAV 24kHz)…'
                      : 'Downloading Voice (24kHz WAV)…'
                  );
                }}
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                  clip?.audioUrl && phase !== 'generating'
                    ? 'bg-ink text-surface hover:opacity-90 active:scale-[0.99] cursor-pointer'
                    : 'bg-sunk text-ink-4 cursor-not-allowed'
                }`}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>
                  {phase === 'generating'
                    ? isKm
                      ? 'កំពុងបង្កើតសំឡេង…'
                      : 'Generating voice…'
                    : clip?.audioUrl
                    ? isKm
                      ? 'ទាញយកសំឡេង (.wav)'
                      : 'Download Voice (.wav)'
                    : isKm
                    ? 'ទាញយកសំឡេង'
                    : 'Download Voice'}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Desktop keyboard shortcut footer bar */}
      <div className="hidden sm:flex items-center justify-center gap-5 text-[11px] text-ink-3 pt-1">
        <span>
          <kbd className="font-mono text-ink-2">Space</kbd>{' '}
          {isKm ? 'ចាក់ / ផ្អាក' : 'play / pause'}
        </span>
        <span>
          <kbd className="font-mono text-ink-2">R</kbd>{' '}
          {isKm ? 'ចាក់ឡើងវិញ' : 'replay'}
        </span>
        <span>
          <kbd className="font-mono text-ink-2">Enter</kbd>{' '}
          {isKm ? 'បង្កើត' : 'generate'}
        </span>
      </div>
    </div>
  );
};
