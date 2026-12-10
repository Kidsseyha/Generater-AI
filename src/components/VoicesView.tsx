import React, { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  isDbAdminSignedIn,
  isDbAuthSignedIn,
  signInWithGoogleForDatabase,
} from '../firebase';
import {
  SystemVoiceEntry,
  GeminiVoiceEngine,
  VoiceDbSyncState,
  getAllSystemVoices,
  getCustomVoices,
  getActiveVoiceId,
  setActiveVoiceId,
  addCustomVoiceToSystem,
  removeCustomVoiceFromSystem,
  incrementVoiceUsage,
  subscribeToVoiceLibrary,
  loadVoicesFromDatabase,
  storeAllVoicesInDatabase,
  getVoiceDbSyncState,
} from '../utils/voiceLibrary';
import {
  synthesizeRealVoiceClip,
  revokeVoiceClip,
  voiceSynth,
  VoiceAudioClip,
} from '../utils/audioEngine';
import { extractSentenceInfo } from './ArenaView';

const GRADIENT_CLASS_OPTIONS: { id: string; className: string; label: string }[] = [
  {
    id: 'sunset-slate',
    className: 'bg-gradient-to-br from-[#c08477] via-[#7d7488] to-[#4a5568]',
    label: 'Dusk Slate',
  },
  {
    id: 'amber-violet',
    className: 'bg-gradient-to-br from-[#d69e5c] via-[#9b7a78] to-[#5f677d]',
    label: 'Warm Amber',
  },
  {
    id: 'rose-indigo',
    className: 'bg-gradient-to-br from-[#d89b9e] via-[#9d94b8] to-[#6c7a9c]',
    label: 'Rose Indigo',
  },
  {
    id: 'peach-sky',
    className: 'bg-gradient-to-br from-[#d99b82] via-[#9ca3b8] to-[#64748b]',
    label: 'Peach Sky',
  },
  {
    id: 'sky-mauve',
    className: 'bg-gradient-to-br from-[#64748b] via-[#9488a6] to-[#d69e8c]',
    label: 'Sky Mauve',
  },
  {
    id: 'emerald-sand',
    className: 'bg-gradient-to-br from-[#5f7d7a] via-[#8f9489] to-[#cfa07a]',
    label: 'Emerald Sand',
  },
];

function resolveAvatarGradientClass(voice: SystemVoiceEntry, index: number): string {
  const matched = GRADIENT_CLASS_OPTIONS.find(
    (g) => g.id === voice.avatarGradient || g.className === voice.avatarGradient
  );
  if (matched) return matched.className;
  if (voice.avatarGradient.includes('#c08477')) return GRADIENT_CLASS_OPTIONS[0].className;
  if (voice.avatarGradient.includes('#d69e5c')) return GRADIENT_CLASS_OPTIONS[1].className;
  if (voice.avatarGradient.includes('#d89b9e')) return GRADIENT_CLASS_OPTIONS[2].className;
  if (voice.avatarGradient.includes('#d99b82')) return GRADIENT_CLASS_OPTIONS[3].className;
  if (voice.avatarGradient.includes('#9488a6')) return GRADIENT_CLASS_OPTIONS[4].className;
  if (voice.avatarGradient.includes('#5f7d7a')) return GRADIENT_CLASS_OPTIONS[5].className;
  return GRADIENT_CLASS_OPTIONS[index % GRADIENT_CLASS_OPTIONS.length].className;
}

const CountryFlagIcon: React.FC<{ code: SystemVoiceEntry['countryCode'] }> = ({
  code,
}) => {
  switch (code) {
    case 'KH':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#032ea1" />
          <rect y="6" width="24" height="12" fill="#e00025" />
          <path
            fill="#ffffff"
            d="M7 15h10v-1.5l-1-1V10l-1.2 1.2V9.5L13.5 11 12 8.5 10.5 11 9.2 9.5v1.7L8 10v2.5l-1 1V15Z"
          />
        </svg>
      );
    case 'VN':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="12" fill="#da251d" />
          <polygon
            fill="#ffff00"
            points="12,5.5 13.7,10.2 18.7,10.2 14.6,13.1 16.2,17.8 12,14.9 7.8,17.8 9.4,13.1 5.3,10.2 10.3,10.2"
          />
        </svg>
      );
    case 'CN':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="12" fill="#de2910" />
          <polygon
            fill="#ffde00"
            points="7.5,6.2 8.4,8.8 11.1,8.8 8.9,10.4 9.7,13 7.5,11.4 5.3,13 6.1,10.4 3.9,8.8 6.6,8.8"
          />
          <circle cx="13.5" cy="5.8" r="1" fill="#ffde00" />
          <circle cx="15.3" cy="8.1" r="1" fill="#ffde00" />
          <circle cx="15.1" cy="11.1" r="1" fill="#ffde00" />
          <circle cx="13.2" cy="13.3" r="1" fill="#ffde00" />
        </svg>
      );
    case 'GB':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#012169" />
          <path
            d="M0 0L24 24M24 0L0 24"
            stroke="#ffffff"
            strokeWidth="4"
          />
          <path
            d="M0 0L24 24M24 0L0 24"
            stroke="#C8102E"
            strokeWidth="2"
          />
          <path
            d="M12 0V24M0 12H24"
            stroke="#ffffff"
            strokeWidth="6"
          />
          <path
            d="M12 0V24M0 12H24"
            stroke="#C8102E"
            strokeWidth="3.5"
          />
        </svg>
      );
    case 'US':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#b22234" />
          <path
            d="M0 4h24M0 8h24M0 12h24M0 16h24M0 20h24"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <rect width="12" height="12" fill="#3c3b6e" />
        </svg>
      );
    case 'TH':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#a51931" />
          <rect y="4" width="24" height="16" fill="#f4f5f8" />
          <rect y="8" width="24" height="8" fill="#2d2a4a" />
        </svg>
      );
    case 'JP':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden border border-line"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#ffffff" />
          <circle cx="12" cy="12" r="5.5" fill="#bc002d" />
        </svg>
      );
    case 'FR':
    default:
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          className="rounded-full shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          <rect width="8" height="24" fill="#002395" />
          <rect x="8" width="8" height="24" fill="#ffffff" />
          <rect x="16" width="8" height="24" fill="#ed2939" />
        </svg>
      );
  }
};


const LANGUAGE_OPTIONS: {
  code: SystemVoiceEntry['countryCode'];
  en: string;
  km: string;
}[] = [
  { code: 'KH', en: 'Khmer', km: 'ខ្មែរ' },
  { code: 'GB', en: 'English', km: 'អង់គ្លេស' },
  { code: 'CN', en: 'Chinese', km: 'ចិន' },
  { code: 'JP', en: 'Japanese', km: 'ជប៉ុន' },
  { code: 'FR', en: 'French', km: 'បារាំង' },
];

function voiceMatchesLanguageCode(
  voice: SystemVoiceEntry,
  code: string
): boolean {
  if (code === 'all') return true;
  if (code === 'GB' || code === 'US') {
    return (
      voice.countryCode === 'GB' ||
      voice.countryCode === 'US' ||
      voice.language.toLowerCase() === 'english'
    );
  }
  return voice.countryCode === code;
}

const LANGUAGE_ORDER_RANK: Record<string, number> = {
  KH: 0,
  GB: 1,
  US: 1,
  CN: 2,
  JP: 3,
  FR: 4,
};

export const VoicesView: React.FC<{
  lang: 'km' | 'en';
  onShowToast: (msg: string) => void;
  onOpenInStudio?: (voiceId: string) => void;
}> = ({ lang, onShowToast, onOpenInStudio }) => {
  const isKm = lang === 'km';

  const [allVoices, setAllVoices] = useState<SystemVoiceEntry[]>(() =>
    getAllSystemVoices()
  );
  const [customVoices, setCustomVoices] = useState<SystemVoiceEntry[]>(() =>
    getCustomVoices()
  );
  const [activeVoiceId, setActiveVoiceIdState] = useState<string>(() =>
    getActiveVoiceId()
  );
  const [dbSync, setDbSync] = useState<VoiceDbSyncState>(() =>
    getVoiceDbSyncState()
  );
  const [dbUser, setDbUser] = useState<User | null>(() => auth.currentUser);

  // Segmented tabs: 'explore' | 'my-voices'
  const [activeTab, setActiveTab] = useState<'explore' | 'my-voices'>('explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [langFilter, setLangFilter] = useState<string>('all');
  const [genderFilter, setGenderFilter] = useState<'all' | 'female' | 'male'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'name'>('newest');
  const [openMenuVoiceId, setOpenMenuVoiceId] = useState<string | null>(null);

  // Add Voice Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLangCode, setNewLangCode] =
    useState<SystemVoiceEntry['countryCode']>('KH');
  const [newGender, setNewGender] = useState<'female' | 'male'>('female');
  const [newCategory, setNewCategory] =
    useState<SystemVoiceEntry['category']>('narration');
  const [newVoiceEngine, setNewVoiceEngine] = useState<GeminiVoiceEngine>('Kore');
  const [newStylePrompt, setNewStylePrompt] = useState('');
  const [newSampleText, setNewSampleText] = useState('');
  const [newGradientId, setNewGradientId] = useState(GRADIENT_CLASS_OPTIONS[2].id);
  const [refAudioDataUrl, setRefAudioDataUrl] = useState<string | undefined>(
    undefined
  );
  const [refFileName, setRefFileName] = useState<string | undefined>(undefined);

  // Browser microphone recording for custom voice reference sample
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [isConnectingMic, setIsConnectingMic] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [micDevices, setMicDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicDeviceId, setSelectedMicDeviceId] = useState<string>(() => {
    try {
      return localStorage.getItem('vocalai_mic_device_id') || '';
    } catch {
      return '';
    }
  });
  const [alwaysAllowMic, setAlwaysAllowMic] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vocalai_mic_always_allow') === 'true';
    } catch {
      return false;
    }
  });
  const [micDontShowAgain, setMicDontShowAgain] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vocalai_mic_dont_show_again') === 'true';
    } catch {
      return false;
    }
  });
  const [micPermissionState, setMicPermissionState] = useState<
    'granted' | 'denied' | 'prompt'
  >('prompt');
  const [connectedMicLabel, setConnectedMicLabel] = useState<string>('');
  const [micErrorMsg, setMicErrorMsg] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micAudioCtxRef = useRef<AudioContext | null>(null);
  const micLevelRafRef = useRef<number | null>(null);
  const micTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Bottom Preview Bar state
  const [previewText, setPreviewText] = useState('');
  const [isSynthesizingPreview, setIsSynthesizingPreview] = useState(false);
  const [synthesizingVoiceId, setSynthesizingVoiceId] = useState<string | null>(
    null
  );
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [previewClip, setPreviewClip] = useState<VoiceAudioClip | null>(null);
  const [previewClipVoiceId, setPreviewClipVoiceId] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      setAllVoices(getAllSystemVoices());
      setCustomVoices(getCustomVoices());
      setActiveVoiceIdState(getActiveVoiceId());
      setDbSync(getVoiceDbSyncState());
    };
    const unsub = subscribeToVoiceLibrary(refresh);
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setDbUser(u);
    });
    void loadVoicesFromDatabase({ autoSyncIfAdmin: true });
    return () => {
      unsub();
      unsubAuth();
      voiceSynth.stop();
    };
  }, []);

  const handleStoreAllVoicesInDb = async () => {
    if (dbSync.isSyncing) return;
    try {
      if (!isDbAuthSignedIn()) {
        const signedInUser = await signInWithGoogleForDatabase();
        setDbUser(signedInUser);
      }
      const res = await storeAllVoicesInDatabase({ updateExisting: true });
      if (res.skippedSystemVoices > 0 && !isDbAdminSignedIn()) {
        onShowToast(
          isKm
            ? `បានរក្សាទុកសំឡេងផ្ទាល់ខ្លួន (${res.totalInDb} ក្នុង DB)។ សំឡេងប្រព័ន្ធត្រូវការគណនី Admin ដើម្បីកែប្រែ។`
            : `Synced your custom voices (${res.totalInDb} in DB). System voices require the admin account to overwrite.`
        );
      } else {
        onShowToast(
          isKm
            ? `បានរក្សាទុកសំឡេងទាំងអស់ (${res.totalInDb}) ទៅក្នុង Database រួចរាល់!`
            : `Stored all ${res.totalInDb} voices in the database!`
        );
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        onShowToast(
          isKm
            ? 'បានបិទផ្ទាំងចូលគណនី Google មុនពេលរក្សាទុក'
            : 'Google sign-in was closed before saving.'
        );
        return;
      }
      if (code === 'auth/popup-blocked') {
        onShowToast(
          isKm
            ? 'សូមអនុញ្ញាតផ្ទាំង Popup ក្នុងកម្មវិធីរុករកដើម្បីចូលគណនី Google'
            : 'Popup blocked by browser. Please allow popups to sign in with Google.'
        );
        return;
      }
      if (code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed') {
        onShowToast(
          isKm
            ? 'Domain នេះមិនទាន់ត្រូវបានអនុញ្ញាតសម្រាប់ Google Sign-In ក្នុង Firebase ទេ — សំឡេងត្រូវបានរក្សាទុកក្នុងឧបករណ៍រួចហើយ។'
            : 'This preview domain is not authorized for Firebase Google Sign-In yet — your voices remain saved locally.'
        );
        return;
      }
      onShowToast(
        err instanceof Error
          ? err.message
          : isKm
          ? 'មិនអាចរក្សាទុកសំឡេងទៅក្នុង Database បានទេ'
          : 'Unable to store voices in database.'
      );
    }
  };

  const stopMicMeters = () => {
    if (micTimerRef.current) {
      window.clearInterval(micTimerRef.current);
      micTimerRef.current = null;
    }
    if (micLevelRafRef.current) {
      window.cancelAnimationFrame(micLevelRafRef.current);
      micLevelRafRef.current = null;
    }
    if (micAudioCtxRef.current) {
      void micAudioCtxRef.current.close().catch(() => {});
      micAudioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const stopMicHardware = () => {
    stopMicMeters();
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
  };

  const persistAlwaysAllowMic = (allow: boolean, dontShow: boolean) => {
    setAlwaysAllowMic(allow);
    setMicDontShowAgain(dontShow);
    try {
      localStorage.setItem('vocalai_mic_always_allow', allow ? 'true' : 'false');
      localStorage.setItem('vocalai_mic_dont_show_again', dontShow ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
  };

  const refreshMicDeviceList = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const inputs = devices.filter((d) => d.kind === 'audioinput');
      setMicDevices(inputs);
      if (inputs.length > 0) {
        const hasCurrent = inputs.some((d) => d.deviceId === selectedMicDeviceId);
        if (!selectedMicDeviceId || !hasCurrent) {
          const preferredId = inputs[0].deviceId;
          setSelectedMicDeviceId(preferredId);
          try {
            if (preferredId) localStorage.setItem('vocalai_mic_device_id', preferredId);
          } catch {
            // ignore storage errors
          }
        }
      }
    } catch {
      // ignore enumeration errors prior to permission
    }
  };

  const handleAlwaysAllowMicAndHide = async () => {
    persistAlwaysAllowMic(true, true);
    setMicErrorMsg(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setMicPermissionState('granted');
      const track = stream.getAudioTracks()[0];
      if (track?.label) {
        setConnectedMicLabel(track.label);
      }
      await refreshMicDeviceList();
      onShowToast(
        isKm
          ? 'បានអនុញ្ញាតមេក្រូហ្វូនជានិច្ច ហើយនឹងមិនបង្ហាញការជូនដំណឹងម្ដងទៀតទេ។'
          : "Microphone set to always allow — this won't show again."
      );
    } catch {
      // Permission preference saved; browser may require user click in address bar if blocked
    }
  };

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let cancelled = false;
    let statusObj: PermissionStatus | null = null;
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((status) => {
        if (cancelled) return;
        statusObj = status;
        setMicPermissionState(status.state);
        if (status.state === 'granted') {
          setMicErrorMsg(null);
          void refreshMicDeviceList();
        }
        status.onchange = () => {
          setMicPermissionState(status.state);
          if (status.state === 'granted') {
            setMicErrorMsg(null);
            void refreshMicDeviceList();
          }
        };
      })
      .catch(() => {
        // Permissions API query for microphone not supported on this browser
      });
    return () => {
      cancelled = true;
      if (statusObj) statusObj.onchange = null;
    };
  }, []);

  useEffect(() => {
    if (!showAddModal) {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      stopMicHardware();
      return;
    }
    void refreshMicDeviceList();
    const md = navigator?.mediaDevices;
    if (!md?.addEventListener) return;
    const onChange = () => void refreshMicDeviceList();
    md.addEventListener('devicechange', onChange);
    return () => {
      md.removeEventListener('devicechange', onChange);
    };
  }, [showAddModal]);

  useEffect(() => {
    return () => {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      stopMicHardware();
    };
  }, []);


  const handleSelectVoice = (voice: SystemVoiceEntry) => {
    setActiveVoiceId(voice.id);
    setActiveVoiceIdState(voice.id);
    onShowToast(
      isKm
        ? `បានជ្រើសរើសសំឡេង "${voice.name}" សម្រាប់ប្រើប្រាស់`
        : `Selected "${voice.name}" as active voice`
    );
  };

  const handlePreviewVoice = async (
    voice: SystemVoiceEntry,
    customText?: string
  ) => {
    if (isSynthesizingPreview) return;

    const textToRead =
      (customText !== undefined ? customText.trim() : previewText.trim()) ||
      voice.sampleText ||
      (voice.countryCode === 'KH'
        ? `សួស្តី! ខ្ញុំឈ្មោះ ${voice.name} រីករាយដែលបានជួយអានអត្ថបទជូនអ្នក។`
        : `Hello! I am ${voice.name}, ready to generate natural speech for you.`);

    // If we already have the exact clip synthesized for this voice & text, toggle play/pause
    if (
      previewClip?.audioUrl &&
      previewClipVoiceId === voice.id &&
      previewClip.text.trim() === textToRead
    ) {
      if (isPlayingPreview) {
        const paused = voiceSynth.pause();
        setPreviewProgress((prev) => (paused > 0 ? paused : prev));
        setIsPlayingPreview(false);
      } else {
        const resumeFrac =
          previewProgress > 0.01 && previewProgress < 0.98 ? previewProgress : 0;
        setIsPlayingPreview(true);
        voiceSynth.play(
          previewClip,
          (p) => setPreviewProgress(p),
          () => {
            setPreviewProgress(1);
            setIsPlayingPreview(false);
          },
          {
            startFraction: resumeFrac,
            resumeIfSameClip: resumeFrac > 0,
          }
        );
      }
      return;
    }

    voiceSynth.stop();
    voiceSynth.unlock();
    setIsPlayingPreview(false);
    setPreviewProgress(0);
    setIsSynthesizingPreview(true);
    setSynthesizingVoiceId(voice.id);

    const sentenceInfo = extractSentenceInfo(textToRead);
    const mergedStyle = [voice.stylePrompt, sentenceInfo.style]
      .filter(Boolean)
      .join('. ');

    try {
      const clip = await synthesizeRealVoiceClip(
        voice.id,
        textToRead,
        'studio',
        {
          voiceName: voice.voiceName,
          style: mergedStyle,
          category: voice.category,
          lang: sentenceInfo.lang,
        }
      );

      setPreviewClip((prev) => {
        if (prev?.audioUrl) revokeVoiceClip(prev);
        return clip;
      });
      setPreviewClipVoiceId(voice.id);
      incrementVoiceUsage(voice.id);
      setIsSynthesizingPreview(false);
      setSynthesizingVoiceId(null);
      setIsPlayingPreview(true);

      voiceSynth.play(
        clip,
        (p) => setPreviewProgress(p),
        () => {
          setPreviewProgress(1);
          setIsPlayingPreview(false);
        },
        {
          onAutoplayBlocked: () => setIsPlayingPreview(false),
        }
      );
    } catch (err: unknown) {
      setIsSynthesizingPreview(false);
      setSynthesizingVoiceId(null);
      onShowToast(
        err instanceof Error
          ? err.message
          : isKm
          ? 'មិនអាចបង្កើតសំឡេងសាកល្បងបានទេ'
          : 'Unable to synthesize preview audio.'
      );
    }
  };

  const handleDownloadPreviewWav = (voice: SystemVoiceEntry) => {
    if (!previewClip?.audioUrl || previewClipVoiceId !== voice.id) {
      void handlePreviewVoice(voice);
      return;
    }
    const a = document.createElement('a');
    a.href = previewClip.audioUrl;
    a.download = `${voice.name.toLowerCase().replace(/\s+/g, '-')}-preview.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onShowToast(
      isKm
        ? `កំពុងទាញយកសំឡេង ${voice.name} (.wav)…`
        : `Downloading ${voice.name} (.wav)…`
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onShowToast(
        isKm
          ? 'សូមជ្រើសរើសឯកសារសំឡេងតូចជាង 4MB'
          : 'Please choose an audio sample under 4MB'
      );
      return;
    }
    setRefFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRefAudioDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleMicRecording = async () => {
    if (isRecordingMic) {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== 'inactive'
      ) {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingMic(false);
      if (micTimerRef.current) {
        window.clearInterval(micTimerRef.current);
        micTimerRef.current = null;
      }
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      const unsupported = isKm
        ? 'កម្មវិធីរុករក ឬឧបករណ៍នេះមិនគាំទ្រការថតសំឡេងពីមេក្រូហ្វូនទេ។'
        : 'Device microphone recording is not supported in this browser.';
      setMicErrorMsg(unsupported);
      onShowToast(unsupported);
      return;
    }

    setMicErrorMsg(null);
    setIsConnectingMic(true);

    try {
      const existingTrack = micStreamRef.current?.getAudioTracks()[0];
      const existingMatchesDevice =
        !selectedMicDeviceId ||
        existingTrack?.getSettings?.().deviceId === selectedMicDeviceId;

      let stream: MediaStream;
      if (
        existingTrack &&
        existingTrack.readyState === 'live' &&
        existingMatchesDevice
      ) {
        stream = micStreamRef.current as MediaStream;
      } else {
        stopMicHardware();
        const audioConstraint: MediaTrackConstraints | boolean = selectedMicDeviceId
          ? {
              deviceId: { exact: selectedMicDeviceId },
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            }
          : {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            };

        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: audioConstraint,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        }
      }

      micStreamRef.current = stream;
      setMicPermissionState('granted');
      persistAlwaysAllowMic(true, true);

      const activeTrack = stream.getAudioTracks()[0];
      const trackLabel =
        activeTrack?.label?.trim() ||
        (isKm ? 'មេក្រូហ្វូនឧបករណ៍' : 'Device Microphone');
      setConnectedMicLabel(trackLabel);
      void refreshMicDeviceList();

      // Start live input level monitoring via Web Audio AnalyserNode
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          micAudioCtxRef.current = ctx;
          const data = new Uint8Array(analyser.frequencyBinCount);
          const tickLevel = () => {
            if (!micAudioCtxRef.current) return;
            analyser.getByteFrequencyData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) sum += data[i];
            const avg = sum / Math.max(1, data.length);
            setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
            micLevelRafRef.current = window.requestAnimationFrame(tickLevel);
          };
          micLevelRafRef.current = window.requestAnimationFrame(tickLevel);
        }
      } catch {
        // Level meter optional; recording continues cleanly
      }

      const preferredMimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const supportedMime = preferredMimeTypes.find(
        (m) =>
          typeof MediaRecorder.isTypeSupported === 'function' &&
          MediaRecorder.isTypeSupported(m)
      );

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const recordedMime =
          recorder.mimeType || supportedMime || 'audio/webm';
        if (alwaysAllowMic || showAddModal) {
          stopMicMeters();
        } else {
          stopMicHardware();
        }
        const blob = new Blob(chunks, { type: recordedMime });
        const ext = recordedMime.includes('mp4')
          ? 'm4a'
          : recordedMime.includes('ogg')
          ? 'ogg'
          : 'webm';
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setRefAudioDataUrl(reader.result);
            setRefFileName(
              `mic-voice-sample-${Date.now().toString().slice(-4)}.${ext}`
            );
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsConnectingMic(false);
      setRecordingSeconds(0);
      setIsRecordingMic(true);
      micTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch (err: unknown) {
      setIsConnectingMic(false);
      stopMicHardware();
      const errName = (err as { name?: string })?.name || '';
      const isPermissionDenied =
        errName === 'NotAllowedError' || errName === 'PermissionDeniedError';
      if (isPermissionDenied) {
        setMicPermissionState('denied');
      }
      const msg =
        errName === 'NotFoundError' || errName === 'DevicesNotFoundError'
          ? isKm
            ? 'រកមិនឃើញមេក្រូហ្វូនភ្ជាប់ជាមួយឧបករណ៍របស់អ្នកទេ។'
            : 'No microphone was found on your device.'
          : errName === 'NotReadableError' || errName === 'TrackStartError'
          ? isKm
            ? 'មេក្រូហ្វូនកំពុងត្រូវបានប្រើដោយកម្មវិធីផ្សេងទៀត។'
            : 'Your device microphone is currently in use by another app.'
          : isKm
          ? 'សូមអនុញ្ញាតការប្រើប្រាស់មេក្រូហ្វូន (Allow Microphone) ក្នុងកម្មវិធីរុករករបស់អ្នក។'
          : 'Microphone permission denied. Allow microphone access in your browser and try again.';
      if (!(isPermissionDenied && micDontShowAgain)) {
        setMicErrorMsg(msg);
        onShowToast(msg);
      }
    }
  };

  const handleCreateCustomVoice = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) {
      onShowToast(
        isKm ? 'សូមបញ្ចូលឈ្មោះសំឡេងរបស់អ្នក' : 'Please enter a voice name'
      );
      return;
    }

    const langObj =
      LANGUAGE_OPTIONS.find((l) => l.code === newLangCode) ?? LANGUAGE_OPTIONS[0];
    const gradObj =
      GRADIENT_CLASS_OPTIONS.find((g) => g.id === newGradientId) ??
      GRADIENT_CLASS_OPTIONS[2];

    const created = addCustomVoiceToSystem({
      name: trimmedName,
      language: langObj.en,
      languageKm: langObj.km,
      countryCode: langObj.code,
      gender: newGender,
      category: newCategory,
      voiceName: newVoiceEngine,
      stylePrompt: newStylePrompt,
      sampleText: newSampleText,
      avatarGradient: gradObj.id,
      referenceAudioDataUrl: refAudioDataUrl,
      referenceFileName: refFileName,
    });

    setNewName('');
    setNewStylePrompt('');
    setNewSampleText('');
    setRefAudioDataUrl(undefined);
    setRefFileName(undefined);
    setShowAddModal(false);
    setActiveTab('my-voices');

    onShowToast(
      isKm
        ? `បានបន្ថែមសំឡេង "${created.name}" ទៅក្នុងប្រព័ន្ធ និងដាក់ឱ្យប្រើប្រាស់!`
        : `Added "${created.name}" to the system and set as In Use!`
    );
  };

  // Filter and sort voices
  const sourceList = activeTab === 'my-voices' ? customVoices : allVoices;
  const filteredVoices = sourceList
    .filter((v) => {
      if (!voiceMatchesLanguageCode(v, langFilter)) return false;
      if (genderFilter !== 'all' && v.gender !== genderFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.language.toLowerCase().includes(q) ||
        v.languageKm.toLowerCase().includes(q) ||
        v.gender.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'popular') return b.usageCount - a.usageCount;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      // 'newest' keeps custom voices first, then groups by language type (Khmer, English, Chinese...)
      if (a.isCustom && !b.isCustom) return -1;
      if (!a.isCustom && b.isCustom) return 1;
      const rankA = LANGUAGE_ORDER_RANK[a.countryCode] ?? 99;
      const rankB = LANGUAGE_ORDER_RANK[b.countryCode] ?? 99;
      if (rankA !== rankB) return rankA - rankB;
      return b.usageCount - a.usageCount;
    });

  const selectedLanguageOption = LANGUAGE_OPTIONS.find(
    (l) => l.code === langFilter
  );

  const renderVoiceRow = (voice: SystemVoiceEntry, index: number) => {
    const isInUse = voice.id === activeVoiceId;
    const isThisPreviewPlaying =
      isPlayingPreview && previewClipVoiceId === voice.id;
    const isThisSynthesizing =
      isSynthesizingPreview && synthesizingVoiceId === voice.id;
    const gradClass = resolveAvatarGradientClass(voice, index);

    return (
      <div
        key={voice.id}
        className={`relative flex items-center justify-between gap-3 px-3.5 py-3 transition-colors ${
          isInUse
            ? 'bg-ink/[0.08] dark:bg-white/[0.08]'
            : 'hover:bg-ink/[0.03] dark:hover:bg-white/[0.03]'
        }`}
      >
        {/* Left: Avatar + Name & Language */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => void handlePreviewVoice(voice)}
            title={
              isKm
                ? `ស្ដាប់សំឡេងគំរូ ${voice.name}`
                : `Preview ${voice.name}`
            }
            className="relative w-10 h-10 rounded-full shrink-0 flex items-center justify-center cursor-pointer group focus:outline-none"
          >
            <span
              className={`w-9 h-9 rounded-full ${gradClass} transition-transform group-hover:scale-105 ${
                isInUse ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
              }`}
            />
            {isThisPreviewPlaying && (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                </span>
              </span>
            )}
            {isInUse && (
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-ink text-surface flex items-center justify-center border border-surface">
                <svg
                  width="9"
                  height="9"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-ink truncate">
                {voice.name}
              </span>
              {voice.isCustom && (
                <span className="px-1.5 py-0.5 rounded bg-accent-soft text-accent-ink text-[10px] font-medium">
                  {isKm ? 'សំឡេងខ្ញុំ' : 'Custom'}
                </span>
              )}
              {voice.inDatabase && (
                <span
                  title={isKm ? 'បានរក្សាទុកក្នុង Database' : 'Stored in database'}
                  className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono"
                >
                  DB
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-ink-3 mt-0.5">
              <CountryFlagIcon code={voice.countryCode} />
              <span className="truncate">
                {isKm ? voice.languageKm : voice.language}
              </span>
            </div>
          </div>
        </div>

        {/* Middle: Age + Usage Count (matching kiritts.com) */}
        <div className="flex items-center gap-3 sm:gap-5 text-xs text-ink-3 font-mono tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1" title="Added">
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
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 14" />
            </svg>
            <span>{voice.ageLabel}</span>
          </span>

          <span className="inline-flex items-center gap-1 min-w-[46px]" title="Generations">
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
              <path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3" />
            </svg>
            <span>{voice.usageLabel}</span>
          </span>
        </div>

        {/* Right: Small Listen button + "✓ In use" or "✨ Use" pill + 3-dots menu */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isSynthesizingPreview && !isThisSynthesizing}
            onClick={() => void handlePreviewVoice(voice)}
            title={
              isThisPreviewPlaying
                ? isKm
                  ? `ផ្អាកសំឡេង ${voice.name}`
                  : `Pause ${voice.name}`
                : isKm
                ? `ស្ដាប់សំឡេង ${voice.name}`
                : `Listen to ${voice.name}`
            }
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
              isThisPreviewPlaying
                ? 'bg-accent text-white border-accent'
                : 'bg-surface border-line text-ink-2 hover:text-ink hover:border-ink/40'
            }`}
          >
            {isThisSynthesizing ? (
              <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
            ) : isThisPreviewPlaying ? (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            )}
            <span>
              {isThisSynthesizing
                ? isKm
                  ? 'កំពុងអាន…'
                  : 'Loading…'
                : isThisPreviewPlaying
                ? isKm
                  ? 'ផ្អាក'
                  : 'Pause'
                : isKm
                ? 'ស្ដាប់'
                : 'Listen'}
            </span>
          </button>

          {isInUse ? (
            <button
              type="button"
              onClick={() => {
                if (onOpenInStudio) onOpenInStudio(voice.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink/10 dark:bg-white/10 text-ink text-xs font-medium cursor-pointer"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{isKm ? 'កំពុងប្រើ' : 'In use'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSelectVoice(voice)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ink text-surface hover:opacity-90 transition-opacity text-xs font-medium cursor-pointer"
            >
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
              <span>{isKm ? 'ប្រើ' : 'Use'}</span>
            </button>
          )}

          {/* 3-dots action menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenuVoiceId((prev) =>
                  prev === voice.id ? null : voice.id
                )
              }
              aria-label="Voice options"
              className="w-7 h-7 rounded-full hover:bg-ink/10 dark:hover:bg-white/10 flex items-center justify-center text-ink-3 hover:text-ink cursor-pointer"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="1.8" />
                <circle cx="12" cy="12" r="1.8" />
                <circle cx="12" cy="19" r="1.8" />
              </svg>
            </button>

            {openMenuVoiceId === voice.id && (
              <div className="absolute right-0 top-8 z-30 w-44 rounded-xl bg-surface border border-line shadow-lg py-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuVoiceId(null);
                    void handlePreviewVoice(voice);
                  }}
                  className="w-full px-3 py-2 text-left text-ink hover:bg-sunk flex items-center gap-2 cursor-pointer"
                >
                  <span>🔊</span>
                  <span>{isKm ? 'ស្ដាប់សំឡេងសាកល្បង' : 'Preview voice'}</span>
                </button>
                {onOpenInStudio && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenuVoiceId(null);
                      handleSelectVoice(voice);
                      onOpenInStudio(voice.id);
                    }}
                    className="w-full px-3 py-2 text-left text-ink hover:bg-sunk flex items-center gap-2 cursor-pointer"
                  >
                    <span>🎙️</span>
                    <span>{isKm ? 'បើកក្នុងស្ទូឌីយោ' : 'Use in Studio'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuVoiceId(null);
                    handleDownloadPreviewWav(voice);
                  }}
                  className="w-full px-3 py-2 text-left text-ink hover:bg-sunk flex items-center gap-2 cursor-pointer"
                >
                  <span>⬇️</span>
                  <span>{isKm ? 'ទាញយកសំឡេង (.wav)' : 'Download sample (.wav)'}</span>
                </button>
                {voice.isCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenuVoiceId(null);
                      removeCustomVoiceFromSystem(voice.id);
                      onShowToast(
                        isKm
                          ? `បានលុបសំឡេង "${voice.name}" ចេញពីប្រព័ន្ធ`
                          : `Removed "${voice.name}" from system`
                      );
                    }}
                    className="w-full px-3 py-2 text-left text-red-500 hover:bg-sunk flex items-center gap-2 cursor-pointer border-t border-line/60"
                  >
                    <span>🗑️</span>
                    <span>{isKm ? 'លុបសំឡេងនេះ' : 'Delete custom voice'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto pb-8 space-y-5">
      {/* Main Select Voice Card matching kiritts.com/dashboard */}
      <div className="card p-4 sm:p-6 space-y-5">
        {/* Top Handle & Centered Title */}
        <div className="text-center space-y-1">
          <div className="w-10 h-1 rounded-full bg-line mx-auto mb-2.5" />
          <h1 className="text-lg sm:text-xl font-semibold text-ink tracking-tight">
            {isKm ? 'ជ្រើសរើស និងបន្ថែមសំឡេង (Select Voice)' : 'Select Voice'}
          </h1>
          <p className="text-xs text-ink-3">
            {isKm
              ? 'ជ្រើសរើសសំឡេងសម្រាប់បង្កើតសំឡេងនិយាយ ឬចុច (+) ដើម្បីបន្ថែមសំឡេងផ្ទាល់ខ្លួនរបស់អ្នកទៅក្នុងប្រព័ន្ធ'
              : 'Pick the voice this speech is generated in, or click (+) to add your own voice to the system'}
          </p>
        </div>

        {/* Database Sync Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sunk border border-line/70 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                dbSync.totalInDb >= allVoices.length && allVoices.length > 0
                  ? 'bg-emerald-500'
                  : dbSync.totalInDb > 0
                  ? 'bg-amber-500'
                  : 'bg-ink-3/50'
              }`}
            />
            <span className="text-ink-2 truncate">
              {dbSync.isLoading
                ? isKm
                  ? 'កំពុងផ្ទុកសំឡេងពី Database…'
                  : 'Loading voices from database…'
                : isKm
                ? `Database៖ ${dbSync.totalInDb} / ${allVoices.length} សំឡេងត្រូវបានរក្សាទុក`
                : `Database: ${dbSync.totalInDb} / ${allVoices.length} voices stored`}
            </span>
          </div>

          <button
            type="button"
            disabled={dbSync.isSyncing}
            onClick={() => void handleStoreAllVoicesInDb()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ink text-surface hover:opacity-90 disabled:opacity-60 text-[11px] font-medium shrink-0 cursor-pointer transition-opacity"
          >
            {dbSync.isSyncing ? (
              <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />
            ) : (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              </svg>
            )}
            <span>
              {dbSync.isSyncing
                ? isKm
                  ? 'កំពុងរក្សាទុក…'
                  : 'Storing…'
                : !dbUser
                ? isKm
                  ? 'ចូល Google & រក្សាទុកទាំងអស់ក្នុង DB'
                  : 'Sign in & Store All in DB'
                : isKm
                ? 'រក្សាទុកសំឡេងទាំងអស់ក្នុង Database'
                : 'Store All Voices in Database'}
            </span>
          </button>
        </div>

        {/* Segmented Tabs: Explore 33 | My voices 0 */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-sunk border border-line/60">
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'explore'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-3 hover:text-ink'
            }`}
          >
            <span>{isKm ? 'ស្វែងរក (Explore)' : 'Explore'}</span>
            <span className="px-2 py-0.5 rounded-full bg-sunk text-ink-2 text-[11px] font-mono tabular-nums">
              {allVoices.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my-voices')}
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-full text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'my-voices'
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-3 hover:text-ink'
            }`}
          >
            <span>{isKm ? 'សំឡេងរបស់ខ្ញុំ (My voices)' : 'My voices'}</span>
            <span className="px-2 py-0.5 rounded-full bg-sunk text-ink-2 text-[11px] font-mono tabular-nums">
              {customVoices.length}
            </span>
          </button>
        </div>

        {/* Search Bar + Filter + (+) Add Voice Button + Sort + Refresh */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isKm
                  ? 'ស្វែងរកឈ្មោះ ភាសា ភេទ ប្រភេទសំឡេង...'
                  : 'Search name, language, gender, category...'
              }
              className="w-full pl-9 pr-4 py-2 rounded-full bg-sunk border border-line/70 text-xs text-ink placeholder:text-ink-3 focus:outline-none focus:border-ink"
            />
          </div>

          {/* Filter button */}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            title={isKm ? 'តម្រងសំឡេង' : 'Filter voices'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
              showFilters || langFilter !== 'all' || genderFilter !== 'all'
                ? 'bg-ink text-surface border-ink'
                : 'bg-sunk border-line/70 text-ink-2 hover:text-ink'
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
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
          </button>

          {/* Black Circular (+) Add Voice Button matching kiritts.com */}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            title={
              isKm
                ? 'បន្ថែមសំឡេងថ្មីទៅក្នុងប្រព័ន្ធ (Add Voice)'
                : 'Add new voice to the system'
            }
            className="h-9 px-3.5 rounded-full bg-ink text-surface hover:opacity-90 flex items-center justify-center gap-1.5 text-xs font-medium shrink-0 cursor-pointer shadow-xs"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span className="hidden sm:inline">
              {isKm ? 'បន្ថែមសំឡេង' : 'Add Voice'}
            </span>
          </button>

          {/* Sort pill: ↑↓ Newest ▾ */}
          <button
            type="button"
            onClick={() =>
              setSortBy((prev) =>
                prev === 'newest'
                  ? 'popular'
                  : prev === 'popular'
                  ? 'name'
                  : 'newest'
              )
            }
            className="h-9 px-3.5 rounded-full bg-sunk border border-line/70 text-xs text-ink-2 hover:text-ink flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span className="text-[11px]">↑↓</span>
            <span>
              {sortBy === 'newest'
                ? isKm
                  ? 'ថ្មីបំផុត'
                  : 'Newest'
                : sortBy === 'popular'
                ? isKm
                  ? 'ពេញនិយម'
                  : 'Popular'
                : isKm
                ? 'ឈ្មោះ A–Z'
                : 'Name A–Z'}
            </span>
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {/* Refresh circular button */}
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setLangFilter('all');
              setGenderFilter('all');
              void loadVoicesFromDatabase({ force: true }).then((voices) => {
                setAllVoices(voices);
                setCustomVoices(getCustomVoices());
                onShowToast(
                  isKm
                    ? 'បានផ្ទុកបញ្ជីសំឡេងពី Database ឡើងវិញ'
                    : 'Refreshed voice library from database'
                );
              });
            }}
            title={isKm ? 'ផ្ទុកឡើងវិញ' : 'Refresh'}
            className="w-9 h-9 rounded-full bg-sunk border border-line/70 text-ink-2 hover:text-ink flex items-center justify-center shrink-0 cursor-pointer"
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
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>

        {/* Collapsible Filter Chips */}
        {showFilters && (
          <div className="p-3 rounded-xl bg-sunk border border-line/70 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-ink-3 mr-1">
                {isKm ? 'ភាសា៖' : 'Language:'}
              </span>
              <button
                type="button"
                onClick={() => setLangFilter('all')}
                className={`px-2.5 py-1 rounded-full cursor-pointer ${
                  langFilter === 'all'
                    ? 'bg-ink text-surface'
                    : 'bg-surface text-ink-2 hover:text-ink'
                }`}
              >
                {isKm ? 'ទាំងអស់' : 'All'}
              </button>
              {LANGUAGE_OPTIONS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLangFilter(l.code)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full cursor-pointer ${
                    langFilter === l.code
                      ? 'bg-ink text-surface'
                      : 'bg-surface text-ink-2 hover:text-ink'
                  }`}
                >
                  <CountryFlagIcon code={l.code} />
                  <span>{isKm ? l.km : l.en}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-ink-3 mr-1">
                {isKm ? 'ភេទ៖' : 'Gender:'}
              </span>
              {(['all', 'female', 'male'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer capitalize ${
                    genderFilter === g
                      ? 'bg-ink text-surface'
                      : 'bg-surface text-ink-2 hover:text-ink'
                  }`}
                >
                  {g === 'all'
                    ? isKm
                      ? 'ទាំងអស់'
                      : 'All'
                    : g === 'female'
                    ? isKm
                      ? 'ស្រី (Female)'
                      : 'Female'
                    : isKm
                    ? 'ប្រុស (Male)'
                    : 'Male'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ADD VOICE MODAL / DRAWER */}
        {showAddModal && (
          <form
            onSubmit={handleCreateCustomVoice}
            className="p-4 sm:p-5 rounded-2xl bg-sunk border border-line space-y-4 view-in"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-ink">
                  {isKm
                    ? 'បន្ថែមសំឡេងថ្មីទៅក្នុងប្រព័ន្ធ (Add Voice to System)'
                    : 'Add Voice to System'}
                </h2>
                <p className="text-xs text-ink-3">
                  {isKm
                    ? 'បង្កើត ឬបញ្ចូលគំរូសំឡេងផ្ទាល់ខ្លួនរបស់អ្នក ដើម្បីប្រើប្រាស់ក្នុងប្រព័ន្ធ Vocal AI'
                    : 'Configure or record your custom voice profile to use across Studio and Voices'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="ctl text-xs cursor-pointer"
              >
                {isKm ? 'បិទ' : 'Close'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm ? 'ឈ្មោះសំឡេង (Voice Name) *' : 'Voice Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={isKm ? 'ឧ. សុភី, វណ្ណៈ, Maly Pro...' : 'e.g. Sophy, Vannak, My Voice...'}
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm ? 'ភាសា (Language)' : 'Language'}
                </label>
                <select
                  value={newLangCode}
                  onChange={(e) =>
                    setNewLangCode(
                      e.target.value as SystemVoiceEntry['countryCode']
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {isKm ? `${l.km} (${l.en})` : l.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm ? 'ភេទ និងប្រភេទសំឡេង (Gender & Category)' : 'Gender & Category'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newGender}
                    onChange={(e) =>
                      setNewGender(e.target.value as 'female' | 'male')
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                  >
                    <option value="female">{isKm ? 'ស្រី (Female)' : 'Female'}</option>
                    <option value="male">{isKm ? 'ប្រុស (Male)' : 'Male'}</option>
                  </select>

                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(
                        e.target.value as SystemVoiceEntry['category']
                      )
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                  >
                    <option value="narration">{isKm ? 'និទានរឿង' : 'Narration'}</option>
                    <option value="conversational">{isKm ? 'សន្ទនា' : 'Conversational'}</option>
                    <option value="storytelling">{isKm ? 'អានសៀវភៅ' : 'Storytelling'}</option>
                    <option value="news">{isKm ? 'ព័ត៌មាន' : 'News'}</option>
                    <option value="commercial">{isKm ? 'ពាណិជ្ជកម្ម' : 'Commercial'}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm ? 'ទម្រង់សំឡេង AI (Base Timbre Engine)' : 'Base AI Timbre Engine'}
                </label>
                <select
                  value={newVoiceEngine}
                  onChange={(e) =>
                    setNewVoiceEngine(e.target.value as GeminiVoiceEngine)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                >
                  <option value="Kore">Kore — Warm & Expressive Female</option>
                  <option value="Zephyr">Zephyr — Bright & Crisp Female</option>
                  <option value="Puck">Puck — Natural Conversational</option>
                  <option value="Charon">Charon — Calm & Deep Male</option>
                  <option value="Fenrir">Fenrir — Energetic Broadcaster Male</option>
                </select>
              </div>
            </div>

            {/* Voice Sample Upload or Live Microphone Recording */}
            <div className="p-3 rounded-xl bg-surface border border-line space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-medium text-ink block">
                    {isKm
                      ? 'គំរូសំឡេងយោង (បង្ហោះឯកសារ ឬថតសំឡេងផ្ទាល់)'
                      : 'Voice Reference Sample (Upload Audio or Record Mic)'}
                  </span>
                  <span className="text-[11px] text-ink-3">
                    {isKm
                      ? 'បង្ហោះឯកសារសំឡេង (.wav, .mp3, .m4a) ឬចុចថតសំឡេងរបស់អ្នកផ្ទាល់'
                      : 'Upload a reference voice clip (.wav, .mp3, .m4a) or record directly from your microphone'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="ctl text-xs cursor-pointer"
                  >
                    📁 {isKm ? 'ជ្រើសរើសឯកសារសំឡេង' : 'Upload Audio'}
                  </button>

                  <button
                    type="button"
                    disabled={isConnectingMic}
                    onClick={() => void handleToggleMicRecording()}
                    title={
                      connectedMicLabel
                        ? `${isKm ? 'មេក្រូហ្វូន៖' : 'Mic:'} ${connectedMicLabel}`
                        : isKm
                        ? 'ភ្ជាប់ និងថតសំឡេងពីមេក្រូហ្វូនឧបករណ៍របស់អ្នក'
                        : 'Connect and record from your device microphone'
                    }
                    className={`ctl text-xs cursor-pointer inline-flex items-center gap-1.5 ${
                      isRecordingMic
                        ? 'bg-red-600 text-white border-red-600 hover:bg-red-700'
                        : ''
                    }`}
                  >
                    {isConnectingMic ? (
                      <>
                        <span className="w-2.5 h-2.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                        <span>{isKm ? 'កំពុងភ្ជាប់ Mic…' : 'Connecting Mic…'}</span>
                      </>
                    ) : isRecordingMic ? (
                      <>
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        <span>
                          {isKm
                            ? `⏹ បញ្ឈប់ (${recordingSeconds}s)`
                            : `⏹ Stop (${recordingSeconds}s)`}
                        </span>
                      </>
                    ) : (
                      <span>
                        {isKm ? '🎙️ ភ្ជាប់ & ថត Mic' : '🎙️ Connect & Record Mic'}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Always-Allow Microphone Preference Banner (dismissible with "Don't show again") */}
              {!micDontShowAgain && micPermissionState !== 'granted' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/60 text-[11px]">
                  <span className="text-ink-2">
                    {isKm
                      ? 'អនុញ្ញាតមេក្រូហ្វូនជានិច្ច ដើម្បីភ្ជាប់ថតសំឡេងភ្លាមៗ'
                      : 'Always allow microphone access for instant recording'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleAlwaysAllowMicAndHide()}
                      className="ctl ctl-dark text-[11px] px-2.5 py-1 cursor-pointer"
                    >
                      {isKm ? 'អនុញ្ញាតជានិច្ច' : 'Always allow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        persistAlwaysAllowMic(alwaysAllowMic, true);
                        setMicErrorMsg(null);
                      }}
                      className="ctl text-[11px] px-2.5 py-1 cursor-pointer"
                    >
                      {isKm ? 'កុំបង្ហាញម្ដងទៀត' : "Don't show again"}
                    </button>
                  </div>
                </div>
              )}

              {/* Device Microphone Selector + Live Input Level */}
              {(micDevices.length > 0 || isRecordingMic || (micErrorMsg && !micDontShowAgain)) && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/60 text-[11px]">
                  {micDevices.length > 0 && (
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-ink-3 shrink-0">
                        {isKm ? 'ឧបករណ៍ Mic៖' : 'Device mic:'}
                      </span>
                      <select
                        value={selectedMicDeviceId}
                        disabled={isRecordingMic}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedMicDeviceId(nextId);
                          try {
                            localStorage.setItem('vocalai_mic_device_id', nextId);
                          } catch {
                            // ignore storage errors
                          }
                        }}
                        className="min-w-0 max-w-[240px] truncate px-2 py-1 rounded-lg bg-sunk border border-line text-ink focus:outline-none focus:border-ink disabled:opacity-60"
                      >
                        {micDevices.map((d, idx) => (
                          <option key={d.deviceId || idx} value={d.deviceId}>
                            {d.label ||
                              (isKm
                                ? `មេក្រូហ្វូន ${idx + 1}`
                                : `Microphone ${idx + 1}`)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {isRecordingMic && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-red-500 font-medium">
                        {connectedMicLabel
                          ? connectedMicLabel.slice(0, 26)
                          : isKm
                          ? 'កំពុងភ្ជាប់ Mic…'
                          : 'Mic live'}
                      </span>
                      <div className="w-20 h-2 rounded-full bg-sunk overflow-hidden border border-line/70">
                        <div
                          className="h-full bg-emerald-500 transition-[width] duration-75"
                          style={{ width: `${Math.max(8, micLevel)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {micErrorMsg && !isRecordingMic && !micDontShowAgain && (
                    <span className="text-red-500">{micErrorMsg}</span>
                  )}
                </div>
              )}

              {refAudioDataUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/60">
                  <span className="text-[11px] text-ink-2 truncate max-w-[220px]">
                    ✓ {refFileName || 'voice-sample.wav'}
                  </span>
                  <audio
                    controls
                    src={refAudioDataUrl}
                    className="h-7 max-w-[220px]"
                  />
                </div>
              )}
            </div>

            {/* Speaking Style Instruction & Avatar Gradient */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm
                    ? 'ការណែនាំអំពីទឹកដមសំឡេង (Speaking Style)'
                    : 'Voice Tone & Style Instruction'}
                </label>
                <input
                  type="text"
                  value={newStylePrompt}
                  onChange={(e) => setNewStylePrompt(e.target.value)}
                  placeholder={
                    isKm
                      ? 'ឧ. សំឡេងទន់ភ្លន់ ច្បាស់ល្អ បែបអ្នកនិទានរឿងខ្មែរ...'
                      : 'e.g. Warm, natural Khmer tone with gentle pacing...'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:border-ink"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-ink block">
                  {isKm ? 'ពណ៌រូបតំណាង (Avatar Style)' : 'Avatar Color'}
                </label>
                <div className="flex items-center gap-2 pt-1">
                  {GRADIENT_CLASS_OPTIONS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setNewGradientId(g.id)}
                      title={g.label}
                      className={`w-6 h-6 rounded-full ${g.className} cursor-pointer transition-transform ${
                        newGradientId === g.id
                          ? 'ring-2 ring-ink ring-offset-2 ring-offset-sunk scale-110'
                          : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="ctl text-xs px-3.5 py-2 cursor-pointer"
              >
                {isKm ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="ctl ctl-dark text-xs px-4 py-2 cursor-pointer"
              >
                + {isKm ? 'បន្ថែមសំឡេងទៅក្នុងប្រព័ន្ធ' : 'Add Voice to System'}
              </button>
            </div>
          </form>
        )}

        {/* VOICE LIST SECTIONS */}
        {activeTab === 'my-voices' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-ink-3 px-1">
              <span className="font-medium">
                {isKm ? 'សំឡេងដែលបានបន្ថែមដោយអ្នក (My voices)' : 'My voices'}
              </span>
              <span className="font-mono">{customVoices.length}</span>
            </div>

            {filteredVoices.length === 0 ? (
              <div className="p-8 rounded-2xl bg-sunk/60 border border-dashed border-line text-center space-y-3">
                <div className="text-sm font-medium text-ink">
                  {isKm
                    ? 'មិនទាន់មានសំឡេងផ្ទាល់ខ្លួននៅឡើយទេ'
                    : 'No custom voices added yet'}
                </div>
                <p className="text-xs text-ink-3 max-w-sm mx-auto">
                  {isKm
                    ? 'ចុចប៊ូតុងខាងក្រោមដើម្បីបន្ថែមសំឡេងផ្ទាល់ខ្លួនរបស់អ្នក (ថតសំឡេង ឬបង្ហោះឯកសារសំឡេង) ទៅក្នុងប្រព័ន្ធ Vocal AI។'
                    : 'Add your own custom voice profile (upload a voice clip or record with your microphone) to use across Vocal AI.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="ctl ctl-dark text-xs px-4 py-2 cursor-pointer mx-auto"
                >
                  + {isKm ? 'បន្ថែមសំឡេងដំបូងរបស់អ្នក' : 'Add Your First Voice'}
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-sunk/50 border border-line/60 divide-y divide-line/50 overflow-hidden">
                {filteredVoices.map((v, idx) => renderVoiceRow(v, idx))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Voice Types Dropdown List + Quick Pills: All, Khmer, English, Chinese, Vietnamese, Thai, Japanese, French */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <label
                  htmlFor="voice-type-dropdown"
                  className="text-xs font-medium text-ink"
                >
                  {isKm ? 'សំឡេងទាំងអស់ (All voices)' : 'All voices'}
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-ink-3">
                    {isKm ? 'ប្រភេទសំឡេង៖' : 'Voice type:'}
                  </span>
                  <select
                    id="voice-type-dropdown"
                    value={langFilter}
                    onChange={(e) => setLangFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-full bg-sunk border border-line text-xs font-medium text-ink focus:outline-none focus:border-ink cursor-pointer"
                  >
                    <option value="all">
                      🌐 {isKm ? `សំឡេងទាំងអស់ (All — ${allVoices.length})` : `All voices (${allVoices.length})`}
                    </option>
                    {LANGUAGE_OPTIONS.map((l) => {
                      const count = allVoices.filter((v) =>
                        voiceMatchesLanguageCode(v, l.code)
                      ).length;
                      const flagEmoji =
                        l.code === 'KH'
                          ? '🇰🇭'
                          : l.code === 'GB'
                          ? '🇬🇧'
                          : l.code === 'CN'
                          ? '🇨🇳'
                          : l.code === 'VN'
                          ? '🇻🇳'
                          : l.code === 'TH'
                          ? '🇹🇭'
                          : l.code === 'JP'
                          ? '🇯🇵'
                          : '🇫🇷';
                      return (
                        <option key={l.code} value={l.code}>
                          {flagEmoji} {isKm ? `${l.km} (${l.en})` : l.en} ({count})
                        </option>
                      );
                    })}
                  </select>
                  <span className="text-xs font-mono text-ink-3 tabular-nums">
                    {filteredVoices.length}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setLangFilter('all')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                    langFilter === 'all'
                      ? 'bg-ink text-surface border-ink shadow-xs'
                      : 'bg-sunk border-line/70 text-ink-2 hover:text-ink hover:border-ink/40'
                  }`}
                >
                  <span>{isKm ? 'ទាំងអស់' : 'All'}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                      langFilter === 'all'
                        ? 'bg-surface/20 text-surface'
                        : 'bg-surface text-ink-3'
                    }`}
                  >
                    {allVoices.length}
                  </span>
                </button>

                {LANGUAGE_OPTIONS.map((l) => {
                  const count = allVoices.filter((v) =>
                    voiceMatchesLanguageCode(v, l.code)
                  ).length;
                  const active = langFilter === l.code;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLangFilter(l.code)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-ink text-surface border-ink shadow-xs'
                          : 'bg-sunk border-line/70 text-ink-2 hover:text-ink hover:border-ink/40'
                      }`}
                    >
                      <CountryFlagIcon code={l.code} />
                      <span>{isKm ? l.km : l.en}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                          active
                            ? 'bg-surface/20 text-surface'
                            : 'bg-surface text-ink-3'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Unified All voices list */}
            <div className="space-y-2">
              {selectedLanguageOption && (
                <div className="flex items-center justify-between text-xs text-ink-3 px-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sunk border border-line/70 text-ink-2 text-[11px] font-medium">
                    <CountryFlagIcon code={selectedLanguageOption.code} />
                    <span>
                      {isKm
                        ? selectedLanguageOption.km
                        : selectedLanguageOption.en}
                    </span>
                  </span>
                </div>
              )}

              {filteredVoices.length === 0 ? (
                <div className="p-8 rounded-2xl bg-sunk/60 border border-dashed border-line text-center text-xs text-ink-3">
                  {isKm
                    ? 'រកមិនឃើញសំឡេងដែលត្រូវនឹងការស្វែងរកទេ'
                    : 'No voices match your current filter'}
                </div>
              ) : (
                <div className="rounded-2xl bg-sunk/50 border border-line/60 divide-y divide-line/50 overflow-hidden">
                  {filteredVoices.map((v, idx) => renderVoiceRow(v, idx))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
