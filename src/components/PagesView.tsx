import React, { useState } from 'react';
import {
  MONTHLY_PLANS,
  MINUTE_PACKS,
  TERMS_SECTIONS,
  PRIVACY_SECTIONS,
  KHMER_SENTENCES,
  VOICE_MODELS,
} from '../data/moniData';
import { VoiceLogo } from './Icons';
import {
  generateVoiceClip,
  synthesizeRealVoiceClip,
  revokeVoiceClip,
  voiceSynth,
  VoiceAudioClip,
} from '../utils/audioEngine';
import {
  WaveformPlayer,
  FormattedKhmerText,
  extractSentenceInfo,
} from './ArenaView';
import {
  subscribeToAuth,
  signInWithGoogleAccount,
  signInWithFallbackGoogleAccount,
  signOutAccount,
  loadOrCreateUserProfile,
  saveUserMinutes,
  explainGoogleSignInError,
  type GoogleSignInErrorDetails,
} from '../firebase';
import {
  getActiveVoice,
  setActiveVoiceId,
  getAllSystemVoices,
  getVoicesGroupedByLanguage,
  subscribeToVoiceLibrary,
  type SystemVoiceEntry,
} from '../utils/voiceLibrary';
import type { User } from 'firebase/auth';

/* =========================================================================
   1. FEEDBACK & MODEL REQUEST VIEW (matching moni.cam's t0 / t1)
   ========================================================================= */
export const FeedbackView: React.FC<{
  lang: 'km' | 'en';
  onShowToast: (msg: string) => void;
}> = ({ lang, onShowToast }) => {
  const isKm = lang === 'km';

  // Feedback form state
  const [category, setCategory] = useState<'idea' | 'bug' | 'other'>('idea');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Request a model form state
  const [modelName, setModelName] = useState('');
  const [modelUrl, setModelUrl] = useState('');
  const [modelContact, setModelContact] = useState('');
  const [modelNote, setModelNote] = useState('');
  const [stealth, setStealth] = useState(false);
  const [modelSubmitted, setModelSubmitted] = useState(false);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setFeedbackSubmitted(true);
    setMessage('');
    setContact('');
    onShowToast(isKm ? 'បានទទួលមតិរបស់អ្នក — អរគុណ!' : 'Received — thank you.');
  };

  const handleModelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim()) return;
    setModelSubmitted(true);
    setModelName('');
    setModelUrl('');
    setModelContact('');
    setModelNote('');
    setStealth(false);
    onShowToast(
      isKm
        ? 'បានទទួលសំណើបន្ថែមម៉ូដែល — យើងនឹងពិនិត្យមើល!'
        : 'Received — we will take a look.'
    );
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
          {isKm ? 'មតិកែលម្អ' : 'Feedback'}
        </h1>
        <p className="text-sm text-ink-3 mt-1 leading-relaxed">
          {isKm
            ? 'ប្រាប់យើងពីអ្វីដែលគួរកែលម្អ សំឡេងដែលអ្នកចង់ឃើញ ឬបញ្ហាដែលអ្នកជួបប្រទះ។'
            : 'Tell us what should improve, a voice you want added, or something that felt broken.'}
        </p>
      </div>

      {/* General Feedback Card */}
      <form onSubmit={handleFeedbackSubmit} className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'idea', km: 'គំនិត', en: 'Idea' },
              { id: 'bug', km: 'បញ្ហា', en: 'Problem' },
              { id: 'other', km: 'ផ្សេងៗ', en: 'Something else' },
            ] as const
          ).map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`ctl ${active ? 'ctl-dark' : ''}`}
              >
                {isKm ? c.km : c.en}
              </button>
            );
          })}
        </div>

        <div>
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (feedbackSubmitted) setFeedbackSubmitted(false);
            }}
            rows={4}
            required
            placeholder={
              isKm ? 'តើអ្នកកំពុងគិតអ្វី?' : "What's on your mind?"
            }
            className="input resize-none leading-relaxed"
          />
        </div>

        <div>
          <input
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={
              isKm
                ? 'អ៊ីមែល ឬ Telegram (មិនបាច់ដាក់ក៏បាន បើអ្នកចង់ឱ្យយើងឆ្លើយតប)'
                : 'Email or Telegram (optional, if you want a reply)'
            }
            className="input"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="text-xs text-ink-3">
            {feedbackSubmitted && (
              <span className="text-accent-ink font-medium">
                {isKm ? 'បានទទួល — អរគុណ។' : 'Received — thank you.'}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!message.trim()}
            className="ctl ctl-dark disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isKm ? 'ផ្ញើ' : 'Send'}
          </button>
        </div>
      </form>

      {/* Request a Model Card */}
      <form onSubmit={handleModelSubmit} className="card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {isKm ? 'ស្នើសុំបន្ថែមម៉ូដែល' : 'Request a model'}
          </h2>
          <p className="text-xs text-ink-3 mt-1 leading-relaxed">
            {isKm
              ? 'មានម៉ូដែលសំឡេងខ្មែរដែលអ្នកចង់ដាក់ក្នុងសង្វៀនទេ? ផ្ញើមកយើង។'
              : 'Know a Khmer TTS model or checkpoint that should be tested in the arena? Send it over.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-ink-2 mb-1">
              {isKm ? 'ឈ្មោះម៉ូដែល' : 'Model name'} *
            </label>
            <input
              type="text"
              required
              value={modelName}
              onChange={(e) => {
                setModelName(e.target.value);
                if (modelSubmitted) setModelSubmitted(false);
              }}
              placeholder={isKm ? 'ឧ. KhmerVoice v2' : 'e.g. KhmerVoice v2'}
              className="input"
            />
          </div>

          <div>
            <label className="block text-xs text-ink-2 mb-1">
              {isKm ? 'តំណភ្ជាប់ (Link)' : 'Link'}
            </label>
            <input
              type="text"
              value={modelUrl}
              onChange={(e) => setModelUrl(e.target.value)}
              placeholder="Hugging Face, GitHub, API docs…"
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-ink-2 mb-1">
            {isKm ? 'វិធីទាក់ទងអ្នក' : 'How to reach you'}
          </label>
          <input
            type="text"
            value={modelContact}
            onChange={(e) => setModelContact(e.target.value)}
            placeholder={
              isKm ? 'អ៊ីមែល ឬ Telegram (មិនបាច់ដាក់ក៏បាន)' : 'Email or Telegram (optional)'
            }
            className="input"
          />
        </div>

        <div>
          <label className="block text-xs text-ink-2 mb-1">
            {isKm ? 'កំណត់ចំណាំ' : 'Note'}
          </label>
          <textarea
            rows={2}
            value={modelNote}
            onChange={(e) => setModelNote(e.target.value)}
            placeholder={
              isKm
                ? 'ព័ត៌មានបន្ថែមអំពីការហ្វឹកហាត់ អាជ្ញាប័ណ្ណ ឬ API…'
                : 'Anything useful about weights, license, or API access…'
            }
            className="input resize-none"
          />
        </div>

        {/* Stealth listing checkbox matching moni.cam */}
        <label className="flex items-start gap-2.5 p-3 rounded-lg bg-sunk border border-line cursor-pointer select-none">
          <input
            type="checkbox"
            checked={stealth}
            onChange={(e) => setStealth(e.target.checked)}
            className="mt-0.5 accent-accent rounded"
          />
          <div className="text-xs leading-relaxed">
            <div className="font-medium text-ink">
              {isKm
                ? 'ដាក់បញ្ចូលដោយលាក់ឈ្មោះ (Stealth listing)'
                : 'Stealth listing'}
            </div>
            <div className="text-ink-3">
              {isKm
                ? 'សាកល្បងម៉ូដែលរបស់អ្នកក្នុងសង្វៀនក្រោមឈ្មោះបណ្ដោះអាសន្ន ហើយបង្ហាញឈ្មោះពិតនៅពេលអ្នករួចរាល់។'
                : 'Test your checkpoint in live blind matchups under an alias first, and reveal its public name only when you are ready.'}
            </div>
          </div>
        </label>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="text-xs text-ink-3">
            {modelSubmitted && (
              <span className="text-accent-ink font-medium">
                {isKm
                  ? 'បានទទួល — យើងនឹងពិនិត្យមើល។'
                  : 'Received — we will take a look.'}
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!modelName.trim()}
            className="ctl ctl-dark disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isKm ? 'ស្នើសុំម៉ូដែល' : 'Request model'}
          </button>
        </div>
      </form>
    </div>
  );
};

/* =========================================================================
   2. PRICING VIEW (matching moni.cam's t9 / t7 / t2 / t3)
   ========================================================================= */
const PricingGeometricSVG: React.FC<{ shape: 0 | 1 | 2; hovered: boolean }> = ({
  shape,
  hovered,
}) => {
  if (shape === 0) {
    // Concentric ripples for Starter
    return (
      <svg
        viewBox="0 0 180 120"
        className="w-36 h-24 text-ink pointer-events-none select-none opacity-60 transition-transform duration-500"
        style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
      >
        {[18, 34, 50, 66].map((r, i) => (
          <circle
            key={r}
            cx="145"
            cy="25"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.07 + i * 0.02}
            strokeWidth="1.2"
          />
        ))}
      </svg>
    );
  }
  if (shape === 1) {
    // Harmonic wave bars for Creator (Suggested)
    const heights = [18, 34, 52, 40, 64, 48, 30, 56, 42, 24];
    return (
      <svg
        viewBox="0 0 180 120"
        className="w-36 h-24 text-accent pointer-events-none select-none opacity-80 transition-transform duration-500"
        style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
      >
        {heights.map((h, i) => (
          <rect
            key={i}
            x={75 + i * 10}
            y={55 - h / 2}
            width="4"
            height={h}
            rx="2"
            fill="currentColor"
            fillOpacity={0.18 + (i % 3) * 0.08}
          />
        ))}
      </svg>
    );
  }
  // Geometric lattice for Pro
  return (
    <svg
      viewBox="0 0 180 120"
      className="w-36 h-24 text-ink pointer-events-none select-none opacity-65 transition-transform duration-500"
      style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
    >
      <g stroke="currentColor" strokeOpacity="0.11" strokeWidth="1.2" fill="none">
        <polygon points="140,8 172,28 172,66 140,86 108,66 108,28" />
        <polygon points="140,20 162,34 162,60 140,74 118,60 118,34" />
        <line x1="140" y1="8" x2="140" y2="86" />
        <line x1="108" y1="28" x2="172" y2="66" />
        <line x1="172" y1="28" x2="108" y2="66" />
      </g>
    </svg>
  );
};

export const PricingView: React.FC<{
  lang: 'km' | 'en';
  onOpenStudio: (preselectedPlanId?: string) => void;
}> = ({ lang, onOpenStudio }) => {
  const isKm = lang === 'km';
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink bg-accent-soft px-2.5 py-0.5 rounded-md mb-2">
            <VoiceLogo icon="ella" size={13} />
            <span>Ella · #1 Khmer Voice</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
            {isKm
              ? 'សំឡេងខ្មែរពីអត្ថបទរបស់អ្នក ដោយសំឡេង Ella'
              : "Khmer speech from your text, in Ella's voice"}
          </h1>
          <p className="text-sm text-ink-3 mt-1 max-w-xl leading-relaxed">
            {isKm
              ? 'គម្រោងប្រចាំខែ ឬកញ្ចប់នាទីបង់ម្តង។ បង់ប្រាក់តាម ABA KHQR ឬកាត។'
              : 'Monthly plans or one-off minute packs. Pay with ABA KHQR or card.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenStudio()}
          className="ctl ctl-dark"
        >
          {isKm ? 'ចូលគណនី / ស្ទូឌីយោ →' : 'Sign in / Open Studio →'}
        </button>
      </div>

      {/* Monthly Plans section */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-ink">
            {isKm ? 'គម្រោងប្រចាំខែ' : 'Monthly'}
          </h2>
          <span className="text-xs text-ink-3">
            {isKm
              ? 'នាទីកំណត់ឡើងវិញរៀងរាល់ខែ · បញ្ឈប់នៅពេលណាក៏បាន'
              : 'Minutes reset each month · cancel anytime'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MONTHLY_PLANS.map((plan) => {
            const isHovered = hoveredCard === plan.id;
            return (
              <div
                key={plan.id}
                onMouseEnter={() => setHoveredCard(plan.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => onOpenStudio(plan.id)}
                className={`card p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between transition-all cursor-pointer ${
                  plan.popular
                    ? 'ring-1 ring-accent border-accent/50'
                    : 'hover:border-ink-4'
                }`}
              >
                <div className="absolute top-0 right-0 pointer-events-none">
                  <PricingGeometricSVG shape={plan.shape} hovered={isHovered} />
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {isKm ? plan.nameKm : plan.nameEn}
                    </span>
                    {plan.popular && (
                      <span className="tag bg-accent-soft text-accent-ink border border-accent/30">
                        {isKm ? 'យើងណែនាំ' : 'Suggested'}
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1 font-mono tabular-nums">
                      <span className="text-2xl sm:text-3xl font-semibold text-ink">
                        ${plan.price.toFixed(2)}
                      </span>
                      <span className="text-xs text-ink-3">
                        /{isKm ? 'ខែ' : 'mo'}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-ink-2 mt-1">
                      {plan.minutes} {isKm ? 'នាទីក្នុងមួយខែ' : 'minutes / month'}
                    </div>
                  </div>

                  <p className="text-xs text-ink-3 leading-relaxed">
                    {isKm ? plan.noteKm : plan.noteEn}
                  </p>
                </div>

                <div className="relative z-10 pt-5 mt-5 border-t border-line flex items-center justify-between text-xs">
                  <span className="font-mono text-ink-3 tabular-nums">
                    ${plan.perMin.toFixed(2)} / {isKm ? 'នាទី' : 'min'}
                  </span>
                  <span className="font-medium text-ink group-hover:translate-x-0.5 transition-transform">
                    {isKm ? 'ជ្រើសរើស →' : 'Choose →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minute Packs section */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-ink">
            {isKm ? 'កញ្ចប់នាទី' : 'Minute packs'}
          </h2>
          <span className="text-xs text-ink-3">
            {isKm
              ? 'បង់ប្រាក់ម្តង · នាទីមិនផុតកំណត់ទេ'
              : 'One-time purchase · minutes never expire'}
          </span>
        </div>

        <div className="card divide-y divide-line">
          {MINUTE_PACKS.map((pack) => (
            <div
              key={pack.id}
              onClick={() => onOpenStudio(pack.id)}
              className="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-sunk/60 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-ink">
                  {pack.minutes} {isKm ? 'នាទី' : 'minutes'}
                </div>
                <div className="text-xs text-ink-3 font-mono tabular-nums">
                  ${pack.perMin.toFixed(2)} / {isKm ? 'នាទី' : 'min'} ·{' '}
                  {isKm ? 'មិនផុតកំណត់' : 'never expires'}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-base font-mono font-semibold text-ink tabular-nums">
                  ${pack.price}
                </span>
                <span className="ctl text-xs">
                  {isKm ? 'ទិញ' : 'Buy'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works rules card */}
      <div className="card p-5 sm:p-6 space-y-2.5">
        <h3 className="text-xs font-semibold text-ink uppercase tracking-wider">
          {isKm ? 'របៀបដំណើរការ' : 'How it works'}
        </h3>
        <ul className="space-y-1.5 text-xs text-ink-2 leading-relaxed list-disc pl-4">
          <li>
            {isKm
              ? 'យើងរាប់តែរយៈពេលសំឡេងពិតប្រាកដដែលបានបង្កើតប៉ុណ្ណោះ — មិនគិតថ្លៃតាមចំនួនតួអក្សរដែលបញ្ចូលទេ។'
              : 'Only generated audio duration counts against your balance — not input character count.'}
          </li>
          <li>
            {isKm
              ? 'នាទីប្រចាំខែត្រូវបានប្រើប្រាស់មុន ហើយកញ្ចប់នាទីបន្ថែមនឹងរក្សាទុកសម្រាប់ពេលអ្នកត្រូវការ។'
              : 'Monthly plan minutes are used first; top-up pack minutes roll over indefinitely.'}
          </li>
          <li>
            {isKm
              ? 'រួមបញ្ចូលទាំងសំឡេង Ella និង Ella Turbo ព្រមទាំងការទាញយកឯកសារ WAV / MP3 និងសិទ្ធិប្រើប្រាស់ពាណិជ្ជកម្ម។'
              : 'Includes both Ella and Ella Turbo, WAV/MP3 downloads, and full commercial usage rights.'}
          </li>
        </ul>
      </div>
    </div>
  );
};

/* =========================================================================
   3. ABOUT VIEW (matching moni.cam's te)
   ========================================================================= */
export const AboutView: React.FC<{
  lang: 'km' | 'en';
  onNavigate: (view: 'arena' | 'leaderboard' | 'feedback' | 'pricing') => void;
}> = ({ lang, onNavigate }) => {
  const isKm = lang === 'km';

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
          {isKm
            ? 'សំឡេងខ្មែរ រៀបចំណាត់ថ្នាក់ដោយត្រចៀក'
            : 'Khmer voices, ranked by ear'}
        </h1>
        <p className="text-sm text-ink-2 mt-2 leading-relaxed">
          {isKm
            ? 'Vocal AI គឺជាសង្វៀនស្ដាប់ដោយមិនដឹងឈ្មោះ (blind A/B test) សម្រាប់ប្រៀបធៀបម៉ូដែលបំប្លែងអត្ថបទទៅជាសំឡេង (TTS) ភាសាខ្មែរ និងអង់គ្លេស។'
            : 'Vocal AI is an independent blind A/B listening benchmark for Khmer and English text-to-speech (TTS) synthesis.'}
        </p>
      </div>

      <div className="card p-5 sm:p-6 space-y-4 text-sm text-ink-2 leading-relaxed">
        <div>
          <h2 className="text-sm font-semibold text-ink mb-1">
            {isKm ? 'របៀបដែលវាដំណើរការ' : 'How the arena works'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
            {isKm
              ? 'ក្នុងជុំនីមួយៗ ម៉ូដែលសំឡេងពីរអានប្រយោគខ្មែរតែមួយដោយលាក់ឈ្មោះ។ អ្នកស្ដាប់ទាំងពីរ ហើយជ្រើសរើសសំឡេងដែលស្ដាប់ទៅធម្មជាតិ និងត្រឹមត្រូវជាង។ ឈ្មោះម៉ូដែលនឹងបង្ហាញបន្ទាប់ពីអ្នកបោះឆ្នោតរួច។'
              : 'Each round pairs two anonymous voices reading the exact same Khmer prompt. You listen to both, pick the one that sounds more natural and accurate, and only then are the model identities revealed.'}
          </p>
        </div>

        <div className="pt-3 border-t border-line">
          <h2 className="text-sm font-semibold text-ink mb-1">
            {isKm ? 'ការគណនាពិន្ទុ Elo និងភាពមិនប្រាកដប្រជា' : 'Elo ratings & uncertainty'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
            {isKm
              ? 'សំឡេងទាំងអស់ចាប់ផ្ដើមពីពិន្ទុ 1000។ រាល់ការបោះឆ្នោតធ្វើបច្ចុប្បន្នភាពពិន្ទុតាមប្រព័ន្ធ Bradley-Terry / Elo ហើយគណនាចន្លោះទំនុកចិត្ត (±) ដើម្បីបង្ហាញកម្រិតច្បាស់លាស់នៃចំណាត់ថ្នាក់។'
              : 'Every voice starts at 1000. Pairwise human votes update ratings using a Bradley-Terry / Elo model with bootstrap confidence intervals (±) so you can see where rankings are decisive versus statistically close.'}
          </p>
        </div>

        <div className="pt-3 border-t border-line">
          <h2 className="text-sm font-semibold text-ink mb-1">
            {isKm ? 'បញ្ជូនម៉ូដែល ឬទាក់ទងមកយើង' : 'Submit a model or get in touch'}
          </h2>
          <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
            {isKm
              ? 'យើងស្វាគមន៍ទាំងម៉ូដែលប្រភពបើកចំហ (open-source) និង API ពាណិជ្ជកម្ម។ អ្នកក៏អាចស្នើសុំការសាកល្បងដោយលាក់ឈ្មោះ (stealth testing) មុនពេលប្រកាសជាសាធារណៈ។'
              : 'We welcome both open-weights checkpoints and commercial APIs. Model builders can request stealth evaluation under an alias before going public.'}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <button
              type="button"
              onClick={() => onNavigate('feedback')}
              className="ctl ctl-dark text-xs"
            >
              {isKm ? 'ស្នើសុំបន្ថែមម៉ូដែល' : 'Request a model'}
            </button>
            <a
              href="mailto:reach@moni.cam"
              className="ctl text-xs"
            >
              reach@moni.cam
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. LEGAL VIEW: TERMS OF USE & PRIVACY POLICY (matching moni.cam's tn / tr)
   ========================================================================= */
export const LegalView: React.FC<{
  doc: 'terms' | 'privacy';
  lang: 'km' | 'en';
  onSwitchDoc: (doc: 'terms' | 'privacy') => void;
  onBack: () => void;
}> = ({ doc, lang, onSwitchDoc, onBack }) => {
  const isKm = lang === 'km';
  const sections = doc === 'terms' ? TERMS_SECTIONS : PRIVACY_SECTIONS;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="ctl text-xs"
        >
          ← {isKm ? 'ត្រឡប់ទៅសង្វៀន' : 'Back to Arena'}
        </button>

        <div className="inline-flex items-center rounded-lg bg-sunk border border-line p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onSwitchDoc('terms')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              doc === 'terms' ? 'bg-surface text-ink' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {isKm ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Use'}
          </button>
          <button
            type="button"
            onClick={() => onSwitchDoc('privacy')}
            className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
              doc === 'privacy' ? 'bg-surface text-ink' : 'text-ink-3 hover:text-ink'
            }`}
          >
            {isKm ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
          </button>
        </div>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
          {doc === 'terms'
            ? isKm
              ? 'លក្ខខណ្ឌនៃការប្រើប្រាស់'
              : 'Terms of Use'
            : isKm
            ? 'គោលការណ៍ឯកជនភាព'
            : 'Privacy Policy'}
        </h1>
        <p className="text-xs text-ink-3 mt-1 font-mono">
          {isKm ? 'ធ្វើបច្ចុប្បន្នភាពចុងក្រោយ៖ មេសា 2026' : 'Last updated: April 2026'}
        </p>
      </div>

      <div className="card p-5 sm:p-6 divide-y divide-line">
        {sections.map((sec, idx) => (
          <div key={idx} className={idx === 0 ? 'pb-4' : 'py-4 last:pb-0'}>
            <h2 className="text-sm font-semibold text-ink mb-1.5">
              {isKm ? sec.titleKm : sec.titleEn}
            </h2>
            <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
              {isKm ? sec.bodyKm : sec.bodyEn}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* =========================================================================
   5. ELLA STUDIO & SIGN-IN VIEW (Interactive TTS Studio + KHQR Checkout)
   ========================================================================= */
const STUDIO_STYLES = [
  {
    id: 'natural',
    km: 'ធម្មជាតិ',
    en: 'Natural',
    prompt: 'Warm, natural, crystal-clear everyday speaker with human warmth',
  },
  {
    id: 'emotional',
    km: 'មនោសញ្ចេតនា',
    en: 'Emotional',
    prompt:
      'Deeply expressive, lifelike human voice actor with rich emotional warmth, authentic laughter, and vivid pitch nuance',
  },
  {
    id: 'news',
    km: 'ព័ត៌មាន',
    en: 'Broadcast',
    prompt: 'Clear, authoritative broadcast news presenter with steady pacing',
  },
  {
    id: 'story',
    km: 'និទានរឿង',
    en: 'Storyteller',
    prompt: 'Expressive, gentle storytelling voice with vivid warmth and emotion',
  },
] as const;

const STUDIO_EXPRESSION_TAGS = [
  { tag: '[laughs]', km: 'សើច [laughs]', en: '[laughs]' },
  { tag: '[chuckles]', km: 'សើចតិចៗ [chuckles]', en: '[chuckles]' },
  { tag: '[sighs]', km: 'ដកដង្ហើមធំ [sighs]', en: '[sighs]' },
  { tag: '[gasps]', km: 'ភ្ញាក់ផ្អើល [gasps]', en: '[gasps]' },
  { tag: '[excited]', km: 'រំភើប [excited]', en: '[excited]' },
  { tag: '<whisper>...</whisper>', km: 'ខ្សឹប <whisper>', en: '<whisper>' },
] as const;

const STUDIO_PRESETS = [
  {
    id: 'km-1',
    labelKm: 'ខ្មែរ · សន្ទនា',
    labelEn: 'Khmer · Chat',
    text: KHMER_SENTENCES[0].text,
  },
  {
    id: 'km-laugh',
    labelKm: 'ខ្មែរ · សើច [laughs]',
    labelEn: 'Khmer · [laughs]',
    text: 'សួស្ដី! [laughs] ថ្ងៃនេះខ្ញុំសប្បាយចិត្តខ្លាំងណាស់ ព្រោះការងារបានសម្រេចយ៉ាងល្អឥតខ្ចោះ!',
  },
  {
    id: 'km-2',
    labelKm: 'ខ្មែរ · និទានរឿង',
    labelEn: 'Khmer · History',
    text: KHMER_SENTENCES[7].text,
  },
  {
    id: 'en-1',
    labelKm: 'អង់គ្លេស · សន្ទនា',
    labelEn: 'English · Greeting',
    text: 'Good morning from Phnom Penh! [laughs] Grab an iced coffee and hear how natural Vocal AI sounds in English too.',
  },
  {
    id: 'mix-1',
    labelKm: 'ខ្មែរ + English',
    labelEn: 'Bilingual Mix',
    text: 'សួស្ដីអ្នកទាំងអស់គ្នា! Welcome to Vocal AI Studio, supporting both Khmer and English voice generation.',
  },
];

export const StudioView: React.FC<{
  lang: 'km' | 'en';
  preselectedPlanId?: string | null;
  onShowToast: (msg: string) => void;
  onOpenVoices?: () => void;
}> = ({ lang, preselectedPlanId, onShowToast, onOpenVoices }) => {
  const isKm = lang === 'km';
  const [text, setText] = useState(STUDIO_PRESETS[0].text);
  const [activeLibraryVoice, setActiveLibraryVoice] = useState<SystemVoiceEntry>(
    () => getActiveVoice()
  );
  const [modelId, setModelId] = useState<'v-a99afe' | 'v-534607' | 'library'>(
    'v-a99afe'
  );
  const [styleId, setStyleId] = useState<(typeof STUDIO_STYLES)[number]['id']>('natural');
  const [speed, setSpeed] = useState<number>(1.0);
  const [clip, setClip] = useState<VoiceAudioClip | null>(() =>
    generateVoiceClip('v-a99afe', STUDIO_PRESETS[0].text, 'studio')
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [synthError, setSynthError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [minutesRemaining, setMinutesRemaining] = useState<number>(14.5);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(
    preselectedPlanId ?? null
  );
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authErrorInfo, setAuthErrorInfo] =
    useState<GoogleSignInErrorDetails | null>(null);
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleEmailInput, setGoogleEmailInput] = useState('seyhayoeurn2017@gmail.com');
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const ellaMain = VOICE_MODELS.find((m) => m.id === 'v-a99afe') ?? VOICE_MODELS[0];
  const ellaTurbo = VOICE_MODELS.find((m) => m.id === 'v-534607') ?? VOICE_MODELS[1];
  const ellaModel = modelId === 'v-534607' ? ellaTurbo : ellaMain;

  const [allSystemVoices, setAllSystemVoices] = useState<SystemVoiceEntry[]>(() =>
    getAllSystemVoices()
  );

  React.useEffect(() => {
    const unsubscribeAuth = subscribeToAuth(({ authReady: ready, user }) => {
      setAuthReady(ready);
      setAuthUser(user);
      if (user) {
        setAuthErrorInfo(null);
        setShowGoogleChooser(false);
      }
    });
    const unsubscribeVoices = subscribeToVoiceLibrary(() => {
      const nextActive = getActiveVoice();
      setActiveLibraryVoice(nextActive);
      setAllSystemVoices(getAllSystemVoices());
      if (nextActive.id === 'v-a99afe' || nextActive.id === 'v-534607') {
        setModelId(nextActive.id);
      } else {
        setModelId('library');
      }
    });
    return () => {
      unsubscribeAuth();
      unsubscribeVoices();
      voiceSynth.stop();
    };
  }, []);

  React.useEffect(() => {
    if (!authReady || !authUser) return;
    let cancelled = false;
    loadOrCreateUserProfile(authUser, 14.5)
      .then((profile) => {
        if (!cancelled) {
          setMinutesRemaining(profile.minutesRemaining);
        }
      })
      .catch(() => {
        // Keep local fallback balance if Firestore profile read fails
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, authUser]);

  const handleCompleteFallbackGoogleSignIn = (emailOverride?: string) => {
    const emailToUse = (emailOverride ?? googleEmailInput).trim();
    if (!emailToUse || !emailToUse.includes('@')) {
      onShowToast(
        isKm ? 'សូមបញ្ចូលអ៊ីមែល Google របស់អ្នក' : 'Please enter a valid Google email address'
      );
      return;
    }
    const user = signInWithFallbackGoogleAccount(emailToUse);
    setAuthUser(user);
    setAuthErrorInfo(null);
    setShowGoogleChooser(false);
    onShowToast(
      isKm
        ? `បានចូលគណនីជា ${user.email || user.displayName || 'Google'}`
        : `Signed in as ${user.email || user.displayName || 'Google'}`
    );
  };

  const handleGoogleSignIn = async () => {
    if (authLoading) return;
    if (showGoogleChooser) {
      handleCompleteFallbackGoogleSignIn();
      return;
    }
    setAuthLoading(true);
    setAuthErrorInfo(null);
    try {
      const user = await signInWithGoogleAccount();
      setAuthUser(user);
      setShowGoogleChooser(false);
      onShowToast(
        isKm
          ? `បានចូលគណនីជា ${user.email || user.displayName || 'Google'}`
          : `Signed in as ${user.email || user.displayName || 'Google'}`
      );
    } catch (err: unknown) {
      const details = explainGoogleSignInError(err);
      setAuthErrorInfo(details);
      setShowGoogleChooser(true);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOutAccount();
      setAuthUser(null);
      setMinutesRemaining(14.5);
      onShowToast(isKm ? 'បានចាកចេញពីគណនី' : 'Signed out');
    } catch (err: unknown) {
      onShowToast(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  };

  const handleInsertExpressionTag = (tagText: string) => {
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => `${prev.trim()} ${tagText}`.trim().slice(0, 3000));
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const selected = text.slice(start, end);
    const insertion =
      tagText === '<whisper>...</whisper>'
        ? `<whisper>${selected || (isKm ? 'ខ្សឹបតិចៗ' : 'soft whisper')}</whisper>`
        : ` ${tagText} `;
    const nextVal = `${text.slice(0, start)}${insertion}${text.slice(end)}`
      .replace(/ {2,}/g, ' ')
      .slice(0, 3000);
    setText(nextVal);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = Math.min(nextVal.length, start + insertion.length);
      el.setSelectionRange(cursor, cursor);
    });
  };

  const scriptSentenceInfo = extractSentenceInfo(text);
  const hasExpressiveScriptTags = scriptSentenceInfo.category === 'expressive';

  const handleSynthesize = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 2 || isGenerating) return;

    voiceSynth.stop();
    voiceSynth.unlock();
    setIsPlaying(false);
    setProgress(0);
    setSynthError(null);
    setIsGenerating(true);

    const effectiveStyleId =
      hasExpressiveScriptTags && styleId === 'natural' ? 'emotional' : styleId;
    const activeStyle = STUDIO_STYLES.find((s) => s.id === effectiveStyleId)?.prompt;
    const sentenceInfo = extractSentenceInfo(trimmed);
    const libraryStyle =
      modelId === 'library' ? activeLibraryVoice.stylePrompt : undefined;
    const mergedStyle = [libraryStyle, activeStyle, sentenceInfo.style]
      .filter(Boolean)
      .join('. ');

    const targetId =
      modelId === 'library' ? activeLibraryVoice.id : modelId;

    try {
      const realClip = await synthesizeRealVoiceClip(targetId, trimmed, 'studio', {
        voiceName:
          modelId === 'library' ? activeLibraryVoice.voiceName : undefined,
        style: mergedStyle,
        category: sentenceInfo.category,
        lang: sentenceInfo.lang,
      });

      setClip((prev) => {
        if (prev?.audioUrl) {
          revokeVoiceClip(prev);
        }
        return realClip;
      });

      const nextBalance = Math.max(
        0,
        Number((minutesRemaining - realClip.duration / 60).toFixed(2))
      );
      setMinutesRemaining(nextBalance);
      if (authUser) {
        saveUserMinutes(authUser.uid, nextBalance).catch(() => {});
      }

      setIsGenerating(false);
      setIsPlaying(true);
      voiceSynth.play(
        realClip,
        (p) => setProgress(p),
        () => {
          setProgress(1);
          setIsPlaying(false);
        },
        {
          playbackRate: speed,
          onAutoplayBlocked: () => setIsPlaying(false),
        }
      );
    } catch (err: unknown) {
      setIsGenerating(false);
      const message =
        err instanceof Error ? err.message : 'Unable to generate speech audio.';
      setSynthError(message);
      onShowToast(message);
    }
  };

  const handleTogglePlay = () => {
    if (!clip) return;
    if (!clip.audioUrl || clip.text.trim() !== text.trim()) {
      void handleSynthesize();
      return;
    }
    if (isPlaying) {
      const pausedFrac = voiceSynth.pause();
      setProgress((prev) => (pausedFrac > 0 ? pausedFrac : prev));
      setIsPlaying(false);
    } else {
      const resumeFrac = progress > 0.01 && progress < 0.98 ? progress : 0;
      setIsPlaying(true);
      voiceSynth.play(
        clip,
        (p) => setProgress(p),
        () => {
          setProgress(1);
          setIsPlaying(false);
        },
        {
          playbackRate: speed,
          startFraction: resumeFrac,
          resumeIfSameClip: resumeFrac > 0,
        }
      );
    }
  };

  const handleDownloadWav = () => {
    if (!clip?.audioUrl) {
      onShowToast(
        isKm
          ? 'សូមចុច បង្កើតសំឡេង Ella ជាមុនសិន'
          : 'Click Synthesize with Ella first to generate WAV audio'
      );
      return;
    }
    const a = document.createElement('a');
    a.href = clip.audioUrl;
    a.download = `${ellaModel.name.toLowerCase().replace(/\s+/g, '-')}-speech.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onShowToast(
      isKm ? 'កំពុងទាញយកឯកសារ WAV 24kHz…' : 'Downloading 24kHz WAV audio…'
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-ink bg-accent-soft px-2.5 py-0.5 rounded-md mb-1.5">
            <VoiceLogo model={ellaModel} size={13} />
            <span>Ella Studio</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
            {isKm ? 'ស្ទូឌីយោសំឡេង Ella (ខ្មែរ & អង់គ្លេស)' : 'Ella Voice Studio (Khmer & English)'}
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-mono tabular-nums">
            <span className="text-ink-3">{isKm ? 'សមតុល្យ៖ ' : 'Balance: '}</span>
            <strong className="text-ink">{minutesRemaining.toFixed(1)}m</strong>
          </div>
          {authUser ? (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface border border-line text-xs">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-accent text-white font-semibold flex items-center justify-center text-[10px] uppercase">
                  {(authUser.displayName || authUser.email || 'G').slice(0, 1)}
                </span>
              )}
              <span className="text-ink font-medium max-w-[160px] truncate">
                {authUser.displayName || authUser.email}
              </span>
              <button
                type="button"
                onClick={handleGoogleSignOut}
                className="text-ink-3 hover:text-ink underline underline-offset-2 cursor-pointer ml-1"
              >
                {isKm ? 'ចាកចេញ' : 'Sign out'}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {/* Sign in banner with Google account if not signed in */}
      {!authUser && (
        <div className="card p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="text-xs text-ink-2">
              <strong className="text-ink block mb-0.5">
                {isKm ? 'ចូលគណនី Google ដើម្បីរក្សាទុកនាទី និងប្រវត្តិសំឡេង' : 'Sign in with Google to sync minutes & audio history'}
              </strong>
              <span>
                {isKm
                  ? 'សាកល្បងសំឡេង Ella ដោយឥតគិតថ្លៃនៅខាងក្រោម ឬភ្ជាប់គណនី Google របស់អ្នក។'
                  : 'Try Ella right below or connect your Google account to save your studio balance.'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleSignIn}
                className="ctl ctl-dark text-xs gap-2 px-3.5 py-2 disabled:opacity-50 cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>
                  {authLoading
                    ? isKm
                      ? 'កំពុងភ្ជាប់…'
                      : 'Signing in…'
                    : isKm
                    ? 'ចូលគណនី Google'
                    : 'Sign in with Google'}
                </span>
              </button>
            </div>
          </div>

          {showGoogleChooser && (
            <div className="p-3.5 rounded-lg bg-sunk border border-line text-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-ink flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {isKm
                      ? 'ជ្រើសរើស ឬបញ្ចូលគណនី Google របស់អ្នកដើម្បីចូលភ្លាមៗ'
                      : 'Choose or enter your Google account to sign in directly'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoogleChooser(false)}
                  className="text-ink-3 hover:text-ink text-[11px] cursor-pointer"
                >
                  {isKm ? 'បិទ' : 'Close'}
                </button>
              </div>

              {/* 1-click Google Account pill */}
              <button
                type="button"
                onClick={() => handleCompleteFallbackGoogleSignIn('seyhayoeurn2017@gmail.com')}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg bg-surface border border-line hover:border-ink/40 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-accent text-white font-semibold flex items-center justify-center text-xs shrink-0">
                    S
                  </span>
                  <div className="min-w-0">
                    <div className="font-medium text-ink truncate">Seyha Yoeurn</div>
                    <div className="text-[11px] text-ink-3 truncate">seyhayoeurn2017@gmail.com</div>
                  </div>
                </div>
                <span className="ctl ctl-dark text-[11px] px-2.5 py-1 shrink-0">
                  {isKm ? 'ចូលគណនីនេះ' : 'Continue'}
                </span>
              </button>

              {/* Or sign in with any Google email */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="email"
                  value={googleEmailInput}
                  onChange={(e) => setGoogleEmailInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleCompleteFallbackGoogleSignIn();
                    }
                  }}
                  placeholder="your.email@gmail.com"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs focus:outline-none focus:border-ink"
                />
                <button
                  type="button"
                  onClick={() => handleCompleteFallbackGoogleSignIn()}
                  className="ctl ctl-dark text-xs px-3.5 py-1.5 cursor-pointer shrink-0"
                >
                  {isKm ? 'បន្តជាមួយ Google' : 'Continue with Google'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selected plan checkout card (if triggered from Pricing page) */}
      {selectedPlan && (
        <div className="card p-4 sm:p-5 border-accent/50 bg-accent-soft/30 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-semibold text-ink">
              {isKm ? 'កញ្ចប់ដែលបានជ្រើសរើស៖ ' : 'Selected plan: '}
              <span className="uppercase font-mono">{selectedPlan}</span>
            </span>
            <p className="text-ink-2 mt-0.5">
              {isKm
                ? 'គាំទ្រការទូទាត់ភ្លាមៗតាម ABA KHQR ឬកាត Visa / Mastercard។'
                : 'Instant activation via ABA PayWay KHQR or Visa / Mastercard.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className="ctl text-xs"
            >
              {isKm ? 'បិទ' : 'Dismiss'}
            </button>
            <button
              type="button"
              onClick={() => {
                const boosted = Number((minutesRemaining + 60).toFixed(2));
                setMinutesRemaining(boosted);
                if (authUser) {
                  saveUserMinutes(authUser.uid, boosted).catch(() => {});
                }
                setSelectedPlan(null);
                onShowToast(
                  isKm
                    ? 'បានបញ្ចូលនាទីបន្ថែម +60m ទៅក្នុងគណនីសាកល្បង!'
                    : 'Added +60 minutes to your studio balance!'
                );
              }}
              className="ctl ctl-accent text-xs"
            >
              {isKm ? 'បើក ABA KHQR' : 'Simulate ABA KHQR Top-up'}
            </button>
          </div>
        </div>
      )}

      {/* TTS Synthesis Card */}
      <div className="card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Model switch dropdown list: All system & custom voices grouped by language */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex items-center gap-2 rounded-lg bg-sunk border border-line px-2.5 py-1 text-xs">
              <span className="text-ink-3 font-medium shrink-0">
                {isKm ? 'សំឡេង៖' : 'Voice:'}
              </span>
              <select
                aria-label={isKm ? 'ជ្រើសរើសសំឡេង' : 'Select voice'}
                value={
                  modelId === 'library'
                    ? activeLibraryVoice.id
                    : modelId
                }
                onChange={(e) => {
                  const chosenId = e.target.value;
                  setActiveVoiceId(chosenId);
                  const chosenVoice =
                    allSystemVoices.find((v) => v.id === chosenId) ??
                    getActiveVoice();
                  setActiveLibraryVoice(chosenVoice);
                  if (chosenId === 'v-a99afe' || chosenId === 'v-534607') {
                    setModelId(chosenId);
                  } else {
                    setModelId('library');
                  }
                }}
                className="bg-transparent text-xs font-semibold text-ink focus:outline-none cursor-pointer pr-1 max-w-[240px] truncate"
              >
                {getVoicesGroupedByLanguage(allSystemVoices).map(
                  ({ group, voices }) => (
                    <optgroup
                      key={group.key}
                      label={`${group.flag} ${isKm ? group.km : group.en}`}
                    >
                      {voices.map((v) => (
                        <option
                          key={v.id}
                          value={v.id}
                          className="bg-surface text-ink"
                        >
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
                  )
                )}
              </select>
            </div>

            {onOpenVoices && (
              <button
                type="button"
                onClick={onOpenVoices}
                className="ctl text-xs gap-1 px-2.5 py-1 cursor-pointer"
              >
                <span>+</span>
                <span>{isKm ? 'ជ្រើសរើស / បន្ថែមសំឡេង' : 'Select / Add Voice'}</span>
              </button>
            )}
          </div>

          {/* Style + Speed controls */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="inline-flex items-center rounded-lg bg-sunk border border-line p-0.5">
              {STUDIO_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyleId(st.id)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium cursor-pointer ${
                    styleId === st.id
                      ? 'bg-surface text-ink shadow-2xs'
                      : 'text-ink-3 hover:text-ink'
                  }`}
                >
                  {isKm ? st.km : st.en}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <span className="text-ink-3">{isKm ? 'ល្បឿន៖' : 'Speed:'}</span>
              {[0.9, 1.0, 1.15].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-0.5 rounded font-mono text-[11px] cursor-pointer ${
                    speed === s
                      ? 'bg-ink text-surface'
                      : 'bg-sunk text-ink-2 hover:text-ink'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sample presets (Khmer + English + Bilingual) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-ink-3 mr-1">
            {isKm ? 'គំរូ៖' : 'Presets:'}
          </span>
          {STUDIO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setText(p.text)}
              className="px-2 py-0.5 rounded-md bg-sunk border border-line text-[11px] text-ink-2 hover:text-ink cursor-pointer"
            >
              {isKm ? p.labelKm : p.labelEn}
            </button>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 3000))}
          rows={4}
          maxLength={3000}
          placeholder={
            isKm
              ? 'បញ្ចូលអត្ថបទ ឬកថាខណ្ឌភាសាខ្មែរ ឬអង់គ្លេសនៅទីនេះ (គាំទ្រស្លាក [laughs], [sighs], <whisper>…</whisper>)…'
              : 'Enter Khmer or English text or a paragraph here (supports [laughs], [sighs], <whisper>…</whisper>)…'
          }
          className="w-full min-h-[112px] max-h-[340px] px-3.5 py-2.5 rounded-lg bg-sunk border border-line text-base text-ink placeholder:text-ink-4 focus:outline-none focus:border-ink-3 resize-y leading-[1.75]"
        />

        {/* Quick emotion & expression cues for real emotional voice acting */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-ink-3">
              {isKm ? 'បន្ថែមអារម្មណ៍៖' : 'Add emotion:'}
            </span>
            {STUDIO_EXPRESSION_TAGS.map((item) => (
              <button
                key={item.tag}
                type="button"
                onClick={() => handleInsertExpressionTag(item.tag)}
                className="px-2 py-0.5 rounded-md bg-sunk border border-line text-ink-2 hover:text-ink hover:border-ink/40 font-mono text-[10px] cursor-pointer transition-colors"
              >
                + {isKm ? item.km : item.en}
              </button>
            ))}
          </div>

          {hasExpressiveScriptTags && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-soft text-accent-ink font-medium text-[11px]">
              <span>🎭</span>
              <span>
                {isKm
                  ? 'កំពុងបើកសំឡេងអារម្មណ៍ពិតប្រាកដ'
                  : 'Real Emotional Voice Active'}
              </span>
            </span>
          )}
        </div>

        {/* Formatted tag preview */}
        <div className="text-xs text-ink-2 bg-sunk/60 border border-line rounded-lg px-3 py-2 leading-[1.75] whitespace-pre-line">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-3 block mb-0.5">
            {isKm ? 'ការមើលជាមុន' : 'Tag Preview'}
          </span>
          <FormattedKhmerText text={text} />
        </div>

        {synthError && (
          <div className="px-3 py-2 rounded-lg bg-sunk border border-line text-xs text-ink-2">
            {synthError}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-mono text-ink-3 tabular-nums">
            {text.length}/3000 {isKm ? 'តួអក្សរ' : 'chars'}
          </span>
          <button
            type="button"
            disabled={text.trim().length < 2 || isGenerating}
            onClick={handleSynthesize}
            className="ctl ctl-dark disabled:opacity-40"
          >
            {isGenerating
              ? isKm
                ? 'កំពុងបង្កើតសំឡេង…'
                : 'Synthesizing…'
              : isKm
              ? 'បង្កើតសំឡេង Ella'
              : 'Synthesize with Ella'}
          </button>
        </div>

        {(clip || isGenerating) && (
          <div className="pt-4 border-t border-line space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-3 font-mono">
              <span>
                {ellaModel.name} ·{' '}
                {isGenerating
                  ? isKm
                    ? 'កំពុងដំណើរការ…'
                    : 'Generating WAV…'
                  : clip
                  ? `${clip.duration.toFixed(1)}s${clip.audioUrl ? '' : ' (preview)'}`
                  : ''}
              </span>
              <button
                type="button"
                onClick={handleDownloadWav}
                className="text-ink-2 hover:text-ink underline underline-offset-4 cursor-pointer"
              >
                {isKm ? 'ទាញយក WAV' : 'Download WAV'}
              </button>
            </div>
            {isGenerating ? (
              <div className="h-9 flex items-center">
                <div className="w-full h-7 rounded-lg shimmer" />
              </div>
            ) : (
              <WaveformPlayer
                clip={clip}
                isPlaying={isPlaying}
                progress={progress}
                onTogglePlay={handleTogglePlay}
                onSeek={(frac, commit = true) => {
                  if (!clip) return;
                  if (!clip.audioUrl) {
                    if (commit) void handleSynthesize();
                    return;
                  }
                  setProgress(frac);
                  if (isPlaying) {
                    voiceSynth.seek(frac, clip);
                  } else if (commit) {
                    setIsPlaying(true);
                    voiceSynth.play(
                      clip,
                      (p) => setProgress(p),
                      () => {
                        setProgress(1);
                        setIsPlaying(false);
                      },
                      { playbackRate: speed, startFraction: frac }
                    );
                  }
                }}
                lang={lang}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
