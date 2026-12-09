import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { loadVoicesFromDatabase } from './utils/voiceLibrary';
import { VocalLogo } from './components/Icons';
import { ArenaView } from './components/ArenaView';
import { LeaderboardView } from './components/LeaderboardView';
import {
  FeedbackView,
  PricingView,
  AboutView,
  LegalView,
  StudioView,
} from './components/PagesView';
import { VoicesView } from './components/VoicesView';
import { voiceSynth } from './utils/audioEngine';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto my-12 p-6 rounded-2xl bg-surface border border-line text-center space-y-3">
          <h2 className="text-base font-semibold text-ink">Something went wrong</h2>
          <p className="text-xs text-ink-3 break-words">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="ctl ctl-dark text-xs cursor-pointer"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type ViewTab =
  | 'arena'
  | 'leaderboard'
  | 'feedback'
  | 'pricing'
  | 'about'
  | 'studio'
  | 'voices'
  | 'terms'
  | 'privacy';

export default function App() {
  const [lang, setLang] = useState<'km' | 'en'>('km');
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('arena_theme');
      if (saved === 'dark' || saved === 'light') return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [view, setView] = useState<ViewTab>('arena');
  const [preselectedPlan, setPreselectedPlan] = useState<string | null>(null);
  const [liveEloOffsets, setLiveEloOffsets] = useState<Record<string, number>>({});
  const [liveVoteOffsets, setLiveVoteOffsets] = useState<Record<string, number>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('arena_theme', dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    void loadVoicesFromDatabase();
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      void loadVoicesFromDatabase({
        force: Boolean(user),
        autoSyncIfAdmin: Boolean(user),
      });
    });
    return () => unsubAuth();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleNavigate = (nextView: ViewTab) => {
    if (nextView !== 'arena' && nextView !== 'studio' && nextView !== 'voices') {
      voiceSynth.stop();
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVoteRecorded = useCallback(
    (winnerId: string, loserId: string, isTie = false) => {
      setLiveVoteOffsets((prev) => ({
        ...prev,
        [winnerId]: (prev[winnerId] || 0) + 1,
        [loserId]: (prev[loserId] || 0) + 1,
      }));
      if (!isTie) {
        setLiveEloOffsets((prev) => ({
          ...prev,
          [winnerId]: (prev[winnerId] || 0) + 2,
          [loserId]: (prev[loserId] || 0) - 2,
        }));
      }
    },
    []
  );

  const isKm = lang === 'km';

  const navItems: { id: ViewTab; km: string; en: string }[] = [
    { id: 'arena', km: 'សង្វៀន', en: 'Arena' },
    { id: 'about', km: 'អំពី', en: 'About' },
    { id: 'studio', km: 'ស្ទូឌីយោ', en: 'Studio' },
    { id: 'voices', km: 'សំឡេង', en: 'Voices' },
  ];

  const containerMaxW =
    view === 'leaderboard' || view === 'pricing' ? 'max-w-5xl' : 'max-w-3xl';

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Top sticky header matching moni.cam */}
      <header className="border-b border-line bg-surface/80 backdrop-blur-md sticky top-0 z-20">
        <div
          className={`${containerMaxW} mx-auto px-3 sm:px-6 h-13 flex items-center justify-between gap-2 transition-[max-width] duration-200`}
        >
          {/* Brand mark */}
          <button
            type="button"
            onClick={() => handleNavigate('arena')}
            className="flex items-center gap-2 text-left group shrink-0 cursor-pointer"
          >
            <VocalLogo className="shrink-0" />
            <span className="sr-only">
              Vocal AI
            </span>
          </button>

          {/* Navigation + Language & Theme controls */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <nav
              role="tablist"
              aria-label={isKm ? 'ផ្នែក' : 'Sections'}
              className="flex items-center overflow-x-auto no-scrollbar"
            >
              {navItems.map((tab) => {
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleNavigate(tab.id)}
                    className={`relative px-2 sm:px-3 h-13 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-ink' : 'text-ink-3 hover:text-ink'
                    }`}
                  >
                    {isKm ? tab.km : tab.en}
                    {active && (
                      <span className="absolute inset-x-2 sm:inset-x-3 bottom-0 h-[1.5px] bg-ink rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>

            <span className="h-3.5 w-px bg-line mx-0.5 shrink-0" />

            {/* Language toggle button */}
            <button
              type="button"
              onClick={() => setLang(isKm ? 'en' : 'km')}
              title={isKm ? 'Switch to English' : 'ប្ដូរទៅភាសាខ្មែរ'}
              className="ctl shrink-0"
            >
              {isKm ? 'EN' : 'ខ្មែរ'}
            </button>

            {/* Dark/Light mode button */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={
                dark
                  ? isKm
                    ? 'ប្ដូរទៅផ្ទៃភ្លឺ'
                    : 'Switch to light mode'
                  : isKm
                  ? 'ប្ដូរទៅផ្ទៃងងឹត'
                  : 'Switch to dark mode'
              }
              title={
                dark
                  ? isKm
                    ? 'ផ្ទៃភ្លឺ'
                    : 'Light mode'
                  : isKm
                  ? 'ផ្ទៃងងឹត'
                  : 'Dark mode'
              }
              className="ctl-icon shrink-0"
            >
              {dark ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main
        className={`flex-1 w-full ${containerMaxW} mx-auto px-3 sm:px-6 py-4 sm:py-10 transition-[max-width] duration-200`}
      >
        <AppErrorBoundary>
          <div key={view} className="view-in">
            {view === 'arena' && (
              <ArenaView
                lang={lang}
                onVoteRecorded={handleVoteRecorded}
                onShowToast={showToast}
              />
            )}
            {view === 'leaderboard' && (
              <LeaderboardView
                lang={lang}
                liveEloOffsets={liveEloOffsets}
                liveVoteOffsets={liveVoteOffsets}
              />
            )}
            {view === 'feedback' && (
              <FeedbackView lang={lang} onShowToast={showToast} />
            )}
            {view === 'pricing' && (
              <PricingView
                lang={lang}
                onOpenStudio={(planId) => {
                  setPreselectedPlan(planId ?? null);
                  handleNavigate('studio');
                }}
              />
            )}
            {view === 'about' && (
              <AboutView
                lang={lang}
                onNavigate={(target) => handleNavigate(target)}
              />
            )}
            {view === 'studio' && (
              <StudioView
                lang={lang}
                preselectedPlanId={preselectedPlan}
                onShowToast={showToast}
                onOpenVoices={() => handleNavigate('voices')}
              />
            )}
            {view === 'voices' && (
              <VoicesView
                lang={lang}
                onShowToast={showToast}
                onOpenInStudio={() => handleNavigate('studio')}
              />
            )}
            {(view === 'terms' || view === 'privacy') && (
              <LegalView
                doc={view}
                lang={lang}
                onSwitchDoc={(doc) => handleNavigate(doc)}
                onBack={() => handleNavigate('arena')}
              />
            )}
          </div>
        </AppErrorBoundary>
      </main>

      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-ink text-surface text-xs font-medium shadow-lg view-in">
          {toastMessage}
        </div>
      )}

      {/* Footer matching moni.cam */}
      <footer className="border-t border-line/60 mt-10">
        <div
          className={`${containerMaxW} mx-auto px-3 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-3`}
        >
          <span>© {new Date().getFullYear()} Vocal AI</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('terms')}
              className={`hover:text-ink transition-colors cursor-pointer ${
                view === 'terms' ? 'text-ink font-medium' : ''
              }`}
            >
              {isKm ? 'លក្ខខណ្ឌ' : 'Terms'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('privacy')}
              className={`hover:text-ink transition-colors cursor-pointer ${
                view === 'privacy' ? 'text-ink font-medium' : ''
              }`}
            >
              {isKm ? 'ឯកជនភាព' : 'Privacy'}
            </button>
            <a
              href="mailto:reach@moni.cam"
              className="hover:text-ink transition-colors"
            >
              reach@moni.cam
            </a>
            <a
              href="https://www.tiktok.com/@moni.cam.kh"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok @moni.cam.kh"
              title="@moni.cam.kh on TikTok"
              className="hover:text-ink transition-colors inline-flex items-center gap-1"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
              </svg>
              <span className="hidden sm:inline">TikTok</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
