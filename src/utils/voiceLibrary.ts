export type GeminiVoiceEngine = 'Kore' | 'Zephyr' | 'Puck' | 'Charon' | 'Fenrir';

export interface SystemVoiceEntry {
  id: string;
  name: string;
  language: string;
  languageKm: string;
  countryCode: 'KH' | 'VN' | 'CN' | 'GB' | 'US' | 'TH' | 'JP' | 'FR';
  gender: 'female' | 'male';
  category: 'narration' | 'conversational' | 'storytelling' | 'news' | 'commercial';
  ageLabel: string;
  usageCount: number;
  usageLabel: string;
  recommended: boolean;
  isCustom?: boolean;
  avatarGradient: string;
  voiceName: GeminiVoiceEngine;
  stylePrompt: string;
  sampleText: string;
  referenceAudioDataUrl?: string;
  referenceFileName?: string;
  createdAtMs: number;
}

export const AVATAR_GRADIENTS: { id: string; css: string; label: string }[] = [
  {
    id: 'sunset-slate',
    css: 'linear-gradient(135deg, #c08477 0%, #7d7488 55%, #4a5568 100%)',
    label: 'Dusk Slate',
  },
  {
    id: 'amber-violet',
    css: 'linear-gradient(135deg, #d69e5c 0%, #9b7a78 55%, #5f677d 100%)',
    label: 'Warm Amber',
  },
  {
    id: 'rose-indigo',
    css: 'linear-gradient(135deg, #d89b9e 0%, #9d94b8 55%, #6c7a9c 100%)',
    label: 'Rose Indigo',
  },
  {
    id: 'peach-sky',
    css: 'linear-gradient(135deg, #d99b82 0%, #9ca3b8 55%, #64748b 100%)',
    label: 'Peach Sky',
  },
  {
    id: 'sky-mauve',
    css: 'linear-gradient(135deg, #64748b 0%, #9488a6 55%, #d69e8c 100%)',
    label: 'Sky Mauve',
  },
  {
    id: 'emerald-sand',
    css: 'linear-gradient(135deg, #5f7d7a 0%, #8f9489 55%, #cfa07a 100%)',
    label: 'Emerald Sand',
  },
];

export const BUILTIN_SYSTEM_VOICES: SystemVoiceEntry[] = [
  {
    id: 'kiri-xiaoyu',
    name: 'Xiaoyu',
    language: 'Chinese',
    languageKm: 'ចិន',
    countryCode: 'CN',
    gender: 'female',
    category: 'conversational',
    ageLabel: '1mo',
    usageCount: 499,
    usageLabel: '499',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Xiaoyu: smooth, bright female voice with fluent Chinese, English, and Khmer clarity',
    sampleText: '你好，我是小雨，很高兴为您生成自然流畅的语音。',
    createdAtMs: 1793900000000,
  },
  {
    id: 'kiri-emma',
    name: 'Emma',
    language: 'English',
    languageKm: 'អង់គ្លេស',
    countryCode: 'GB',
    gender: 'female',
    category: 'narration',
    ageLabel: '1mo',
    usageCount: 1400,
    usageLabel: '1.4K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Kore',
    stylePrompt:
      'Emma: polished British-inflected English female narrator with refined, warm studio delivery',
    sampleText: 'Hello, I am Emma. Pick any sentence and I will read it with natural studio clarity.',
    createdAtMs: 1793800000000,
  },
  {
    id: 'kiri-nita',
    name: 'Nita',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'conversational',
    ageLabel: '3mo',
    usageCount: 45000,
    usageLabel: '45K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Nita: bright, friendly, expressive young Cambodian Khmer female voice with lively conversational cadence',
    sampleText: 'សួស្តី! ខ្ញុំឈ្មោះ នីតា ជាសំឡេង AI ភាសាខ្មែរដ៏រស់រវើក និងច្បាស់ល្អ។',
    createdAtMs: 1789000000000,
  },
  {
    id: 'kiri-bora',
    name: 'Bora',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'narration',
    ageLabel: '7mo',
    usageCount: 89500,
    usageLabel: '89.5K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[3].css,
    voiceName: 'Charon',
    stylePrompt:
      'Bora: calm, resonant, authoritative Cambodian Khmer male voice for narration, news, and storytelling',
    sampleText: 'សូមស្វាគមន៍! ខ្ញុំគឺ បូរ៉ា សម្រាប់អានអត្ថបទព័ត៌មាន និងនិទានរឿងជាភាសាខ្មែរ។',
    createdAtMs: 1778000000000,
  },
  {
    id: 'kiri-maly',
    name: 'Maly',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'narration',
    ageLabel: '7mo',
    usageCount: 218000,
    usageLabel: '218K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Kore',
    stylePrompt:
      'Maly: signature sweet, warm, authentic Cambodian Khmer female voice with natural prosody and crystal-clear pronunciation',
    sampleText: 'សួស្តីចាស! នាងខ្ញុំ ម៉ាលី រីករាយដែលបានជួយបង្កើតសំឡេងនិយាយភាសាខ្មែរដ៏ពីរោះ។',
    createdAtMs: 1777900000000,
  },
  {
    id: 'kiri-bosba',
    name: 'Bosba',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'storytelling',
    ageLabel: '7mo',
    usageCount: 29000,
    usageLabel: '29K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Kore',
    stylePrompt:
      'Bosba: poetic, gentle, soothing Cambodian Khmer female storyteller with soft emotional nuance',
    sampleText: 'សួស្តី! ខ្ញុំឈ្មោះ បុស្បា សំឡេងទន់ភ្លន់សម្រាប់ការនិទានរឿង និងមាតិកាអប់រំ។',
    createdAtMs: 1777800000000,
  },

  // 26 All voices (bringing total Explore count to 33, matching screenshot)
  {
    id: 'kiri-wei',
    name: 'Wei',
    language: 'Chinese',
    languageKm: 'ចិន',
    countryCode: 'CN',
    gender: 'male',
    category: 'narration',
    ageLabel: '1mo',
    usageCount: 803,
    usageLabel: '803',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Charon',
    stylePrompt:
      'Wei: steady, composed male voice with natural Mandarin Chinese and English phrasing',
    sampleText: '大家好，我是阿伟，为您提供沉稳清晰的旁白配音。',
    createdAtMs: 1793700000000,
  },
  {
    id: 'kiri-meilin',
    name: 'Meilin',
    language: 'Chinese',
    languageKm: 'ចិន',
    countryCode: 'CN',
    gender: 'female',
    category: 'conversational',
    ageLabel: '1mo',
    usageCount: 880,
    usageLabel: '880',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Kore',
    stylePrompt:
      'Meilin: warm, expressive female voice with gentle conversational flow',
    sampleText: '你好，我是美琳，声音温柔自然，适合日常对话与故事朗读。',
    createdAtMs: 1793600000000,
  },
  {
    id: 'v-a99afe',
    name: 'Ella',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'narration',
    ageLabel: '2mo',
    usageCount: 164000,
    usageLabel: '164K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Kore',
    stylePrompt:
      'Warm, natural, expressive Cambodian female narrator with clear Khmer and English articulation',
    sampleText: 'សួស្តី! ខ្ញុំគឺ Ella ជាសំឡេងស្ទូឌីយោគុណភាពខ្ពស់សម្រាប់ភាសាខ្មែរ និងអង់គ្លេស។',
    createdAtMs: 1792000000000,
  },
  {
    id: 'v-534607',
    name: 'Ella Turbo',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'conversational',
    ageLabel: '2mo',
    usageCount: 92400,
    usageLabel: '92.4K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Bright, crisp, responsive young female voice speaking naturally in Khmer and English',
    sampleText: 'សួស្តី! ខ្ញុំគឺ Ella Turbo បង្កើតសំឡេងរហ័សទាន់ចិត្ត និងច្បាស់ល្អ។',
    createdAtMs: 1791800000000,
  },
  {
    id: 'kiri-sophea',
    name: 'Sophea',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'news',
    ageLabel: '2mo',
    usageCount: 31200,
    usageLabel: '31.2K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[0].css,
    voiceName: 'Kore',
    stylePrompt:
      'Sophea: professional Cambodian Khmer female newsreader with crisp, authoritative broadcast diction',
    sampleText: 'សូមគោរពជម្រាបសួរ នាងខ្ញុំ សុភា សម្រាប់ការអានព័ត៌មានប្រចាំថ្ងៃ។',
    createdAtMs: 1791500000000,
  },
  {
    id: 'kiri-channary',
    name: 'Channary',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'storytelling',
    ageLabel: '3mo',
    usageCount: 24800,
    usageLabel: '24.8K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Channary: expressive, heartfelt Cambodian Khmer female voice ideal for audiobooks and literature',
    sampleText: 'សួស្តីចាស! នាងខ្ញុំ ចាន់ណារី ចូលចិត្តអានរឿងនិទាន និងសៀវភៅសំឡេង។',
    createdAtMs: 1788500000000,
  },
  {
    id: 'kiri-dara',
    name: 'Dara',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'commercial',
    ageLabel: '3mo',
    usageCount: 38900,
    usageLabel: '38.9K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[3].css,
    voiceName: 'Fenrir',
    stylePrompt:
      'Dara: energetic, confident Cambodian Khmer male voiceover artist for promos and commercials',
    sampleText: 'សួស្តីបងប្អូន! ខ្ញុំ តារា សំឡេងស្វាហាប់សម្រាប់ស្ប៉តពាណិជ្ជកម្ម និងវីដេអូ។',
    createdAtMs: 1788000000000,
  },
  {
    id: 'kiri-sovann',
    name: 'Sovann',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'narration',
    ageLabel: '4mo',
    usageCount: 19400,
    usageLabel: '19.4K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[5].css,
    voiceName: 'Charon',
    stylePrompt:
      'Sovann: deep, calm Cambodian Khmer documentary narrator with measured pacing',
    sampleText: 'សួស្តី! ខ្ញុំ សុវណ្ណ សំឡេងធ្ងន់ស្រទន់សម្រាប់ឯកសារប្រវត្តិសាស្ត្រ និងការអធិប្បាយ។',
    createdAtMs: 1786000000000,
  },
  {
    id: 'kiri-vicheka',
    name: 'Vicheka',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'conversational',
    ageLabel: '4mo',
    usageCount: 15700,
    usageLabel: '15.7K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Vicheka: cheerful, modern Cambodian Khmer female voice for podcasts and social videos',
    sampleText: 'សួស្តីអ្នកទាំងអស់គ្នា! ខ្ញុំ វិចិត្រា សំឡេងបែបយុវវ័យសម័យថ្មី។',
    createdAtMs: 1785500000000,
  },
  {
    id: 'kiri-rathana',
    name: 'Rathana',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'conversational',
    ageLabel: '4mo',
    usageCount: 12300,
    usageLabel: '12.3K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[0].css,
    voiceName: 'Puck',
    stylePrompt:
      'Rathana: friendly, approachable Cambodian Khmer male speaker with natural everyday cadence',
    sampleText: 'សួស្តីបាទ! ខ្ញុំ រតនា រីករាយที่ได้ជួយអានអត្ថបទជូនអ្នក។',
    createdAtMs: 1785000000000,
  },
  {
    id: 'kiri-sreyneang',
    name: 'Sreyneang',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'narration',
    ageLabel: '5mo',
    usageCount: 22100,
    usageLabel: '22.1K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Kore',
    stylePrompt:
      'Sreyneang: articulate, poised Cambodian Khmer female educator voice for e-learning and tutorials',
    sampleText: 'សួស្តីសិស្សានុសិស្ស! នាងខ្ញុំ ស្រីនាង សម្រាប់មេរៀន និងការបង្រៀន។',
    createdAtMs: 1783000000000,
  },
  {
    id: 'kiri-sokha',
    name: 'Sokha',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'news',
    ageLabel: '5mo',
    usageCount: 18600,
    usageLabel: '18.6K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Charon',
    stylePrompt:
      'Sokha: formal, steady Cambodian Khmer male broadcast anchor voice',
    sampleText: 'សូមស្វាគមន៍មកកាន់កម្មវិធីព័ត៌មាន ខ្ញុំបាទ សុខា។',
    createdAtMs: 1782500000000,
  },
  {
    id: 'kiri-chanthou',
    name: 'Chanthou',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'storytelling',
    ageLabel: '6mo',
    usageCount: 14200,
    usageLabel: '14.2K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[3].css,
    voiceName: 'Kore',
    stylePrompt:
      'Chanthou: calm, melodic Cambodian Khmer female voice with gentle pacing',
    sampleText: 'សួស្តីចាស! នាងខ្ញុំ ចាន់ធូ សំឡេងស្រទន់សម្រាប់រឿងនិទានខ្មែរ។',
    createdAtMs: 1780500000000,
  },
  {
    id: 'kiri-kiri',
    name: 'Kiri',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'narration',
    ageLabel: '6mo',
    usageCount: 41500,
    usageLabel: '41.5K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[5].css,
    voiceName: 'Puck',
    stylePrompt:
      'Kiri: balanced, clear Cambodian Khmer male studio voice with crisp diction',
    sampleText: 'សួស្តី! ខ្ញុំគឺ គិរី សំឡេងស្ទូឌីយោភាសាខ្មែរដ៏ច្បាស់ល្អ។',
    createdAtMs: 1780000000000,
  },
  {
    id: 'kiri-arun',
    name: 'Arun',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'conversational',
    ageLabel: '6mo',
    usageCount: 9800,
    usageLabel: '9.8K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Fenrir',
    stylePrompt:
      'Arun: warm, upbeat Cambodian Khmer male voice with clear phrasing',
    sampleText: 'អរុណសួស្តី! ខ្ញុំ អរុណ សំឡេងស្រស់ស្រាយសម្រាប់គ្រប់មាតិកា។',
    createdAtMs: 1779500000000,
  },
  {
    id: 'kiri-liam',
    name: 'Liam',
    language: 'English',
    languageKm: 'អង់គ្លេស',
    countryCode: 'US',
    gender: 'male',
    category: 'narration',
    ageLabel: '2mo',
    usageCount: 4200,
    usageLabel: '4.2K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Charon',
    stylePrompt:
      'Liam: warm American English male narrator with rich, cinematic presence',
    sampleText: 'Hi there, I am Liam. Ready to bring your scripts and stories to life.',
    createdAtMs: 1791200000000,
  },
  {
    id: 'kiri-olivia',
    name: 'Olivia',
    language: 'English',
    languageKm: 'អង់គ្លេស',
    countryCode: 'US',
    gender: 'female',
    category: 'conversational',
    ageLabel: '2mo',
    usageCount: 3600,
    usageLabel: '3.6K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Olivia: bright, friendly American English female voice for assistants and explainers',
    sampleText: 'Hey! I am Olivia, a bright and natural voice for your daily projects.',
    createdAtMs: 1791000000000,
  },
  {
    id: 'kiri-noah',
    name: 'Noah',
    language: 'English',
    languageKm: 'អង់គ្លេស',
    countryCode: 'GB',
    gender: 'male',
    category: 'storytelling',
    ageLabel: '2mo',
    usageCount: 2800,
    usageLabel: '2.8K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[0].css,
    voiceName: 'Puck',
    stylePrompt:
      'Noah: articulate English male storyteller with expressive pacing',
    sampleText: 'Hello, I am Noah. Every story deserves a clear and engaging voice.',
    createdAtMs: 1790800000000,
  },
  {
    id: 'kiri-sophia',
    name: 'Sophia',
    language: 'English',
    languageKm: 'អង់គ្លេស',
    countryCode: 'US',
    gender: 'female',
    category: 'commercial',
    ageLabel: '3mo',
    usageCount: 5100,
    usageLabel: '5.1K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[3].css,
    voiceName: 'Kore',
    stylePrompt:
      'Sophia: polished, expressive English female voiceover for presentations and podcasts',
    sampleText: 'Welcome! I am Sophia, delivering studio-grade voiceovers in seconds.',
    createdAtMs: 1787500000000,
  },
  {
    id: 'kiri-hao',
    name: 'Hao',
    language: 'Chinese',
    languageKm: 'ចិន',
    countryCode: 'CN',
    gender: 'male',
    category: 'commercial',
    ageLabel: '2mo',
    usageCount: 720,
    usageLabel: '720',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[0].css,
    voiceName: 'Fenrir',
    stylePrompt:
      'Hao: energetic, resonant Chinese male broadcaster voice',
    sampleText: '大家好，我是阿浩，声音饱满有力，适合宣传与解说。',
    createdAtMs: 1790200000000,
  },
  {
    id: 'kiri-mei',
    name: 'Mei',
    language: 'Chinese',
    languageKm: 'ចិន',
    countryCode: 'CN',
    gender: 'female',
    category: 'storytelling',
    ageLabel: '3mo',
    usageCount: 1120,
    usageLabel: '1.1K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Mei: gentle, expressive Chinese female audiobook narrator',
    sampleText: '您好，我是小梅，用温和的声音为您讲述每一个故事。',
    createdAtMs: 1787000000000,
  },
  {
    id: 'kiri-yuki',
    name: 'Yuki',
    language: 'Japanese',
    languageKm: 'ជប៉ុន',
    countryCode: 'JP',
    gender: 'female',
    category: 'conversational',
    ageLabel: '2mo',
    usageCount: 690,
    usageLabel: '690',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Yuki: bright, natural Japanese and English female voice with crisp articulation',
    sampleText: 'こんにちは、ユキです。自然で聞き取りやすい音声をお届けします。',
    createdAtMs: 1789800000000,
  },
];

const CUSTOM_VOICES_STORAGE_KEY = 'vocal_ai_custom_voices_v1';
const ACTIVE_VOICE_STORAGE_KEY = 'vocal_ai_active_voice_id_v1';

const libraryListeners = new Set<() => void>();

function notifyLibraryListeners(): void {
  libraryListeners.forEach((cb) => cb());
}

export function subscribeToVoiceLibrary(cb: () => void): () => void {
  libraryListeners.add(cb);
  return () => {
    libraryListeners.delete(cb);
  };
}

export function getCustomVoices(): SystemVoiceEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_VOICES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SystemVoiceEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.voiceName === 'string'
    );
  } catch {
    return [];
  }
}

export function getAllSystemVoices(): SystemVoiceEntry[] {
  const custom = getCustomVoices();
  return [...custom, ...BUILTIN_SYSTEM_VOICES];
}

export function getActiveVoiceId(): string {
  if (typeof window === 'undefined') return 'kiri-maly';
  try {
    const saved = localStorage.getItem(ACTIVE_VOICE_STORAGE_KEY);
    if (saved && getAllSystemVoices().some((v) => v.id === saved)) {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'kiri-maly';
}

export function setActiveVoiceId(voiceId: string): void {
  try {
    localStorage.setItem(ACTIVE_VOICE_STORAGE_KEY, voiceId);
  } catch {
    // ignore
  }
  notifyLibraryListeners();
}

export function getActiveVoice(): SystemVoiceEntry {
  const id = getActiveVoiceId();
  const all = getAllSystemVoices();
  return all.find((v) => v.id === id) ?? BUILTIN_SYSTEM_VOICES[5]; // Maly
}

export interface NewCustomVoiceInput {
  name: string;
  language: string;
  languageKm: string;
  countryCode: SystemVoiceEntry['countryCode'];
  gender: 'female' | 'male';
  category: SystemVoiceEntry['category'];
  voiceName: GeminiVoiceEngine;
  stylePrompt?: string;
  sampleText?: string;
  avatarGradient?: string;
  referenceAudioDataUrl?: string;
  referenceFileName?: string;
}

export function addCustomVoiceToSystem(input: NewCustomVoiceInput): SystemVoiceEntry {
  const existing = getCustomVoices();
  const cleanName = input.name.trim() || 'My Custom Voice';
  const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const defaultStyle =
    input.stylePrompt?.trim() ||
    `${cleanName}: authentic ${input.language} ${input.gender} voice (${input.category}) with natural prosody and clear pronunciation`;
  const defaultSample =
    input.sampleText?.trim() ||
    (input.countryCode === 'KH'
      ? `សួស្តី! ខ្ញុំឈ្មោះ ${cleanName} ជាសំឡេងដែលបានបន្ថែមថ្មីទៅក្នុងប្រព័ន្ធ Vocal AI។`
      : `Hello! I am ${cleanName}, a custom voice added to the Vocal AI system.`);

  const newVoice: SystemVoiceEntry = {
    id,
    name: cleanName,
    language: input.language,
    languageKm: input.languageKm,
    countryCode: input.countryCode,
    gender: input.gender,
    category: input.category,
    ageLabel: 'Just now',
    usageCount: 1,
    usageLabel: '1',
    recommended: false,
    isCustom: true,
    avatarGradient: input.avatarGradient || AVATAR_GRADIENTS[2].css,
    voiceName: input.voiceName,
    stylePrompt: defaultStyle,
    sampleText: defaultSample,
    referenceAudioDataUrl: input.referenceAudioDataUrl,
    referenceFileName: input.referenceFileName,
    createdAtMs: Date.now(),
  };

  const updated = [newVoice, ...existing];
  try {
    localStorage.setItem(CUSTOM_VOICES_STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(ACTIVE_VOICE_STORAGE_KEY, newVoice.id);
  } catch {
    // ignore quota errors if reference audio is large; retry without audio data url
    const slimVoice = { ...newVoice, referenceAudioDataUrl: undefined };
    try {
      localStorage.setItem(
        CUSTOM_VOICES_STORAGE_KEY,
        JSON.stringify([slimVoice, ...existing])
      );
      localStorage.setItem(ACTIVE_VOICE_STORAGE_KEY, slimVoice.id);
    } catch {
      // ignore
    }
  }

  notifyLibraryListeners();
  return newVoice;
}

export function removeCustomVoiceFromSystem(voiceId: string): void {
  const existing = getCustomVoices();
  const updated = existing.filter((v) => v.id !== voiceId);
  try {
    localStorage.setItem(CUSTOM_VOICES_STORAGE_KEY, JSON.stringify(updated));
    if (getActiveVoiceId() === voiceId) {
      localStorage.setItem(ACTIVE_VOICE_STORAGE_KEY, 'kiri-maly');
    }
  } catch {
    // ignore
  }
  notifyLibraryListeners();
}

export function incrementVoiceUsage(voiceId: string): void {
  const existing = getCustomVoices();
  const idx = existing.findIndex((v) => v.id === voiceId);
  if (idx === -1) return;
  const target = existing[idx];
  const nextCount = (target.usageCount || 0) + 1;
  existing[idx] = {
    ...target,
    usageCount: nextCount,
    usageLabel: nextCount >= 1000 ? `${(nextCount / 1000).toFixed(1)}K` : String(nextCount),
  };
  try {
    localStorage.setItem(CUSTOM_VOICES_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // ignore
  }
  notifyLibraryListeners();
}

export interface VoiceLanguageGroupMeta {
  key: 'KH' | 'GB' | 'CN' | 'JP' | 'FR';
  flag: string;
  en: string;
  km: string;
}

export const VOICE_LANGUAGE_GROUPS: VoiceLanguageGroupMeta[] = [
  { key: 'KH', flag: '🇰🇭', en: 'Khmer', km: 'ខ្មែរ (Khmer)' },
  { key: 'GB', flag: '🇬🇧', en: 'English', km: 'អង់គ្លេស (English)' },
  { key: 'CN', flag: '🇨🇳', en: 'Chinese', km: 'ចិន (Chinese)' },
  { key: 'JP', flag: '🇯🇵', en: 'Japanese', km: 'ជប៉ុន (Japanese)' },
  { key: 'FR', flag: '🇫🇷', en: 'French', km: 'បារាំង (French)' },
];

export function getVoicesGroupedByLanguage(
  voices: SystemVoiceEntry[] = getAllSystemVoices()
): { group: VoiceLanguageGroupMeta; voices: SystemVoiceEntry[] }[] {
  return VOICE_LANGUAGE_GROUPS.map((group) => {
    const matched = voices.filter((v) => {
      if (group.key === 'GB') {
        return (
          v.countryCode === 'GB' ||
          v.countryCode === 'US' ||
          v.language.toLowerCase() === 'english'
        );
      }
      return v.countryCode === group.key;
    });
    return { group, voices: matched };
  }).filter((item) => item.voices.length > 0);
}

