'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';

interface Boss {
  id: string;
  name: string;
  emoji: string;
  image: string;
  imageSpeaking: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface BossSelectorProps {
  bosses: Boss[];
  selectedBoss: string | null;
  onBossSelect: (bossId: string) => void;
  onViewBrief: () => void;
}

export default function BossSelector({
  bosses,
  selectedBoss,
  onBossSelect,
  onViewBrief
}: BossSelectorProps) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyEmoji = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '🌱';
      case 'Medium': return '⚖️';
      case 'Hard': return '🔥';
      default: return '❓';
    }
  };

  const getBossName = (bossId: string) => {
    switch (bossId) {
      case 'pushy': return t('boss.pushy.name');
      case 'neutral': return t('boss.neutral.name');
      case 'supportive': return t('boss.supportive.name');
      default: return '';
    }
  };

  const getBossDescription = (bossId: string) => {
    switch (bossId) {
      case 'pushy': return t('boss.pushy.description');
      case 'neutral': return t('boss.neutral.description');
      case 'supportive': return t('boss.supportive.description');
      default: return '';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return t('boss.difficulty.easy');
      case 'Medium': return t('boss.difficulty.medium');
      case 'Hard': return t('boss.difficulty.hard');
      default: return difficulty;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4 text-center">
          {t('setup.selectBoss')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {bosses.map(boss => (
            <div
              key={boss.id}
              onClick={() => onBossSelect(boss.id)}
              className={`relative p-6 rounded-xl cursor-pointer transition-all duration-300 ${
                selectedBoss === boss.id
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-2xl scale-105 border-4 border-white'
                  : 'bg-white/10 backdrop-blur-lg border border-white/20 hover:bg-white/20 hover:scale-102'
              }`}
            >
              <div className="text-center">
                <div className="w-32 h-32 mx-auto mb-4 relative">
                  <img
                    src={boss.image}
                    alt={getBossName(boss.id)}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {getBossName(boss.id)}
                </h3>
                <p className="text-purple-100 text-sm mb-4">
                  {getBossDescription(boss.id)}
                </p>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${getDifficultyColor(boss.difficulty)}`}>
                  <span>{getDifficultyEmoji(boss.difficulty)}</span>
                  <span>{getDifficultyText(boss.difficulty)}</span>
                </div>
              </div>

              {selectedBoss === boss.id && (
                <div className="absolute top-2 right-2 text-white text-2xl">
                  ✓
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={onViewBrief}
          disabled={!selectedBoss}
          className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
            selectedBoss
              ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600 shadow-lg hover:shadow-xl transform hover:scale-105'
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          }`}
        >
          {t('setup.viewMarketBrief')}
        </button>
        {!selectedBoss && (
          <p className="text-purple-200 mt-3 text-sm">
            {t('setup.selectBossToContinue')}
          </p>
        )}
      </div>
    </div>
  );
}
