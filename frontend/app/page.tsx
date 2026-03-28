'use client';

import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';

export default function Home() {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="text-6xl mb-4">🐾</div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            {t('home.title')}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            {t('home.subtitle')}
            <br />
            <span className="text-primary-600 font-semibold">{t('home.dontLeave')}</span> <span className="text-red-500 font-bold">{t('home.onTheTable')}</span>
          </p>
          <Link href="/negotiate" className="btn-primary text-lg px-8 py-3 inline-flex items-center gap-2">
            <span className="text-2xl">🐾</span>
            {t('home.startPracticing')}
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-xl transition">
            <div className="text-4xl mb-3">🎭</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.bosses.title')}</h3>
            <p className="text-gray-600">{t('home.features.bosses.description')}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-xl transition">
            <div className="text-4xl mb-3">🎯</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.coaching.title')}</h3>
            <p className="text-gray-600">{t('home.features.coaching.description')}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-xl transition">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-800">{t('home.features.marketData.title')}</h3>
            <p className="text-gray-600">{t('home.features.marketData.description')}</p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="flex justify-center items-end gap-2">
            <img src="/cats/cat_luna_speak.png" alt="" className="w-16 h-16 object-contain opacity-60" />
            <img src="/cats/cat_mochi_speak.png" alt="" className="w-20 h-20 object-contain opacity-60" />
            <img src="/cats/cat_interviewer_speak.png" alt="" className="w-16 h-16 object-contain opacity-60" />
          </div>
          <p className="text-gray-500 text-sm mt-4">🐱 猫猫HR团队等你来挑战！</p>
        </div>
      </div>
    </main>
  );
}
