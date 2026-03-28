'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import BossSelector from '@/components/BossSelector';
import MarketBrief from '@/components/MarketBrief';
import ChatPanel from '@/components/ChatPanel';
import CoachPanel from '@/components/CoachPanel';
import type { NegotiationSession, Message } from '@/lib/types';
import { getMarketData, getMarketInsights, startNegotiation as apiStartNegotiation, sendMessage as apiSendMessage, getAvailableVoices, synthesizeSpeech, VoiceOption } from '@/lib/api';

type Step = 'setup' | 'brief' | 'negotiate' | 'complete';

interface BossType {
  id: string;
  name: string;
  emoji: string;
  image: string;
  imageSpeaking: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface MarketData {
  salaryRange: { min: number; max: number };
  median: number;
  trend: 'up' | 'down' | 'stable';
  totalCompensation: {
    base: number;
    bonus: number;
    equity: number;
  };
}

interface NegotiationState {
  currentOffer: number | null;
  round: number;
  messages: Message[];
}

interface CoachFeedback {
  feedback: string;
  marketPosition: number;
  moneyLeftOnTable: number;
}

const BOSSES: BossType[] = [
  {
    id: 'pushy',
    name: '沈傲霜',
    emoji: '😤',
    image: '/cats/cat_luna_idle.png',
    imageSpeaking: '/cats/cat_luna_speak.png',
    description: '强势的人力资源总监，雷厉风行，不轻易让步。',
    difficulty: 'Hard'
  },
  {
    id: 'neutral',
    name: '黄豆豆',
    emoji: '😐',
    image: '/cats/cat_mochi_idle.png',
    imageSpeaking: '/cats/cat_mochi_speak.png',
    description: '温和的招聘经理，专业公正，愿意协商。',
    difficulty: 'Medium'
  },
  {
    id: 'supportive',
    name: '苏念卿',
    emoji: '😊',
    image: '/cats/cat_interviewer_idle.png',
    imageSpeaking: '/cats/cat_interviewer_speak.png',
    description: '温暖的HRBP，真诚帮助你争取更好待遇。',
    difficulty: 'Easy'
  }
];

const EDUCATION_LEVELS = [
  { id: 'bachelor', name: '本科' },
  { id: 'master', name: '硕士' },
  { id: 'phd', name: '博士' }
];

const MAJORS = [
  { id: 'cs', name: '计算机/软件' },
  { id: 'ee', name: '电子/通信' },
  { id: 'finance', name: '金融/经济' },
  { id: 'business', name: '工商管理' },
  { id: 'bio', name: '生物/医药' },
  { id: 'chemistry', name: '化学/材料' },
  { id: 'mechanical', name: '机械/自动化' },
  { id: 'civil', name: '土木/建筑' },
  { id: 'law', name: '法学' },
  { id: 'media', name: '新闻/传播' },
  { id: 'design', name: '设计/艺术' },
  { id: 'other', name: '其他（请填写）' }
];

const INDUSTRIES = [
  { id: 'internet', name: '互联网/科技', salaryMultiplier: 1.2 },
  { id: 'finance', name: '金融/投资', salaryMultiplier: 1.3 },
  { id: 'biopharma', name: '生物医药', salaryMultiplier: 1.1 },
  { id: 'soe', name: '国企/央企', salaryMultiplier: 0.9 },
  { id: 'foreign', name: '外企', salaryMultiplier: 1.25 },
  { id: 'startup', name: '创业公司', salaryMultiplier: 0.85 },
  { id: 'education', name: '教育/科研', salaryMultiplier: 0.8 },
  { id: 'manufacture', name: '制造业', salaryMultiplier: 0.9 }
];

const POSITIONS: Record<string, string[]> = {
  internet: ['产品经理', '前端开发', '后端开发', '算法工程师', '测试工程师', '运营'],
  finance: ['投资分析师', '风控专员', '产品经理', '数据分析师', '客户经理'],
  biopharma: ['研发工程师', '临床监查员', '注册专员', '质量工程师', '医学联络官'],
  soe: ['管理培训生', '工程师', '行政专员', '财务专员', '技术员'],
  foreign: ['产品经理', '软件工程师', '数据分析师', '市场专员', '销售代表'],
  startup: ['产品经理', '全栈工程师', '运营', '市场', '设计师'],
  education: ['教师', '研究员', '教务管理', '课程设计', '辅导员'],
  manufacture: ['工程师', '质量工程师', '生产管理', '供应链', '研发工程师']
};

const LOCATIONS = [
  { id: 'beijing', name: '北京' },
  { id: 'shanghai', name: '上海' },
  { id: 'shenzhen', name: '深圳' },
  { id: 'hangzhou', name: '杭州' },
  { id: 'guangzhou', name: '广州' },
  { id: 'chengdu', name: '成都' },
  { id: 'nanjing', name: '南京' },
  { id: 'wuhan', name: '武汉' }
];

export default function NegotiatePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>('setup');
  const [selectedBoss, setSelectedBoss] = useState<string | null>(null);
  const [selectedEducation, setSelectedEducation] = useState<string>('bachelor');
  const [selectedMajor, setSelectedMajor] = useState<string>('cs');
  const [customMajor, setCustomMajor] = useState<string>('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('internet');
  const [selectedPosition, setSelectedPosition] = useState<string>('产品经理');
  const [selectedLocation, setSelectedLocation] = useState<string>('beijing');
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [negotiationState, setNegotiationState] = useState<NegotiationState | null>(null);
  const [coachFeedback, setCoachFeedback] = useState<CoachFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [session, setSession] = useState<NegotiationSession | null>(null);
  const [coachNote, setCoachNote] = useState<string>('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [showContinueDialog, setShowContinueDialog] = useState(false);
  const [finalHROffer, setFinalHROffer] = useState<number | null>(null);
  const [internalBudget, setInternalBudget] = useState<number | null>(null);
  const [performanceScore, setPerformanceScore] = useState<number>(50);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [hrConcluded, setHrConcluded] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoAudioCache, setDemoAudioCache] = useState<Map<number, string>>(new Map());
  const [marketInsights, setMarketInsights] = useState<string[] | null>(null);

  const selectedBossData = BOSSES.find(b => b.id === selectedBoss);

  useEffect(() => {
    const positions = POSITIONS[selectedIndustry] || ['产品经理'];
    if (!positions.includes(selectedPosition)) {
      setSelectedPosition(positions[0]);
    }
  }, [selectedIndustry]);

  useEffect(() => {
    const fetchMarketData = async () => {
      if (selectedPosition && selectedLocation) {
        setIsLoading(true);
        try {
          const data = await getMarketData(selectedPosition, selectedLocation);
          const industry = INDUSTRIES.find(i => i.id === selectedIndustry);
          if (industry && data) {
            data.salaryRange.min = Math.round(data.salaryRange.min * industry.salaryMultiplier);
            data.salaryRange.max = Math.round(data.salaryRange.max * industry.salaryMultiplier);
            data.median = Math.round(data.median * industry.salaryMultiplier);
          }
          setMarketData(data);
        } catch (error) {
          console.error('Failed to fetch market data:', error);
        } finally {
          setIsLoading(false);
        }
        // Fetch LLM insights in parallel (non-blocking)
        getMarketInsights(selectedPosition, selectedLocation, selectedIndustry, selectedEducation)
          .then(setMarketInsights)
          .catch(() => {});
      }
    };

    if (currentStep === 'brief') {
      setMarketInsights(null);
      fetchMarketData();
    }
  }, [selectedPosition, selectedLocation, selectedIndustry, currentStep]);

  const handleBossSelect = (bossId: string) => {
    setSelectedBoss(bossId);
  };

  const handleViewMarketBrief = () => {
    if (selectedBoss) {
      setCurrentStep('brief');
    }
  };

  const handleStartNegotiation = async () => {
    if (!selectedBoss) return;

    setIsLoading(true);
    try {
      const sessionData = await apiStartNegotiation({
        bossType: selectedBoss as any,
        role: selectedPosition,
        location: selectedLocation
      });

      setSession(sessionData);

      const initialMessages = (sessionData.messages || []).map(m => ({
        id: m.id,
        role: m.role as 'boss' | 'user',
        content: m.content,
        timestamp: m.timestamp
      }));

      setNegotiationState({
        currentOffer: sessionData.initialOffer,
        round: 1,
        messages: initialMessages
      });
      setCurrentStep('negotiate');
    } catch (error) {
      console.error('Failed to start negotiation:', error);
      alert(`开始谈判失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!negotiationState || !session) return;

    const newUserMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date()
    };

    setNegotiationState(prev => prev ? {
      ...prev,
      messages: [...prev.messages, newUserMessage]
    } : null);

    setIsLoading(true);
    try {
      const data = await apiSendMessage(session.sessionId, message);

      const bossMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'boss',
        content: data.response.content,
        timestamp: new Date(data.response.timestamp)
      };

      const newOffer = data.offer ?? negotiationState.currentOffer;
      const newRound = data.round || negotiationState.round + 1;

      if (data.offer) {
        setFinalHROffer(data.offer);
      }

      if (data.internalBudget) {
        setInternalBudget(data.internalBudget);
      }

      if (data.performanceScore !== undefined) {
        setPerformanceScore(data.performanceScore);
      }

      setNegotiationState(prev => prev ? {
        ...prev,
        messages: [...prev.messages, bossMessage],
        currentOffer: newOffer,
        round: newRound
      } : null);

      if (data.coachNote) {
        setCoachNote(data.coachNote);
      }

      if (data.analysis) {
        setAnalysis(data.analysis);
      }

      setSession(prev => prev ? {
        ...prev,
        messages: [...prev.messages, newUserMessage, bossMessage],
        currentOffer: newOffer ?? prev.currentOffer,
        rounds: newRound
      } : null);

      if (data.concluded) {
        setHrConcluded(true);
        setShowEndDialog(true);
      } else if (newRound >= 5 && !showContinueDialog) {
        setShowContinueDialog(true);
      }

    } catch (error) {
      console.error('Failed to send message:', error);
      alert(`发送消息失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueNegotiation = () => {
    setShowContinueDialog(false);
  };

  const handleEndNegotiation = () => {
    setShowContinueDialog(false);
    setCurrentStep('complete');
  };

  const startDemoMode = async () => {
    setIsDemoMode(true);
    setSelectedBoss('neutral');
    setSelectedEducation('master');
    setSelectedMajor('cs');
    setSelectedIndustry('internet');
    setSelectedPosition('产品经理');
    setSelectedLocation('beijing');

    try {
      const demoData = await (await fetch('http://localhost:5174/api/demo/data')).json();
      
      setMarketData({
        salaryRange: {
          min: demoData.marketMedian * 0.7,
          max: demoData.marketMedian * 1.3
        },
        median: demoData.marketMedian,
        trend: 'stable',
        totalCompensation: {
          base: demoData.marketMedian,
          bonus: demoData.marketMedian * 0.2,
          equity: demoData.marketMedian * 0.1
        }
      });

      setInternalBudget(demoData.internalBudget);
      setPerformanceScore(demoData.performanceScore);
      setFinalHROffer(demoData.finalOffer);

      const demoMessages: Message[] = demoData.messages.map((msg: any, idx: number) => ({
        id: `demo-${idx}`,
        role: msg.role,
        content: msg.content,
        timestamp: new Date()
      }));

      setNegotiationState({
        messages: demoMessages,
        currentOffer: demoData.finalOffer,
        round: demoData.messages.filter((m: any) => m.role === 'user').length
      });

      setAnalysis(demoData.analysis);
      setCurrentStep('negotiate');

      for (let i = 0; i < demoData.messages.length; i++) {
        if (demoData.messages[i].role === 'boss') {
          try {
            const audioResponse = await fetch(`http://localhost:5174/api/demo/audio/${i}`);
            if (audioResponse.ok) {
              const audioBlob = await audioResponse.blob();
              const audioUrl = URL.createObjectURL(audioBlob);
              setDemoAudioCache(prev => new Map(prev).set(i, audioUrl));
            }
          } catch (e) {
            console.error('Failed to preload demo audio:', e);
          }
        }
      }

    } catch (error) {
      console.error('Failed to start demo mode:', error);
      setIsDemoMode(false);
    }
  };

  const endDemoMode = () => {
    setIsDemoMode(false);
    setCurrentStep('complete');
  };

  const getMajorName = () => {
    if (selectedMajor === 'other' && customMajor) {
      return customMajor;
    }
    return MAJORS.find(m => m.id === selectedMajor)?.name || '';
  };

  const getIndustryName = () => {
    return INDUSTRIES.find(i => i.id === selectedIndustry)?.name || '';
  };

  const getLocationName = () => {
    return LOCATIONS.find(l => l.id === selectedLocation)?.name || '';
  };

  const getEducationName = () => {
    return EDUCATION_LEVELS.find(e => e.id === selectedEducation)?.name || '';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {currentStep === 'setup' && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">薪资谈判练习</h1>
              <p className="text-purple-200 mb-4">选择你的背景和目标岗位，开始练习谈判技巧</p>
              <button
                onClick={startDemoMode}
                className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 transition inline-flex items-center gap-2"
              >
                🎬 快速演示
              </button>
              <p className="text-purple-300 text-xs mt-2">点击查看预设的谈判演示</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">📝 你的背景</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-purple-200 text-sm mb-2">学历</label>
                  <select
                    value={selectedEducation}
                    onChange={(e) => setSelectedEducation(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {EDUCATION_LEVELS.map(edu => (
                      <option key={edu.id} value={edu.id} className="text-gray-800">{edu.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-purple-200 text-sm mb-2">专业</label>
                  <select
                    value={selectedMajor}
                    onChange={(e) => setSelectedMajor(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {MAJORS.map(major => (
                      <option key={major.id} value={major.id} className="text-gray-800">{major.name}</option>
                    ))}
                  </select>
                  {selectedMajor === 'other' && (
                    <input
                      type="text"
                      value={customMajor}
                      onChange={(e) => setCustomMajor(e.target.value)}
                      placeholder="请输入你的专业"
                      className="w-full mt-2 px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder-purple-300"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">🎯 目标岗位</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-purple-200 text-sm mb-2">行业</label>
                  <select
                    value={selectedIndustry}
                    onChange={(e) => setSelectedIndustry(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {INDUSTRIES.map(ind => (
                      <option key={ind.id} value={ind.id} className="text-gray-800">{ind.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-purple-200 text-sm mb-2">职位</label>
                  <select
                    value={selectedPosition}
                    onChange={(e) => setSelectedPosition(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {(POSITIONS[selectedIndustry] || ['产品经理']).map(pos => (
                      <option key={pos} value={pos} className="text-gray-800">{pos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-purple-200 text-sm mb-2">城市</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id} className="text-gray-800">{loc.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <BossSelector
              bosses={BOSSES}
              selectedBoss={selectedBoss}
              onBossSelect={handleBossSelect}
              onViewBrief={handleViewMarketBrief}
            />
          </div>
        )}

        {currentStep === 'brief' && marketData && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">📊 市场行情参考</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-purple-200 mb-2">你的背景</p>
                  <div className="text-white">
                    <p>学历：{getEducationName()}</p>
                    <p>专业：{getMajorName()}</p>
                    <p>目标：{getIndustryName()} · {selectedPosition}</p>
                    <p>地点：{getLocationName()}</p>
                  </div>
                </div>
                <div>
                  <p className="text-purple-200 mb-2">薪资参考（年薪）</p>
                  <div className="text-white">
                    <p className="text-2xl font-bold">
                      ¥{(marketData.salaryRange.min / 10000).toFixed(0)}万 - ¥{(marketData.salaryRange.max / 10000).toFixed(0)}万
                    </p>
                    <p className="text-purple-300 text-sm mt-1">
                      市场中位数：¥{(marketData.median / 10000).toFixed(0)}万
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <MarketBrief
              marketData={marketData}
              bossType={selectedBossData!}
              onStart={handleStartNegotiation}
              onBack={() => setCurrentStep('setup')}
              isLoading={isLoading}
              marketInsights={marketInsights}
            />
          </div>
        )}

        {currentStep === 'negotiate' && negotiationState && selectedBossData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {isDemoMode && (
                <div className="bg-amber-500/20 border border-amber-400/30 rounded-xl p-3 mb-4 text-center">
                  <span className="text-amber-200 font-semibold">🎬 演示模式</span>
                  <span className="text-amber-100 text-sm ml-2">- 这是预设的谈判演示</span>
                  <button
                    onClick={endDemoMode}
                    className="ml-4 px-4 py-1 bg-amber-500 text-white rounded-lg text-sm hover:bg-amber-600 transition"
                  >
                    结束演示
                  </button>
                </div>
              )}
              <ChatPanel
                boss={selectedBossData}
                messages={negotiationState.messages}
                currentOffer={negotiationState.currentOffer ?? 0}
                currentRound={negotiationState.round}
                onSendMessage={isDemoMode ? endDemoMode : handleSendMessage}
                isLoading={isLoading}
                isSpeaking={isLoading}
                isDemoMode={isDemoMode}
                demoAudioCache={demoAudioCache}
              />
            </div>
            <div className="lg:col-span-1">
              <CoachPanel
                feedback={coachFeedback?.feedback}
                coachNote={coachNote}
                marketData={marketData}
                currentOffer={negotiationState.currentOffer ?? 0}
                internalBudget={internalBudget || undefined}
                performanceScore={performanceScore}
              />
            </div>
          </div>
        )}

        {/* Continue Dialog */}
        {showContinueDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md mx-4 shadow-2xl">
              <div className="text-center">
                <div className="text-5xl mb-4">🤔</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">已进行5轮谈判</h3>
                <p className="text-gray-600 mb-6">
                  当前HR报价: <span className="text-2xl font-bold text-green-600">¥{finalHROffer ? `${(finalHROffer / 10000).toFixed(0)}万` : '待定'}</span>
                </p>
                <p className="text-gray-500 mb-6">你想继续谈判还是结束？</p>
                <div className="flex gap-4">
                  <button
                    onClick={handleEndNegotiation}
                    className="flex-1 py-3 px-6 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition"
                  >
                    结束谈判
                  </button>
                  <button
                    onClick={handleContinueNegotiation}
                    className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:from-purple-600 hover:to-pink-600 transition"
                  >
                    继续谈判
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* End Confirmation Dialog */}
        {showEndDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md mx-4 shadow-2xl">
              <div className="text-center">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  {hrConcluded ? 'HR已给出最终报价' : '确认结束谈判？'}
                </h3>
                <p className="text-gray-600 mb-2">
                  HR最终报价: <span className="text-2xl font-bold text-green-600">¥{finalHROffer ? `${(finalHROffer / 10000).toFixed(0)}万` : '待定'}</span>
                </p>
                {marketData && finalHROffer && (
                  <p className="text-gray-500 mb-6">
                    {finalHROffer >= marketData.median ? (
                      <span className="text-green-600">高于市场中位数 🎉</span>
                    ) : (
                      <span className="text-orange-600">低于市场中位数</span>
                    )}
                  </p>
                )}
                <div className="flex gap-4">
                  {!hrConcluded && (
                    <button
                      onClick={() => setShowEndDialog(false)}
                      className="flex-1 py-3 px-6 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition"
                    >
                      继续谈判
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setShowEndDialog(false);
                      setCurrentStep('complete');
                    }}
                    className={`py-3 px-6 rounded-xl font-semibold transition ${
                      hrConcluded 
                        ? 'flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
                        : 'flex-1 bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    查看结果
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'complete' && negotiationState && (
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                谈判完成！
              </h2>
              <p className="text-xl text-gray-600">
                HR最终报价: <span className="text-2xl font-bold text-green-600">{finalHROffer ? `¥${(finalHROffer / 10000).toFixed(0)}万` : '未达成一致'}</span>
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                  <span>📊</span> 谈判数据
                </h3>
                <div className="space-y-2 text-blue-700">
                  <p>谈判轮数: <span className="font-semibold">{negotiationState.round}</span> 轮</p>
                  {marketData && finalHROffer && (
                    <>
                      <p>市场中位数: <span className="font-semibold">¥{(marketData.median / 10000).toFixed(0)}万</span></p>
                      <p>HR报价与市场对比: 
                        {finalHROffer >= marketData.median ? (
                          <span className="text-green-600 font-semibold"> 高于市场 (+¥{((finalHROffer - marketData.median) / 10000).toFixed(1)}万)</span>
                        ) : (
                          <span className="text-orange-600 font-semibold"> 低于市场 (-¥{((marketData.median - finalHROffer) / 10000).toFixed(1)}万)</span>
                        )}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                  <span>💡</span> 表现评估
                </h3>
                <div className="space-y-2 text-purple-700">
                  <p>沟通能力: 
                    <span className="font-semibold">
                      {negotiationState.round <= 2 ? ' ⭐⭐⭐⭐⭐ 优秀' : 
                       negotiationState.round <= 4 ? ' ⭐⭐⭐⭐ 良好' : 
                       ' ⭐⭐⭐ 一般'}
                    </span>
                  </p>
                  <p>谈判结果: 
                    <span className="font-semibold">
                      {finalHROffer && marketData && finalHROffer >= marketData.median ? ' ⭐⭐⭐⭐⭐ 优秀' :
                       finalHROffer && marketData && finalHROffer >= marketData.median * 0.85 ? ' ⭐⭐⭐⭐ 良好' :
                       ' ⭐⭐⭐ 一般'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                <span>🎯</span> 改进建议
              </h3>
              <ul className="space-y-2 text-green-700 text-left">
                {analysis?.improvementSuggestions ? (
                  analysis.improvementSuggestions.map((suggestion: string, idx: number) => (
                    <li key={idx}>• {suggestion}</li>
                  ))
                ) : (
                  <>
                    <li>• 提前了解目标公司的薪资范围和福利待遇</li>
                    <li>• 准备好展示自己的优势和过往成果</li>
                    <li>• 不要只关注基本工资，也要考虑奖金、股权、福利</li>
                    <li>• 保持自信但谦逊的态度</li>
                    <li>• 可以询问薪资调整机制和晋升通道</li>
                  </>
                )}
              </ul>
            </div>

            {coachNote && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                  <span>📝</span> 教练点评
                </h3>
                <p className="text-yellow-700 text-left">{coachNote}</p>
              </div>
            )}

            {/* Conversation History */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span>💬</span> 对话记录
              </h3>
              <div className="max-h-80 overflow-y-auto space-y-3">
                {negotiationState.messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-lg ${
                      msg.role === 'user' 
                        ? 'bg-blue-100 ml-8' 
                        : 'bg-gray-200 mr-8'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold">
                        {msg.role === 'user' ? '👤 你' : `🐱 ${selectedBossData?.name || 'HR'}`}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{msg.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => {
                  setCurrentStep('setup');
                  setNegotiationState(null);
                  setCoachFeedback(null);
                  setAnalysis(null);
                  setFinalHROffer(null);
                  setInternalBudget(null);
                  setPerformanceScore(50);
                  setShowContinueDialog(false);
                }}
                className="bg-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-purple-700 transition inline-flex items-center gap-2"
              >
                🐱 开始新的谈判
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
