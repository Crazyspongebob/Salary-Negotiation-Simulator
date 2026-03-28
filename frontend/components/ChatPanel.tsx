'use client';

import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslations } from '@/lib/i18n';
import { getAvailableVoices, synthesizeSpeech, VoiceOption } from '@/lib/api';

interface Boss {
  id: string;
  name: string;
  emoji: string;
  image: string;
  imageSpeaking: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

interface Message {
  id: string;
  role: 'boss' | 'user';
  content: string;
  timestamp: Date;
}

interface ChatPanelProps {
  boss: Boss;
  messages: Message[];
  currentOffer: number;
  currentRound: number;
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  isSpeaking?: boolean;
  isDemoMode?: boolean;
  demoAudioCache?: Map<number, string>;
}

export default function ChatPanel({
  boss,
  messages,
  currentOffer,
  currentRound,
  onSendMessage,
  isLoading,
  isSpeaking = false,
  isDemoMode = false,
  demoAudioCache = new Map()
}: ChatPanelProps) {
  const { language } = useLanguage();
  const { t } = useTranslations(language);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const recognitionRef = useRef<any>(null);
  const lastPlayedMessageId = useRef<string | null>(null);
  const pendingPlayRef = useRef<string | null>(null);
  const [mouthOpen, setMouthOpen] = useState(false);
  const mouthIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const bossImage = (isSpeaking || isPlaying || mouthOpen) && boss.imageSpeaking ? boss.imageSpeaking : boss.image;

  useEffect(() => {
    getAvailableVoices().then(setVoices).catch(console.error);
    // Initialize AudioContext on mount — component mounts after user clicks "开始谈判",
    // so this is within a user-gesture chain and won't be blocked by autoplay policy.
    if (typeof window !== 'undefined' && !audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch {}
    }
  }, []);

  useEffect(() => {
    if ((voices?.length ?? 0) > 0 && !selectedVoice) {
      const defaultVoices: Record<string, string> = {
        pushy: 'female-yujie',
        neutral: 'Chinese (Mandarin)_Reliable_Executive',
        supportive: 'Chinese (Mandarin)_Gentleman'
      };
      const preferredVoiceId = defaultVoices[boss.id];
      const matchedVoice = voices.find(v => v.id === preferredVoiceId);
      setSelectedVoice(matchedVoice ? matchedVoice.id : voices[0].id);
    }
  }, [voices, boss.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!isMuted && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'boss' && lastMessage.id !== lastPlayedMessageId.current) {
        lastPlayedMessageId.current = lastMessage.id;
        if (!selectedVoice) {
          // Voice not ready yet — queue for playback once voice is selected
          pendingPlayRef.current = lastMessage.content;
        } else {
          playMessage(lastMessage.content);
        }
      }
    }
  }, [messages, isMuted, selectedVoice]);

  // Play queued message once voice becomes available
  useEffect(() => {
    if (selectedVoice && pendingPlayRef.current) {
      const content = pendingPlayRef.current;
      pendingPlayRef.current = null;
      playMessage(content);
    }
  }, [selectedVoice]);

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

  const unlockAudio = () => {
    if (typeof window === 'undefined') return;
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  const handleSend = () => {
    if (inputMessage.trim() && !isLoading) {
      unlockAudio();
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startRecording = () => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'zh-CN';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const playMessage = async (text: string) => {
    if (isPlaying || isMuted) return;

    try {
      setIsPlaying(true);
      startMouthAnimation();

      const audioBuffer = await synthesizeSpeech(text, selectedVoice);

      const audioCtx = audioContextRef.current;
      if (audioCtx) {
        // Stop any currently playing source
        if (audioSourceRef.current) {
          try { audioSourceRef.current.stop(); } catch {}
          audioSourceRef.current = null;
        }
        const decoded = await audioCtx.decodeAudioData(audioBuffer.slice(0));
        const source = audioCtx.createBufferSource();
        source.buffer = decoded;
        source.connect(audioCtx.destination);
        source.onended = () => {
          setIsPlaying(false);
          stopMouthAnimation();
          audioSourceRef.current = null;
        };
        audioSourceRef.current = source;
        source.start();
      } else {
        // Fallback: HTMLAudio (may be blocked by autoplay policy on first load)
        const blob = new Blob([audioBuffer], { type: 'audio/mp3' });
        const url = URL.createObjectURL(blob);
        if (audioRef.current) audioRef.current.pause();
        audioRef.current = new Audio(url);
        audioRef.current.onended = () => {
          setIsPlaying(false);
          stopMouthAnimation();
          URL.revokeObjectURL(url);
        };
        audioRef.current.onerror = () => {
          setIsPlaying(false);
          stopMouthAnimation();
          URL.revokeObjectURL(url);
        };
        await audioRef.current.play();
      }
    } catch (error) {
      console.error('Failed to play audio:', error);
      setIsPlaying(false);
      stopMouthAnimation();
    }
  };

  const stopCurrentAudio = () => {
    // Stop AudioContext source
    if (audioSourceRef.current) {
      try { audioSourceRef.current.stop(); } catch {}
      audioSourceRef.current = null;
    }
    // Stop HTMLAudio fallback
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
    stopMouthAnimation();
  };

  const toggleMute = () => {
    const willMute = !isMuted;
    setIsMuted(willMute);
    if (willMute) {
      stopCurrentAudio();
    }
  };

  useEffect(() => {
    return () => {
      if (mouthIntervalRef.current) {
        clearInterval(mouthIntervalRef.current);
      }
    };
  }, []);

  const getBossName = (bossId: string) => {
    switch (bossId) {
      case 'pushy': return t('boss.pushy.name');
      case 'neutral': return t('boss.neutral.name');
      case 'supportive': return t('boss.supportive.name');
      default: return boss.name;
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
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 overflow-hidden">
      <div className="bg-white/10 px-6 py-4 border-b border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16">
              <img
                src={bossImage}
                alt={boss.name}
                className={`w-full h-full object-contain transition-all duration-100 ${isPlaying ? 'scale-110' : ''}`}
              />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg">{getBossName(boss.id)}</h3>
              <div className="flex items-center gap-2">
                <span className="text-purple-200 text-sm">{t('chat.difficulty')}:</span>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  boss.difficulty === 'Easy' ? 'bg-green-400 text-green-900' :
                  boss.difficulty === 'Medium' ? 'bg-yellow-400 text-yellow-900' :
                  'bg-red-400 text-red-900'
                }`}>
                  {getDifficultyText(boss.difficulty)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleMute}
              className={`px-3 py-2 rounded-lg transition-all ${
                isMuted 
                  ? 'bg-red-500/50 text-red-200' 
                  : 'bg-green-500/50 text-green-200'
              }`}
              title={isMuted ? '取消静音' : '静音'}
            >
              {isMuted ? '🔇 静音中' : '🔊 声音开'}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowVoiceSelector(!showVoiceSelector)}
                className="text-purple-200 hover:text-white text-sm flex items-center gap-1"
              >
                🎤 {(voices || []).find(v => v.id === selectedVoice)?.name || '选择音色'}
              </button>
              {showVoiceSelector && (
                <div className="absolute right-0 top-full mt-2 bg-gray-800 rounded-lg shadow-xl p-2 z-50 max-h-60 overflow-y-auto w-64">
                  {(voices || []).map(voice => (
                    <button
                      key={voice.id}
                      onClick={() => {
                        setSelectedVoice(voice.id);
                        setShowVoiceSelector(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded text-sm ${
                        selectedVoice === voice.id ? 'bg-purple-600 text-white' : 'text-gray-200 hover:bg-gray-700'
                      }`}
                    >
                      <div className="font-medium">{voice.name}</div>
                      <div className="text-xs text-gray-400">{voice.description}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-purple-200 text-sm">{t('chat.round')}</div>
              <div className="text-white font-bold text-2xl">
                {currentRound}/5
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 px-6 py-4 border-b border-white/10">
        <div className="text-center">
          <div className="text-green-300 text-sm mb-1">{t('chat.currentOffer')}</div>
          <div className="text-white font-bold text-4xl">
            {currentOffer ? `¥${currentOffer.toLocaleString()}` : '待定'}
          </div>
          <div className="text-purple-200 text-xs mt-1">
            {currentOffer ? t('chat.annualTotalCompensation') : '了解背景后报价'}
          </div>
        </div>
      </div>

      <div className="h-96 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-purple-200 py-8">
            <div className="text-4xl mb-4">💬</div>
            <p>{t('chat.negotiationBeginning')}</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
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
                    <img
                      src={boss.image}
                      alt={boss.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}
                <div>
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <div className={`flex items-center gap-2 mt-1 ${
                    message.role === 'user' ? 'text-purple-200' : 'text-purple-300'
                  }`}>
                    <span className="text-xs">
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                    {message.role === 'boss' && (
                      <button
                        onClick={() => playMessage(message.content)}
                        disabled={isPlaying || isMuted}
                        className="text-xs hover:text-white disabled:opacity-50"
                        title="播放语音"
                      >
                        🔊
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/20 border border-white/10 px-4 py-3 rounded-2xl">
              <div className="flex items-center gap-2">
                <div className="w-12 h-12">
                  <img
                    src={boss.imageSpeaking || boss.image}
                    alt={boss.name}
                    className="w-full h-full object-contain animate-pulse"
                  />
                </div>
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="px-6 py-4 border-t border-white/20">
        {isDemoMode ? (
          <div className="text-center py-4">
            <p className="text-purple-200 mb-3">这是预设的演示对话</p>
            <button
              onClick={() => onSendMessage('')}
              className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition"
            >
              结束演示，查看结果
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-3">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isLoading}
                className={`px-4 py-3 rounded-xl transition-all ${
                  isRecording 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : 'bg-white/20 text-white hover:bg-white/30'
                } disabled:opacity-50`}
                title={isRecording ? '停止录音' : '语音输入'}
              >
                {isRecording ? '⏹️' : '🎤'}
              </button>
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('chat.typeMessage')}
                disabled={isLoading}
                rows={2}
                className="flex-1 px-4 py-3 rounded-xl bg-white/90 text-gray-800 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-200 disabled:cursor-not-allowed"
              />
              <button
                onClick={handleSend}
                disabled={!inputMessage.trim() || isLoading}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  inputMessage.trim() && !isLoading
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg'
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                }`}
              >
                {t('common.send')}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-purple-200">
              <span>{t('chat.pressEnter')}</span>
              <span>{t('chat.maxRounds')}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
