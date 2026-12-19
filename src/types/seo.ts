export type LanguageMode =
  | 'en-editorial'
  | 'en-direct'
  | 'en-teaser'
  | 'banglish'
  | 'bangla';

export type LengthMode = 'compact' | 'balanced' | 'detailed';

export type MediaFormat =
  | '4K UHD Video'
  | '1080p Full HD Video'
  | '720p HD Video'
  | 'Photo Gallery Set'
  | 'Full Story / Article';

export type SeoCheckGroup = 'basic' | 'additional' | 'title' | 'content';

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface GeneratorInput {
  focusKeyword: string;
  secondaryKeywords: string;
  rawTitle: string;
  category: string;
  format: MediaFormat;
  duration: string;
  creatorName: string;
  siteBrand: string;
  siteDomain: string;
  internalLinkPath: string;
  externalLinkUrl: string;
  includeExternalLink: boolean;
  includeFaq: boolean;
  language: LanguageMode;
  lengthMode: LengthMode;
  variationSeed: number;
}

export interface DescriptionSection {
  id: string;
  heading?: string;
  level?: 2 | 3;
  paragraphs: string[];
  bullets?: string[];
  linkNote?: {
    label: string;
    anchorText: string;
    href: string;
    external?: boolean;
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GeneratedSeoKit {
  id: string;
  createdAt: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  category: string;
  seoTitle: string;
  slug: string;
  metaDescription: string;
  tags: string[];
  altTexts: string[];
  descriptionHtml: string;
  descriptionText: string;
  sections: DescriptionSection[];
  faqs: FaqItem[];
  internalLinkUsed: string;
  externalLinkUsed: string;
  language: LanguageMode;
  lengthMode: LengthMode;
  format: MediaFormat;
}

export interface RankMathCheck {
  id: string;
  group: SeoCheckGroup;
  label: string;
  status: CheckStatus;
  points: number;
  maxPoints: number;
  tip: string;
}

export interface RankMathReport {
  score: number;
  gradeLabel: 'Excellent' | 'Good' | 'Needs Work' | 'Poor';
  passedCount: number;
  totalCount: number;
  wordCount: number;
  paragraphMaxWords: number;
  keywordCount: number;
  keywordDensity: number;
  titleLength: number;
  metaLength: number;
  slugLength: number;
  checks: RankMathCheck[];
}

export interface SavedHistoryItem {
  id: string;
  savedAt: string;
  score: number;
  input: GeneratorInput;
  kit: GeneratedSeoKit;
}

export interface SiteDefaults {
  siteBrand: string;
  siteDomain: string;
  defaultInternalPath: string;
  defaultExternalUrl: string;
  defaultLanguage: LanguageMode;
  defaultLength: LengthMode;
  darkMode: boolean;
}
