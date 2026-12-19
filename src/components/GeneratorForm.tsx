import { useState } from 'react';
import { RefreshCw, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { GeneratorInput, LanguageMode, LengthMode, MediaFormat } from '../types/seo';
import { CATEGORIES } from '../lib/seoGenerator';

interface GeneratorFormProps {
  input: GeneratorInput;
  onChange: (next: GeneratorInput) => void;
  onGenerate: () => void;
  onShuffle: () => void;
  onReset: () => void;
}

const FORMAT_OPTIONS: MediaFormat[] = [
  '4K UHD Video',
  '1080p Full HD Video',
  '720p HD Video',
  'Photo Gallery Set',
  'Full Story / Article',
];

const LANGUAGE_OPTIONS: { value: LanguageMode; label: string }[] = [
  { value: 'en-editorial', label: 'English — Editorial' },
  { value: 'en-direct', label: 'English — Direct' },
  { value: 'en-teaser', label: 'English — Teaser' },
  { value: 'banglish', label: 'Banglish / Desi' },
  { value: 'bangla', label: 'Bangla (বাংলা)' },
];

const LENGTH_OPTIONS: { value: LengthMode; label: string; hint: string }[] = [
  { value: 'compact', label: 'Compact', hint: '~320w' },
  { value: 'balanced', label: 'Balanced', hint: '650w+' },
  { value: 'detailed', label: 'Detailed', hint: '920w+' },
];

const QUICK_EXAMPLES = [
  {
    focusKeyword: 'desi glamour behind the scenes',
    secondaryKeywords: 'studio shoot, fashion reel, lighting setup',
    category: 'Desi / South Asian',
    format: '4K UHD Video' as MediaFormat,
    duration: '14:25',
  },
  {
    focusKeyword: 'amateur couple weekend vlog',
    secondaryKeywords: 'homemade video, travel diary, cozy evening',
    category: 'Couples & Romance',
    format: '1080p Full HD Video' as MediaFormat,
    duration: '18:50',
  },
  {
    focusKeyword: 'boudoir solo photo showcase',
    secondaryKeywords: 'lingerie portrait, high res gallery, artistic shoot',
    category: 'Glamour & Boudoir',
    format: 'Photo Gallery Set' as MediaFormat,
    duration: '48 Photos',
  },
];

const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 dark:focus:border-emerald-500 transition-colors min-h-[44px]';

const labelClass = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

export function GeneratorForm({
  input,
  onChange,
  onGenerate,
  onShuffle,
  onReset,
}: GeneratorFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const update = <K extends keyof GeneratorInput>(key: K, value: GeneratorInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Post Details
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Enter your focus keyword to build a Rank Math 80+ post kit.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] px-2"
          title="Reset form"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Focus Keyword */}
      <div>
        <label htmlFor="focusKeyword" className={labelClass}>
          Focus Keyword <span className="text-red-600 dark:text-red-400">*</span>
        </label>
        <input
          id="focusKeyword"
          type="text"
          required
          value={input.focusKeyword}
          onChange={(e) => update('focusKeyword', e.target.value)}
          placeholder="e.g. desi glamour behind the scenes"
          className={inputClass}
        />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Try:</span>
          {QUICK_EXAMPLES.map((ex, i) => (
            <button
              key={ex.focusKeyword}
              type="button"
              onClick={() =>
                onChange({
                  ...input,
                  focusKeyword: ex.focusKeyword,
                  secondaryKeywords: ex.secondaryKeywords,
                  category: ex.category,
                  format: ex.format,
                  duration: ex.duration,
                })
              }
              className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer text-left"
            >
              {ex.focusKeyword}
              {i < QUICK_EXAMPLES.length - 1 ? <span className="text-slate-300 dark:text-slate-600 ml-2">·</span> : null}
            </button>
          ))}
        </div>
      </div>

      {/* Secondary Keywords */}
      <div>
        <label htmlFor="secondaryKeywords" className={labelClass}>
          Secondary Keywords <span className="font-normal text-slate-400">(comma-separated)</span>
        </label>
        <input
          id="secondaryKeywords"
          type="text"
          value={input.secondaryKeywords}
          onChange={(e) => update('secondaryKeywords', e.target.value)}
          placeholder="e.g. studio shoot, 4k uncut, model name"
          className={inputClass}
        />
      </div>

      {/* Category & Format */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className={labelClass}>
            Category / Niche
          </label>
          <select
            id="category"
            value={input.category}
            onChange={(e) => update('category', e.target.value)}
            className={inputClass}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="format" className={labelClass}>
            Quality / Format
          </label>
          <select
            id="format"
            value={input.format}
            onChange={(e) => update('format', e.target.value as MediaFormat)}
            className={inputClass}
          >
            {FORMAT_OPTIONS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Duration & Creator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="duration" className={labelClass}>
            Duration or Count
          </label>
          <input
            id="duration"
            type="text"
            value={input.duration}
            onChange={(e) => update('duration', e.target.value)}
            placeholder="e.g. 16:45 or 40 Photos"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="creatorName" className={labelClass}>
            Model / Creator <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="creatorName"
            type="text"
            value={input.creatorName}
            onChange={(e) => update('creatorName', e.target.value)}
            placeholder="e.g. Featured Talent"
            className={inputClass}
          />
        </div>
      </div>

      {/* Language & Length */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="language" className={labelClass}>
            Language & Style
          </label>
          <select
            id="language"
            value={input.language}
            onChange={(e) => update('language', e.target.value as LanguageMode)}
            className={inputClass}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className={labelClass}>Target Length</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 min-h-[44px]">
            {LENGTH_OPTIONS.map((opt) => {
              const active = input.lengthMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => update('lengthMode', opt.value)}
                  className={`flex flex-col items-center justify-center rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Balanced (650w+) & Detailed pass Rank Math’s 600-word check.
          </p>
        </div>
      </div>

      {/* Collapsible Site & Link Options */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer min-h-[36px]"
        >
          <span>Site Brand, Internal & External Link Options</span>
          {showAdvanced ? (
            <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
          )}
        </button>

        {showAdvanced && (
          <div className="space-y-4 mt-4 animate-soft-enter">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="siteBrand" className={labelClass}>
                  Website Brand Name
                </label>
                <input
                  id="siteBrand"
                  type="text"
                  value={input.siteBrand}
                  onChange={(e) => update('siteBrand', e.target.value)}
                  placeholder="MyKamaBaba"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="siteDomain" className={labelClass}>
                  Website Domain
                </label>
                <input
                  id="siteDomain"
                  type="text"
                  value={input.siteDomain}
                  onChange={(e) => update('siteDomain', e.target.value)}
                  placeholder="mykamababa.top"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="internalLinkPath" className={labelClass}>
                Internal Category / Related Link
              </label>
              <input
                id="internalLinkPath"
                type="text"
                value={input.internalLinkPath}
                onChange={(e) => update('internalLinkPath', e.target.value)}
                placeholder="/category/featured/"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={input.includeExternalLink}
                  onChange={(e) => update('includeExternalLink', e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                />
                <span>Include outbound reference link (+4 Rank Math pts)</span>
              </label>

              {input.includeExternalLink && (
                <input
                  type="url"
                  value={input.externalLinkUrl}
                  onChange={(e) => update('externalLinkUrl', e.target.value)}
                  placeholder="https://en.wikipedia.org/wiki/4K_resolution"
                  className={inputClass}
                />
              )}

              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={input.includeFaq}
                  onChange={(e) => update('includeFaq', e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                />
                <span>Include 3-question FAQ block inside description</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
        <button
          type="submit"
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer min-h-[46px] whitespace-nowrap"
        >
          Generate SEO Kit
        </button>
        <button
          type="button"
          onClick={onShuffle}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer min-h-[46px] whitespace-nowrap shrink-0"
          title="Generate a fresh variation"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>New Variation</span>
        </button>
      </div>
    </form>
  );
}
