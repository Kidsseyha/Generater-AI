import {
  DbVoiceRecord,
  SyncVoicesResult,
  fetchAllVoicesFromDb,
  syncVoicesToDatabase,
  saveCustomVoiceToDb,
  deleteCustomVoiceFromDb,
  incrementVoiceUsageInDb,
  isDbAdminSignedIn,
  isDbAuthSignedIn,
} from '../firebase';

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
  ownerId?: string;
  inDatabase?: boolean;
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
      'Nita: real, warm, friendly young Cambodian Khmer woman speaking naturally with lively human rhythm, soft breath pauses, and authentic everyday Phnom Penh intonation',
    sampleText: 'សួស្តី! ខ្ញុំឈ្មោះ នីតា ជាសំឡេងភាសាខ្មែរដ៏រស់រវើក និងធម្មជាតិដូចមនុស្សពិត។',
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
      'Bora: calm, resonant, real-human Cambodian Khmer male speaker with natural chest warmth, unhurried breath phrasing, and authentic Khmer diction',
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
      'Maly: signature sweet, warm, genuine human Cambodian Khmer female voice with natural organic breathing, soft emotional prosody, and crystal-clear native Khmer pronunciation',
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
      'Bosba: poetic, gentle, deeply human Cambodian Khmer female storyteller with soft breathy warmth and heartfelt emotional nuance',
    sampleText: 'សួស្តី! ខ្ញុំឈ្មោះ បុស្បា សំឡេងទន់ភ្លន់សម្រាប់ការនិទានរឿង និងមាតិកាអប់រំ។',
    createdAtMs: 1777800000000,
  },

  // Natural Human-Like Khmer Voices
  {
    id: 'kiri-kunthea',
    name: 'Kunthea',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'conversational',
    ageLabel: 'New',
    usageCount: 148000,
    usageLabel: '148K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[0].css,
    voiceName: 'Kore',
    stylePrompt:
      'Kunthea: ultra-realistic human Cambodian woman speaking everyday Khmer in a relaxed Phnom Penh café tone, with natural micro-pauses, gentle audible breaths, warm smile in the voice, and zero robotic stiffness',
    sampleText: 'សួស្តី! ថ្ងៃនេះមេឃស្រឡះស្អាតណាស់ [sighs] តោះយើងទៅអង្គុយផឹកកាហ្វេជជែកគ្នាលេងបន្តិចទៅណា។',
    createdAtMs: 1794500000000,
  },
  {
    id: 'kiri-vannak',
    name: 'Vannak',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'conversational',
    ageLabel: 'New',
    usageCount: 112000,
    usageLabel: '112K',
    recommended: true,
    avatarGradient: AVATAR_GRADIENTS[5].css,
    voiceName: 'Charon',
    stylePrompt:
      'Vannak: authentic real-human Cambodian male podcast host voice, warm chest resonance, relaxed conversational pacing, natural chuckles, and genuine Phnom Penh Khmer phrasing',
    sampleText: 'បាទ សួស្តីបងប្អូនទាំងអស់គ្នា! ថ្ងៃនេះខ្ញុំមានរឿងល្អមួយចង់ចែករំលែក [chuckles] ស្តាប់ហើយធានាថាពេញចិត្ត។',
    createdAtMs: 1794400000000,
  },
  {
    id: 'kiri-leakhena',
    name: 'Leakhena',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'storytelling',
    ageLabel: 'New',
    usageCount: 74500,
    usageLabel: '74.5K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[2].css,
    voiceName: 'Zephyr',
    stylePrompt:
      'Leakhena: deeply lifelike, empathetic human Cambodian Khmer woman speaking softly with natural emotional tenderness, subtle breath inflections, and heartfelt storytelling cadence',
    sampleText: 'ពេលខ្លះគ្រាន់តែពាក្យសួរសុខទុក្ខមួយម៉ាត់ ក៏អាចធ្វើឱ្យចិត្តយើងកក់ក្តៅបានដែរណ៎ា។',
    createdAtMs: 1794300000000,
  },
  {
    id: 'kiri-pich',
    name: 'Pich',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'conversational',
    ageLabel: 'New',
    usageCount: 61800,
    usageLabel: '61.8K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[1].css,
    voiceName: 'Puck',
    stylePrompt:
      'Pich: spontaneous, natural young Cambodian Khmer male speaker like a real close friend talking—lively pitch curves, genuine warmth, natural laughs, and unscripted human rhythm',
    sampleText: 'អេ! កុំភ្លេចញ៉ាំបាយផងណា [laughs] បើរវល់យ៉ាងណាក៏ត្រូវថែរក្សាសុខភាពដែរ។',
    createdAtMs: 1794200000000,
  },
  {
    id: 'kiri-sreypov',
    name: 'Sreypov',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'female',
    category: 'storytelling',
    ageLabel: 'New',
    usageCount: 53400,
    usageLabel: '53.4K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[3].css,
    voiceName: 'Kore',
    stylePrompt:
      'Sreypov: intimate, sincere human Cambodian female voice for heartfelt messages, romance, and emotional narration—rich vocal warmth, gentle sighs, and natural slow-burn phrasing',
    sampleText: 'អរគុណសម្រាប់គ្រប់យ៉ាងដែលអ្នកបានធ្វើកន្លងមក [sighs] ខ្ញុំនឹងចងចាំទុកក្នុងចិត្តជានិច្ច។',
    createdAtMs: 1794100000000,
  },
  {
    id: 'kiri-visal',
    name: 'Visal',
    language: 'Khmer',
    languageKm: 'ខ្មែរ',
    countryCode: 'KH',
    gender: 'male',
    category: 'news',
    ageLabel: 'New',
    usageCount: 47200,
    usageLabel: '47.2K',
    recommended: false,
    avatarGradient: AVATAR_GRADIENTS[4].css,
    voiceName: 'Fenrir',
    stylePrompt:
      'Visal: poised, realistic human Cambodian male broadcaster and presenter—clear Khmer consonants, natural breathing between sentences, and credible studio presence without sounding synthetic',
    sampleText: 'សូមស្វាគមន៍មកកាន់កម្មវិធីពិសេសប្រចាំថ្ងៃរបស់យើង សម្រាប់ជីវិតសម័យថ្មីនៅកម្ពុជា។',
    createdAtMs: 1794000000000,
  },

  // All voices directory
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
      'Warm, natural, lifelike Cambodian human female narrator with expressive Khmer and English articulation and organic breath pacing',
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
      'Bright, crisp, responsive human-sounding Cambodian female voice speaking naturally in Khmer and English',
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
      'Sophea: polished real-human Cambodian Khmer female newsreader with natural breath phrasing and crisp, authoritative broadcast diction',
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
      'Channary: expressive, heartfelt human Cambodian Khmer female voice with natural emotional cadence for audiobooks and literature',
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
      'Dara: energetic, confident real-human Cambodian Khmer male voiceover artist with lively inflection for promos and commercials',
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
      'Sovann: deep, calm real-human Cambodian Khmer documentary narrator with warm organic pauses and measured pacing',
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
      'Vicheka: cheerful, natural human Cambodian Khmer young woman voice for podcasts and social videos',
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
      'Rathana: friendly, approachable real-human Cambodian Khmer male speaker with relaxed everyday conversational cadence',
    sampleText: 'សួស្តីបាទ! ខ្ញុំ រតនា រីករាយដែលបានជួយអានអត្ថបទជូនអ្នក។',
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
      'Sreyneang: articulate, warm human Cambodian Khmer female educator voice with patient natural pacing for e-learning',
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
      'Sokha: calm, credible real-human Cambodian Khmer male broadcast anchor with natural breath rhythm',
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
      'Chanthou: calm, melodic real-human Cambodian Khmer female storyteller with soft emotional phrasing',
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
      'Kiri: balanced, warm real-human Cambodian Khmer male studio speaker with crisp native pronunciation',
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
      'Arun: warm, upbeat real-human Cambodian Khmer male speaker with friendly natural phrasing',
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
];

const CUSTOM_VOICES_STORAGE_KEY = 'vocal_ai_custom_voices_v1';
const ACTIVE_VOICE_STORAGE_KEY = 'vocal_ai_active_voice_id_v1';

export interface VoiceDbSyncState {
  loadedFromDb: boolean;
  isLoading: boolean;
  isSyncing: boolean;
  syncedVoiceIds: string[];
  totalInDb: number;
  lastError: string | null;
  lastSyncedAt: number | null;
}

let dbVoicesMap = new Map<string, SystemVoiceEntry>();
let hasLoadedFromDbOnce = false;
let hasAutoSyncedThisSession = false;
let dbSyncState: VoiceDbSyncState = {
  loadedFromDb: false,
  isLoading: false,
  isSyncing: false,
  syncedVoiceIds: [],
  totalInDb: 0,
  lastError: null,
  lastSyncedAt: null,
};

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

export function getVoiceDbSyncState(): VoiceDbSyncState {
  return dbSyncState;
}

function dbRecordToSystemVoice(record: DbVoiceRecord): SystemVoiceEntry {
  return {
    id: record.id,
    name: record.name,
    language: record.language,
    languageKm: record.languageKm,
    countryCode: record.countryCode,
    gender: record.gender,
    category: record.category,
    ageLabel: record.ageLabel,
    usageCount: record.usageCount,
    usageLabel: record.usageLabel,
    recommended: record.recommended,
    isCustom: record.isCustom,
    ownerId: record.ownerId,
    inDatabase: true,
    avatarGradient: record.avatarGradient,
    voiceName: record.voiceName,
    stylePrompt: record.stylePrompt,
    sampleText: record.sampleText,
    referenceFileName: record.referenceFileName,
    createdAtMs: record.createdAtMs,
  };
}

function toDbVoiceRecord(voice: SystemVoiceEntry): DbVoiceRecord {
  return {
    id: voice.id,
    name: voice.name,
    language: voice.language,
    languageKm: voice.languageKm,
    countryCode: voice.countryCode,
    gender: voice.gender,
    category: voice.category,
    ageLabel: voice.ageLabel,
    usageCount: voice.usageCount,
    usageLabel: voice.usageLabel,
    recommended: voice.recommended,
    isCustom: Boolean(voice.isCustom),
    avatarGradient: voice.avatarGradient,
    voiceName: voice.voiceName,
    stylePrompt: voice.stylePrompt,
    sampleText: voice.sampleText,
    hasReferenceAudio: Boolean(voice.referenceAudioDataUrl || voice.referenceFileName),
    referenceFileName: voice.referenceFileName,
    createdAtMs: voice.createdAtMs,
  };
}

function readLocalCustomVoices(): SystemVoiceEntry[] {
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

export function getCustomVoices(): SystemVoiceEntry[] {
  const localCustom = readLocalCustomVoices();
  const merged = new Map<string, SystemVoiceEntry>();

  for (const v of dbVoicesMap.values()) {
    if (v.isCustom) {
      merged.set(v.id, v);
    }
  }
  for (const v of localCustom) {
    const fromDb = merged.get(v.id);
    if (fromDb) {
      merged.set(v.id, {
        ...fromDb,
        referenceAudioDataUrl: v.referenceAudioDataUrl,
        inDatabase: true,
      });
    } else {
      merged.set(v.id, { ...v, isCustom: true, inDatabase: dbVoicesMap.has(v.id) });
    }
  }

  return Array.from(merged.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export function getAllSystemVoices(): SystemVoiceEntry[] {
  const custom = getCustomVoices();
  const merged = new Map<string, SystemVoiceEntry>();

  for (const v of custom) {
    merged.set(v.id, v);
  }

  for (const builtin of BUILTIN_SYSTEM_VOICES) {
    const fromDb = dbVoicesMap.get(builtin.id);
    if (fromDb) {
      merged.set(builtin.id, {
        ...builtin,
        usageCount: Math.max(builtin.usageCount, fromDb.usageCount),
        usageLabel:
          fromDb.usageCount >= builtin.usageCount
            ? fromDb.usageLabel
            : builtin.usageLabel,
        inDatabase: true,
        ownerId: fromDb.ownerId,
      });
    } else {
      merged.set(builtin.id, { ...builtin, inDatabase: false });
    }
  }

  // Include any extra non-custom voices stored in DB that are not in BUILTIN_SYSTEM_VOICES
  for (const dbVoice of dbVoicesMap.values()) {
    if (!merged.has(dbVoice.id)) {
      merged.set(dbVoice.id, dbVoice);
    }
  }

  return Array.from(merged.values());
}

export async function loadVoicesFromDatabase(
  options: { force?: boolean; autoSyncIfAdmin?: boolean } = {}
): Promise<SystemVoiceEntry[]> {
  if (hasLoadedFromDbOnce && !options.force && !options.autoSyncIfAdmin) {
    return getAllSystemVoices();
  }

  dbSyncState = {
    ...dbSyncState,
    isLoading: true,
    lastError: null,
  };
  notifyLibraryListeners();

  try {
    const records = await fetchAllVoicesFromDb();
    const nextMap = new Map<string, SystemVoiceEntry>();
    for (const r of records) {
      nextMap.set(r.id, dbRecordToSystemVoice(r));
    }
    dbVoicesMap = nextMap;
    hasLoadedFromDbOnce = true;

    dbSyncState = {
      ...dbSyncState,
      loadedFromDb: true,
      isLoading: false,
      syncedVoiceIds: Array.from(nextMap.keys()),
      totalInDb: nextMap.size,
      lastError: null,
    };
    notifyLibraryListeners();

    if (
      options.autoSyncIfAdmin &&
      !hasAutoSyncedThisSession &&
      isDbAdminSignedIn()
    ) {
      const allVoices = getAllSystemVoices();
      const hasMissing = allVoices.some((v) => !nextMap.has(v.id));
      if (hasMissing) {
        hasAutoSyncedThisSession = true;
        await storeAllVoicesInDatabase({ updateExisting: false });
      }
    }

    return getAllSystemVoices();
  } catch (err: unknown) {
    dbSyncState = {
      ...dbSyncState,
      isLoading: false,
      lastError:
        err instanceof Error ? err.message : 'Unable to load voices from database.',
    };
    notifyLibraryListeners();
    return getAllSystemVoices();
  }
}

export async function storeAllVoicesInDatabase(
  options: { updateExisting?: boolean } = { updateExisting: true }
): Promise<SyncVoicesResult> {
  if (!isDbAuthSignedIn()) {
    throw new Error('AUTH_REQUIRED');
  }

  dbSyncState = {
    ...dbSyncState,
    isSyncing: true,
    lastError: null,
  };
  notifyLibraryListeners();

  try {
    const allVoices = getAllSystemVoices();
    const result = await syncVoicesToDatabase(
      allVoices.map(toDbVoiceRecord),
      options
    );
    const refreshed = await fetchAllVoicesFromDb();
    const nextMap = new Map<string, SystemVoiceEntry>();
    for (const r of refreshed) {
      nextMap.set(r.id, dbRecordToSystemVoice(r));
    }
    dbVoicesMap = nextMap;
    hasLoadedFromDbOnce = true;

    dbSyncState = {
      loadedFromDb: true,
      isLoading: false,
      isSyncing: false,
      syncedVoiceIds: Array.from(nextMap.keys()),
      totalInDb: nextMap.size,
      lastError: null,
      lastSyncedAt: Date.now(),
    };
    notifyLibraryListeners();
    return {
      ...result,
      totalInDb: nextMap.size,
    };
  } catch (err: unknown) {
    dbSyncState = {
      ...dbSyncState,
      isSyncing: false,
      lastError:
        err instanceof Error ? err.message : 'Failed to store voices in database.',
    };
    notifyLibraryListeners();
    throw err;
  }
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
  return (
    all.find((v) => v.id === id) ??
    all.find((v) => v.id === 'kiri-maly') ??
    BUILTIN_SYSTEM_VOICES.find((v) => v.id === 'kiri-maly') ??
    BUILTIN_SYSTEM_VOICES[0]
  );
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
  const existing = readLocalCustomVoices();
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
    inDatabase: false,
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

  if (isDbAuthSignedIn()) {
    void saveCustomVoiceToDb(toDbVoiceRecord(newVoice))
      .then((saved) => {
        if (saved) {
          dbVoicesMap.set(newVoice.id, { ...newVoice, inDatabase: true });
          dbSyncState = {
            ...dbSyncState,
            syncedVoiceIds: Array.from(dbVoicesMap.keys()),
            totalInDb: dbVoicesMap.size,
            lastSyncedAt: Date.now(),
          };
          notifyLibraryListeners();
        }
      })
      .catch(() => {
        // Keep local copy if DB write fails
      });
  }

  notifyLibraryListeners();
  return newVoice;
}

export function removeCustomVoiceFromSystem(voiceId: string): void {
  const existing = readLocalCustomVoices();
  const updated = existing.filter((v) => v.id !== voiceId);
  try {
    localStorage.setItem(CUSTOM_VOICES_STORAGE_KEY, JSON.stringify(updated));
    if (getActiveVoiceId() === voiceId) {
      localStorage.setItem(ACTIVE_VOICE_STORAGE_KEY, 'kiri-maly');
    }
  } catch {
    // ignore
  }

  if (dbVoicesMap.has(voiceId)) {
    dbVoicesMap.delete(voiceId);
    dbSyncState = {
      ...dbSyncState,
      syncedVoiceIds: Array.from(dbVoicesMap.keys()),
      totalInDb: dbVoicesMap.size,
    };
    if (isDbAuthSignedIn()) {
      void deleteCustomVoiceFromDb(voiceId).catch(() => {
        // ignore if already removed or not owned
      });
    }
  }

  notifyLibraryListeners();
}

export function incrementVoiceUsage(voiceId: string): void {
  const existing = readLocalCustomVoices();
  const idx = existing.findIndex((v) => v.id === voiceId);
  let nextCount = 1;
  let nextLabel = '1';

  if (idx !== -1) {
    const target = existing[idx];
    nextCount = (target.usageCount || 0) + 1;
    nextLabel =
      nextCount >= 1000 ? `${(nextCount / 1000).toFixed(1)}K` : String(nextCount);
    existing[idx] = {
      ...target,
      usageCount: nextCount,
      usageLabel: nextLabel,
    };
    try {
      localStorage.setItem(CUSTOM_VOICES_STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // ignore
    }
  } else {
    const dbVoice = dbVoicesMap.get(voiceId);
    if (dbVoice) {
      nextCount = (dbVoice.usageCount || 0) + 1;
      nextLabel =
        nextCount >= 1000
          ? `${(nextCount / 1000).toFixed(1)}K`
          : String(nextCount);
      dbVoicesMap.set(voiceId, {
        ...dbVoice,
        usageCount: nextCount,
        usageLabel: nextLabel,
      });
    }
  }

  if (dbVoicesMap.has(voiceId) && isDbAuthSignedIn()) {
    void incrementVoiceUsageInDb(voiceId, nextCount, nextLabel);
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

