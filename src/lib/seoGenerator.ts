import type {
  DescriptionSection,
  FaqItem,
  GeneratedSeoKit,
  GeneratorInput,
} from '../types/seo';
import { cleanKeyword, createSeoSlug, ensureFullUrl, normalizeDomain } from './slugify';

export const CATEGORIES = [
  'Glamour & Boudoir',
  'Amateur & Homemade',
  'Behind the Scenes',
  'Couples & Romance',
  'Solo Showcase',
  'Desi / South Asian',
  'Cosplay & Fantasy',
  'Lifestyle & Vlog',
  'Compilation & Best Of',
  'VR / 360 Studio',
  'Classic / Vintage',
  'Custom Niche',
];

const EXTERNAL_SAFE_REFERENCES: Record<string, { url: string; label: string }> = {
  default: {
    url: 'https://en.wikipedia.org/wiki/4K_resolution',
    label: '4K UHD video playback standards',
  },
  photo: {
    url: 'https://en.wikipedia.org/wiki/High-definition_image',
    label: 'high-resolution digital photography guide',
  },
  vr: {
    url: 'https://en.wikipedia.org/wiki/360-degree_video',
    label: '360-degree immersive video formats',
  },
};

function titleCase(str: string): string {
  return str
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word.length <= 3 && /^(hd|uhd|4k|vr|3d|bts|vip|18\+)$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pick<T>(items: T[], seed: number, offset = 0): T {
  const index = Math.abs(seed + offset) % items.length;
  return items[index];
}

function extractQualityToken(format: string): string {
  if (format.includes('4K')) return '4K UHD';
  if (format.includes('1080p')) return '1080p HD';
  if (format.includes('720p')) return '720p HD';
  if (format.includes('Photo')) return '4K Gallery';
  return '2026 Edition';
}

function buildSeoTitle(
  kw: string,
  format: string,
  year: number,
  seed: number,
  language: GeneratorInput['language']
): string {
  const kwTitle = titleCase(kw);
  const qToken = extractQualityToken(format);

  if (language === 'bangla') {
    const patterns = [
      `${kwTitle} — এক্সক্লুসিভ সেরা ${qToken} কালেকশন (${year})`,
      `${kwTitle}: সম্পূর্ণ নতুন ও জনপ্রিয় ${qToken} রিলিজ ${year}`,
      `${kwTitle} | অফিশিয়াল প্রিমিয়াম ${qToken} আপডেট (${year})`,
    ];
    return pick(patterns, seed, 1);
  }

  const patterns = [
    `${kwTitle}: Best Exclusive ${qToken} Full Release (${year})`,
    `${kwTitle} — Official Top ${qToken} Edition (${year})`,
    `${kwTitle} | Best Complete ${qToken} Showcase (${year})`,
    `${kwTitle}: Amazing Exclusive ${qToken} Special (${year})`,
  ];

  const candidate = pick(patterns, seed, 2);
  if (candidate.length <= 64) return candidate;

  // Shorter fallback while keeping keyword at start + power + sentiment + number
  const shortCandidate = `${kwTitle}: Best Exclusive ${year} ${format.includes('4K') ? '4K' : 'HD'}`;
  if (shortCandidate.length <= 68) return shortCandidate;
  return `${kwTitle} — Best Full ${year}`;
}

function buildMetaDescription(
  kw: string,
  secondary: string[],
  category: string,
  format: string,
  brand: string,
  duration: string,
  seed: number,
  language: GeneratorInput['language']
): string {
  const secondarySnippet = secondary[0] ? ` with ${secondary[0]}` : '';
  const durationNote = duration.trim() ? ` (${duration.trim()})` : '';
  const brandLabel = brand.trim() || 'our curated library';

  if (language === 'bangla') {
    const metaBn = `${kw} দেখুন ${format} কোয়ালিটিতে${durationNote}। ${category} ক্যাটাগরির সেরা ও নতুন আপডেট${secondarySnippet}, দ্রুত লোডিং ও মোবাইল-ফ্রেন্ডলি প্রিভিউ সহ ${brandLabel}-এ।`;
    return metaBn.slice(0, 160);
  }

  const templates = [
    `Explore ${kw} in crisp ${format}${durationNote}${secondarySnippet}. Browse ${category} highlights, key details, and tags exclusively on ${brandLabel}.`,
    `Discover ${kw} in full ${format}${durationNote}. Enjoy smooth mobile playback, curated ${category} details${secondarySnippet}, and clean updates on ${brandLabel}.`,
    `Check out ${kw} featured in ${format}${durationNote}. Complete ${category} overview${secondarySnippet}, high-res previews, and related picks at ${brandLabel}.`,
  ];

  let meta = pick(templates, seed, 3);
  if (meta.length > 158) {
    meta = `Explore ${kw} in ${format}${durationNote}. Get full ${category} highlights, tags, and mobile-ready details on ${brandLabel}.`;
  }
  if (meta.length > 158) {
    meta = `${kw} in ${format}. Complete ${category} overview, highlights, and tags on ${brandLabel}.`.slice(0, 158);
  }
  return meta;
}

function buildTags(
  kw: string,
  secondary: string[],
  category: string,
  format: string,
  creator: string,
  year: number,
  language: GeneratorInput['language']
): string[] {
  const raw: string[] = [];
  const kwLower = kw.toLowerCase();
  const catLower = category.toLowerCase().replace(/&/g, '').replace(/\s+/g, ' ').trim();
  const qShort = format.includes('4K')
    ? '4k uhd'
    : format.includes('1080p')
    ? '1080p hd'
    : format.includes('Photo')
    ? 'photo gallery'
    : 'full hd';

  raw.push(kwLower);
  raw.push(...secondary.map((s) => s.toLowerCase()));
  if (creator.trim()) {
    raw.push(creator.trim().toLowerCase());
    raw.push(`${creator.trim().toLowerCase()} ${qShort}`);
  }

  // Extract individual meaningful words from focus keyword
  const kwWords = kwLower
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'from'].includes(w));

  for (const w of kwWords.slice(0, 4)) {
    raw.push(w);
  }

  raw.push(
    catLower,
    `${kwLower} ${qShort}`,
    `${kwLower} ${year}`,
    qShort,
    'exclusive release',
    'latest update',
    'mobile friendly',
    'adult entertainment',
    '18 plus',
    'featured collection',
    'trending now'
  );

  if (language === 'banglish' || language === 'bangla' || catLower.includes('desi')) {
    raw.push('desi collection', 'south asian', 'bangla trending', 'new update');
  }

  // Deduplicate cleanly while preserving order
  const seen = new Set<string>();
  const finalTags: string[] = [];
  for (const tag of raw) {
    const clean = tag.trim().replace(/,+/g, '');
    if (clean.length >= 2 && !seen.has(clean)) {
      seen.add(clean);
      finalTags.push(clean);
    }
    if (finalTags.length >= 16) break;
  }

  return finalTags;
}

function buildAltTexts(
  kw: string,
  category: string,
  format: string,
  creator: string
): string[] {
  const kwTitle = titleCase(kw);
  const creatorText = creator.trim() ? ` featuring ${creator.trim()}` : '';
  return [
    `${kwTitle} — official ${format} featured thumbnail${creatorText}`,
    `${kwTitle} preview still from our ${category} collection`,
    `High-resolution banner for ${kwTitle} (${extractQualityToken(format)})`,
  ];
}

function buildSectionsAndFaqs(input: GeneratorInput, kw: string, secondary: string[], year: number): {
  sections: DescriptionSection[];
  faqs: FaqItem[];
} {
  const kwTitle = titleCase(kw);
  const brand = input.siteBrand.trim() || normalizeDomain(input.siteDomain);
  const format = input.format;
  const category = input.category || 'Glamour & Boudoir';
  const durationLabel = input.duration.trim() || (format.includes('Photo') ? '42 Photos' : '16:40');
  const creatorLine = input.creatorName.trim() || 'Featured Creator';
  const secondaryText =
    secondary.length > 0
      ? secondary.slice(0, 3).join(', ')
      : `${category.toLowerCase()}, ${extractQualityToken(format).toLowerCase()}`;
  const internalUrl = ensureFullUrl(input.internalLinkPath || `/category/${createSeoSlug(category)}/`, input.siteDomain);
  const fallbackExt = format.includes('Photo')
    ? EXTERNAL_SAFE_REFERENCES.photo
    : format.includes('VR')
    ? EXTERNAL_SAFE_REFERENCES.vr
    : EXTERNAL_SAFE_REFERENCES.default;
  const externalUrl = input.externalLinkUrl.trim() || fallbackExt.url;
  const seed = input.variationSeed;

  const isCompact = input.lengthMode === 'compact';
  const isDetailed = input.lengthMode === 'detailed';

  if (input.language === 'bangla') {
    const sections: DescriptionSection[] = [
      {
        id: 'intro',
        paragraphs: [
          `${kwTitle} হলো ${year} সালের অন্যতম জনপ্রিয় ও প্রিমিয়াম ${format} রিলিজ, যা সরাসরি আমাদের ${category} ক্যাটাগরি থেকে উপস্থাপন করা হয়েছে। শুরু থেকেই স্পষ্ট ভিজ্যুয়াল, চমৎকার লাইটিং এবং মোবাইল-ফ্রেন্ডলি অভিজ্ঞতার কারণে এটি বর্তমানে দর্শকদের পছন্দের তালিকায় শীর্ষে রয়েছে।`,
          `যারা পরিচ্ছন্ন কোয়ালিটি এবং ঝামেলাহীন ব্রাউজিং পছন্দ করেন, তাদের জন্য ${brand}-এ প্রতিটি পোস্ট আলাদাভাবে সাজানো হয়েছে। এখানে ${secondaryText} সম্পর্কিত সব গুরুত্বপূর্ণ তথ্য, রেজুলেশন ডিটেইলস এবং সম্পর্কিত ট্যাগ এক নজরে পাওয়া যাবে।`,
        ],
      },
      {
        id: 'overview',
        heading: `${kwTitle} — বিস্তারিত পরিচিতি ও বিশেষত্ব`,
        level: 2,
        paragraphs: [
          `এই রিলিজটির প্রোডাকশন কোয়ালিটি ও প্রেজেন্টেশন সাধারণ কনটেন্টের চেয়ে অনেক বেশি পরিপাটি। ${creatorLine}-এর পারফরম্যান্স, ফ্রেমিং এবং ক্যামেরা অ্যাঙ্গেল পুরো অভিজ্ঞতাটিকে আরও প্রাণবন্ত ও আকর্ষণীয় করে তুলেছে।`,
          `মোবাইল, ট্যাবলেট এবং ডেস্কটপ — সব ধরনের ডিভাইসে দ্রুত লোড হওয়ার জন্য মিডিয়া ফাইলগুলো আধুনিক ফরম্যাটে অপ্টিমাইজ করা হয়েছে। ফলে কম গতির ইন্টারনেটেও কোনো বাফারিং ছাড়াই পুরো পোস্টটি অনায়াসে উপভোগ করা যায়।`,
        ],
        bullets: [
          `ফরম্যাট ও কোয়ালিটি: ${format}`,
          `ক্যাটাগরি: ${category}`,
          `সময়কাল / সংগ্রহ: ${durationLabel}`,
          `ফিচার্ড: ${creatorLine}`,
          `আপডেট বছর: ${year} (মোবাইল ও ডেস্কটপ অপ্টিমাইজড)`,
        ],
      },
      {
        id: 'why-watch',
        heading: `কেন এই ${category} কালেকশনটি আলাদা`,
        level: 2,
        paragraphs: [
          `আমাদের কিউরেশন টিম প্রতিটি নতুন পোস্ট প্রকাশের আগে কোয়ালিটি, টাইটেল কাঠামো, পরিষ্কার ইউআরএল এবং রিলেটেড ট্যাগ যাচাই করে নেয়। এর ফলে দর্শকরা খুব সহজেই নিজের পছন্দের ক্যাটাগরি ও স্টাইলের কনটেন্ট খুঁজে পান।`,
          isCompact
            ? `একই ধরনের আরও আপডেট পেতে নিচের ক্যাটাগরি লিংকে ভিজিট করতে পারেন।`
            : `তাছাড়া প্রতিটি সেকশনে স্পষ্ট সাবহেডিং ও সংক্ষিপ্ত প্যারাগ্রাফ ব্যবহার করা হয়েছে যাতে মোবাইলে স্ক্রল করে পড়তে কোনো অসুবিধা না হয়। এই সিরিজের অন্যান্য পোস্টগুলোও একই মান ও দ্রুত লোডিং অভিজ্ঞতা বজায় রেখে তৈরি করা হয়েছে।`,
        ],
        linkNote: {
          label: 'আরও দেখুন',
          anchorText: `${category} ক্যাটাগরির আরও এক্সক্লুসিভ পোস্ট দেখুন`,
          href: internalUrl,
          external: false,
        },
      },
      {
        id: 'viewing-tips',
        heading: 'সেরা দেখার অভিজ্ঞতা ও টেকনিক্যাল তথ্য',
        level: 3,
        paragraphs: [
          `সবচেয়ে ভালো ভিজ্যুয়াল কোয়ালিটি পেতে আধুনিক ব্রাউজার এবং স্থিতিশীল ওয়াই-ফাই অথবা ৪জি/৫জি সংযোগ ব্যবহার করুন। বড় স্ক্রিনে দেখলে ${format}-এর ডিটেইলস, রঙের গভীরতা এবং স্বচ্ছতা আরও ভালোভাবে উপভোগ করা যাবে।`,
          `যারা নিয়মিত স্মার্টফোন থেকে ব্রাউজ করেন, তাদের জন্য পেজের ফন্ট সাইজ, বাটন স্পেসিং এবং ইমেজ প্রিভিউ আলাদাভাবে সাজানো হয়েছে যেন এক হাতে সহজেই পুরো পোস্ট দেখা ও নেভিগেট করা যায়।`,
        ],
        linkNote: input.includeExternalLink
          ? {
              label: 'রেফারেন্স',
              anchorText: fallbackExt.label,
              href: externalUrl,
              external: true,
            }
          : undefined,
      },
    ];

    if (!isCompact) {
      sections.push(
        {
          id: 'editorial-standards-bn',
          heading: `${brand}-এ কীভাবে কনটেন্ট সাজানো হয়`,
          level: 2,
          paragraphs: [
            `প্রতিটি প্রকাশনার আগে আমাদের সম্পাদকীয় টিম টাইটেল, মেটা ডেসক্রিপশন, ইমেজ অল্ট টেক্সট এবং প্রাসঙ্গিক ট্যাগ যাচাই করে নেয়। অপ্রয়োজনীয় কিওয়ার্ড স্টাফিং বাদ দিয়ে শুধুমাত্র পাঠকের কাজে লাগে এমন তথ্য এখানে তুলে ধরা হয়।`,
            `এতে করে সাইটের প্রতিটি পোস্ট দ্রুত ইনডেক্স হয় এবং ভিজিটররা নিজের পছন্দের বিষয় অনুযায়ী সহজেই রিলেটেড কনটেন্টে যেতে পারেন। ${category} বিভাগের আর্কাইভ নিয়মিত আপডেট করা হয় যাতে নতুন রিলিজগুলো কখনো মিস না হয়।`,
          ],
        },
        {
          id: 'navigation-guide-bn',
          heading: 'সম্পর্কিত ট্যাগ ও ক্যাটাগরি ব্যবহারের টিপস',
          level: 3,
          paragraphs: [
            `একই ধরনের আরও ভিডিও বা গ্যালারি খুঁজে পেতে পোস্টের নিচে যুক্ত করা ট্যাগগুলোতে ক্লিক করতে পারেন। প্রতিটি ট্যাগ নির্দিষ্ট ফরম্যাট, স্টাইল এবং বিষয়ের ভিত্তিতে তৈরি করা হয়েছে, ফলে কম সময়ে সেরা কালেকশন বেছে নেওয়া সহজ হয়।`,
            `মোবাইল ডেটা সাশ্রয় করতে চাইলে স্ট্যান্ডার্ড রেজুলেশন ব্যবহার করতে পারেন এবং ওয়াই-ফাই সংযোগে থাকলে সম্পূর্ণ ${format} অভিজ্ঞতা উপভোগ করতে পারবেন।`,
          ],
        }
      );
    }

    if (isDetailed) {
      sections.push({
        id: 'deep-notes',
        heading: `দর্শকদের সাধারণ মতামত ও ${year} সালের আপডেট`,
        level: 2,
        paragraphs: [
          `নিয়মিত ভিজিটররা জানান যে সুবিন্যস্ত ট্যাগ, পরিষ্কার ইউআরএল এবং দ্রুত লোডিং পেজের কারণে ${brand} থেকে পছন্দের কনটেন্ট খুঁজে পাওয়া অনেক সহজ। ভবিষ্যতে আরও নতুন ${category} আপডেট নিয়মিত যুক্ত করা হবে।`,
          `আপনি যদি এই পোস্টটি পছন্দ করেন, তাহলে পেজটি বুকমার্ক করে রাখতে পারেন এবং রিলেটেড ট্যাগে ক্লিক করে একই ধরনের আরও কালেকশন দেখে নিতে পারেন। নতুন রিলিজ প্রকাশিত হওয়ার সাথে সাথেই এই বিভাগের শীর্ষে সেটি যুক্ত হবে।`,
        ],
      });
    }

    const faqs: FaqItem[] = input.includeFaq
      ? [
          {
            question: `এই রিলিজটি কি মোবাইলে দেখা যাবে?`,
            answer: `হ্যাঁ, এই পোস্টটি সম্পূর্ণ মোবাইল-রেসপন্সিভ। অ্যান্ড্রয়েড, আইফোন এবং ডেস্কটপ ব্রাউজারে সহজেই লোড হয়।`,
          },
          {
            question: `এই পোস্টের ভিডিও/ছবির কোয়ালিটি কত?`,
            answer: `এটি ${format} ফরম্যাটে প্রস্তুত করা হয়েছে যাতে পরিষ্কার ও ঝকঝকে অভিজ্ঞতা পাওয়া যায়।`,
          },
          {
            question: `${category} ক্যাটাগরির আরও পোস্ট কোথায় পাব?`,
            answer: `এই পোস্টের ভেতরে দেওয়া ক্যাটাগরি লিংক অথবা নিচের ট্যাগগুলোতে ক্লিক করলে একই ধরনের আরও পোস্ট পাবেন।`,
          },
        ]
      : [];

    return { sections, faqs };
  }

  // English variants + Banglish flavor
  const introOpeners =
    input.language === 'en-teaser'
      ? [
          `${kwTitle} delivers one of the most talked-about ${format} moments of ${year}, curated exclusively for fans of ${category}. From crisp opening frames to polished pacing, this release stands out immediately for viewers who value high production quality and smooth playback.`,
          `Step inside ${kwTitle}, a standout ${year} ${format} showcase from our ${category} archive. Captured with balanced lighting and effortless pacing, it brings together everything audiences look for in a modern, mobile-ready feature.`,
        ]
      : input.language === 'en-direct'
      ? [
          `${kwTitle} is now live in ${format} (${durationLabel}) inside our ${category} section for ${year}. This verified listing provides a complete overview, key specifications, related tags, and quick browsing details directly on ${brand}.`,
          `${kwTitle} brings you a clean, high-resolution ${format} release featuring ${creatorLine}. Updated for ${year}, this ${category} entry is formatted for instant playback across mobile phones, tablets, and desktop screens.`,
        ]
      : input.language === 'banglish'
      ? [
          `${kwTitle} ekhon available ${format} quality-te (${durationLabel}) amader ${category} category-te. Clear visual, smooth lighting, ar fast mobile-friendly loading er karone ${year} er trending release gulor moddhe ei post-ti darun popular.`,
          `Apni jodi clean quality ar fresh update khuje thaken, tahole ${kwTitle} apnar jonno ekdom perfect pick. ${brand}-e sob detail, tags, ar related ${category} collection khub sohoje pawa jabe.`,
        ]
      : [
          `${kwTitle} stands out as a premier ${format} release for ${year}, curated directly inside our ${category} library. Designed for effortless discovery and crisp detail, this featured entry pairs clean presentation with fast, responsive playback on every screen.`,
          `${kwTitle} offers a refined look at modern ${category} production, presented in full ${format} (${durationLabel}) for ${year}. Whether you are discovering ${creatorLine} for the first time or browsing our newest additions, this showcase delivers consistent visual polish.`,
        ];

  const secondIntro =
    input.language === 'banglish'
      ? `Ei post-e ${secondaryText} related sob information shundor vabe sajano hoyeche jate mobile ba desktop theke kono jhamela charai browse korte paren.`
      : `Each detail on ${brand} is organized with clear structure and relevant tags—covering ${secondaryText}—so you can quickly preview highlights and explore related entries without clutter.`;

  const sections: DescriptionSection[] = [
    {
      id: 'intro',
      paragraphs: [pick(introOpeners, seed, 0), secondIntro],
    },
    {
      id: 'highlights',
      heading: `${kwTitle}: Full Highlights and Release Details`,
      level: 2,
      paragraphs: [
        input.language === 'banglish'
          ? `Production angle, framing, ebong pacing dik theke ei release-ti besh standard. ${creatorLine} er presence pura presentation-ke aro engaging kore tuleche, ar sharp clarity-te ${durationLabel} duration-ta khub smoothly enjoy kora jay.`
          : `What elevates this release above routine uploads is attention to lighting, framing, and consistent clarity. ${creatorLine} brings natural energy to every segment across the ${durationLabel} runtime, creating an engaging start-to-finish experience.`,
        input.language === 'banglish'
          ? `Niche ek nojore dekhe nin main specifications, format compatibility, ar key details:`
          : `Below is a quick technical summary of everything included with this ${year} release:`,
      ],
      bullets: [
        `Release Format: ${format}`,
        `Primary Category: ${category}`,
        `Runtime / Set Size: ${durationLabel}`,
        `Featured Talent: ${creatorLine}`,
        `Key Topics: ${secondaryText}`,
        `Compatibility: Mobile, Tablet & Desktop Ready`,
      ],
    },
    {
      id: 'production',
      heading: `Why ${category} Viewers Love This Edition`,
      level: 2,
      paragraphs: [
        input.language === 'banglish'
          ? `Amader team protiti post publish korar age proper quality check, clean title, ar SEO-friendly tags add kore. Ei karone viewer-ra niche onujayi pochonder collection khub taratari khuje pan.`
          : `Modern audiences expect sharp visuals, clean navigation, and fast load times—especially on mobile devices. Our editors review every listing before publishing to confirm consistent visual resolution, accurate tags, and distraction-free layout formatting.`,
        input.language === 'banglish'
          ? `Choto choto paragraph ar clear subheading thakay phone-e scroll kore details pora onek easy hoy. Eirokom aro latest update dekhte amader main category page check korte paren.`
          : `By pairing curated metadata with concise editorial notes and structured tags, visitors spend less time searching and more time exploring content that matches their exact preferences. The result is a smoother browsing flow from landing page to related playlists.`,
      ],
      linkNote: {
        label: 'Explore More',
        anchorText: `Browse more curated releases in ${category}`,
        href: internalUrl,
        external: false,
      },
    },
  ];

  // Balanced & Detailed sections to comfortably exceed Rank Math's 600+ word rule
  if (!isCompact) {
    sections.push({
      id: 'experience',
      heading: `Visual Quality & Streaming Notes`,
      level: 3,
      paragraphs: [
        input.language === 'banglish'
          ? `Best viewing experience er jonno modern browser ebong stable Wi-Fi ba 4G/5G network use korun. Boro display-te ${format} er sharpness ar color depth aro valo bujha jay. Phone screen-e responsive layout er karone zoom kora lage na.`
          : `For the best viewing experience, open this listing on an updated browser over a stable Wi-Fi or 5G connection. Higher-resolution ${format} streams preserve fine shadow detail, balanced tones, and fluid motion on both compact phones and widescreen displays.`,
        input.language === 'banglish'
          ? `Ei post-ti regular archive er sathe synced thake, tai related tags click kore apni shohojey ek-i style er onno release gulo dekhe nite parben. Bookmark kore rakhle notun update miss hobe na.`
          : `All metadata, category links, and tags are structured to help you navigate directly to similar entries within the ${brand} archive. Bookmarking the ${category} hub makes it easy to stay up to date as fresh ${year} titles arrive each week.`,
      ],
      linkNote: input.includeExternalLink
        ? {
            label: 'Technical Reference',
            anchorText: `Learn more about ${fallbackExt.label}`,
            href: externalUrl,
            external: true,
          }
        : undefined,
    });
  } else if (input.includeExternalLink) {
    sections.push({
      id: 'reference',
      heading: 'Format & Compatibility Guide',
      level: 3,
      paragraphs: [
        `Optimized for mobile and desktop browsers with clean ${format} delivery.`,
      ],
      linkNote: {
        label: 'Technical Reference',
        anchorText: `Learn more about ${fallbackExt.label}`,
        href: externalUrl,
        external: true,
      },
    });
  }

  if (!isCompact) {
    sections.push(
      {
        id: 'curation-standards',
        heading: `How ${brand} Organizes Featured Releases`,
        level: 2,
        paragraphs: [
          input.language === 'banglish'
            ? `${brand}-e publish howa protiti post ekta clean checklist follow kore: clear title, stop-word chara URL slug, descriptive image alt text, ar verified tags. Eta visitor-der jonno browsing onek simple kore dey.`
            : `Every post published on ${brand} follows a consistent editorial checklist: accurate titles, stop-word-free URL slugs, descriptive image alt attributes, and carefully verified tags. That structure makes our library easier for visitors to browse and ensures clean search indexing across ${category}.`,
          input.language === 'banglish'
            ? `Unrelated keyword er boro wall na rekhe shudhu dorkari details — format, duration, category, ar helpful internal links — ekhane add kora hoy. Tai mobile device-eo page khub taratari load hoy.`
            : `Instead of cluttered walls of unrelated keywords, each page highlights only authentic details—such as format specs, runtime, category fit, and helpful navigation links. This keeps pages fast, readable, and rewarding to return to whenever new featured updates drop.`,
        ],
      },
      {
        id: 'browsing-tips',
        heading: `Mobile Tips & Related Archive Navigation`,
        level: 3,
        paragraphs: [
          input.language === 'banglish'
            ? `Apni jodi same mood ba creator er aro release khujchen, tahole nicher tag list theke je kono ekta tag click korun. Protiti tag alada style ar format onujayi organize kora hoyeche jate fast discovery hoy.`
            : `If you enjoy discovering similar style, pacing, and lighting across ${category}, use the assigned tag list beneath this post to filter related uploads instantly. Every tag maps to a clean archive page so you never have to dig through unrelated listings.`,
          input.language === 'banglish'
            ? `Data save korte chaile lower resolution select korte paren, ar Wi-Fi thakle full ${format} sharpness enjoy korun. ${year} er aro fresh entries regularly ei section-e add kora hobe.`
            : `Visitors on mobile data can switch to a lighter playback tier when needed, while Wi-Fi users enjoy the full clarity of ${format}. We also refresh our featured rotation regularly throughout ${year} to spotlight standout community picks and top-rated additions.`,
        ],
      }
    );
  }

  if (isDetailed) {
    sections.push({
      id: 'deep-dive',
      heading: `Extended ${category} Archive Overview (${year})`,
      level: 2,
      paragraphs: [
        `Over the past few years, viewer expectations in ${category} have shifted decisively toward authentic presentation, higher frame rates, and responsive mobile design. Standout featured releases reflect that standard by prioritizing crisp visual storytelling over exaggerated clickbait.`,
        `When organizing your own favorites across ${brand}, pairing focused tags with category filters gives you faster access to similar mood, pacing, and creator styles. New entries are added regularly throughout ${year}, keeping the archive fresh and consistently indexed.`,
        `Whether you visit from a smartphone on the go or a desktop setup at home, the balanced layout ensures headlines, thumbnails, highlights, and FAQs adapt cleanly without horizontal scrolling or intrusive clutter.`,
      ],
    });
  }

  const faqs: FaqItem[] = input.includeFaq
    ? [
        {
          question: `What format is this ${year} release available in?`,
          answer: `This featured entry is presented in ${format} with responsive support for mobile, tablet, and desktop browsers.`,
        },
        {
          question: `How long is this featured release?`,
          answer: `The listed runtime or set size is ${durationLabel}, categorized under ${category} on ${brand}.`,
        },
        {
          question: `Where can I find similar ${category} posts?`,
          answer: `Use the internal category link inside the overview above or click any of the assigned post tags to explore related entries.`,
        },
      ]
    : [];

  return { sections, faqs };
}

export function renderSectionsToHtml(sections: DescriptionSection[], faqs: FaqItem[]): string {
  const parts: string[] = [];

  for (const sec of sections) {
    if (sec.heading) {
      const tag = sec.level === 3 ? 'h3' : 'h2';
      parts.push(`<${tag}>${escapeHtml(sec.heading)}</${tag}>`);
    }
    for (const p of sec.paragraphs) {
      parts.push(`<p>${escapeHtml(p)}</p>`);
    }
    if (sec.bullets && sec.bullets.length > 0) {
      parts.push('<ul>');
      for (const b of sec.bullets) {
        parts.push(`  <li>${escapeHtml(b)}</li>`);
      }
      parts.push('</ul>');
    }
    if (sec.linkNote) {
      const relAttr = sec.linkNote.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      parts.push(
        `<p><strong>${escapeHtml(sec.linkNote.label)}:</strong> <a href="${escapeHtml(sec.linkNote.href)}"${relAttr}>${escapeHtml(sec.linkNote.anchorText)}</a>.</p>`
      );
    }
  }

  if (faqs.length > 0) {
    parts.push('<h2>Frequently Asked Questions</h2>');
    for (const faq of faqs) {
      parts.push(`<h3>${escapeHtml(faq.question)}</h3>`);
      parts.push(`<p>${escapeHtml(faq.answer)}</p>`);
    }
  }

  return parts.join('\n');
}

export function renderSectionsToPlainText(sections: DescriptionSection[], faqs: FaqItem[]): string {
  const lines: string[] = [];

  for (const sec of sections) {
    if (sec.heading) {
      lines.push('');
      lines.push(sec.heading);
      lines.push('-'.repeat(Math.min(sec.heading.length, 48)));
    }
    for (const p of sec.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (sec.bullets && sec.bullets.length > 0) {
      for (const b of sec.bullets) {
        lines.push(`• ${b}`);
      }
      lines.push('');
    }
    if (sec.linkNote) {
      lines.push(`${sec.linkNote.label}: ${sec.linkNote.anchorText} (${sec.linkNote.href})`);
      lines.push('');
    }
  }

  if (faqs.length > 0) {
    lines.push('Frequently Asked Questions');
    lines.push('--------------------------');
    for (const faq of faqs) {
      lines.push(`Q: ${faq.question}`);
      lines.push(`A: ${faq.answer}`);
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

export function generateSeoKit(input: GeneratorInput): GeneratedSeoKit {
  const year = new Date().getFullYear();
  const baseKw =
    cleanKeyword(input.focusKeyword) ||
    cleanKeyword(input.rawTitle) ||
    'exclusive glamour showcase';

  const secondaryKeywords = input.secondaryKeywords
    .split(',')
    .map((s) => cleanKeyword(s))
    .filter((s) => s.length > 0 && s.toLowerCase() !== baseKw.toLowerCase());

  const slugSuffix =
    input.format.includes('4K')
      ? '4k'
      : input.format.includes('1080p')
      ? '1080p-hd'
      : input.format.includes('Photo')
      ? 'photo-set'
      : 'hd';

  const seoTitle = buildSeoTitle(baseKw, input.format, year, input.variationSeed, input.language);
  const slug = createSeoSlug(baseKw, slugSuffix, 68, true);
  const metaDescription = buildMetaDescription(
    baseKw,
    secondaryKeywords,
    input.category,
    input.format,
    input.siteBrand,
    input.duration,
    input.variationSeed,
    input.language
  );
  const tags = buildTags(
    baseKw,
    secondaryKeywords,
    input.category,
    input.format,
    input.creatorName,
    year,
    input.language
  );
  const altTexts = buildAltTexts(baseKw, input.category, input.format, input.creatorName);
  const { sections, faqs } = buildSectionsAndFaqs(input, baseKw, secondaryKeywords, year);
  const descriptionHtml = renderSectionsToHtml(sections, faqs);
  const descriptionText = renderSectionsToPlainText(sections, faqs);

  const internalLinkUsed = ensureFullUrl(
    input.internalLinkPath || `/category/${createSeoSlug(input.category)}/`,
    input.siteDomain
  );
  const fallbackExt = input.format.includes('Photo')
    ? EXTERNAL_SAFE_REFERENCES.photo
    : input.format.includes('VR')
    ? EXTERNAL_SAFE_REFERENCES.vr
    : EXTERNAL_SAFE_REFERENCES.default;
  const externalLinkUsed = input.includeExternalLink
    ? input.externalLinkUrl.trim() || fallbackExt.url
    : '';

  return {
    id: `kit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    focusKeyword: baseKw,
    secondaryKeywords,
    category: input.category,
    seoTitle,
    slug,
    metaDescription,
    tags,
    altTexts,
    descriptionHtml,
    descriptionText,
    sections,
    faqs,
    internalLinkUsed,
    externalLinkUsed,
    language: input.language,
    lengthMode: input.lengthMode,
    format: input.format,
  };
}

export function formatFullKitForCopy(kit: GeneratedSeoKit, domain: string): string {
  const fullUrl = `https://${normalizeDomain(domain)}/${kit.slug}/`;
  return [
    `SEO TITLE (${kit.seoTitle.length} chars):`,
    kit.seoTitle,
    '',
    `FOCUS KEYWORD:`,
    [kit.focusKeyword, ...kit.secondaryKeywords].join(', '),
    '',
    `URL SLUG:`,
    kit.slug,
    `Full URL: ${fullUrl}`,
    '',
    `META DESCRIPTION (${kit.metaDescription.length} chars):`,
    kit.metaDescription,
    '',
    `WORDPRESS TAGS (Comma-separated):`,
    kit.tags.join(', '),
    '',
    `IMAGE ALT TEXTS:`,
    ...kit.altTexts.map((a, idx) => `${idx + 1}. ${a}`),
    '',
    `SEO DESCRIPTION (HTML - Paste in WordPress Code Editor):`,
    kit.descriptionHtml,
  ].join('\n');
}
