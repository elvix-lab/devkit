import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LOCALE, LOCALE_OPTIONS, LOCALE_STORAGE_KEY, type Locale } from './types';
import { messages, type MessageKey } from './messages';

export { DEFAULT_LOCALE, LOCALE_OPTIONS, LOCALE_STORAGE_KEY, i18n };
export type { Locale, MessageKey };

const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'zh', 'ja'];

function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'zh' || value === 'ja';
}

/**
 * Normalize a BCP-47 language tag (e.g. "zh-CN", "ja-JP", "en-US") to a supported Locale.
 * Returns null when unsupported so callers can skip or fall back to English.
 */
export function normalizeLocale(tag: string | null | undefined): Locale | null {
  if (!tag) return null;
  const lower = tag.toLowerCase();
  if (lower.startsWith('zh')) return 'zh';
  if (lower.startsWith('ja')) return 'ja';
  if (lower.startsWith('en')) return 'en';
  return null;
}

if (!i18n.isInitialized) {
  void i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: messages.en },
        zh: { translation: messages.zh },
        ja: { translation: messages.ja },
      },
      supportedLngs: [...SUPPORTED_LOCALES],
      nonExplicitSupportedLngs: true,
      load: 'languageOnly',
      fallbackLng: DEFAULT_LOCALE,
      keySeparator: false,
      nsSeparator: false,
      interpolation: {
        escapeValue: false,
      },
      detection: {
        order: ['localStorage', 'navigator', 'htmlTag'],
        lookupLocalStorage: LOCALE_STORAGE_KEY,
        caches: ['localStorage'],
        convertDetectedLanguage: (lng: string) => normalizeLocale(lng) ?? lng,
      },
      react: {
        useSuspense: false,
      },
    });
}

export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE;
  const candidates = [...(navigator.languages || []), navigator.language];
  for (const tag of candidates) {
    const matched = normalizeLocale(tag);
    if (matched) return matched;
  }
  return DEFAULT_LOCALE;
}

export function loadStoredLocale(): Locale | null {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function resolveInitialLocale(): Locale {
  return (
    normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ??
    loadStoredLocale() ??
    detectBrowserLocale() ??
    DEFAULT_LOCALE
  );
}

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or restricted-context errors
  }
  if (normalizeLocale(i18n.resolvedLanguage ?? i18n.language) !== locale) {
    void i18n.changeLanguage(locale);
  }
}

export function getHtmlLang(locale: Locale): string {
  return LOCALE_OPTIONS.find((item) => item.id === locale)?.htmlLang ?? 'en';
}

export function translate(
  locale: Locale,
  key: MessageKey,
  params?: Record<string, string | number>
): string {
  return i18n.t(key, { lng: locale, ...params });
}

/**
 * Pick a localized literal string with English as fallback.
 */
export function pickLocale(locale: Locale, en: string, zh: string, ja: string): string {
  if (locale === 'zh') return zh;
  if (locale === 'ja') return ja;
  return en;
}

export default i18n;
