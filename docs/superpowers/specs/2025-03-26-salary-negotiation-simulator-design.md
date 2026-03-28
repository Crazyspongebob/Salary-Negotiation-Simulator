# Salary Negotiation Simulator - Design Specification

**Date:** 2025-03-26
**Project:** AI-Powered Salary Negotiation Simulator for Hackathon
**Target:** Entry-level job seekers (0-2 years experience)

---

## Executive Summary

An AI-powered simulator where entry-level job seekers practice salary negotiations with AI recruiters of different personalities (pushy, neutral, supportive), receiving real-time tactical feedback and market-based insights. The tool addresses the critical pain point that students lose $5-10K/year by not negotiating salary offers.

**Elevator Pitch:** "Practice with AI bosses—from pushy to empathetic—and get instant feedback on your negotiation tactics before your real offer."

---

## Problem Statement

### User Pain Points
- **Salary negotiation anxiety**: 60%+ of entry-level candidates accept first offers
- **Information asymmetry**: Don't know market rates or negotiation tactics
- **Lack of practice**: First real negotiation is with actual offer (high stakes)
- **Cultural discomfort**: "谈薪羞耻" - discomfort discussing money in Chinese culture
- **Financial impact**: Students lose $5-10K/year in starting salary

### Market Context
- 12.22 million graduates in 2025 (China)
- Average starting salary: 6,199 RMB/month (~$85K/year in tech)
- Only 13.5% resume pass rate for non-elite university students
- 52.33% believe employment situation is "severe"

---

## Solution Overview

### Core Value Proposition
Safe, judgment-free environment to practice high-stakes salary negotiations with AI recruiters that simulate real personality types, providing instant coaching based on market data and proven negotiation tactics.

### Differentiation
- **Personality-based bosses**: Not generic AI, but distinct recruiter personalities
- **Real-time tactical coaching**: In-the-moment feedback, not just post-game analysis
- **Market-backed insights**: Salary data integrated into negotiation flow
- **Visual learning**: Charts and graphs make negotiation concepts concrete

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Chat Panel  │  │ Visual Aids │  │ Live Coach Panel    │  │
│  │ (Messages)  │  │ (Charts)    │  │ (Tactics/Feedback)  │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP/WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend API (Node.js)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Negotiation │  │ Salary Data │  │ Session Management  │  │
│  │ Controller  │  │ Service     │  │                     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      AI Layer (LLM API)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Boss Agent  │  │ Coach Agent │  │ Analyzer Agent      │  │
│  │ (Roleplay)  │  │ (Feedback)  │  │ (Evaluation)        │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Negotiation Engine (Backend)
**Purpose:** Orchestrate the conversation flow between user and AI boss

**Responsibilities:**
- Maintain conversation state and history
- Determine turn-taking and round limits
- Track negotiation score and progress
- Handle win/lose/draw conditions
- Manage boss personality state

**Key Functions:**
```javascript
- startSession(role, location, bossType)
- processMessage(sessionId, userMessage)
- getAnalysis(sessionId)
- endSession(sessionId)
```

### 2. Boss Personality Module (AI)
**Purpose:** Simulate different recruiter personalities with authentic responses

**Personalities:**

| Personality | Description | Key Traits | Tactics |
|-------------|-------------|------------|---------|
| **The Pushy Boss** | Aggressive, budget-focused recruiter | Dominant, time-pressured, "take it or leave it" | "That's all we have", "I have other candidates", "We need to move fast" |
| **The Neutral HR** | Professional, policy-bound | Calm, bureaucratic, range-focused | "Our range is $85-95K", "Let me check with compensation", "I'll document this" |
| **The Supportive Manager** | Empathetic, growth-oriented | Warm, collaborative, future-focused | "I want to make this work", "Let's find a solution", "I can advocate for you" |

**AI Implementation:**
- System prompt defines personality, constraints, and response style
- Context window includes: conversation history, market data, user profile
- Temperature: 0.7 (consistent personality with some variation)

### 3. Real-Time Coach (AI + Frontend)
**Purpose:** Analyze user's negotiation tactics and provide actionable feedback

**Analysis Dimensions:**
- **Tactic Recognition**: Identify which techniques user employed
- **Missed Opportunities**: Suggest tactics user didn't use
- **Strengths/Weaknesses**: Pattern recognition across conversation
- **Market Alignment**: Compare asks against market data

**Tactic Library (10+ techniques):**
1. **Anchoring**: Set reference point early with market data
2. **Silence**: Strategic pause after offer
3. **Justification**: Provide reasoning for ask
4. **Alternatives**: Offer non-monetary trade-offs
5. **Appreciation**: Thank then pivot
6. **Precision**: Specific numbers signal research
7. **Collaboration**: "How can we make this work?"
8. **Timeline**: "How soon can we revisit?"
9. **Total Comp**: Look beyond base salary
10. **Walk-Away**: Know when to decline

**Feedback Delivery:**
- **In-the-moment**: 💡 Live coach panel with tactical suggestions
- **Post-round**: Summary after each exchange
- **End-of-game**: Comprehensive analysis with score

### 4. Salary Intelligence Service (Data)
**Purpose:** Provide market-based salary data for negotiations

**Data Structure:**
```javascript
{
  role: "Software Engineer",
  location: "Beijing",
  level: "entry",
  ranges: {
    baseSalary: { min: 180000, max: 320000, median: 250000 },
    bonus: { min: 10000, max: 50000 },
    equity: { min: 0, max: 100000 }
  },
  negotiationDifficulty: "medium",
  marketTrend: "up", // "up", "stable", "down"
  keyFactors: ["AI skills", "Python", "Cloud experience"]
}
```

**Demo Data Strategy:**
- Static JSON file with 20+ role/location combinations
- Realistic numbers based on 2025 market research
- Includes: tech roles, product, design, data science

### 5. Visualization Dashboard (Frontend)
**Purpose:** Make negotiation concepts concrete through visual learning

**Components:**
- **Salary Bar Chart**: Offer vs Market Range comparison
- **Negotiation Timeline**: Show offers across rounds
- **Tactics Radar Chart**: Show which tactics used vs recommended
- **Score Breakdown**: Final score with component analysis

---

## Data Models

### Negotiation Session
```typescript
interface NegotiationSession {
  sessionId: string;
  userId: string;
  bossType: 'pushy' | 'neutral' | 'supportive';
  targetRole: string;
  targetLocation: string;
  initialOffer: number;
  currentOffer: number;
  finalOffer?: number;
  marketRange: {
    min: number;
    max: number;
    median: number;
  };
  rounds: number;
  maxRounds: number;
  messages: Message[];
  status: 'active' | 'completed' | 'abandoned';
  startTime: Date;
  endTime?: Date;
}

interface Message {
  id: string;
  role: 'user' | 'boss' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    tactic?: string;
    sentiment?: 'positive' | 'neutral' | 'negative';
    coachNote?: string;
  };
}
```

### Analysis Result
```typescript
interface AnalysisResult {
  sessionId: string;
  tacticsUsed: string[];
  missedOpportunities: string[];
  strengths: string[];
  weaknesses: string[];
  scores: {
    preparation: number;      // 0-100
    execution: number;         // 0-100
    marketAwareness: number;   // 0-100
    total: number;             // 0-100
  };
  moneyLeftOnTable: number;    // Calculated vs optimal
  improvementSuggestions: string[];
  bossPersonalityAnalysis: string;
}
```

---

## User Flow

### 1. Landing Page
```
┌─────────────────────────────────────────────┐
│  💰 Salary Negotiation Simulator           │
│                                             │
│  Practice negotiating with AI recruiters    │
│  before your real offer. Don't leave $      │
│  thousands on the table.                    │
│                                             │
│  [Start Practicing]                         │
└─────────────────────────────────────────────┘
```

### 2. Setup Screen
```
Select your target role: [Software Engineer ▼]
Select location: [Beijing ▼]
Select boss type:
  ◉ The Pushy Boss (Hard) - Budget-focused, aggressive
  ○ The Neutral HR (Medium) - Professional, policy-bound
  ○ The Supportive Manager (Easy) - Empathetic, collaborative

[Start Negotiation]
```

### 3. Pre-Negotiation Brief
```
┌─────────────────────────────────────────────┐
│  Market Brief: Software Engineer - Beijing  │
│                                             │
│  Salary Range: ¥180K - ¥320K               │
│  Market Median: ¥250K                       │
│  Trend: ↗️ High demand for AI skills        │
│                                             │
│  Tips for The Pushy Boss:                  │
│  • Anchor with market data early           │
│  • Don't be intimidated by urgency          │
│  • Use specific numbers to show research    │
│                                             │
│  [Ready to Negotiate]                       │
└─────────────────────────────────────────────┘
```

### 4. Negotiation Phase (Main Interface)
```
┌────────────────────────────────────────────────────────────────┐
│  💬 Negotiation Chat                       📊 Market Data     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 👔 Boss: We're excited to offer you $220K for this      │  │
│  │    Software Engineer role. We need to move fast - this  │  │
│  │    offer is valid for 24 hours.                         │  │
│  │                                                          │  │
│  │ [Your Response]                    [Send]               │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  💡 Live Coach:                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ ⚠️ You should anchor with market data first!             │  │
│  │    Try: "I've researched the market and..."             │  │
│  │                                                          │  │
│  │ 📈 Current: $220K | Market: $250K median               │  │
│  │    You're $30K below market - there's room to ask!      │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

### 5. Post-Negotiation Analysis
```
┌────────────────────────────────────────────────────────────────┐
│  🎯 Negotiation Complete!                                      │
│                                                                 │
│  Final Offer: $235,000                         Score: 72/100  │
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  📊 Market Comparison                                  │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ Market Range: $180K ━━━━━━━━━━━━━━━━━━ $320K    │   │   │
│  │  │ Your Offer:    $180K ━━━━━━━━━━━━━━━━━━ $235K    │   │   │
│  │  │ Market Median: $250K ●                          │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │                                                          │   │
│  │  You left $15,000 on the table compared to market.      │   │
│  └────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ✅ Tactics You Used:                                          │
│  • Anchoring (with market data)                                │
│  • Justification (explained your value)                        │
│  • Precision (specific ask amount)                             │
│                                                                 │
│  ❌ Missed Opportunities:                                      │
│  • Total compensation (bonus, equity)                          │
│  • Alternatives (signing bonus, vacation)                     │
│  • Timeline (asked about future reviews)                      │
│                                                                 │
│  💡 Improvement Suggestions:                                   │
│  1. Ask about bonus structure before accepting                │
│  2. Consider non-monetary benefits (remote work, equity)      │
│  3. Practice the "silence" tactic after their offer           │
│                                                                 │
│  [Try Again] [View Full Report] [Share Results]               │
└────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (React + App Router)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **AI Integration**: Vercel AI SDK
- **State Management**: React Context + useState

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **LLM Provider**: Anthropic Claude 3.5 Sonnet (best for tools/personality)
- **Fallback**: OpenAI GPT-4o-mini

### Data
- **Salary Database**: JSON file (hackathon-friendly)
- **Session Storage**: In-memory (Redis for production)

### Deployment
- **Frontend**: Vercel
- **Backend**: Railway or Render
- **Demo Strategy**: Local with backup video

---

## Error Handling & Edge Cases

| Scenario | Handling Strategy |
|----------|------------------|
| **API rate limits** | Fallback to pre-written boss responses from template |
| **AI timeout (>5s)** | Show "Boss is thinking..." animation, use cached response |
| **Invalid user input** | Coach: "Try rephrasing that more professionally" |
| **User accepts immediately** | Coach warning: "Are you sure? Market data suggests room for more" |
| **User asks unrealistic amount** | Boss: "That's way outside our range" + Coach explains market reality |
| **Connection lost** | Save session state, offer to resume or restart |
| **Demo crash** | Pre-recorded video as backup |

---

## Testing Strategy

### Unit Tests
- Negotiation engine state transitions
- Salary data lookups
- Score calculation logic
- Tactic recognition patterns

### Integration Tests
- End-to-end conversation flow
- AI boss response generation
- Coach analysis accuracy
- Frontend-backend communication

### Demo Validation
- **Happy Path**: Complete negotiation in under 3 minutes
- **Edge Cases**: Immediate acceptance, unrealistic asks
- **Visuals**: All charts render correctly
- **Performance**: AI responses under 5 seconds

### Demo Scenarios
1. **Easy Boss (Supportive)**: Demonstrate full coaching value with positive outcome
2. **Medium Boss (Neutral)**: Show realistic negotiation with mixed results
3. **Hard Boss (Pushy)**: Highlight challenge and coaching importance

---

## Success Metrics

### Hackathon Judging Alignment

| Criterion | How We Maximize |
|-----------|-----------------|
| **Innovation (35%)** | Personality-based AI bosses, real-time tactical coaching, visual learning approach |
| **Technical Feasibility (25%)** | Working demo with live AI, clean architecture, error handling |
| **Business Value (20%)** | Clear pain point with data (lose $5-10K/year), large addressable market |
| **Presentation (20%)** | Compelling story, interactive demo, visual dashboards |

### Demo KPIs
- Complete negotiation flow in under 3 minutes
- All AI responses under 5 seconds
- Visual feedback on every user action
- Clear before/after comparison

---

## Implementation Phases

### Phase 1: Core Foundation (4-5 hours)
- Project scaffolding (Next.js + Express)
- Basic chat UI
- Salary data JSON
- Single boss personality (supportive)
- Basic AI integration

### Phase 2: Multi-Boss System (3-4 hours)
- Add 2 more personalities (pushy, neutral)
- Personality-specific system prompts
- Boss selection UI

### Phase 3: Coach & Analytics (3-4 hours)
- Real-time coach panel
- Tactic recognition logic
- Post-game analysis
- Score calculation

### Phase 4: Visualizations (2-3 hours)
- Salary comparison charts
- Tactics radar chart
- Negotiation timeline
- Score breakdown

### Phase 5: Polish & Demo Prep (2-3 hours)
- UI polish and animations
- Demo script
- Pre-recorded backup video
- Error handling

**Total: 14-19 hours** (feasible for 24-48 hour hackathon)

---

## Open Questions & Decisions Needed

1. **Voice vs Text**: Text selected for hackathon feasibility
2. **Data Source**: JSON with 20+ role/location combinations
3. **LLM Provider**: Claude 3.5 Sonnet (best for personality), fallback to GPT-4o-mini
4. **Deployment**: Local demo with Vercel backup

---

## Next Steps

1. ✅ Design approved
2. ⏳ Create detailed implementation plan (task breakdown)
3. ⏳ Begin development with Phase 1
4. ⏳ Iterate based on testing
5. ⏳ Final demo preparation

---

**Document Version:** 1.0
**Last Updated:** 2025-03-26
**Status:** Ready for Implementation Planning
