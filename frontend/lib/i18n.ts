import enUS from '@/locales/en-US.json';
import zhCN from '@/locales/zh-CN.json';
import { Language } from '@/contexts/LanguageContext';

const translations = {
  'en-US': enUS,
  'zh-CN': zhCN,
} as const;

type Translations = typeof enUS;

// Deep type to access nested properties with dot notation
type DeepKey<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? K | `${K}.${DeepKey<T[K]>}`
          : K
        : never;
    }[keyof T]
  : never;

export type TranslationKey = DeepKey<Translations>;

// Helper function to access nested properties
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((acc, part) => acc?.[part], obj) || path;
}

export function t(language: Language, key: string): string {
  const translation = getNestedValue(translations[language], key);
  const fallback = getNestedValue(translations['en-US'], key);
  return translation || fallback || key;
}

export function useTranslations(language: Language) {
  return {
    t: (key: string) => t(language, key),
  };
}
