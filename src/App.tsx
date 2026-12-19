import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileEdit,
  CheckSquare,
  History,
  Rocket,
  Moon,
  Sun,
} from 'lucide-react';
import type {
  GeneratedSeoKit,
  GeneratorInput,
  SavedHistoryItem,
  SiteDefaults,
} from './types/seo';
import { formatFullKitForCopy, generateSeoKit } from './lib/seoGenerator';
import { evaluateRankMathScore } from './lib/rankMathScorer';
import {
  copyToClipboard,
  loadDefaults,
  loadHistory,
  saveDefaults,
  saveHistory,
} from './lib/storage';
import { GeneratorForm } from './components/GeneratorForm';
import { OutputPanel } from './components/OutputPanel';
import { RankMathAudit } from './components/RankMathAudit';
import { HistoryView } from './components/HistoryView';
import { DeployGuideView } from './components/DeployGuideView';

type AppTab = 'generator' | 'checklist' | 'history' | 'deploy';

function makeInitialInput(defaults: SiteDefaults): GeneratorInput {
  return {
    focusKeyword: 'desi glamour behind the scenes',
    secondaryKeywords: 'studio shoot, 4k uncut, lighting setup',
    rawTitle: '',
    category: 'Desi / South Asian',
    format: '4K UHD Video',
    duration: '14:25',
    creatorName: '',
    siteBrand: defaults.siteBrand,
    siteDomain: defaults.siteDomain,
    internalLinkPath: defaults.defaultInternalPath,
    externalLinkUrl: defaults.defaultExternalUrl,
    includeExternalLink: true,
    includeFaq: true,
    language: defaults.defaultLanguage,
    lengthMode: defaults.defaultLength,
    variationSeed: 0,
  };
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof FileEdit }[] = [
  { id: 'generator', label: 'Generator', icon: FileEdit },
  { id: 'checklist', label: 'Checklist', icon: CheckSquare },
  { id: 'history', label: 'History', icon: History },
  { id: 'deploy', label: 'Deploy', icon: Rocket },
];

export default function App() {
  const [defaults, setDefaults] = useState<SiteDefaults>(() => loadDefaults());
  const [input, setInput] = useState<GeneratorInput>(() => makeInitialInput(loadDefaults()));
  const [kit, setKit] = useState<GeneratedSeoKit>(() =>
    generateSeoKit(makeInitialInput(loadDefaults()))
  );
  const [history, setHistory] = useState<SavedHistoryItem[]>(() => loadHistory());
  const [activeTab, setActiveTab] = useState<AppTab>('generator');
  const [mobilePane, setMobilePane] = useState<'input' | 'output'>('output');
  const [toast, setToast] = useState<string | null>(null);
  const [headerCopied, setHeaderCopied] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);

  const report = useMemo(() => evaluateRankMathScore(kit), [kit]);

  useEffect(() => {
    const root = document.documentElement;
    if (defaults.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [defaults.darkMode]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  };

  const handleGenerate = (customInput?: GeneratorInput) => {
    const targetInput = customInput ?? input;
    const generated = generateSeoKit(targetInput);
    setKit(generated);
    setMobilePane('output');
    showToast('SEO kit generated');
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleShuffle = () => {
    const nextInput = {
      ...input,
      variationSeed: input.variationSeed + 1,
    };
    setInput(nextInput);
    handleGenerate(nextInput);
  };

  const handleReset = () => {
    const clean = makeInitialInput(defaults);
    clean.focusKeyword = '';
    clean.secondaryKeywords = '';
    clean.duration = '';
    clean.creatorName = '';
    setInput(clean);
    showToast('Form cleared');
  };

  const handleUpdateKit = (patch: Partial<GeneratedSeoKit>) => {
    setKit((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveToHistory = () => {
    const entry: SavedHistoryItem = {
      id: kit.id,
      savedAt: new Date().toISOString(),
      score: report.score,
      input,
      kit,
    };
    const next = [entry, ...history.filter((h) => h.id !== entry.id)];
    setHistory(next);
    saveHistory(next);
    showToast('Saved to History');
  };

  const handleLoadHistoryItem = (item: SavedHistoryItem) => {
    setInput(item.input);
    setKit(item.kit);
    setActiveTab('generator');
    setMobilePane('output');
    showToast('Loaded saved post kit');
  };

  const handleDeleteHistoryItem = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
    showToast('Deleted saved post');
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
    showToast('History cleared');
  };

  const handleSaveDefaults = (nextDefaults: SiteDefaults) => {
    setDefaults(nextDefaults);
    saveDefaults(nextDefaults);
    setInput((prev) => ({
      ...prev,
      siteBrand: nextDefaults.siteBrand,
      siteDomain: nextDefaults.siteDomain,
      internalLinkPath: nextDefaults.defaultInternalPath,
      externalLinkUrl: nextDefaults.defaultExternalUrl,
    }));
  };

  const handleToggleDarkMode = () => {
    const next = { ...defaults, darkMode: !defaults.darkMode };
    setDefaults(next);
    saveDefaults(next);
  };

  const handleHeaderCopyAll = async () => {
    const ok = await copyToClipboard(formatFullKitForCopy(kit, input.siteDomain));
    if (ok) {
      setHeaderCopied(true);
      showToast('Full SEO kit copied');
      window.setTimeout(() => setHeaderCopied(false), 1800);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-12 transition-colors">
      {/* Top Bar Contract: 3 zones — Brand, 4 nav links, 1 primary action */}
      <header className="sticky top-0 z-30 h-12 md:h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className="font-display text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            RankPress SEO
          </button>

          {/* Zone 2: 4 concise single-line nav links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-emerald-700 dark:border-emerald-400 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={handleHeaderCopyAll}
            className="px-3.5 md:px-4 py-1.5 md:py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] md:min-h-[38px]"
          >
            {headerCopied ? 'Copied Kit' : 'Copy Full Kit'}
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-8">
        {activeTab === 'generator' && (
          <div className="space-y-6">
            {/* Compact Workspace Hero Row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-2xl">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                  Rank Math 80+ SEO Post Generator
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Create SEO-friendly descriptions, clean URL slugs, tags, and meta snippets built for WordPress copy-paste.
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
                <span className="text-xs font-mono tabular text-slate-600 dark:text-slate-300">
                  Live Score:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {report.score}/100
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handleToggleDarkMode}
                  aria-label={defaults.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                >
                  {defaults.darkMode ? (
                    <>
                      <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Pane Switcher (Input vs Output) */}
            <div className="lg:hidden grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setMobilePane('input')}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer min-h-[44px] ${
                  mobilePane === 'input'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Post Details
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('output')}
                className={`py-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer min-h-[44px] tabular ${
                  mobilePane === 'output'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Output ({report.score}/100)
              </button>
            </div>

            {/* Desktop Split Workspace / Mobile Active Pane */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`lg:col-span-5 lg:sticky lg:top-22 ${
                  mobilePane === 'input' ? 'block' : 'hidden lg:block'
                }`}
              >
                <GeneratorForm
                  input={input}
                  onChange={setInput}
                  onGenerate={() => handleGenerate()}
                  onShuffle={handleShuffle}
                  onReset={handleReset}
                />
              </div>

              <div
                ref={outputRef}
                className={`lg:col-span-7 scroll-mt-16 ${
                  mobilePane === 'output' ? 'block' : 'hidden lg:block'
                }`}
              >
                <OutputPanel
                  kit={kit}
                  report={report}
                  domain={input.siteDomain}
                  brand={input.siteBrand}
                  onUpdateKit={handleUpdateKit}
                  onSaveToHistory={handleSaveToHistory}
                  onToast={showToast}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="space-y-6 animate-soft-enter">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Rank Math SEO Checklist
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Live breakdown of every check for your active post: <strong className="text-slate-800 dark:text-slate-200">{kit.focusKeyword}</strong>
              </p>
            </div>
            <RankMathAudit report={report} standalone defaultExpanded />
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            items={history}
            onLoadItem={handleLoadHistoryItem}
            onDeleteItem={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
            onToast={showToast}
          />
        )}

        {activeTab === 'deploy' && (
          <DeployGuideView
            defaults={defaults}
            onSaveDefaults={handleSaveDefaults}
            onToast={showToast}
          />
        )}
      </main>

      {/* Subtle Footer (Desktop) */}
      <footer className="hidden md:block max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span>RankPress SEO — Client-side WordPress & Rank Math post kit builder</span>
        <span>All saved data stays locally in your browser</span>
      </footer>

      {/* Mobile Bottom Tab Navigation (52px height + 48px header = 100px total <= 15% cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[52px] bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[44px] transition-colors ${
                active
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg shadow-lg animate-soft-enter whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
