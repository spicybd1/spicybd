import { useMemo, useState } from 'react';
import { Search, Trash2, ArrowUpRight } from 'lucide-react';
import type { SavedHistoryItem } from '../types/seo';
import { CopyButton } from './CopyButton';

interface HistoryViewProps {
  items: SavedHistoryItem[];
  onLoadItem: (item: SavedHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onToast: (message: string) => void;
}

export function HistoryView({
  items,
  onLoadItem,
  onDeleteItem,
  onClearAll,
  onToast,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.kit.category)));
    return ['All', ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'All' && item.kit.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.kit.focusKeyword.toLowerCase().includes(q) ||
        item.kit.seoTitle.toLowerCase().includes(q) ||
        item.kit.slug.toLowerCase().includes(q) ||
        item.kit.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, query, categoryFilter]);

  return (
    <div className="space-y-6 animate-soft-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Saved Post Kits
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Stored locally in your browser — reload, copy, or clean up past posts anytime.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap min-h-[40px] sm:min-h-[36px]"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No saved posts yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
            Generate a post kit and click Save to keep a local library of your Rank Math descriptions, slugs, and tags.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by keyword, title, slug, or tag..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 min-h-[42px]"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 min-h-[42px]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No saved posts match your filter.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => {
                const dateLabel = new Date(item.savedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const scoreColor =
                  item.score >= 81
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : item.score >= 55
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-red-700 dark:text-red-400';

                return (
                  <li
                    key={item.id}
                    className="p-4 sm:p-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mb-1 tabular">
                          <span className={`font-mono font-semibold ${scoreColor}`}>
                            Score {item.score}/100
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.kit.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{dateLabel}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.kit.seoTitle}
                        </h3>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate mt-1">
                          /{item.kit.slug}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <CopyButton
                          text={item.kit.slug}
                          label="Slug"
                          onCopied={() => onToast('Slug copied')}
                        />
                        <CopyButton
                          text={item.kit.tags.join(', ')}
                          label="Tags"
                          onCopied={() => onToast('Tags copied')}
                        />
                        <button
                          type="button"
                          onClick={() => onLoadItem(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[36px] sm:min-h-[32px]"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label="Delete saved post"
                          className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer min-h-[36px] min-w-[36px]"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
