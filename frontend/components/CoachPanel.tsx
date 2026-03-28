'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';

interface MarketData {
  salaryRange: { min: number; max: number };
  median: number;
  trend: 'up' | 'down' | 'stable';
}

interface CoachPanelProps {
  feedback?: string | null;
  coachNote?: string;
  marketData: MarketData | null;
  currentOffer: number;
  internalBudget?: number;
  performanceScore?: number;
}

const TIPS = [
  { emoji: '🎯', text: '数字要具体，说"期望28万年薪"比"20-30万"更有说服力' },
  { emoji: '📊', text: '用市场数据支撑："根据我的调研，这个岗位市场价是..."' },
  { emoji: '🤝', text: '先表达感谢和兴趣，再提出你的期望' },
  { emoji: '⏳', text: '不要急着回应，沉默也是一种谈判策略' },
  { emoji: '💰', text: '讨论总薪酬包：基本工资+奖金+股权+福利' },
  { emoji: '📅', text: '可以协商6个月后的薪资复议机会' },
  { emoji: '🏠', text: '如果薪资弹性不大，可以争取远程办公、弹性时间' },
  { emoji: '📈', text: '展示你的独特价值："我的XX经验能为团队带来..."' },
];

export default function CoachPanel({
  feedback,
  coachNote,
  marketData,
  currentOffer,
  internalBudget,
  performanceScore = 50
}: CoachPanelProps) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % TIPS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const getPerformanceColor = (score: number) => {
    if (score >= 75) return 'text-green-400';
    if (score >= 55) return 'text-yellow-400';
    return 'text-orange-400';
  };

  const getPerformanceBarColor = (score: number) => {
    if (score >= 75) return 'bg-green-500';
    if (score >= 55) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getPerformanceText = (score: number) => {
    if (score >= 75) return '表现优秀';
    if (score >= 55) return '表现良好';
    if (score >= 40) return '表现一般';
    return '需要改进';
  };

  const currentTip = TIPS[currentTipIndex];

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-3xl">🎓</div>
        <div>
          <h3 className="text-white font-bold text-lg">{t('coach.title')}</h3>
          <p className="text-purple-200 text-sm">{t('coach.realTimeGuidance')}</p>
        </div>
      </div>

      {/* Live Feedback */}
      <div className="bg-white/10 rounded-xl p-4 mb-6 border border-white/10">
        <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
          <span className="text-xl">💡</span>
          {t('coach.liveFeedback')}
        </h4>
        <p className="text-purple-100 text-sm leading-relaxed">
          {coachNote || feedback || t('coach.startNegotiationForTips')}
        </p>
      </div>

      {/* HR Internal Budget & Performance Score */}
        <div className="bg-white/10 rounded-xl p-4 mb-6 border border-white/10">
          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
            <span className="text-xl">🧠</span>
            HR心理分析
          </h4>

          {/* Performance Score */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-purple-200 text-sm">你的表现评分</span>
              <span className={`text-sm font-semibold ${getPerformanceColor(performanceScore)}`}>
                {performanceScore}/100
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full ${getPerformanceBarColor(performanceScore)} transition-all duration-500`}
                style={{ width: `${Math.min(performanceScore, 100)}%` }}
              />
            </div>
            <div className="mt-1 text-center">
              <span className={`text-xs font-semibold ${getPerformanceColor(performanceScore)}`}>
                {getPerformanceText(performanceScore)}
              </span>
            </div>
          </div>

          {/* HR Budget vs Current Offer */}
          {internalBudget && (
            <div className="border-t border-white/10 pt-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-purple-200">HR心理预算</span>
                <span className="text-blue-300 font-semibold">
                  ¥{(internalBudget / 10000).toFixed(1)}万
                </span>
              </div>
              {currentOffer && (
                <>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="text-purple-200">HR当前报价</span>
                    <span className="text-white font-semibold">
                      ¥{(currentOffer / 10000).toFixed(1)}万
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-2">
                    <span className="text-purple-200">超出预算</span>
                    <span className={`font-semibold ${
                      currentOffer > internalBudget ? 'text-green-400' : 'text-gray-400'
                    }`}>
                      {currentOffer > internalBudget 
                        ? `+¥${((currentOffer - internalBudget) / 10000).toFixed(1)}万` 
                        : '未超出'}
                    </span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Market Reference */}
          {marketData && (
            <div className="border-t border-white/10 pt-3 mt-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-purple-200">{t('coach.marketMedian')}</span>
                <span className="text-white font-semibold">
                  ¥{(marketData.median / 10000).toFixed(1)}万
                </span>
              </div>
            </div>
          )}
        </div>

      {/* Rotating Tips */}
      <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl p-4 border border-blue-400/30">
        <h4 className="text-blue-300 font-semibold mb-3 text-sm flex items-center gap-2">
          <span>🎯</span> 谈判小技巧
        </h4>
        <div className="overflow-hidden">
          <div
            key={currentTipIndex}
            className="animate-fade-in text-purple-100 text-sm flex items-start gap-2"
          >
            <span className="text-lg">{currentTip.emoji}</span>
            <span>{currentTip.text}</span>
          </div>
        </div>
        <div className="flex justify-center gap-1 mt-3">
          {TIPS.map((_, idx) => (
            <div
              key={idx}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                idx === currentTipIndex ? 'bg-blue-400 w-4' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
