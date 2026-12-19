import { useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import type { RankMathReport, SeoCheckGroup } from '../types/seo';

interface RankMathAuditProps {
  report: RankMathReport;
  defaultExpanded?: boolean;
  standalone?: boolean;
}

const GROUP_LABELS: Record<SeoCheckGroup, string> = {
  basic: 'Basic SEO',
  additional: 'Additional SEO',
  title: 'Title Readability',
  content: 'Content Readability',
};

const GROUPS_ORDER: SeoCheckGroup[] = ['basic', 'additional', 'title', 'content'];

export function RankMathAudit({
  report,
  defaultExpanded = false,
  standalone = false,
}: RankMathAuditProps) {
  const [expanded, setExpanded] = useState(defaultExpanded || standalone);

  const scoreTone =
    report.score >= 81
      ? {
          text: 'text-emerald-700 dark:text-emerald-400',
          bar: 'bg-emerald-600',
          ring: 'border-emerald-200 dark:border-emerald-800',
          bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
        }
      : report.score >= 55
      ? {
          text: 'text-amber-700 dark:text-amber-400',
          bar: 'bg-amber-500',
          ring: 'border-amber-200 dark:border-amber-800',
          bg: 'bg-amber-50/70 dark:bg-amber-950/30',
        }
      : {
          text: 'text-red-700 dark:text-red-400',
          bar: 'bg-red-600',
          ring: 'border-red-200 dark:border-red-800',
          bg: 'bg-red-50/70 dark:bg-red-950/30',
        };

  return (
    <section
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden ${
        standalone ? 'p-5 sm:p-6' : ''
      }`}
    >
      <div className={standalone ? 'pb-5 border-b border-slate-200 dark:border-slate-800' : 'p-4 sm:p-5'}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-16 h-16 rounded-xl border ${scoreTone.ring} ${scoreTone.bg} flex flex-col items-center justify-center shrink-0`}
            >
              <span className={`text-2xl font-bold font-mono tabular leading-none ${scoreTone.text}`}>
                {report.score}
              </span>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                / 100
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Rank Math Score: {report.gradeLabel}
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular">
                  · {report.passedCount}/{report.totalCount} checks passed
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular">
                <span>{report.wordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>Density {report.keywordDensity}%</span>
                <span aria-hidden="true">·</span>
                <span>{report.keywordCount} keyword matches</span>
                <span aria-hidden="true">·</span>
                <span>Max paragraph {report.paragraphMaxWords}w</span>
              </div>
            </div>
          </div>

          {!standalone && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] sm:min-h-[36px]"
            >
              <span>{expanded ? 'Hide Checklist' : 'Inspect All Checks'}</span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <div className="mt-4 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${scoreTone.bar}`}
            style={{ width: `${report.score}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 tabular">
          <span>0</span>
          <span>50 Needs work</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
            80+ Green Target
          </span>
          <span>100</span>
        </div>
      </div>

      {expanded && (
        <div
          className={`${
            standalone ? 'pt-5 grid grid-cols-1 md:grid-cols-2 gap-6' : 'border-t border-slate-200 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 gap-5'
          } animate-soft-enter`}
        >
          {GROUPS_ORDER.map((group) => {
            const items = report.checks.filter((c) => c.group === group);
            const groupEarned = items.reduce((s, c) => s + c.points, 0);
            const groupMax = items.reduce((s, c) => s + c.maxPoints, 0);

            return (
              <div key={group}>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {GROUP_LABELS[group]}
                  </h3>
                  <span className="text-xs font-mono tabular text-slate-500 dark:text-slate-400">
                    {groupEarned} / {groupMax} pts
                  </span>
                </div>

                <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {items.map((check) => (
                    <li key={check.id} className="py-2.5 flex items-start gap-2.5">
                      {check.status === 'pass' ? (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                          aria-label="Passed"
                        />
                      ) : check.status === 'warn' ? (
                        <AlertTriangle
                          className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"
                          aria-label="Warning"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                          aria-label="Needs fix"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-[13px] font-medium text-slate-800 dark:text-slate-200">
                            {check.label}
                          </span>
                          <span className="text-[11px] font-mono tabular text-slate-500 dark:text-slate-400 shrink-0">
                            +{check.points}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          {check.tip}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
