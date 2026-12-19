import { useState } from 'react';
import { Bookmark, Download, FileCode, Eye, FileText } from 'lucide-react';
import type { GeneratedSeoKit, RankMathReport } from '../types/seo';
import { CopyButton } from './CopyButton';
import { SerpPreview } from './SerpPreview';
import { RankMathAudit } from './RankMathAudit';
import { formatFullKitForCopy } from '../lib/seoGenerator';
import { normalizeDomain } from '../lib/slugify';

interface OutputPanelProps {
  kit: GeneratedSeoKit;
  report: RankMathReport;
  domain: string;
  brand: string;
  onUpdateKit: (patch: Partial<GeneratedSeoKit>) => void;
  onSaveToHistory: () => void;
  onToast: (message: string) => void;
}

type TagFormat = 'comma' | 'lines' | 'hashtags';
type DescTab = 'preview' | 'html' | 'text';

export function OutputPanel({
  kit,
  report,
  domain,
  brand,
  onUpdateKit,
  onSaveToHistory,
  onToast,
}: OutputPanelProps) {
  const [tagFormat, setTagFormat] = useState<TagFormat>('comma');
  const [descTab, setDescTab] = useState<DescTab>('preview');

  const formattedTags =
    tagFormat === 'comma'
      ? kit.tags.join(', ')
      : tagFormat === 'lines'
      ? kit.tags.join('\n')
      : kit.tags.map((t) => `#${t.replace(/[^a-zA-Z0-9\u0980-\u09FF]+/g, '')}`).join(' ');

  const fullKitText = formatFullKitForCopy(kit, domain);

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onToast(`Downloaded ${filename}`);
  };

  return (
    <div className="space-y-6 animate-soft-enter">
      {/* Live Rank Math Score Banner */}
      <RankMathAudit report={report} />

      {/* Quick Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3">
        <div className="text-xs text-slate-600 dark:text-slate-300">
          Ready to paste into WordPress & Rank Math
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveToHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[36px] sm:min-h-[32px]"
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(fullKitText, `${kit.slug || 'seo-kit'}.txt`, 'text/plain;charset=utf-8')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap min-h-[36px] sm:min-h-[32px]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export .txt</span>
          </button>
          <CopyButton
            text={fullKitText}
            label="Copy All"
            copiedLabel="Copied All"
            variant="primary"
            onCopied={() => onToast('Full SEO kit copied to clipboard')}
          />
        </div>
      </div>

      {/* Main Editable Output Sheet */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6">
        {/* SERP Preview */}
        <SerpPreview
          domain={domain}
          brand={brand}
          title={kit.seoTitle}
          slug={kit.slug}
          metaDescription={kit.metaDescription}
        />

        {/* SEO Title */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <label
                htmlFor="out-title"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                SEO Post Title
              </label>
              <span className="ml-2 text-xs font-mono tabular text-slate-500 dark:text-slate-400">
                {kit.seoTitle.length} chars
              </span>
            </div>
            <CopyButton
              text={kit.seoTitle}
              label="Copy Title"
              onCopied={() => onToast('SEO title copied')}
            />
          </div>
          <input
            id="out-title"
            type="text"
            value={kit.seoTitle}
            onChange={(e) => onUpdateKit({ seoTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm font-medium rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 min-h-[44px]"
          />
        </div>

        {/* URL Slug */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <label
                htmlFor="out-slug"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                URL Slug
              </label>
              <span className="ml-2 text-xs font-mono tabular text-slate-500 dark:text-slate-400">
                {kit.slug.length} / 75 chars
              </span>
            </div>
            <CopyButton
              text={kit.slug}
              label="Copy Slug"
              onCopied={() => onToast('URL slug copied')}
            />
          </div>
          <div className="flex items-center rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-emerald-600/30 focus-within:border-emerald-600 overflow-hidden">
            <span className="hidden sm:inline-block pl-3.5 pr-1 py-2.5 text-xs font-mono text-slate-400 dark:text-slate-500 select-none shrink-0">
              {normalizeDomain(domain)}/
            </span>
            <input
              id="out-slug"
              type="text"
              value={kit.slug}
              onChange={(e) =>
                onUpdateKit({
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'),
                })
              }
              className="w-full px-3 sm:pl-0 py-2.5 text-sm font-mono bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none min-h-[44px]"
            />
          </div>
        </div>

        {/* Meta Description */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <label
                htmlFor="out-meta"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Meta Description
              </label>
              <span className="ml-2 text-xs font-mono tabular text-slate-500 dark:text-slate-400">
                {kit.metaDescription.length} / 160 chars
              </span>
            </div>
            <CopyButton
              text={kit.metaDescription}
              label="Copy Meta"
              onCopied={() => onToast('Meta description copied')}
            />
          </div>
          <textarea
            id="out-meta"
            rows={3}
            value={kit.metaDescription}
            onChange={(e) => onUpdateKit({ metaDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 resize-y leading-relaxed"
          />
        </div>

        {/* Rank Math Focus Keyword Field */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Rank Math Focus Keyword
            </span>
            <CopyButton
              text={[kit.focusKeyword, ...kit.secondaryKeywords].join(', ')}
              label="Copy Keyword"
              onCopied={() => onToast('Focus keyword copied')}
            />
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2.5">
            {[kit.focusKeyword, ...kit.secondaryKeywords].join(', ')}
          </p>
        </div>

        {/* Post Tags */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                WordPress Tags
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular">
                {kit.tags.length} curated tags ready to paste
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                {(['comma', 'lines', 'hashtags'] as TagFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setTagFormat(fmt)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      tagFormat === fmt
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {fmt === 'comma' ? 'Comma' : fmt === 'lines' ? 'Lines' : '#Tags'}
                  </button>
                ))}
              </div>
              <CopyButton
                text={formattedTags}
                label="Copy Tags"
                onCopied={() => onToast(`${kit.tags.length} tags copied`)}
              />
            </div>
          </div>

          <textarea
            readOnly
            rows={tagFormat === 'lines' ? 6 : 3}
            value={formattedTags}
            className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none"
          />
        </div>

        {/* Image Alt Texts */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Thumbnail Image Alt Text
            </h3>
            <CopyButton
              text={kit.altTexts[0] || ''}
              label="Copy Primary"
              onCopied={() => onToast('Primary image alt text copied')}
            />
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {kit.altTexts.map((alt, i) => (
              <li
                key={i}
                className="py-2.5 flex items-center justify-between gap-3 text-[13px] text-slate-700 dark:text-slate-300"
              >
                <span className="min-w-0">
                  <span className="font-mono text-xs text-slate-400 mr-2 tabular">0{i + 1}.</span>
                  {alt}
                </span>
                <CopyButton
                  text={alt}
                  label="Copy"
                  variant="subtle"
                  onCopied={() => onToast('Alt text copied')}
                />
              </li>
            ))}
          </ul>
        </div>

        {/* Full SEO Description */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                SEO Post Description
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular">
                {report.wordCount} words · Density {report.keywordDensity}% · Structured for Rank Math
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDescTab('preview')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    descTab === 'preview'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDescTab('html')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    descTab === 'html'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDescTab('text')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    descTab === 'text'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Text</span>
                </button>
              </div>

              <CopyButton
                text={descTab === 'text' ? kit.descriptionText : kit.descriptionHtml}
                label={descTab === 'text' ? 'Copy Text' : 'Copy HTML'}
                variant="primary"
                onCopied={() =>
                  onToast(
                    descTab === 'text'
                      ? 'Plain text description copied'
                      : 'WordPress HTML description copied'
                  )
                }
              />
            </div>
          </div>

          {descTab === 'preview' ? (
            <article className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
              {kit.sections.map((sec) => (
                <div key={sec.id} className="space-y-3">
                  {sec.heading &&
                    (sec.level === 3 ? (
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 pt-1">
                        {sec.heading}
                      </h3>
                    ) : (
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 pt-1">
                        {sec.heading}
                      </h2>
                    ))}
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="max-w-[70ch]">
                      {p}
                    </p>
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {sec.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {sec.linkNote && (
                    <p className="text-sm">
                      <strong className="text-slate-900 dark:text-slate-100">
                        {sec.linkNote.label}:
                      </strong>{' '}
                      <a
                        href={sec.linkNote.href}
                        target={sec.linkNote.external ? '_blank' : undefined}
                        rel={sec.linkNote.external ? 'noopener noreferrer' : undefined}
                        className="text-emerald-700 dark:text-emerald-400 underline underline-offset-2 hover:text-emerald-800"
                      >
                        {sec.linkNote.anchorText}
                      </a>
                      .
                    </p>
                  )}
                </div>
              ))}

              {kit.faqs.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Frequently Asked Questions
                  </h2>
                  {kit.faqs.map((faq, idx) => (
                    <div key={idx} className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {faq.question}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-[70ch]">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ) : descTab === 'html' ? (
            <div className="space-y-2">
              <textarea
                rows={14}
                value={kit.descriptionHtml}
                onChange={(e) => onUpdateKit({ descriptionHtml: e.target.value })}
                className="w-full px-4 py-3 text-xs font-mono leading-relaxed rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Editing HTML directly updates the Rank Math score above in real time. Paste into WordPress Classic Editor (Text tab) or Gutenberg Code Editor.
              </p>
            </div>
          ) : (
            <textarea
              readOnly
              rows={14}
              value={kit.descriptionText}
              className="w-full px-4 py-3 text-sm leading-relaxed rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
