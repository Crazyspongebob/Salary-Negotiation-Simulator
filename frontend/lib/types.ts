export type BossType = 'pushy' | 'neutral' | 'supportive';

export interface Role {
  id: string;
  name: string;
  category: string;
}

export interface Location {
  id: string;
  name: string;
  country: string;
}

export interface SalaryRange {
  min: number;
  max: number;
  median: number;
}

export interface MarketData {
  role: string;
  location: string;
  level: 'entry' | 'mid';
  ranges: {
    baseSalary: SalaryRange;
    bonus: SalaryRange;
    equity: SalaryRange;
  };
  negotiationDifficulty: 'low' | 'medium' | 'high';
  marketTrend: 'up' | 'stable' | 'down';
  keyFactors: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'boss';
  content: string;
  timestamp: Date;
  metadata?: {
    tactic?: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
    coachNote?: string;
  };
}

export interface NegotiationSession {
  sessionId: string;
  bossType: BossType;
  targetRole: string;
  targetLocation: string;
  initialOffer: number;
  currentOffer: number;
  finalOffer?: number;
  marketRange: SalaryRange;
  rounds: number;
  maxRounds: number;
  messages: Message[];
  status: 'active' | 'completed' | 'abandoned';
  startTime: Date;
  endTime?: Date;
}

export interface TacticsUsed {
  name: string;
  used: boolean;
  effectiveness?: number;
}

export interface CoachFeedback {
  round: number;
  userMessage: string;
  bossResponse: string;
  feedback: string;
}

export interface AnalysisResult {
  sessionId: string;
  tacticsUsed: string[];
  missedOpportunities: string[];
  strengths: string[];
  weaknesses: string[];
  scores: {
    preparation: number;
    execution: number;
    marketAwareness: number;
    total: number;
  };
  moneyLeftOnTable: number;
  improvementSuggestions: string[];
  bossPersonalityAnalysis: string;
  detailedAnalysis?: string;
  coachFeedbacks?: CoachFeedback[];
  recommendedScript?: string;
}
