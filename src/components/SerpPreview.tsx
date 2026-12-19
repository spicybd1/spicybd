import { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { normalizeDomain } from '../lib/slugify';

interface SerpPreviewProps {
  domain: string;
  brand: string;
  title: string;
  slug: string;
  metaDescription: string;
}

export function SerpPreview({
  domain,
  brand,
  title,
  slug,
  metaDescription,
}: SerpPreviewProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const cleanDomain = normalizeDomain(domain);
  const displayTitle = title.length > 62 ? `${title.slice(0, 59)}...` : title;
  const displayMeta =
    metaDescription.length > 160
      ? `${metaDescription.slice(0, 157)}...`
      : metaDescription;

  const titlePct = Math.min(100, Math.round((title.length / 60) * 100));
  const metaPct = Math.min(100, Math.round((metaDescription.length / 160) * 100));
  const titleBarColor =
    title.length === 0
      ? 'bg-slate-300 dark:bg-slate-700'
      : title.length <= 60
      ? 'bg-emerald-600'
      : title.length <= 68
      ? 'bg-amber-500'
      : 'bg-red-600';

  const metaBarColor =
    metaDescription.length < 110
      ? 'bg-amber-500'
      : metaDescription.length <= 160
      ? 'bg-emerald-600'
      : 'bg-red-600';

  return (
    <section className="border-b border-slate-200 dark:border-slate-800 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Search Snippet Preview
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            How this post appears in Google results
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'desktop'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              device === 'mobile'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 transition-all ${
          device === 'mobile' ? 'max-w-[380px]' : 'w-full'
        }`}
      >
        <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 truncate mb-1">
          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
            {brand || cleanDomain}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
            https://{cleanDomain}/{slug || 'post-slug'}
          </span>
        </div>

        <div className="text-base sm:text-[18px] leading-snug font-medium text-[#1a0dab] dark:text-blue-400 hover:underline cursor-default break-words">
          {displayTitle || 'Your SEO Post Title Appears Here'}
        </div>

        <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 mt-1 break-words">
          {displayMeta || 'Your SEO meta description preview will update live as you edit.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              <span>Title length</span>
              <span className="font-mono tabular">
                {title.length} / 60
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${titleBarColor}`}
                style={{ width: `${titlePct}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              <span>Meta length</span>
              <span className="font-mono tabular">
                {metaDescription.length} / 160
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${metaBarColor}`}
                style={{ width: `${metaPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
