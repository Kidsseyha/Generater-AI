export type Lang = 'km' | 'en';

export interface VoiceModelRow {
  id: string;
  name: string;
  icon: 'ella' | 'gemini' | 'generic' | 'elevenlabs' | 'meta' | 'grok';
  elo: number;
  uncertainty: number;
  winRate: number;
  votes: number;
  preliminary: boolean;
  speedS: number | null;
  cps: number | null;
  price: number | null;
  priceNote: string | null;
  slot: number | null;
  pitchBase?: number;
  warmth?: number;
}

export interface CategoryBoard {
  category: string;
  votes: number;
  rows: VoiceModelRow[];
}

export const CATEGORIES = [
  { id: 'all', en: 'All prompts', km: 'ប្រយោគទាំងអស់', lines: 410 },
  { id: 'conversational', en: 'Conversational', km: 'សន្ទនា', lines: 98 },
  { id: 'narration', en: 'Narration', km: 'និទានរឿង', lines: 70 },
  { id: 'expressive', en: 'Expressive', km: 'បញ្ចេញអារម្មណ៍', lines: 112 },
  { id: 'hard', en: 'Hard text', km: 'អត្ថបទពិបាក', lines: 130 },
];

export const BASE_MODELS: VoiceModelRow[] = [
  {
    id: 'v-a99afe',
    name: 'Ella',
    icon: 'ella',
    elo: 1799,
    uncertainty: 49,
    winRate: 67.33,
    votes: 303,
    preliminary: false,
    speedS: 4.25,
    cps: 20.4,
    price: 308.64,
    priceNote: 'pay-as-you-go: $15 per hour of audio (Khmer ~13.5 characters a second)',
    slot: 7,
    pitchBase: 215,
    warmth: 0.92,
  },
  {
    id: 'v-534607',
    name: 'Ella Turbo',
    icon: 'ella',
    elo: 1792,
    uncertainty: 51,
    winRate: 66.83,
    votes: 202,
    preliminary: false,
    speedS: 2.6,
    cps: 34.4,
    price: null,
    priceNote: null,
    slot: 5,
    pitchBase: 224,
    warmth: 0.88,
  },
  {
    id: 'v-349b23',
    name: 'Gemini 3.8 Flash TTS',
    icon: 'gemini',
    elo: 1740,
    uncertainty: 47,
    winRate: 55.15,
    votes: 437,
    preliminary: false,
    speedS: 4.13,
    cps: 14.0,
    price: 19.79,
    priceNote: null,
    slot: 1,
    pitchBase: 195,
    warmth: 0.82,
  },
  {
    id: 'v-b69ae6',
    name: 'VoxPocket v6',
    icon: 'generic',
    elo: 1692,
    uncertainty: 46,
    winRate: 46.19,
    votes: 617,
    preliminary: false,
    speedS: null,
    cps: null,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 180,
    warmth: 0.78,
  },
  {
    id: 'v-2026ee',
    name: 'VoxCPM2',
    icon: 'generic',
    elo: 1678,
    uncertainty: 43,
    winRate: 46.73,
    votes: 734,
    preliminary: false,
    speedS: 2.26,
    cps: 26.3,
    price: null,
    priceNote: null,
    slot: 2,
    pitchBase: 172,
    warmth: 0.75,
  },
  {
    id: 'v-18f2f8',
    name: 'Gemini 3.8 Flash-Lite TTS',
    icon: 'gemini',
    elo: 1618,
    uncertainty: 68,
    winRate: 42.44,
    votes: 271,
    preliminary: false,
    speedS: 3.64,
    cps: 16.3,
    price: 13.81,
    priceNote: null,
    slot: 3,
    pitchBase: 204,
    warmth: 0.74,
  },
  {
    id: 'v-fd3815',
    name: 'KiriTTS',
    icon: 'generic',
    elo: 1615,
    uncertainty: 49,
    winRate: 38.57,
    votes: 630,
    preliminary: false,
    speedS: 5.54,
    cps: 10.5,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 165,
    warmth: 0.71,
  },
  {
    id: 'v-26ae87',
    name: 'VoxPocket v5',
    icon: 'generic',
    elo: 1541,
    uncertainty: 92,
    winRate: 37.89,
    votes: 190,
    preliminary: false,
    speedS: 4.99,
    cps: 15.4,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 176,
    warmth: 0.68,
  },
  {
    id: 'v-f8e1b9',
    name: 'ElevenLabs v4',
    icon: 'elevenlabs',
    elo: 1436,
    uncertainty: 85,
    winRate: 32.54,
    votes: 126,
    preliminary: false,
    speedS: 2.94,
    cps: 20.4,
    price: 80,
    priceNote: null,
    slot: 8,
    pitchBase: 190,
    warmth: 0.65,
  },
  {
    id: 'v-ee3547',
    name: 'Khmer-TTS (MMS fine-tune)',
    icon: 'generic',
    elo: 1384,
    uncertainty: 51,
    winRate: 22.43,
    votes: 486,
    preliminary: false,
    speedS: 0.08,
    cps: 1210.8,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 158,
    warmth: 0.55,
  },
  {
    id: 'v-a285ac',
    name: 'MMS-TTS Khmer',
    icon: 'meta',
    elo: 1310,
    uncertainty: 58,
    winRate: 17.48,
    votes: 532,
    preliminary: false,
    speedS: 0.07,
    cps: 873.7,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 150,
    warmth: 0.5,
  },
  {
    id: 'v-cbbbda',
    name: 'Sengtha Khmer TTS v2',
    icon: 'generic',
    elo: 1299,
    uncertainty: 69,
    winRate: 16.21,
    votes: 401,
    preliminary: false,
    speedS: null,
    cps: null,
    price: null,
    priceNote: null,
    slot: null,
    pitchBase: 162,
    warmth: 0.52,
  },
  {
    id: 'v-dc6a6d',
    name: 'Grok TTS',
    icon: 'grok',
    elo: 1101,
    uncertainty: 170,
    winRate: 5.88,
    votes: 136,
    preliminary: false,
    speedS: 1.69,
    cps: 35.7,
    price: 15,
    priceNote: null,
    slot: 4,
    pitchBase: 145,
    warmth: 0.45,
  },
  {
    id: 'v-14b4e1',
    name: 'ElevenLabs v3',
    icon: 'elevenlabs',
    elo: 996,
    uncertainty: 138,
    winRate: 2.19,
    votes: 137,
    preliminary: false,
    speedS: 6.54,
    cps: 9.2,
    price: 80,
    priceNote: null,
    slot: 6,
    pitchBase: 185,
    warmth: 0.42,
  },
];

const CATEGORY_ELO_OVERRIDES: Record<string, Record<string, { elo: number; uncertainty: number; votes: number }>> = {
  conversational: {
    'v-a99afe': { elo: 1824, uncertainty: 74, votes: 92 },
    'v-534607': { elo: 1808, uncertainty: 81, votes: 64 },
    'v-349b23': { elo: 1755, uncertainty: 72, votes: 128 },
    'v-b69ae6': { elo: 1705, uncertainty: 68, votes: 175 },
    'v-2026ee': { elo: 1689, uncertainty: 64, votes: 210 },
    'v-18f2f8': { elo: 1630, uncertainty: 95, votes: 78 },
    'v-fd3815': { elo: 1602, uncertainty: 71, votes: 168 },
    'v-26ae87': { elo: 1548, uncertainty: 118, votes: 54 },
    'v-f8e1b9': { elo: 1412, uncertainty: 135, votes: 39 },
    'v-ee3547': { elo: 1375, uncertainty: 88, votes: 137 },
    'v-a285ac': { elo: 1318, uncertainty: 92, votes: 132 },
    'v-cbbbda': { elo: 1304, uncertainty: 108, votes: 106 },
    'v-dc6a6d': { elo: 1085, uncertainty: 182, votes: 34 },
    'v-14b4e1': { elo: 938, uncertainty: 155, votes: 43 },
  },
  narration: {
    'v-a99afe': { elo: 1812, uncertainty: 86, votes: 68 },
    'v-534607': { elo: 1785, uncertainty: 94, votes: 46 },
    'v-349b23': { elo: 1748, uncertainty: 82, votes: 83 },
    'v-b69ae6': { elo: 1698, uncertainty: 79, votes: 98 },
    'v-2026ee': { elo: 1672, uncertainty: 75, votes: 109 },
    'v-fd3815': { elo: 1618, uncertainty: 84, votes: 96 },
    'v-18f2f8': { elo: 1605, uncertainty: 112, votes: 42 },
    'v-26ae87': { elo: 1529, uncertainty: 142, votes: 28 },
    'v-a285ac': { elo: 1365, uncertainty: 112, votes: 99 },
    'v-f8e1b9': { elo: 1352, uncertainty: 159, votes: 31 },
    'v-ee3547': { elo: 1319, uncertainty: 138, votes: 77 },
    'v-cbbbda': { elo: 1291, uncertainty: 150, votes: 67 },
    'v-dc6a6d': { elo: 1278, uncertainty: 224, votes: 25 },
    'v-14b4e1': { elo: 1093, uncertainty: 155, votes: 21 },
  },
  expressive: {
    'v-a99afe': { elo: 1727, uncertainty: 82, votes: 95 },
    'v-534607': { elo: 1679, uncertainty: 121, votes: 41 },
    'v-fd3815': { elo: 1666, uncertainty: 79, votes: 174 },
    'v-2026ee': { elo: 1639, uncertainty: 71, votes: 208 },
    'v-349b23': { elo: 1615, uncertainty: 84, votes: 122 },
    'v-b69ae6': { elo: 1585, uncertainty: 99, votes: 162 },
    'v-18f2f8': { elo: 1580, uncertainty: 115, votes: 80 },
    'v-f8e1b9': { elo: 1574, uncertainty: 163, votes: 34 },
    'v-26ae87': { elo: 1457, uncertainty: 125, votes: 71 },
    'v-ee3547': { elo: 1452, uncertainty: 105, votes: 133 },
    'v-a285ac': { elo: 1362, uncertainty: 97, votes: 153 },
    'v-cbbbda': { elo: 1319, uncertainty: 119, votes: 101 },
    'v-dc6a6d': { elo: 1204, uncertainty: 168, votes: 49 },
    'v-14b4e1': { elo: 1142, uncertainty: 201, votes: 50 },
  },
  hard: {
    'v-534607': { elo: 1845, uncertainty: 96, votes: 71 },
    'v-349b23': { elo: 1772, uncertainty: 99, votes: 104 },
    'v-a99afe': { elo: 1768, uncertainty: 98, votes: 80 },
    'v-b69ae6': { elo: 1697, uncertainty: 79, votes: 182 },
    'v-2026ee': { elo: 1656, uncertainty: 80, votes: 207 },
    'v-fd3815': { elo: 1621, uncertainty: 74, votes: 192 },
    'v-26ae87': { elo: 1546, uncertainty: 161, votes: 37 },
    'v-18f2f8': { elo: 1542, uncertainty: 126, votes: 71 },
    'v-f8e1b9': { elo: 1482, uncertainty: 206, votes: 22 },
    'v-ee3547': { elo: 1409, uncertainty: 101, votes: 139 },
    'v-cbbbda': { elo: 1265, uncertainty: 132, votes: 127 },
    'v-a285ac': { elo: 1238, uncertainty: 107, votes: 148 },
    'v-14b4e1': { elo: 1155, uncertainty: 194, votes: 23 },
    'v-dc6a6d': { elo: 1005, uncertainty: 169, votes: 28 },
  },
};

export function getBoardForCategory(category: string, eloDeltas: Record<string, { eloDelta: number; extraVotes: number }>): VoiceModelRow[] {
  const overrides = CATEGORY_ELO_OVERRIDES[category];
  return BASE_MODELS.map((m) => {
    const ov = overrides?.[m.id];
    const delta = eloDeltas[m.id] ?? { eloDelta: 0, extraVotes: 0 };
    return {
      ...m,
      elo: (ov ? ov.elo : m.elo) + delta.eloDelta,
      uncertainty: ov ? ov.uncertainty : m.uncertainty,
      votes: (ov ? ov.votes : m.votes) + delta.extraVotes,
    };
  });
}

export type PromptCategory =
  | 'all'
  | 'conversational'
  | 'narration'
  | 'expressive'
  | 'hard';

export const CATEGORY_LABELS: Record<
  PromptCategory,
  { en: string; km: string; lines: number }
> = {
  all: { en: 'All prompts', km: 'ប្រយោគទាំងអស់', lines: 410 },
  conversational: { en: 'Conversational', km: 'សន្ទនា', lines: 98 },
  narration: { en: 'Narration', km: 'និទានរឿង', lines: 70 },
  expressive: { en: 'Expressive', km: 'បញ្ចេញអារម្មណ៍', lines: 112 },
  hard: { en: 'Hard text', km: 'អត្ថបទពិបាក', lines: 130 },
};

export interface VoiceModel extends VoiceModelRow {
  provider: string;
  pricePer1MChars: number | null;
  ttfbMs: number | null;
  charsPerSec: number | null;
}

const PROVIDER_BY_ICON: Record<VoiceModelRow['icon'], string> = {
  ella: 'moni',
  gemini: 'Google',
  elevenlabs: 'ElevenLabs',
  meta: 'Meta',
  grok: 'xAI',
  generic: 'Community / Open',
};

function enrichVoiceModel(m: VoiceModelRow): VoiceModel {
  return {
    ...m,
    provider: PROVIDER_BY_ICON[m.icon] || 'Open',
    pricePer1MChars: m.price,
    ttfbMs: m.speedS !== null ? Math.round(m.speedS * 100) : null,
    charsPerSec: m.cps,
  };
}

export const VOICE_MODELS: VoiceModel[] = BASE_MODELS.map(enrichVoiceModel);

export function getModelsForCategory(category: PromptCategory): VoiceModel[] {
  const rows = getBoardForCategory(category, {});
  return rows.map(enrichVoiceModel);
}

export interface ArenaSentence {
  id: string;
  text: string;
  sentence: string;
  lang: 'km' | 'en' | 'mix';
  category: PromptCategory;
  style: string | null;
  question?: 'default' | 'pron' | 'style' | 'natural';
  exp?: boolean;
}

export type KhmerSentence = ArenaSentence;

export const KHMER_SENTENCES: ArenaSentence[] = [
  {
    id: 's-1',
    text: 'អូយ ផ្លូវទៅកំពតឥឡូវ view ស្អាតណាស់ [laughs] ថតរូបមិនឈប់ទេ!',
    sentence: 'អូយ ផ្លូវទៅកំពតឥឡូវ view ស្អាតណាស់ [laughs] ថតរូបមិនឈប់ទេ!',
    lang: 'mix',
    category: 'expressive',
    style: 'cheerful, spontaneous',
    question: 'default',
    exp: true,
  },
  {
    id: 's-2',
    text: 'អូយ skin ថ្មីនេះស្អាតណាស់! បុកលុយតែ 8000 រៀលសោះ បានភ្លាម!',
    sentence: 'អូយ skin ថ្មីនេះស្អាតណាស់! បុកលុយតែ 8000 រៀលសោះ បានភ្លាម!',
    lang: 'mix',
    category: 'conversational',
    style: 'excited, surprised',
    question: 'default',
  },
  {
    id: 's-en-1',
    text: 'Good morning from Phnom Penh! Grab an iced coffee and let us test how clear this English voice sounds.',
    sentence: 'Good morning from Phnom Penh! Grab an iced coffee and let us test how clear this English voice sounds.',
    lang: 'en',
    category: 'conversational',
    style: 'warm, conversational',
    question: 'natural',
  },
  {
    id: 's-3',
    text: 'ខ្ញុំកុម្ម៉ង់កាហ្វេទឹកកកផ្អែមតិច តែផឹកទៅផ្អែមឡើងឈឺធ្មេញ [laughs] ។',
    sentence: 'ខ្ញុំកុម្ម៉ង់កាហ្វេទឹកកកផ្អែមតិច តែផឹកទៅផ្អែមឡើងឈឺធ្មេញ [laughs] ។',
    lang: 'km',
    category: 'expressive',
    style: 'casual, amused',
    question: 'default',
    exp: true,
  },
  {
    id: 's-4',
    text: 'ព្រឹកមិញភ្លៀងខ្លាំងមែនទែន ធ្វើឲ្យស្ទះចរាចរណ៍នៅមុខផ្សារធំថ្មីជិតមួយម៉ោង។',
    sentence: 'ព្រឹកមិញភ្លៀងខ្លាំងមែនទែន ធ្វើឲ្យស្ទះចរាចរណ៍នៅមុខផ្សារធំថ្មីជិតមួយម៉ោង។',
    lang: 'km',
    category: 'conversational',
    style: 'conversational, everyday',
    question: 'natural',
  },
  {
    id: 's-en-2',
    text: 'Wait, did you hear that [laughs] — it switched smoothly between languages without missing a single syllable!',
    sentence: 'Wait, did you hear that [laughs] — it switched smoothly between languages without missing a single syllable!',
    lang: 'en',
    category: 'expressive',
    style: 'amused, spontaneous',
    question: 'style',
    exp: true,
  },
  {
    id: 's-5',
    text: '<whisper>កុំមាត់ឮពេក</whisper> កូនកំពុងគេងលក់ស្រួលណាស់ ចាំចេញទៅក្រៅចាំនិយាយគ្នា។',
    sentence: '<whisper>កុំមាត់ឮពេក</whisper> កូនកំពុងគេងលក់ស្រួលណាស់ ចាំចេញទៅក្រៅចាំនិយាយគ្នា។',
    lang: 'km',
    category: 'expressive',
    style: 'soft, hushed',
    question: 'style',
    exp: true,
  },
  {
    id: 's-6',
    text: 'ប្រាសាទអង្គរវត្តគឺជាសម្បត្តិបេតិកភណ្ឌពិភពលោកដ៏អស្ចារ្យ ដែលបុព្វបុរសខ្មែរបានកសាងឡើងក្នុងសតវត្សរ៍ទី ១២។',
    sentence: 'ប្រាសាទអង្គរវត្តគឺជាសម្បត្តិបេតិកភណ្ឌពិភពលោកដ៏អស្ចារ្យ ដែលបុព្វបុរសខ្មែរបានកសាងឡើងក្នុងសតវត្សរ៍ទី ១២។',
    lang: 'km',
    category: 'narration',
    style: 'narration, documentary',
    question: 'pron',
  },
  {
    id: 's-en-3',
    text: 'Built in the twelfth century, Angkor Wat remains one of the most remarkable architectural monuments in the world.',
    sentence: 'Built in the twelfth century, Angkor Wat remains one of the most remarkable architectural monuments in the world.',
    lang: 'en',
    category: 'narration',
    style: 'documentary, poised',
    question: 'pron',
  },
  {
    id: 's-7',
    text: 'តើបងអាចជួយផ្ញើទីតាំងហាងគុយទាវទូកនៅជិតមាត់ទន្លេឲ្យខ្ញុំតាម Telegram បានទេ?',
    sentence: 'តើបងអាចជួយផ្ញើទីតាំងហាងគុយទាវទូកនៅជិតមាត់ទន្លេឲ្យខ្ញុំតាម Telegram បានទេ?',
    lang: 'mix',
    category: 'conversational',
    style: 'friendly, polite',
    question: 'default',
  },
  {
    id: 's-8',
    text: 'ថ្ងៃសៅរ៍នេះយើងទៅជិះកង់លេងនៅកោះឧកញ៉ាតី ហើយឈប់ញ៉ាំផ្លែឈើស្រស់ៗនៅតាមផ្លូវហ្មង!',
    sentence: 'ថ្ងៃសៅរ៍នេះយើងទៅជិះកង់លេងនៅកោះឧកញ៉ាតី ហើយឈប់ញ៉ាំផ្លែឈើស្រស់ៗនៅតាមផ្លូវហ្មង!',
    lang: 'km',
    category: 'conversational',
    style: 'upbeat, inviting',
    question: 'natural',
  },
  {
    id: 's-9',
    text: '[sighs] ធ្វើការងារពេញមួយថ្ងៃហើយ គ្រាន់តែចង់ត្រឡប់ទៅផ្ទះស្ដាប់ភ្លេងតិចៗឲ្យបាត់ហត់។',
    sentence: '[sighs] ធ្វើការងារពេញមួយថ្ងៃហើយ គ្រាន់តែចង់ត្រឡប់ទៅផ្ទះស្ដាប់ភ្លេងតិចៗឲ្យបាត់ហត់។',
    lang: 'km',
    category: 'expressive',
    style: 'tired, reflective',
    question: 'style',
    exp: true,
  },
  {
    id: 's-10',
    text: 'ការទូទាត់ប្រាក់តាមរយៈប្រព័ន្ធ ABA KHQR ជួយសម្រួលដល់អាជីវករតូចធំទូទាំងប្រទេសកម្ពុជា។',
    sentence: 'ការទូទាត់ប្រាក់តាមរយៈប្រព័ន្ធ ABA KHQR ជួយសម្រួលដល់អាជីវករតូចធំទូទាំងប្រទេសកម្ពុជា។',
    lang: 'mix',
    category: 'hard',
    style: 'clear, broadcast',
    question: 'pron',
  },
];

export const POSITIVE_REASONS = [
  { id: 'natural', en: 'More natural', km: 'ធម្មជាតិជាង' },
  { id: 'clear', en: 'Clearer words', km: 'ពាក្យច្បាស់ជាង' },
  { id: 'emotion', en: 'Better emotion', km: 'អារម្មណ៍ល្អជាង' },
  { id: 'voice', en: 'Nicer voice', km: 'សំឡេងពិរោះជាង' },
  { id: 'clean', en: 'Cleaner sound', km: 'សំឡេងថ្លាជាង' },
];

export const ISSUE_REASONS = [
  { id: 'words', en: 'Wrong or missing words', km: 'ខុសពាក្យ ឬបាត់ពាក្យ' },
  { id: 'cut_off', en: 'Cut off', km: 'ដាច់ពាក់កណ្ដាល' },
  { id: 'robotic', en: 'Robotic', km: 'ដូចរ៉ូបូត' },
  { id: 'noisy', en: 'Noisy', km: 'មានសំឡេងរំខាន' },
  { id: 'wrong_emotion', en: 'Wrong emotion', km: 'អារម្មណ៍មិនត្រូវ' },
  { id: 'other_voice', en: 'Another voice or laugh in it', km: 'មានសំឡេង ឬសំណើចអ្នកផ្សេង' },
  { id: 'pace', en: 'Too fast or too slow', km: 'លឿនពេក ឬយឺតពេក' },
];

export interface PricingPlan {
  id: string;
  kind: 'plan';
  en: string;
  km: string;
  nameEn: string;
  nameKm: string;
  cents: number;
  price: number;
  minutes: number;
  perMin: number;
  days: number;
  tone: string;
  shape: 0 | 1 | 2;
  suggested?: boolean;
  popular?: boolean;
  noteEn: string;
  noteKm: string;
}

export interface MinutePack {
  id: string;
  kind: 'pack';
  en: string;
  km: string;
  cents: number;
  price: number;
  minutes: number;
  perMin: number;
}

export const MONTHLY_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    kind: 'plan',
    en: 'Starter',
    km: 'ចាប់ផ្ដើម',
    nameEn: 'Starter',
    nameKm: 'ចាប់ផ្ដើម (Starter)',
    cents: 499,
    price: 4.99,
    minutes: 30,
    perMin: 0.17,
    days: 30,
    tone: '#4f46e5',
    shape: 0,
    noteEn: 'For short clips, social reels, and testing Khmer voiceovers.',
    noteKm: 'សម្រាប់វីដេអូខ្លីៗ មាតិកាបណ្ដាញសង្គម និងការសាកល្បងសំឡេងខ្មែរ។',
  },
  {
    id: 'creator',
    kind: 'plan',
    en: 'Creator',
    km: 'អ្នកបង្កើត',
    nameEn: 'Creator',
    nameKm: 'អ្នកបង្កើត (Creator)',
    cents: 1299,
    price: 12.99,
    minutes: 100,
    perMin: 0.13,
    days: 30,
    tone: '#7c3aed',
    shape: 1,
    suggested: true,
    popular: true,
    noteEn: 'For weekly videos, explainers, and regular Khmer narration.',
    noteKm: 'សម្រាប់វីដេអូប្រចាំសប្ដាហ៍ ការពន្យល់ និងការនិទានរឿងជាប្រចាំ។',
  },
  {
    id: 'pro',
    kind: 'plan',
    en: 'Pro',
    km: 'អាជីព',
    nameEn: 'Pro',
    nameKm: 'អាជីព (Pro)',
    cents: 3499,
    price: 34.99,
    minutes: 300,
    perMin: 0.12,
    days: 30,
    tone: '#be185d',
    shape: 2,
    noteEn: 'For studios, long-form audiobooks, and daily production pipelines.',
    noteKm: 'សម្រាប់ស្ទូឌីយោ សៀវភៅសំឡេងវែងៗ និងការផលិតមាតិការៀងរាល់ថ្ងៃ។',
  },
];

export const MINUTE_PACKS: MinutePack[] = [
  {
    id: 'pack20',
    kind: 'pack',
    en: '20 minutes',
    km: '20 នាទី',
    cents: 500,
    price: 5,
    minutes: 20,
    perMin: 0.25,
  },
  {
    id: 'pack60',
    kind: 'pack',
    en: '60 minutes',
    km: '60 នាទី',
    cents: 1300,
    price: 13,
    minutes: 60,
    perMin: 0.22,
  },
  {
    id: 'pack200',
    kind: 'pack',
    en: '200 minutes',
    km: '200 នាទី',
    cents: 3800,
    price: 38,
    minutes: 200,
    perMin: 0.19,
  },
];

export function formatCents(cents: number): string {
  const s = (Math.round(cents) / 100).toFixed(2);
  return `$${s.endsWith('.00') ? s.slice(0, -3) : s}`;
}

export interface LegalSection {
  h: [string, string];
  p: [string, string][];
  titleEn: string;
  titleKm: string;
  bodyEn: string;
  bodyKm: string;
}

function makeLegalSection(h: [string, string], p: [string, string][]): LegalSection {
  return {
    h,
    p,
    titleEn: h[0],
    titleKm: h[1],
    bodyEn: p.map((item) => item[0]).join('\n\n'),
    bodyKm: p.map((item) => item[1]).join('\n\n'),
  };
}

export const TERMS_SECTIONS: LegalSection[] = [
  makeLegalSection(
    ['1. What moni is', '១. moni ជាអ្វី'],
    [
      [
        'moni is a blind listening test for Khmer AI voices. You hear two voices read the same line, pick the one that sounds better, and then see their names. The votes make the leaderboard. It is free and needs no account. By using the site you agree to these terms.',
        'moni ជាការសាកស្ដាប់សំឡេង AI ខ្មែរ ដោយមិនឃើញឈ្មោះ។ អ្នកស្ដាប់សំឡេងពីរអានប្រយោគដដែល ជ្រើសមួយដែលពិរោះជាង រួចទើបឃើញឈ្មោះ។ ការបោះឆ្នោតបង្កើតជាចំណាត់ថ្នាក់។ វាឥតគិតថ្លៃ ហើយមិនត្រូវការគណនីទេ។ ការប្រើគេហទំព័រនេះ មានន័យថាអ្នកយល់ព្រមលើលក្ខខណ្ឌទាំងនេះ។',
      ],
    ]
  ),
  makeLegalSection(
    ['2. Your votes and what you type', '២. ការបោះឆ្នោត និងអ្វីដែលអ្នកវាយ'],
    [
      [
        'We keep your votes, how long each voice was played, any line you type for the voices to read, the audio made from it, and any comment you send. You give moni permission, free of charge, to store and use these to rank the voices and to train and improve our own voice models.',
        'យើងរក្សាទុកការបោះឆ្នោតរបស់អ្នក រយៈពេលដែលសំឡេងនីមួយៗត្រូវបានចាក់ ប្រយោគដែលអ្នកវាយឲ្យសំឡេងអាន សំឡេងដែលបង្កើតពីវា និងមតិដែលអ្នកផ្ញើ។ អ្នកអនុញ្ញាតឲ្យ moni រក្សាទុក និងប្រើវាដោយឥតគិតថ្លៃ ដើម្បីដាក់ចំណាត់ថ្នាក់សំឡេង និងដើម្បីបង្វឹក និងកែលម្អម៉ូដែលសំឡេងរបស់យើង។',
      ],
      [
        'Do not type private details (phone numbers, ID numbers, passwords) or anything you do not want stored.',
        'សូមកុំវាយព័ត៌មានឯកជន (លេខទូរស័ព្ទ លេខអត្តសញ្ញាណប័ណ្ណ លេខសម្ងាត់) ឬអ្វីដែលអ្នកមិនចង់ឲ្យរក្សាទុក។',
      ],
    ]
  ),
  makeLegalSection(
    ['3. Fair use', '៣. ការប្រើប្រាស់ដោយសុចរិត'],
    [
      [
        'Vote for what you really hear. Do not use bots, scripts or many browsers to move the ranking; such votes are removed. Do not type content that is illegal, hateful or meant to harass, and do not copy the audio to train other AI models.',
        'សូមបោះឆ្នោតតាមអ្វីដែលអ្នកស្ដាប់ឮពិតៗ។ ហាមប្រើ bot ស្គ្រីប ឬកម្មវិធីរុករកច្រើន ដើម្បីប្ដូរចំណាត់ថ្នាក់ ការបោះឆ្នោតបែបនេះនឹងត្រូវដកចេញ។ ហាមវាយមាតិកាខុសច្បាប់ ស្អប់ខ្ពើម ឬបៀតបៀន ហើយហាមចម្លងសំឡេងទៅបង្វឹកម៉ូដែល AI ផ្សេង។',
      ],
    ]
  ),
  makeLegalSection(
    ['4. The site as it is', '៤. គេហទំព័រដូចដែលវាមាន'],
    [
      [
        'The voices on the page belong to their makers; the names are shown only to say which voice you heard. The ranking shows what listeners here preferred, nothing more. The site is new, changes often, and may be unavailable at times. To the extent the law allows, we are not liable for losses from using it.',
        'សំឡេងនៅលើទំព័រ ជារបស់អ្នកបង្កើតរៀងៗខ្លួន ឈ្មោះត្រូវបង្ហាញតែដើម្បីប្រាប់ថាអ្នកបានស្ដាប់សំឡេងណា។ ចំណាត់ថ្នាក់បង្ហាញតែអ្វីដែលអ្នកស្ដាប់នៅទីនេះចូលចិត្តប៉ុណ្ណោះ។ គេហទំព័រនេះនៅថ្មី ផ្លាស់ប្ដូរញឹកញាប់ ហើយអាចមិនដំណើរការម្ដងម្កាល។ ក្នុងកម្រិតដែលច្បាប់អនុញ្ញាត យើងមិនទទួលខុសត្រូវចំពោះការខាតបង់ពីការប្រើប្រាស់ឡើយ។',
      ],
    ]
  ),
  makeLegalSection(
    ['5. Accounts, the studio, plans and the API', '៥. គណនី ស្ទូឌីយោ គម្រោង និង API'],
    [
      [
        'You may sign in with Google to keep your votes on your account. The studio (making speech from your own text) and the API are open only to accounts we approve. You are responsible for your account and for every API key you create; keep keys secret and revoke any key that may have leaked.',
        'អ្នកអាចចូលគណនីដោយប្រើ Google ដើម្បីរក្សាការបោះឆ្នោតរបស់អ្នកក្នុងគណនី។ ស្ទូឌីយោ (ការបង្កើតសំឡេងពីអត្ថបទរបស់អ្នក) និង API បើកតែសម្រាប់គណនីដែលយើងអនុម័តប៉ុណ្ណោះ។ អ្នកទទួលខុសត្រូវចំពោះគណនីរបស់អ្នក និង API key គ្រប់ key ដែលអ្នកបង្កើត។ សូមរក្សា key ជាការសម្ងាត់ ហើយដកហូត key ណាដែលអាចបានលេចធ្លាយ។',
      ],
      [
        "Plans and minute packs are paid in advance by ABA KHQR. A plan's minutes can be used for 30 days from the payment and do not renew by themselves; pack minutes do not expire. Except where the law requires otherwise, payments are not refunded.",
        'គម្រោង និងកញ្ចប់នាទី ត្រូវបង់ជាមុនតាម ABA KHQR។ នាទីក្នុងគម្រោងអាចប្រើបាន ៣០ ថ្ងៃ គិតពីថ្ងៃបង់ប្រាក់ ហើយមិនបន្តដោយស្វ័យប្រវត្តិទេ។ នាទីពីកញ្ចប់មិនផុតកំណត់ទេ។ លើកលែងតែច្បាប់តម្រូវផ្សេងពីនេះ ការបង់ប្រាក់មិនត្រូវបានសងវិញទេ។',
      ],
    ]
  ),
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  makeLegalSection(
    ['1. What we collect', '១. អ្វីដែលយើងប្រមូល'],
    [
      [
        'When you use the arena without signing in, we store your vote choices, how long each clip played, any sentence you typed, a random visitor cookie, and a browser fingerprint to keep automated votes out of the ranking.',
        'នៅពេលអ្នកប្រើសង្វៀនដោយមិនចូលគណនី យើងរក្សាទុកការជ្រើសរបស់អ្នក រយៈពេលចាក់សំឡេង ប្រយោគដែលអ្នកវាយ ស្នាមម្រាមដៃកម្មវិធីរុករក (សម្រាប់រកការបោះឆ្នោតដដែលៗ ឬដោយស្វ័យប្រវត្តិ) និង cookie ដែលចងចាំកម្មវិធីរុករករបស់អ្នករវាងការបោះឆ្នោត។',
      ],
    ]
  ),
  makeLegalSection(
    ['2. Why we use it', '២. ហេតុអ្វីយើងប្រើវា'],
    [
      [
        'To play the voices and count the votes, to keep fake votes out of the ranking, to fix problems, and to train and improve our own voice models with the votes, typed lines and audio described above.',
        'ដើម្បីចាក់សំឡេង និងរាប់ការបោះឆ្នោត ដើម្បីទប់ស្កាត់ការបោះឆ្នោតក្លែងក្លាយ ដើម្បីដោះស្រាយបញ្ហា និងដើម្បីបង្វឹក និងកែលម្អម៉ូដែលសំឡេងរបស់យើង ដោយប្រើការបោះឆ្នោត ប្រយោគដែលវាយ និងសំឡេងខាងលើ។',
      ],
    ]
  ),
  makeLegalSection(
    ['3. Who else handles it', '៣. អ្នកណាទៀតដែលគ្រប់គ្រងវា'],
    [
      [
        'We do not sell your data. Companies that work for us handle it only to provide their part: our hosting and storage providers, and Cloudflare for the human check. A line you type is sent to the voice makers whose voices read it, as text only. We may share data when the law requires it.',
        'យើងមិនលក់ទិន្នន័យរបស់អ្នកទេ។ ក្រុមហ៊ុនដែលធ្វើការឲ្យយើង គ្រប់គ្រងវាតែដើម្បីផ្ដល់សេវារបស់ពួកគេប៉ុណ្ណោះ៖ អ្នកផ្ដល់ម៉ាស៊ីនមេ និងកន្លែងផ្ទុកទិន្នន័យ និង Cloudflare សម្រាប់ការពិនិត្យថាជាមនុស្ស។ ប្រយោគដែលអ្នកវាយ ត្រូវបានផ្ញើជាអក្សរទៅអ្នកបង្កើតសំឡេងដែលអានវា។ យើងអាចចែករំលែកទិន្នន័យ នៅពេលច្បាប់តម្រូវ។',
      ],
    ]
  ),
  makeLegalSection(
    ['4. How long we keep it, and your choices', '៤. រយៈពេលរក្សាទុក និងជម្រើសរបស់អ្នក'],
    [
      [
        'Votes, typed lines and audio are kept so the ranking and the models can be improved. Technical logs are kept only as long as they are needed for security. Because there is no account, we can only find your data from details you give us (for example the time you voted and the line you typed): write to reach@moni.cam and we will delete what we can identify as yours.',
        'ការបោះឆ្នោត ប្រយោគដែលវាយ និងសំឡេង ត្រូវរក្សាទុកដើម្បីកែលម្អចំណាត់ថ្នាក់ និងម៉ូដែល។ កំណត់ត្រាបច្ចេកទេសត្រូវរក្សាទុកតែក្នុងរយៈពេលដែលត្រូវការសម្រាប់សុវត្ថិភាព។ ដោយសារគ្មានគណនី យើងអាចរកទិន្នន័យរបស់អ្នកបានតែតាមព័ត៌មានដែលអ្នកផ្ដល់ (ឧ. ពេលវេលាដែលអ្នកបោះឆ្នោត និងប្រយោគដែលអ្នកវាយ)៖ សូមផ្ញើមក reach@moni.cam យើងនឹងលុបអ្វីដែលយើងអាចកំណត់បានថាជារបស់អ្នក។',
      ],
    ]
  ),
  makeLegalSection(
    ['5. Accounts, payments and what you make', '៥. គណនី ការបង់ប្រាក់ និងអ្វីដែលអ្នកបង្កើត'],
    [
      [
        "If you sign in: your email address, and the name and picture your Google account shares. If you pay: the order (what, how much, when, and the bank's confirmation). We never see your card or bank login; the bank handles the payment.",
        'ប្រសិនបើអ្នកចូលគណនី៖ អាសយដ្ឋានអ៊ីមែលរបស់អ្នក និងឈ្មោះ និងរូបភាពដែលគណនី Google របស់អ្នកចែករំលែក។ ប្រសិនបើអ្នកបង់ប្រាក់៖ ការបញ្ជាទិញ (អ្វី ចំនួនប៉ុន្មាន ពេលណា និងការបញ្ជាក់ពីធនាគារ)។ យើងមិនដែលឃើញកាត ឬព័ត៌មានចូលធនាគាររបស់អ្នកទេ ធនាគារជាអ្នកដំណើរការការបង់ប្រាក់។',
      ],
      [
        'In the studio and through the API we keep what you make: the text, the settings, the time, the account and API key, the audio and its watermark. We keep these records for 24 months to look into misuse and answer lawful requests, and use them to improve our voice; you can ask us to delete your account.',
        'នៅក្នុងស្ទូឌីយោ និងតាមរយៈ API យើងរក្សាទុកអ្វីដែលអ្នកបង្កើត៖ អត្ថបទ ការកំណត់ ពេលវេលា គណនី និង API key សំឡេង និងស្លាកសម្គាល់ (watermark) របស់វា។ យើងរក្សាកំណត់ត្រាទាំងនេះរយៈពេល ២៤ ខែ ដើម្បីស៊ើបអង្កេតការប្រើប្រាស់ខុស និងឆ្លើយតបនឹងសំណើស្របច្បាប់ ហើយប្រើវាដើម្បីកែលម្អសំឡេងរបស់យើង។ អ្នកអាចស្នើឲ្យយើងលុបគណនីរបស់អ្នក។',
      ],
    ]
  ),
  makeLegalSection(
    ['6. Children, changes and contact', '៦. កុមារ ការផ្លាស់ប្ដូរ និងទំនាក់ទំនង'],
    [
      [
        'The site is not meant for children under 13. We may update this policy; the date at the top shows the current version. Questions: reach@moni.cam.',
        'គេហទំព័រនេះមិនមែនសម្រាប់កុមារអាយុក្រោម ១៣ ឆ្នាំទេ។ យើងអាចកែប្រែគោលការណ៍នេះ កាលបរិច្ឆេទខាងលើបង្ហាញពីកំណែបច្ចុប្បន្ន។ សំណួរ៖ reach@moni.cam។',
      ],
    ]
  ),
];
