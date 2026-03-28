'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';
import { getAnalysis } from '@/lib/api';
import { AnalysisResult } from '@/lib/types';
import SalaryChart from '@/components/SalaryChart';
import TacticsRadar from '@/components/TacticsRadar';

function AnalysisContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const sessionId = searchParams.get('sessionId');

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    async function fetchAnalysis() {
      if (!sessionId) {
        setError(t('analysis.noSession'));
        setLoading(false);
        return;
      }

      try {
        const data = await getAnalysis(sessionId);
        setAnalysis(data);
      } catch (err) {
        setError(t('analysis.failedToLoad'));
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalysis();
  }, [sessionId, language, t]);

  const handleRegenerate = async () => {
    if (!sessionId || regenerating) return;
    setRegenerating(true);
    try {
      const data = await getAnalysis(sessionId);
      setAnalysis(data);
    } catch (err) {
      console.error(err);
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">{t('analysis.analyzing')}</p>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <div className="text-center bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-md">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-white mb-2">{t('analysis.oops')}</h2>
          <p className="text-purple-200 mb-6">{error || t('analysis.somethingWentWrong')}</p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-3 bg-gradient-to-r from-purple-400 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-500 hover:to-pink-600 transition-all"
          >
            {t('common.goHome')}
          </button>
        </div>
      </div>
    );
  }

  const scorePercentage = Math.round((analysis.scores.total / 100) * 100);
  const scoreColor = scorePercentage >= 80 ? 'text-green-400' : scorePercentage >= 60 ? 'text-yellow-400' : 'text-red-400';

  // Mock market range for demo (in real app, this would come from the session)
  const mockMarketRange = {
    min: 80000,
    median: 95000,
    max: 120000,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Score Banner */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">{t('analysis.title')}</h1>
            <div className="flex justify-center items-center gap-8 mb-4">
              <div>
                <div className="text-purple-200 text-sm mb-1">{t('analysis.totalScore')}</div>
                <div className={`text-6xl font-bold ${scoreColor}`}>
                  {analysis.scores.total}
                </div>
              </div>
              <div className="h-16 w-px bg-white/20"></div>
              <div>
                <div className="text-purple-200 text-sm mb-1">{t('analysis.moneyLeftOnTable')}</div>
                <div className="text-3xl font-bold text-orange-400">
                  ${analysis.moneyLeftOnTable.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Score Breakdown */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">{t('analysis.scoreBreakdown')}</h2>
            <div className="space-y-4">
              <ScoreBar label={t('analysis.preparation')} score={analysis.scores.preparation} />
              <ScoreBar label={t('analysis.execution')} score={analysis.scores.execution} />
              <ScoreBar label={t('analysis.marketAwareness')} score={analysis.scores.marketAwareness} />
            </div>
          </div>

          {/* Salary Chart */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">{t('analysis.salaryComparison')}</h2>
            <SalaryChart
              finalOffer={analysis.moneyLeftOnTable > 0 ? 95000 : 105000}
              marketRange={mockMarketRange}
            />
          </div>
        </div>

        {/* Tactics Used */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">{t('analysis.tacticsUsed')}</h2>
          <TacticsRadar tacticsUsed={analysis.tacticsUsed} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Strengths */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-green-400">💪</span> {t('analysis.strengths')}
            </h2>
            <ul className="space-y-2">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2 text-green-300">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-red-400">🎯</span> {t('analysis.areasToImprove')}
            </h2>
            <ul className="space-y-2">
              {analysis.weaknesses.map((weakness, index) => (
                <li key={index} className="flex items-start gap-2 text-red-300">
                  <span className="text-red-400 mt-1">!</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Missed Opportunities */}
        {analysis.missedOpportunities.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-yellow-400">💰</span> {t('analysis.missedOpportunities')}
            </h2>
            <ul className="space-y-2">
              {analysis.missedOpportunities.map((opportunity, index) => (
                <li key={index} className="flex items-start gap-2 text-yellow-300">
                  <span className="text-yellow-400 mt-1">→</span>
                  <span>{opportunity}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Round-by-Round Coach Feedbacks */}
        {analysis.coachFeedbacks && analysis.coachFeedbacks.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-green-400">💬</span> 每轮教练反馈
            </h2>
            <div className="space-y-4">
              {analysis.coachFeedbacks.map((fb, index) => (
                <div key={index} className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-purple-500/30 text-purple-200 px-2 py-1 rounded text-sm font-medium">
                      第{fb.round}轮
                    </span>
                  </div>
                  <div className="mb-2">
                    <span className="text-blue-300 text-sm">你说：</span>
                    <p className="text-white text-sm mt-1 bg-blue-500/10 rounded p-2">{fb.userMessage}</p>
                  </div>
                  <div className="mb-3">
                    <span className="text-orange-300 text-sm">HR回复：</span>
                    <p className="text-gray-300 text-sm mt-1 bg-orange-500/10 rounded p-2">{fb.bossResponse}</p>
                  </div>
                  <div>
                    <span className="text-green-300 text-sm">💡 教练点评：</span>
                    <p className="text-green-200 mt-1 bg-green-500/10 rounded p-2">{fb.feedback}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Analysis from LLM */}
        {analysis.detailedAnalysis && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="text-purple-400">📝</span> 教练总结点评
              </h2>
              <button
                onClick={handleRegenerate}
                disabled={regenerating}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500/30 hover:bg-purple-500/50 text-purple-200 hover:text-white rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {regenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                    重新生成中...
                  </>
                ) : (
                  <>🔄 重新生成</>
                )}
              </button>
            </div>
            <div className="text-white whitespace-pre-wrap leading-relaxed">
              {analysis.detailedAnalysis}
            </div>
          </div>
        )}

        {/* Recommended Script */}
        {analysis.recommendedScript && (
          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-lg rounded-2xl p-6 border border-blue-400/30 mb-8">
            <h2 className="text-2xl font-bold text-blue-300 mb-4 flex items-center gap-2">
              <span>💬</span> 如果重来，推荐这样说
            </h2>
            <div className="text-white whitespace-pre-wrap leading-relaxed bg-white/5 rounded-xl p-4">
              {analysis.recommendedScript}
            </div>
          </div>
        )}

        {/* Improvement Suggestions */}
        {analysis.improvementSuggestions && analysis.improvementSuggestions.length > 0 &&
          analysis.improvementSuggestions[0] !== '请重新生成分析以获取针对本次谈判的具体建议' && (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-blue-400">✏️</span> {t('analysis.suggestions')}
            </h2>
            <div className="space-y-4">
              {analysis.improvementSuggestions.map((suggestion, index) => {
                const arrowIdx = suggestion.indexOf('→');
                const hasParts = arrowIdx !== -1;
                const before = hasParts ? suggestion.slice(0, arrowIdx).trim() : null;
                const after = hasParts ? suggestion.slice(arrowIdx + 1).trim() : null;
                return (
                  <div key={index} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    {hasParts ? (
                      <>
                        <div className="flex items-start gap-2 mb-3">
                          <span className="text-red-400 text-xs font-bold mt-0.5 shrink-0">原来</span>
                          <p className="text-red-300 text-sm leading-relaxed">{before}</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-green-400 text-xs font-bold mt-0.5 shrink-0">改进</span>
                          <p className="text-green-300 text-sm leading-relaxed">{after}</p>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-start gap-2 text-blue-300">
                        <span className="text-blue-400 mt-1 shrink-0">{index + 1}.</span>
                        <span className="text-sm leading-relaxed">{suggestion}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Boss Personality Analysis */}
        <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-lg rounded-2xl p-6 border border-yellow-400/30 mb-8">
          <h2 className="text-2xl font-bold text-yellow-300 mb-4 flex items-center gap-2">
            <span>🧠</span> {t('analysis.bossPersonalityAnalysis')}
          </h2>
          <p className="text-white">{analysis.bossPersonalityAnalysis}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/')}
            className="px-8 py-4 bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-xl font-bold text-lg hover:from-green-500 hover:to-emerald-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
          >
            {t('analysis.tryAgain')}
          </button>
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: t('analysis.shareTitle'),
                  text: `${t('analysis.shareText')} ${analysis.scores.total}/100 ${t('analysis.inSimulator')}`,
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert(t('analysis.linkCopied'));
              }
            }}
            className="px-8 py-4 bg-gradient-to-r from-purple-400 to-pink-500 text-white rounded-xl font-bold text-lg hover:from-purple-500 hover:to-pink-600 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
          >
            {t('analysis.shareResults')}
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const percentage = Math.round((score / 100) * 100);
  const color = percentage >= 80 ? 'bg-green-400' : percentage >= 60 ? 'bg-yellow-400' : 'bg-red-400';

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-white font-semibold">{label}</span>
        <span className="text-white font-bold">{score}/100</span>
      </div>
      <div className="w-full bg-white/20 rounded-full h-3">
        <div
          className={`${color} h-3 rounded-full transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 flex items-center justify-center"><div className="text-white text-2xl">加载中...</div></div>}>
      <AnalysisContent />
    </Suspense>
  );
}
