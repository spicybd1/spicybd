import type { GeneratedSeoKit, RankMathCheck, RankMathReport } from '../types/seo';
import { createSeoSlug } from './slugify';

const POWER_WORDS = [
  'exclusive', 'complete', 'official', 'ultimate', 'full', 'premium', 'best',
  'essential', 'verified', 'definitive', 'uncut', 'special', 'proven', 'top',
  'insider', 'featured', 'detailed', 'popular', 'latest', 'original', 'hd',
  '4k', 'free', 'new', 'must-watch', 'amazing', 'stunning', 'favorite',
  'সেরা', 'সম্পূর্ণ', 'এক্সক্লুসিভ', 'নতুন', 'জনপ্রিয়', 'জনপ্রিয়', 'ফুল', 'অফিশিয়াল', 'অফিশিয়াল',
];

const SENTIMENT_WORDS = [
  'best', 'amazing', 'stunning', 'top', 'popular', 'favorite', 'must-watch',
  'great', 'awesome', 'brilliant', 'perfect', 'unforgettable', 'exclusive',
  'incredible', 'exciting', 'impressive', 'captivating', 'enjoyable',
  'সেরা', 'দারুণ', 'অসাধারণ', 'জনপ্রিয়', 'জনপ্রিয়', 'আকর্ষণীয়', 'আকর্ষণীয়',
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeText(str: string): string {
  return str.normalize('NFC').replace(/য়/g, 'য়').toLowerCase();
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|h1|h2|h3|h4|li|div|section|br)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function countKeywordMatches(haystack: string, needle: string): number {
  const cleanNeedle = needle.trim().toLowerCase();
  if (!cleanNeedle) return 0;
  const regex = new RegExp(escapeRegExp(cleanNeedle), 'gi');
  return (haystack.match(regex) || []).length;
}

function extractParagraphWordMax(html: string): number {
  const pMatches = html.match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
  let maxWords = 0;
  for (const p of pMatches) {
    const words = stripHtmlTags(p).split(/\s+/).filter(Boolean).length;
    if (words > maxWords) maxWords = words;
  }
  return maxWords;
}

export function evaluateRankMathScore(kit: GeneratedSeoKit): RankMathReport {
  const keyword = kit.focusKeyword.trim();
  const kwLower = keyword.toLowerCase();
  const kwSlug = createSeoSlug(keyword, undefined, 80, true);
  const kwSlugLoose = createSeoSlug(keyword, undefined, 80, false);

  const title = kit.seoTitle.trim();
  const titleLower = title.toLowerCase();
  const meta = kit.metaDescription.trim();
  const metaLower = meta.toLowerCase();
  const slug = kit.slug.trim().toLowerCase();
  const html = kit.descriptionHtml || '';
  const plainText = stripHtmlTags(html);
  const plainLower = plainText.toLowerCase();

  const words = plainText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const keywordCount = countKeywordMatches(plainLower, kwLower);
  const kwWordLen = Math.max(1, keyword.split(/\s+/).filter(Boolean).length);
  const keywordDensity =
    wordCount > 0 ? Number((((keywordCount * kwWordLen) / wordCount) * 100).toFixed(2)) : 0;

  const firstTenPercentWords = Math.max(50, Math.ceil(wordCount * 0.12));
  const introText = words.slice(0, firstTenPercentWords).join(' ').toLowerCase();

  const headingMatches = html.match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi) || [];
  const headingsText = headingMatches.map((h) => stripHtmlTags(h).toLowerCase()).join(' | ');
  const kwInSubheading = Boolean(kwLower && headingsText.includes(kwLower));

  const kwInAlt =
    kit.altTexts.some((alt) => alt.toLowerCase().includes(kwLower)) ||
    /alt=["'][^"']*["']/i.test(html) && html.toLowerCase().includes(kwLower);

  const kwInTitle = Boolean(kwLower && titleLower.includes(kwLower));
  const kwAtTitleStart =
    kwInTitle && titleLower.indexOf(kwLower) <= Math.max(10, Math.floor(title.length * 0.35));

  const kwInMeta = Boolean(kwLower && metaLower.includes(kwLower));
  const kwInSlug = Boolean(
    kwLower &&
      (slug.includes(kwSlug) ||
        slug.includes(kwSlugLoose) ||
        kwSlug
          .split('-')
          .filter((t) => t.length > 2)
          .every((t) => slug.includes(t)))
  );

  const kwInIntro = Boolean(kwLower && introText.includes(kwLower));
  const hasInternalLink = /<a\s+[^>]*href=["'][^"']+["'][^>]*>/i.test(html);
  const allLinks = html.match(/<a\s+[^>]*href=["'](https?:\/\/[^"']+)["'][^>]*>/gi) || [];
  const hasExternalLink =
    Boolean(kit.externalLinkUsed) &&
    allLinks.some((a) => a.toLowerCase().includes(kit.externalLinkUsed.toLowerCase().slice(0, 18)));

  const titleNorm = normalizeText(title);
  const hasPowerWord = POWER_WORDS.some((w) => titleNorm.includes(normalizeText(w)));
  const hasSentimentWord = SENTIMENT_WORDS.some((w) => titleNorm.includes(normalizeText(w)));
  const hasNumberInTitle = /\d+/.test(title);
  const hasStructuredHeadings = headingMatches.length >= 2;
  const paragraphMaxWords = extractParagraphWordMax(html);
  const hasShortParagraphs = wordCount > 0 && paragraphMaxWords <= 120;
  const hasMediaSuggestions = kit.altTexts.length > 0;

  const checks: RankMathCheck[] = [
    // BASIC SEO (48 pts)
    {
      id: 'kw-title',
      group: 'basic',
      label: 'Focus keyword in SEO title',
      status: kwInTitle ? 'pass' : 'fail',
      points: kwInTitle ? 12 : 0,
      maxPoints: 12,
      tip: kwInTitle
        ? 'Your focus keyword appears in the SEO title.'
        : 'Add your exact focus keyword inside the SEO title.',
    },
    {
      id: 'kw-meta',
      group: 'basic',
      label: 'Focus keyword in meta description',
      status: kwInMeta ? 'pass' : 'fail',
      points: kwInMeta ? 8 : 0,
      maxPoints: 8,
      tip: kwInMeta
        ? 'Meta description contains the focus keyword cleanly.'
        : 'Include your focus keyword inside the meta description (135–160 chars).',
    },
    {
      id: 'kw-slug',
      group: 'basic',
      label: 'Focus keyword in URL slug',
      status: kwInSlug ? 'pass' : 'fail',
      points: kwInSlug ? 8 : 0,
      maxPoints: 8,
      tip: kwInSlug
        ? 'The URL slug matches your focus keyword.'
        : 'Include the main focus keyword words inside the URL slug.',
    },
    {
      id: 'kw-intro',
      group: 'basic',
      label: 'Focus keyword at start of content',
      status: kwInIntro ? 'pass' : 'fail',
      points: kwInIntro ? 8 : 0,
      maxPoints: 8,
      tip: kwInIntro
        ? 'Focus keyword appears within the opening 10% of the description.'
        : 'Mention your focus keyword naturally in the very first sentence.',
    },
    {
      id: 'kw-body',
      group: 'basic',
      label: 'Focus keyword found in description',
      status: keywordCount >= 1 ? 'pass' : 'fail',
      points: keywordCount >= 1 ? 6 : 0,
      maxPoints: 6,
      tip:
        keywordCount >= 1
          ? `Found ${keywordCount} exact match${keywordCount === 1 ? '' : 'es'} in the body copy.`
          : 'Use your focus keyword across the main post description.',
    },
    {
      id: 'word-count',
      group: 'basic',
      label: `Content length (${wordCount} words)`,
      status: wordCount >= 600 ? 'pass' : wordCount >= 300 ? 'warn' : 'fail',
      points: wordCount >= 600 ? 6 : wordCount >= 300 ? 3 : 0,
      maxPoints: 6,
      tip:
        wordCount >= 600
          ? 'Meets Rank Math’s 600+ word recommendation.'
          : 'Switch to Balanced or Detailed length to reach 600+ words for maximum score.',
    },

    // ADDITIONAL SEO (28 pts)
    {
      id: 'kw-subheading',
      group: 'additional',
      label: 'Focus keyword in H2/H3 subheading',
      status: kwInSubheading ? 'pass' : 'fail',
      points: kwInSubheading ? 6 : 0,
      maxPoints: 6,
      tip: kwInSubheading
        ? 'At least one H2 or H3 subheading includes the focus keyword.'
        : 'Include your focus keyword inside an H2 or H3 heading.',
    },
    {
      id: 'kw-alt',
      group: 'additional',
      label: 'Focus keyword in image alt text',
      status: kwInAlt ? 'pass' : 'warn',
      points: kwInAlt ? 4 : 0,
      maxPoints: 4,
      tip: kwInAlt
        ? 'Ready-to-paste thumbnail alt text includes the focus keyword.'
        : 'Add the focus keyword to your featured image alt text.',
    },
    {
      id: 'kw-density',
      group: 'additional',
      label: `Keyword density (${keywordDensity}%)`,
      status:
        keywordDensity >= 0.8 && keywordDensity <= 2.5
          ? 'pass'
          : keywordDensity > 0 && keywordDensity < 3.2
          ? 'warn'
          : 'fail',
      points:
        keywordDensity >= 0.8 && keywordDensity <= 2.5
          ? 6
          : keywordDensity > 0 && keywordDensity < 3.2
          ? 3
          : 0,
      maxPoints: 6,
      tip:
        keywordDensity >= 0.8 && keywordDensity <= 2.5
          ? 'Ideal natural density inside Rank Math’s 0.8%–2.5% sweet spot.'
          : keywordDensity > 2.5
          ? 'Density is slightly high; remove 1–2 keyword repetitions to avoid stuffing.'
          : 'Density is low; mention your focus keyword naturally a couple more times.',
    },
    {
      id: 'slug-length',
      group: 'additional',
      label: `Short URL slug (${slug.length} chars)`,
      status: slug.length > 0 && slug.length <= 75 ? 'pass' : 'warn',
      points: slug.length > 0 && slug.length <= 75 ? 4 : 1,
      maxPoints: 4,
      tip:
        slug.length <= 75
          ? 'Clean, concise slug under Rank Math’s 75-character limit.'
          : 'Shorten your slug to stay under 75 characters.',
    },
    {
      id: 'internal-link',
      group: 'additional',
      label: 'Internal link included',
      status: hasInternalLink ? 'pass' : 'fail',
      points: hasInternalLink ? 4 : 0,
      maxPoints: 4,
      tip: hasInternalLink
        ? 'Contains an internal link to keep visitors browsing your site.'
        : 'Include a link to another post or category page on your domain.',
    },
    {
      id: 'external-link',
      group: 'additional',
      label: 'External resource link included',
      status: hasExternalLink ? 'pass' : 'warn',
      points: hasExternalLink ? 4 : 0,
      maxPoints: 4,
      tip: hasExternalLink
        ? 'Includes an outbound link satisfying Rank Math’s external link test.'
        : 'Enable the external link option in the form to earn +4 extra points.',
    },

    // TITLE READABILITY (14 pts)
    {
      id: 'title-start',
      group: 'title',
      label: 'Focus keyword near start of title',
      status: kwAtTitleStart ? 'pass' : kwInTitle ? 'warn' : 'fail',
      points: kwAtTitleStart ? 5 : kwInTitle ? 2 : 0,
      maxPoints: 5,
      tip: kwAtTitleStart
        ? 'Strong placement right at the beginning of the SEO title.'
        : 'Move the focus keyword closer to the start of the title.',
    },
    {
      id: 'title-sentiment',
      group: 'title',
      label: 'Sentiment word in title',
      status: hasSentimentWord ? 'pass' : 'warn',
      points: hasSentimentWord ? 3 : 0,
      maxPoints: 3,
      tip: hasSentimentWord
        ? 'Title evokes reader interest with a positive/engaging word.'
        : 'Add a word like Best, Amazing, Popular, or Top to improve CTR.',
    },
    {
      id: 'title-power',
      group: 'title',
      label: 'Power word in title',
      status: hasPowerWord ? 'pass' : 'warn',
      points: hasPowerWord ? 3 : 0,
      maxPoints: 3,
      tip: hasPowerWord
        ? 'Title includes a high-CTR power word (e.g., Exclusive, Full, Official).'
        : 'Add a power word like Exclusive, Complete, Official, or Ultimate.',
    },
    {
      id: 'title-number',
      group: 'title',
      label: 'Number included in title',
      status: hasNumberInTitle ? 'pass' : 'warn',
      points: hasNumberInTitle ? 3 : 0,
      maxPoints: 3,
      tip: hasNumberInTitle
        ? 'Includes a number (e.g., 4K, 1080p, 2026) which boosts search clicks.'
        : 'Include a number such as 4K, 1080p, duration, or year in the title.',
    },

    // CONTENT READABILITY (10 pts)
    {
      id: 'toc-headings',
      group: 'content',
      label: 'Clear H2/H3 section structure',
      status: hasStructuredHeadings ? 'pass' : 'fail',
      points: hasStructuredHeadings ? 4 : 0,
      maxPoints: 4,
      tip: hasStructuredHeadings
        ? `Structured with ${headingMatches.length} scannable subheadings.`
        : 'Add at least two H2/H3 headings to organize the description.',
    },
    {
      id: 'short-paragraphs',
      group: 'content',
      label: `Short scannable paragraphs (max ${paragraphMaxWords}w)`,
      status: hasShortParagraphs ? 'pass' : 'warn',
      points: hasShortParagraphs ? 3 : 1,
      maxPoints: 3,
      tip: hasShortParagraphs
        ? 'All paragraphs are concise and easy to read on mobile.'
        : 'Split long paragraphs so each stays under 120 words.',
    },
    {
      id: 'media-alt',
      group: 'content',
      label: 'Media & image alt texts prepared',
      status: hasMediaSuggestions ? 'pass' : 'warn',
      points: hasMediaSuggestions ? 3 : 0,
      maxPoints: 3,
      tip: hasMediaSuggestions
        ? `${kit.altTexts.length} ready-to-paste alt text options generated.`
        : 'Add at least one thumbnail or preview image with descriptive alt text.',
    },
  ];

  const totalEarned = checks.reduce((acc, c) => acc + c.points, 0);
  const totalMax = checks.reduce((acc, c) => acc + c.maxPoints, 0);
  const score = Math.min(100, Math.round((totalEarned / totalMax) * 100));
  const passedCount = checks.filter((c) => c.status === 'pass').length;

  let gradeLabel: RankMathReport['gradeLabel'] = 'Poor';
  if (score >= 81) gradeLabel = 'Excellent';
  else if (score >= 65) gradeLabel = 'Good';
  else if (score >= 50) gradeLabel = 'Needs Work';

  return {
    score,
    gradeLabel,
    passedCount,
    totalCount: checks.length,
    wordCount,
    paragraphMaxWords,
    keywordCount,
    keywordDensity,
    titleLength: title.length,
    metaLength: meta.length,
    slugLength: slug.length,
    checks,
  };
}
