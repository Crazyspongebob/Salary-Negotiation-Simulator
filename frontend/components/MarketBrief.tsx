'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';

interface Boss {
  id: string;
  name: string;
  emoji: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface MarketBriefProps {
  marketData: any;
  bossType: Boss;
  onStart: () => void;
  onBack: () => void;
  isLoading: boolean;
  marketInsights?: string[] | null;
}

export default function MarketBrief({
  bossType,
  onStart,
  onBack,
  isLoading,
  marketInsights
}: MarketBriefProps) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);

  const getBossTips = () => {
    switch (bossType.id) {
      case 'pushy':
        return [
          t('marketBrief.bossTips.pushy.tip1'),
          t('marketBrief.bossTips.pushy.tip2'),
          t('marketBrief.bossTips.pushy.tip3'),
          t('marketBrief.bossTips.pushy.tip4')
        ];
      case 'neutral':
        return [
          t('marketBrief.bossTips.neutral.tip1'),
          t('marketBrief.bossTips.neutral.tip2'),
          t('marketBrief.bossTips.neutral.tip3'),
          t('marketBrief.bossTips.neutral.tip4')
        ];
      case 'supportive':
        return [
          t('marketBrief.bossTips.supportive.tip1'),
          t('marketBrief.bossTips.supportive.tip2'),
          t('marketBrief.bossTips.supportive.tip3'),
          t('marketBrief.bossTips.supportive.tip4')
        ];
      default:
        return [];
    }
  };

  const getBossName = (bossId: string) => {
    switch (bossId) {
      case 'pushy': return t('boss.pushy.name');
      case 'neutral': return t('boss.neutral.name');
      case 'supportive': return t('boss.supportive.name');
      default: return bossType.name;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="text-purple-200 hover:text-white mb-6 flex items-center gap-2 transition"
      >
        {t('marketBrief.backToSelection')}
      </button>

      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            {t('marketBrief.title')}
          </h1>
          <p className="text-purple-200 text-lg">
            {t('marketBrief.negotiatingWith')} <span className="font-bold text-yellow-300">{bossType.emoji} {getBossName(bossType.id)}</span>
          </p>
        </div>

        {/* Market Insights — main content */}
        <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl p-6 border border-indigo-400/30 mb-6">
          <h3 className="text-indigo-200 font-bold text-lg mb-4 flex items-center gap-2">
            <span>📊</span> 市场行情洞察
          </h3>
          {marketInsights === null ? (
            <div className="flex items-center gap-3 text-purple-300 animate-pulse py-4">
              <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
              <span>正在检索市场行情数据，请稍候…</span>
            </div>
          ) : marketInsights && marketInsights.length > 0 ? (
            <ul className="space-y-3">
              {marketInsights.map((line, i) => (
                <li key={i} className="flex items-start gap-3 text-white text-sm leading-relaxed">
                  <span className="text-yellow-400 font-bold flex-shrink-0 mt-0.5 text-base">›</span>
                  <span>{line.replace(/^[\d\.\-、•\s]+/, '')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-purple-300 text-sm">暂无市场数据，请根据自身情况判断。</p>
          )}
        </div>

        {/* Boss-Specific Tips */}
        <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl p-6 border border-yellow-400/30 mb-8">
          <h3 className="text-yellow-300 font-bold text-lg mb-4">
            {t('marketBrief.tipsFor')} {getBossName(bossType.id)}
          </h3>
          <ul className="space-y-2">
            {getBossTips().map((tip, index) => (
              <li key={index} className="text-white text-sm">
                {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <div className="flex gap-4">
          <button
            onClick={onStart}
            disabled={isLoading}
            className={`flex-1 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
              isLoading
                ? 'bg-gray-400 text-gray-200 cursor-wait'
                : 'bg-gradient-to-r from-green-400 to-emerald-500 text-white hover:from-green-500 hover:to-emerald-600 shadow-lg hover:shadow-xl transform hover:scale-105'
            }`}
          >
            {isLoading ? t('common.loading') : t('marketBrief.startNegotiation')}
          </button>
        </div>
      </div>
    </div>
  );
}
