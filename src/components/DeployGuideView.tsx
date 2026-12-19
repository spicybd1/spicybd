import { Moon, Sun, Check } from 'lucide-react';
import { useState } from 'react';
import type { LanguageMode, LengthMode, SiteDefaults } from '../types/seo';

interface DeployGuideViewProps {
  defaults: SiteDefaults;
  onSaveDefaults: (next: SiteDefaults) => void;
  onToast: (message: string) => void;
}

const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 min-h-[44px]';

const STEPS = [
  {
    number: '01',
    title: 'Push this repository to GitHub',
    detail:
      'Create a new repository on github.com and upload or push all project files (including package.json, index.html, src/, and vercel.json).',
  },
  {
    number: '02',
    title: 'Connect the repo inside Vercel',
    detail:
      'Sign in at vercel.com with GitHub, choose Add New Project, and select the repository you just pushed.',
  },
  {
    number: '03',
    title: 'Verify build settings (zero secrets needed)',
    detail:
      'Vercel auto-detects Vite: Build Command is "npm run build" and Output Directory is "dist". No API keys or database variables are required.',
  },
  {
    number: '04',
    title: 'Deploy and open on mobile',
    detail:
      'Click Deploy. Your custom HTTPS link goes live in seconds, and every future push to GitHub updates Vercel automatically.',
  },
];

export function DeployGuideView({
  defaults,
  onSaveDefaults,
  onToast,
}: DeployGuideViewProps) {
  const [form, setForm] = useState<SiteDefaults>(defaults);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDefaults(form);
    setSavedFlag(true);
    onToast('Site defaults saved locally');
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="space-y-6 animate-soft-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          GitHub + Vercel Deploy & Site Defaults
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure your default WordPress site settings and deploy this app for free in four quick steps.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Site Defaults Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Website Defaults
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Auto-filled every time you start a new post kit.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const updated = { ...form, darkMode: !form.darkMode };
                setForm(updated);
                onSaveDefaults(updated);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              {form.darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          <div>
            <label htmlFor="def-brand" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Brand Name
            </label>
            <input
              id="def-brand"
              type="text"
              value={form.siteBrand}
              onChange={(e) => setForm({ ...form, siteBrand: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="def-domain" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Domain
            </label>
            <input
              id="def-domain"
              type="text"
              value={form.siteDomain}
              onChange={(e) => setForm({ ...form, siteDomain: e.target.value })}
              placeholder="mykamababa.top"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="def-internal" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Internal Link Path
            </label>
            <input
              id="def-internal"
              type="text"
              value={form.defaultInternalPath}
              onChange={(e) => setForm({ ...form, defaultInternalPath: e.target.value })}
              placeholder="/category/featured/"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="def-external" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default External Reference URL
            </label>
            <input
              id="def-external"
              type="url"
              value={form.defaultExternalUrl}
              onChange={(e) => setForm({ ...form, defaultExternalUrl: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="def-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Default Language
              </label>
              <select
                id="def-lang"
                value={form.defaultLanguage}
                onChange={(e) =>
                  setForm({ ...form, defaultLanguage: e.target.value as LanguageMode })
                }
                className={inputClass}
              >
                <option value="en-editorial">English — Editorial</option>
                <option value="en-direct">English — Direct</option>
                <option value="en-teaser">English — Teaser</option>
                <option value="banglish">Banglish / Desi</option>
                <option value="bangla">Bangla (বাংলা)</option>
              </select>
            </div>
            <div>
              <label htmlFor="def-len" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Default Length
              </label>
              <select
                id="def-len"
                value={form.defaultLength}
                onChange={(e) =>
                  setForm({ ...form, defaultLength: e.target.value as LengthMode })
                }
                className={inputClass}
              >
                <option value="compact">Compact (~320w)</option>
                <option value="balanced">Balanced (650w+)</option>
                <option value="detailed">Detailed (920w+)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer min-h-[46px]"
          >
            {savedFlag ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Saved Defaults</span>
              </>
            ) : (
              <span>Save Website Defaults</span>
            )}
          </button>
        </form>

        {/* Deployment Steps */}
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 pb-4 border-b border-slate-100 dark:border-slate-800">
            How to Deploy on GitHub & Vercel
          </h2>

          <ol className="divide-y divide-slate-100 dark:divide-slate-800 mt-1">
            {STEPS.map((step) => (
              <li key={step.number} className="py-4 flex items-start gap-4">
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular pt-0.5 shrink-0">
                  {step.number}.
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 mt-1">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Included Deployment Files
            </h3>
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1">
              <p>vercel.json — SPA routing rules pre-configured</p>
              <p>README.md — step-by-step GitHub & Vercel instructions</p>
              <p>package.json — Vite static build (no API key required)</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
