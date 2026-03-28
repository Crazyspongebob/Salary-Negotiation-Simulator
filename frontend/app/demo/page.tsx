'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface DemoMessage {
  role: 'boss' | 'user';
  content: string;
}

interface DemoData {
  bossType: string;
  bossName: string;
  bossTitle: string;
  role: string;
  location: string;
  marketMedian: number;
  messages: DemoMessage[];
  finalOffer: number;
  performanceScore: number;
  internalBudget: number;
  analysis: {
    detailedAnalysis: string;
    improvementSuggestions: string[];
    strengths: string[];
    weaknesses: string[];
  };
  audioReady: boolean;
}

const BOSSES = {
  neutral: {
    name: '黄豆豆',
    image: '/cats/cat_mochi.png',
    imageSpeaking: '/cats/cat_mochi_speak.png'
  }
};

export default function DemoPage() {
  const router = useRouter();
  const [demoData, setDemoData] = useState<DemoData | null>(null);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(-1);
  const [displayedMessages, setDisplayedMessages] = useState<DemoMessage[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mouthIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetch('http://localhost:5174/api/demo/data')
      .then(res => res.json())
      .then(setDemoData)
      .catch(console.error);
  }, []);

  const startMouthAnimation = () => {
    if (mouthIntervalRef.current) {
      clearInterval(mouthIntervalRef.current);
    }
    setMouthOpen(true);
    mouthIntervalRef.current = setInterval(() => {
      setMouthOpen(prev => !prev);
    }, 200);
  };

  const stopMouthAnimation = () => {
    if (mouthIntervalRef.current) {
      clearInterval(mouthIntervalRef.current);
      mouthIntervalRef.current = null;
    }
    setMouthOpen(false);
  };

  const playAudio = async (messageIndex: number) => {
    if (isMuted) return;
    
    try {
      setIsPlaying(true);
      startMouthAnimation();
      
      const response = await fetch(`http://localhost:5174/api/demo/audio/${messageIndex}`);
      if (!response.ok) throw new Error('Audio not available');
      
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => {
        setIsPlaying(false);
        stopMouthAnimation();
        URL.revokeObjectURL(audioUrl);
        playNextMessage();
      };
      audioRef.current.onerror = () => {
        setIsPlaying(false);
        stopMouthAnimation();
        playNextMessage();
      };
      
      await audioRef.current.play();
    } catch (error) {
      console.error('Audio playback error:', error);
      setIsPlaying(false);
      stopMouthAnimation();
      setTimeout(() => playNextMessage(), 2000);
    }
  };

  const playNextMessage = () => {
    if (!demoData) return;
    
    const nextIndex = currentMessageIndex + 1;
    if (nextIndex < demoData.messages.length) {
      setCurrentMessageIndex(nextIndex);
      setDisplayedMessages(demoData.messages.slice(0, nextIndex + 1));
      
      if (demoData.messages[nextIndex].role === 'boss' && !isMuted) {
        setTimeout(() => playAudio(nextIndex), 500);
      } else if (demoData.messages[nextIndex].role === 'user') {
        setTimeout(() => playNextMessage(), 2000);
      }
    } else {
      setShowAnalysis(true);
    }
  };

  const startDemo = () => {
    setCurrentMessageIndex(-1);
    setDisplayedMessages([]);
    setShowAnalysis(false);
    setTimeout(() => playNextMessage(), 500);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      stopMouthAnimation();
    }
  };

  useEffect(() => {
    return () => {
      if (mouthIntervalRef.current) {
        clearInterval(mouthIntervalRef.current);
      }
    };
  }, []);

  if (!demoData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 flex items-center justify-center">
        <div className="text-white text-2xl">加载中...</div>
      </div>
    );
  }

  const boss = BOSSES[demoData.bossType as keyof typeof BOSSES];
  const bossImage = (isPlaying || mouthOpen) ? boss.imageSpeaking : boss.image;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🎬 演示模式</h1>
          <p className="text-purple-200">观看一个完整的薪资谈判演示</p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20">
                  <img
                    src={bossImage}
                    alt={boss.name}
                    className={`w-full h-full object-contain transition-all duration-100 ${isPlaying ? 'scale-110' : ''}`}
                  />
                </div>
                <div>
                  <h2 className="text-white font-bold text-xl">{demoData.bossName}</h2>
                  <p className="text-purple-200">{demoData.bossTitle}</p>
                  <p className="text-purple-300 text-sm">岗位：{demoData.role} | 地点：{demoData.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleMute}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    isMuted ? 'bg-red-500/50 text-red-200' : 'bg-green-500/50 text-green-200'
                  }`}
                >
                  {isMuted ? '🔇 静音中' : '🔊 声音开'}
                </button>
                <button
                  onClick={startDemo}
                  disabled={isPlaying}
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
                >
                  {isPlaying ? '播放中...' : '▶️ 开始演示'}
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6 mb-6 min-h-[400px]">
            {displayedMessages.length === 0 && !showAnalysis && (
              <div className="text-center text-purple-200 py-16">
                <div className="text-6xl mb-4">🎬</div>
                <p className="text-xl">点击&ldquo;开始演示&rdquo;观看谈判过程</p>
              </div>
            )}

            <div className="space-y-4">
              {displayedMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
                        : 'bg-white/20 text-white border border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {message.role === 'boss' && (
                        <div className="w-10 h-10 flex-shrink-0">
                          <img src={boss.image} alt="" className="w-full h-full object-contain" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm leading-relaxed">{message.content}</p>
                        <span className="text-xs opacity-70 mt-1 block">
                          {message.role === 'user' ? '👤 候选人' : `🐱 ${demoData.bossName}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {showAnalysis && (
              <div className="mt-6 pt-6 border-t border-white/20 animate-fade-in">
                <h3 className="text-white font-bold text-xl mb-4">📊 谈判结果</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-green-500/20 border border-green-400/30 rounded-lg p-4">
                    <div className="text-green-300 text-sm">最终报价</div>
                    <div className="text-white font-bold text-2xl">¥{(demoData.finalOffer / 10000).toFixed(0)}万</div>
                  </div>
                  <div className="bg-blue-500/20 border border-blue-400/30 rounded-lg p-4">
                    <div className="text-blue-300 text-sm">表现评分</div>
                    <div className="text-white font-bold text-2xl">{demoData.performanceScore}/100</div>
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-lg p-4 mb-4">
                  <h4 className="text-white font-semibold mb-2">✅ 做得好的地方</h4>
                  <ul className="text-purple-200 text-sm space-y-1">
                    {demoData.analysis.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white/10 rounded-lg p-4 mb-4">
                  <h4 className="text-white font-semibold mb-2">💡 改进建议</h4>
                  <ul className="text-purple-200 text-sm space-y-1">
                    {demoData.analysis.improvementSuggestions.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="text-center">
                  <button
                    onClick={() => router.push('/negotiate')}
                    className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600"
                  >
                    🐱 开始自己的谈判练习
                  </button>
                </div>
              </div>
            )}
          </div>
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
