'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/20 transition-all duration-200"
      aria-label="Toggle language"
    >
      <span className="text-xl">
        {language === 'zh-CN' ? '🇺🇸' : '🇨🇳'}
      </span>
      <span className="text-white font-medium text-sm">
        {language === 'zh-CN' ? 'English' : '中文'}
      </span>
    </button>
  );
}
