export type Locale = 'en' | 'zh' | 'ja';

export interface LocaleOption {
  id: Locale;
  shortLabel: string;
  nativeLabel: string;
  htmlLang: string;
}

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_STORAGE_KEY = 'devtools_lang';

export const LOCALE_OPTIONS: LocaleOption[] = [
  { id: 'en', shortLabel: 'EN', nativeLabel: 'English', htmlLang: 'en' },
  { id: 'zh', shortLabel: '中文', nativeLabel: '简体中文', htmlLang: 'zh-CN' },
  { id: 'ja', shortLabel: '日本語', nativeLabel: '日本語', htmlLang: 'ja' },
];
