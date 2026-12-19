const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should',
  'can', 'could', 'may', 'might', 'must', 'that', 'this', 'these', 'those',
  'it', 'its', 'into', 'over', 'after', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
  'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'about', 'watch',
]);

// Light transliteration for common Bengali characters into URL-safe Latin
const BN_MAP: Record<string, string> = {
  'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri',
  'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
  'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
  'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'f', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
  'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'n',
  'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri',
  'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', '্': '',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

function transliterateText(input: string): string {
  return Array.from(input)
    .map((char) => (char in BN_MAP ? BN_MAP[char] : char))
    .join('');
}

export function cleanKeyword(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function createSeoSlug(
  primaryText: string,
  suffixText?: string,
  maxLength = 68,
  stripStopWords = true
): string {
  const combined = transliterateText(
    [primaryText, suffixText].filter(Boolean).join(' ')
  )
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim();

  if (!combined) return 'exclusive-full-hd-post';

  const rawWords = combined.split(/[\s-]+/).filter(Boolean);
  const deduped: string[] = [];

  for (const word of rawWords) {
    if (stripStopWords && STOP_WORDS.has(word) && rawWords.length > 2) {
      continue;
    }
    if (!deduped.includes(word)) {
      deduped.push(word);
    }
  }

  const wordsToUse = deduped.length > 0 ? deduped : rawWords;
  let slug = '';

  for (const word of wordsToUse) {
    const candidate = slug ? `${slug}-${word}` : word;
    if (candidate.length <= maxLength) {
      slug = candidate;
    } else {
      break;
    }
  }

  return slug || wordsToUse[0].slice(0, maxLength);
}

export function normalizeDomain(domain: string): string {
  const cleaned = domain.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  return cleaned || 'mykamababa.top';
}

export function ensureFullUrl(urlOrPath: string, domain: string): string {
  const trimmed = urlOrPath.trim();
  if (!trimmed) return `https://${normalizeDomain(domain)}/`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `https://${normalizeDomain(domain)}${path}`;
}

export function hasStopWordsInSlug(slug: string): boolean {
  const parts = slug.toLowerCase().split('-').filter(Boolean);
  return parts.some((p) => STOP_WORDS.has(p));
}
