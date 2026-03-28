import type {
  BossType,
  MarketData as BackendMarketData,
  NegotiationSession,
  AnalysisResult,
  Message,
} from './types';

// Frontend-specific MarketData interface that matches what the components expect
interface FrontendMarketData {
  salaryRange: { min: number; max: number };
  median: number;
  trend: 'up' | 'down' | 'stable';
  totalCompensation: {
    base: number;
    bonus: number;
    equity: number;
  };
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5174/api';

// Salary Data API
export async function getMarketData(role: string, location: string): Promise<FrontendMarketData> {
  const response = await fetch(`${API_BASE}/salary/market/${encodeURIComponent(role)}/${encodeURIComponent(location)}`);
  if (!response.ok) throw new Error('Failed to fetch market data');
  const data = await response.json();

  // Transform backend response to match frontend MarketData interface
  return {
    salaryRange: {
      min: data.ranges.baseSalary.min,
      max: data.ranges.baseSalary.max
    },
    median: data.ranges.baseSalary.median,
    trend: data.marketTrend,
    totalCompensation: {
      base: data.ranges.baseSalary.median,
      bonus: data.ranges.bonus.median,
      equity: data.ranges.equity.median
    }
  };
}

export async function getMarketInsights(
  role: string,
  location: string,
  industry: string,
  education: string
): Promise<string[] | null> {
  try {
    const params = new URLSearchParams({ role, location, industry, education });
    const response = await fetch(`${API_BASE}/salary/insights?${params}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.insights || null;
  } catch {
    return null;
  }
}

// Negotiation API
export async function startNegotiation(params: {
  bossType: BossType;
  role: string;
  location: string;
}): Promise<NegotiationSession> {
  const response = await fetch(`${API_BASE}/negotiation/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!response.ok) throw new Error('Failed to start negotiation');
  const data = await response.json();

  // Transform backend response to match frontend NegotiationSession interface
  return {
    sessionId: data.sessionId,
    bossType: params.bossType,
    targetRole: params.role,
    targetLocation: params.location,
    initialOffer: data.offer,
    currentOffer: data.offer,
    marketRange: {
      min: data.marketRange.min,
      max: data.marketRange.max,
      median: data.marketRange.median
    },
    rounds: data.round,
    maxRounds: data.maxRounds,
    messages: [{
      id: '1',
      role: 'boss' as const,
      content: data.message,
      timestamp: new Date()
    }],
    status: 'active',
    startTime: new Date()
  };
}

export async function sendMessage(sessionId: string, message: string): Promise<{
  response: { content: string; timestamp: string };
  coachNote?: string;
  tactics?: string[];
  concluded?: boolean;
  offer?: number;
  round?: number;
  analysis?: any;
  internalBudget?: number;
  performanceScore?: number;
}> {
  const response = await fetch(`${API_BASE}/negotiation/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message }),
  });
  if (!response.ok) throw new Error('Failed to send message');
  const data = await response.json();
  
  return {
    response: {
      content: data.message,
      timestamp: new Date().toISOString()
    },
    coachNote: data.coachNote,
    tactics: data.tactics,
    concluded: data.concluded,
    offer: data.offer,
    round: data.round,
    analysis: data.analysis,
    internalBudget: data.internalBudget,
    performanceScore: data.performanceScore
  };
}

export async function getAnalysis(sessionId: string): Promise<AnalysisResult> {
  const response = await fetch(`${API_BASE}/negotiation/analysis/${sessionId}`);
  if (!response.ok) throw new Error('Failed to get analysis');
  return response.json();
}

// Voice API
export interface VoiceOption {
  id: string;
  name: string;
  description: string;
  gender: 'male' | 'female';
}

export async function getAvailableVoices(): Promise<VoiceOption[]> {
  const response = await fetch(`${API_BASE}/negotiation/voices`);
  if (!response.ok) throw new Error('Failed to get voices');
  const data = await response.json();
  return Array.isArray(data) ? data : data.voices || [];
}

export async function getDefaultVoice(bossType: string): Promise<VoiceOption> {
  const response = await fetch(`${API_BASE}/negotiation/voices/${bossType}`);
  if (!response.ok) throw new Error('Failed to get default voice');
  return response.json();
}

export async function synthesizeSpeech(text: string, voiceId?: string): Promise<ArrayBuffer> {
  const response = await fetch(`${API_BASE}/negotiation/synthesize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voiceId }),
  });
  if (!response.ok) throw new Error('Failed to synthesize speech');
  const data = await response.json();
  if (!data.success || !data.audioHex) throw new Error(data.error || 'No audio data');
  // 将 hex 字符串转换为 ArrayBuffer
  const hex: string = data.audioHex;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes.buffer;
}
