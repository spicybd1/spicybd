import type { SavedHistoryItem, SiteDefaults } from '../types/seo';

const HISTORY_KEY = 'rankpress_seo_history_v1';
const DEFAULTS_KEY = 'rankpress_seo_defaults_v1';

export const INITIAL_DEFAULTS: SiteDefaults = {
  siteBrand: 'MyKamaBaba',
  siteDomain: 'mykamababa.top',
  defaultInternalPath: '/category/featured/',
  defaultExternalUrl: 'https://en.wikipedia.org/wiki/4K_resolution',
  defaultLanguage: 'en-editorial',
  defaultLength: 'balanced',
  darkMode: false,
};

export function loadHistory(): SavedHistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(items: SavedHistoryItem[]): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadDefaults(): SiteDefaults {
  try {
    const raw = window.localStorage.getItem(DEFAULTS_KEY);
    if (!raw) return INITIAL_DEFAULTS;
    const parsed = JSON.parse(raw);
    const merged: SiteDefaults = { ...INITIAL_DEFAULTS, ...parsed };
    if (!merged.siteDomain || merged.siteDomain === 'yourdomain.com') {
      merged.siteDomain = 'mykamababa.top';
    }
    if (!merged.siteBrand || merged.siteBrand === 'My Adult Hub') {
      merged.siteBrand = 'MyKamaBaba';
    }
    return merged;
  } catch {
    return INITIAL_DEFAULTS;
  }
}

export function saveDefaults(defaults: SiteDefaults): void {
  try {
    window.localStorage.setItem(DEFAULTS_KEY, JSON.stringify(defaults));
  } catch {
    // Ignore storage quota issues
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
