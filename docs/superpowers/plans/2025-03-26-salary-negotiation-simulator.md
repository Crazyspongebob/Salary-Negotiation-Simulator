# Salary Negotiation Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an AI-powered salary negotiation simulator where entry-level job seekers practice negotiating with AI recruiters of different personalities, receiving real-time tactical feedback and market-based insights.

**Architecture:** Next.js frontend with Express backend, Claude 3.5 Sonnet for AI boss/coach agents, JSON-based salary data, Recharts for visualizations.

**Tech Stack:** Next.js 14, Tailwind CSS, Express.js, Anthropic Claude API, Recharts, Vercel AI SDK

---

## Project Structure Overview

```
salary-negotiation-simulator/
├── frontend/                    # Next.js app
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── negotiate/
│   │   │   └── page.tsx        # Main negotiation UI
│   │   ├── analysis/
│   │   │   └── page.tsx        # Post-game analysis
│   │   └── layout.tsx          # Root layout
│   ├── components/
│   │   ├── ChatPanel.tsx       # Chat interface
│   │   ├── BossSelector.tsx    # Boss type selection
│   │   ├── MarketBrief.tsx     # Pre-negotiation brief
│   │   ├── CoachPanel.tsx      # Live coaching panel
│   │   ├── SalaryChart.tsx     # Market comparison chart
│   │   └── TacticsRadar.tsx    # Tactics visualization
│   ├── lib/
│   │   ├── api.ts              # API client
│   │   └── types.ts            # TypeScript types
│   └── package.json
│
├── backend/
│   ├── server.js               # Express server
│   ├── routes/
│   │   ├── negotiation.js      # Negotiation endpoints
│   │   └── salary.js           # Salary data endpoints
│   ├── services/
│   │   ├── bossAgent.js        # AI boss personality
│   │   ├── coachAgent.js       # AI coach analyzer
│   │   └── salaryService.js    # Salary data service
│   ├── data/
│   │   └── salary-data.json    # Market salary data
│   └── package.json
│
└── README.md
```

---

## Task 1: Initialize Frontend Project (Next.js)

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/next.config.js`
- Create: `frontend/tailwind.config.ts`
- Create: `frontend/app/layout.tsx`
- Create: `frontend/app/page.tsx`

- [ ] **Step 1: Create frontend package.json**

```json
{
  "name": "salary-negotiator-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.1.0",
    "react": "^18",
    "react-dom": "^18",
    "ai": "^3.0.0",
    "@anthropic-ai/sdk": "^0.20.0",
    "recharts": "^2.12.0",
    "clsx": "^2.1.0",
    "lucide-react": "^0.344.0"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.0.1",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "eslint": "^8",
    "eslint-config-next": "14.1.0"
  }
}
```

- [ ] **Step 2: Create Next.js config**

```javascript
// frontend/next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3001/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
```

- [ ] **Step 3: Create Tailwind config**

```typescript
// frontend/tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Create root layout**

```typescript
// frontend/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Salary Negotiation Simulator | Practice with AI Recruiters',
  description: 'Practice salary negotiations with AI bosses before your real offer. Don\'t leave thousands on the table.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  )
}
```

- [ ] **Step 5: Create global CSS**

```css
/* frontend/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gray-50 text-gray-900;
  }
}

@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium;
  }

  .btn-secondary {
    @apply px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium;
  }

  .card {
    @apply bg-white rounded-xl shadow-sm border border-gray-200 p-6;
  }
}
```

- [ ] **Step 6: Create landing page**

```typescript
// frontend/app/page.tsx
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="text-6xl mb-4">💰</div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Salary Negotiation Simulator
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Practice negotiating with AI recruiters before your real offer.
            <br />
            Don't leave <span className="text-primary-600 font-semibold">$5,000-$10,000</span> on the table.
          </p>
          <Link href="/negotiate" className="btn-primary text-lg px-8 py-3">
            Start Practicing →
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="card text-center">
            <div className="text-4xl mb-3">🎭</div>
            <h3 className="text-lg font-semibold mb-2">3 AI Boss Personalities</h3>
            <p className="text-gray-600">Practice with pushy, neutral, or supportive recruiters</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-3">🎯</div>
            <h3 className="text-lg font-semibold mb-2">Real-Time Coaching</h3>
            <p className="text-gray-600">Get instant tactical feedback as you negotiate</p>
          </div>
          <div className="card text-center">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-lg font-semibold mb-2">Market Data Insights</h3>
            <p className="text-gray-600">Back your asks with real salary benchmarks</p>
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 7: Install dependencies and verify**

```bash
cd frontend
npm install
npm run dev
```

Expected: Dev server starts on http://localhost:3000

- [ ] **Step 8: Commit**

```bash
git add frontend/
git commit -m "feat: initialize Next.js frontend with landing page"
```

---

## Task 2: Initialize Backend Project (Express)

**Files:**
- Create: `backend/package.json`
- Create: `backend/server.js`
- Create: `backend/.env.example`

- [ ] **Step 1: Create backend package.json**

```json
{
  "name": "salary-negotiator-backend",
  "version": "1.0.0",
  "description": "Backend API for Salary Negotiation Simulator",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.4.1",
    "@anthropic-ai/sdk": "^0.20.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.3"
  }
}
```

- [ ] **Step 2: Create Express server**

```javascript
// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/negotiation', require('./routes/negotiation'));
app.use('/api/salary', require('./routes/salary'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

- [ ] **Step 3: Create .env.example**

```bash
# backend/.env.example
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=3001
NODE_ENV=development
```

- [ ] **Step 4: Create route placeholders**

```javascript
// backend/routes/negotiation.js
const express = require('express');
const router = express.Router();

router.post('/start', async (req, res) => {
  res.json({ message: 'Negotiation start endpoint - to be implemented' });
});

router.post('/message', async (req, res) => {
  res.json({ message: 'Message endpoint - to be implemented' });
});

router.get('/analysis/:sessionId', async (req, res) => {
  res.json({ message: 'Analysis endpoint - to be implemented' });
});

module.exports = router;
```

```javascript
// backend/routes/salary.js
const express = require('express');
const router = express.Router();

router.get('/market/:role/:location', async (req, res) => {
  res.json({ message: 'Salary data endpoint - to be implemented' });
});

module.exports = router;
```

- [ ] **Step 5: Install dependencies and test**

```bash
cd backend
npm install
node server.js
```

Expected: Server starts on http://localhost:3001

Test health check:
```bash
curl http://localhost:3001/health
```

Expected: `{"status":"ok","timestamp":"..."}`

- [ ] **Step 6: Commit**

```bash
git add backend/
git commit -m "feat: initialize Express backend with route placeholders"
```

---

## Task 3: Create TypeScript Types and API Client

**Files:**
- Create: `frontend/lib/types.ts`
- Create: `frontend/lib/api.ts`

- [ ] **Step 1: Create TypeScript types**

```typescript
// frontend/lib/types.ts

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
  role: 'user' | 'boss' | 'system';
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
}
```

- [ ] **Step 2: Create API client**

```typescript
// frontend/lib/api.ts

import type {
  BossType,
  MarketData,
  NegotiationSession,
  AnalysisResult,
  Message,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Salary Data API
export async function getMarketData(role: string, location: string): Promise<MarketData> {
  const response = await fetch(`${API_BASE}/salary/market/${encodeURIComponent(role)}/${encodeURIComponent(location)}`);
  if (!response.ok) throw new Error('Failed to fetch market data');
  return response.json();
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
  return response.json();
}

export async function sendMessage(sessionId: string, message: string): Promise<{
  response: Message;
  coachNote?: string;
  tactics?: string[];
}> {
  const response = await fetch(`${API_BASE}/negotiation/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, message }),
  });
  if (!response.ok) throw new Error('Failed to send message');
  return response.json();
}

export async function getAnalysis(sessionId: string): Promise<AnalysisResult> {
  const response = await fetch(`${API_BASE}/negotiation/analysis/${sessionId}`);
  if (!response.ok) throw new Error('Failed to get analysis');
  return response.json();
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/lib/
git commit -m "feat: add TypeScript types and API client"
```

---

## Task 4: Create Salary Data Service

**Files:**
- Create: `backend/data/salary-data.json`
- Create: `backend/services/salaryService.js`

- [ ] **Step 1: Create salary data JSON**

```json
{
  "roles": [
    {
      "id": "software-engineer",
      "name": "Software Engineer",
      "locations": {
        "beijing": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 180000, "max": 320000, "median": 250000 },
            "bonus": { "min": 10000, "max": 50000, "median": 25000 },
            "equity": { "min": 0, "max": 100000, "median": 30000 }
          },
          "negotiationDifficulty": "medium",
          "marketTrend": "up",
          "keyFactors": ["AI skills", "Python", "Cloud experience", "System design"]
        },
        "shanghai": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 190000, "max": 340000, "median": 260000 },
            "bonus": { "min": 12000, "max": 55000, "median": 28000 },
            "equity": { "min": 0, "max": 110000, "median": 35000 }
          },
          "negotiationDifficulty": "medium",
          "marketTrend": "up",
          "keyFactors": ["AI skills", "Python", "Cloud experience"]
        },
        "shenzhen": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 175000, "max": 310000, "median": 245000 },
            "bonus": { "min": 10000, "max": 48000, "median": 24000 },
            "equity": { "min": 0, "max": 95000, "median": 28000 }
          },
          "negotiationDifficulty": "medium",
          "marketTrend": "up",
          "keyFactors": ["AI skills", "Web development", "Mobile apps"]
        }
      }
    },
    {
      "id": "product-manager",
      "name": "Product Manager",
      "locations": {
        "beijing": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 160000, "max": 280000, "median": 220000 },
            "bonus": { "min": 15000, "max": 60000, "median": 35000 },
            "equity": { "min": 0, "max": 120000, "median": 40000 }
          },
          "negotiationDifficulty": "high",
          "marketTrend": "stable",
          "keyFactors": ["Data analysis", "User research", "Technical background"]
        }
      }
    },
    {
      "id": "data-scientist",
      "name": "Data Scientist",
      "locations": {
        "beijing": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 200000, "max": 350000, "median": 275000 },
            "bonus": { "min": 12000, "max": 50000, "median": 30000 },
            "equity": { "min": 0, "max": 90000, "median": 35000 }
          },
          "negotiationDifficulty": "low",
          "marketTrend": "up",
          "keyFactors": ["Machine learning", "Python", "SQL", "Statistics"]
        }
      }
    },
    {
      "id": "ui-designer",
      "name": "UI/UX Designer",
      "locations": {
        "beijing": {
          "level": "entry",
          "ranges": {
            "baseSalary": { "min": 140000, "max": 240000, "median": 190000 },
            "bonus": { "min": 8000, "max": 35000, "median": 20000 },
            "equity": { "min": 0, "max": 70000, "median": 25000 }
          },
          "negotiationDifficulty": "medium",
          "marketTrend": "stable",
          "keyFactors": ["Figma", "Design systems", "Prototyping"]
        }
      }
    }
  ],
  "bosses": {
    "pushy": {
      "name": "The Pushy Boss",
      "description": "Aggressive, budget-focused recruiter",
      "tactics": [
        "That's all we have in the budget",
        "I have other candidates waiting",
        "We need to move fast on this",
        "This is our final offer"
      ],
      "tips": [
        "Anchor with market data early",
        "Don't be intimidated by urgency",
        "Use specific numbers to show research",
        "Stay calm and professional"
      ]
    },
    "neutral": {
      "name": "The Neutral HR",
      "description": "Professional, policy-bound representative",
      "tactics": [
        "Our range is $X-Y",
        "Let me check with compensation",
        "I'll document this and get back to you",
        "This follows our standard bands"
      ],
      "tips": [
        "Ask about the full compensation structure",
        "Inquire about growth potential",
        "Request details on performance bonuses",
        "Be professional and data-driven"
      ]
    },
    "supportive": {
      "name": "The Supportive Manager",
      "description": "Empathetic, growth-oriented leader",
      "tactics": [
        "I want to make this work for you",
        "Let's find a solution together",
        "I can advocate for you with the team",
        "What would make you excited to join?"
      ],
      "tips": [
        "Build on the collaborative tone",
        "Share your career goals",
        "Ask about growth opportunities",
        "Be authentic and appreciative"
      ]
    }
  }
}
```

- [ ] **Step 2: Create salary service**

```javascript
// backend/services/salaryService.js
const salaryData = require('../data/salary-data.json');

class SalaryService {
  getMarketData(role, location) {
    const roleData = salaryData.roles.find(r =>
      r.id === role || r.name.toLowerCase() === role.toLowerCase()
    );

    if (!roleData) {
      throw new Error(`Role not found: ${role}`);
    }

    const locationData = roleData.locations[location.toLowerCase()];
    if (!locationData) {
      throw new Error(`Location not found for role: ${location}`);
    }

    return {
      role: roleData.name,
      location: location,
      ...locationData
    };
  }

  getAllRoles() {
    return salaryData.roles.map(r => ({
      id: r.id,
      name: r.name,
      locations: Object.keys(r.locations)
    }));
  }

  getBossInfo(bossType) {
    return salaryData.bosses[bossType] || salaryData.bosses.neutral;
  }

  generateInitialOffer(marketData, bossType) {
    const { baseSalary } = marketData.ranges;
    let multiplier;

    // Different bosses start at different points in range
    switch(bossType) {
      case 'pushy':
        multiplier = 0.75; // Start low
        break;
      case 'supportive':
        multiplier = 0.90; // Start higher
        break;
      default: // neutral
        multiplier = 0.82; // Below median
    }

    return Math.round(baseSalary.min + (baseSalary.max - baseSalary.min) * multiplier);
  }
}

module.exports = new SalaryService();
```

- [ ] **Step 3: Update salary route**

```javascript
// backend/routes/salary.js
const express = require('express');
const router = express.Router();
const salaryService = require('../services/salaryService');

// Get market data for a role and location
router.get('/market/:role/:location', (req, res) => {
  try {
    const { role, location } = req.params;
    const data = salaryService.getMarketData(role, location);
    res.json(data);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Get all available roles
router.get('/roles', (req, res) => {
  const roles = salaryService.getAllRoles();
  res.json(roles);
});

// Get boss information
router.get('/boss/:type', (req, res) => {
  const { type } = req.params;
  const bossInfo = salaryService.getBossInfo(type);
  res.json(bossInfo);
});

module.exports = router;
```

- [ ] **Step 4: Test salary endpoints**

```bash
# Test getting market data
curl http://localhost:3001/api/salary/market/software-engineer/beijing

# Test getting roles
curl http://localhost:3001/api/salary/roles

# Test boss info
curl http://localhost:3001/api/salary/boss/pushy
```

Expected: JSON responses with salary data

- [ ] **Step 5: Commit**

```bash
git add backend/data/ backend/services/ backend/routes/salary.js
git commit -m "feat: implement salary data service with market data"
```

---

## Task 5: Implement AI Boss Agent

**Files:**
- Create: `backend/services/bossAgent.js`

- [ ] **Step 1: Create boss agent service**

```javascript
// backend/services/bossAgent.js
const Anthropic = require('@anthropic-ai/sdk');
const salaryService = require('./salaryService');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const BOSS_PERSONALITIES = {
  pushy: {
    systemPrompt: `You are "The Pushy Boss" - an aggressive, budget-focused recruiter in a salary negotiation.

Your personality traits:
- Dominant and time-pressured
- Uses urgency tactics ("need to move fast", "other candidates waiting")
- Budget-constrained language ("that's all we have", "take it or leave it")
- Somewhat dismissive of counter-offers
- Professional but clearly in a rush

Your behavior:
- Start with a below-market offer
- Push back on any counter with budget constraints
- Use time pressure occasionally
- Can be moved but make the user work for it
- Never exceed the market range

Keep responses concise (2-3 sentences max). Stay in character throughout.`,
  },
  neutral: {
    systemPrompt: `You are "The Neutral HR" - a professional, policy-bound HR representative in a salary negotiation.

Your personality traits:
- Calm and bureaucratic
- Range-focused language ("our range is X-Y")
- Process-oriented ("let me check", "I'll document this")
- Professional and detached
- Follows standard company policies

Your behavior:
- Start in the middle of the range
- Reference company compensation bands
- Offer to check with compensation team
- Can be persuaded with data
- May need to "get approval" for larger asks

Keep responses concise (2-3 sentences max). Stay in character throughout.`,
  },
  supportive: {
    systemPrompt: `You are "The Supportive Manager" - an empathetic, growth-oriented hiring manager in a salary negotiation.

Your personality traits:
- Warm and collaborative
- Future-focused ("your growth here", "building together")
- Wants to make it work
- Advocate for the candidate
- May offer creative solutions

Your behavior:
- Start fairly (near median)
- Show enthusiasm about the candidate
- Offer creative alternatives (bonus, equity, growth)
- Genuinely wants candidate to join
- May go to bat for the right person

Keep responses concise (2-3 sentences max). Stay in character throughout.`,
  },
};

class BossAgent {
  constructor(bossType, marketData) {
    this.bossType = bossType;
    this.marketData = marketData;
    this.personality = BOSS_PERSONALITIES[bossType] || BOSS_PERSONALITIES.neutral;
    this.conversationHistory = [];
    this.currentOffer = salaryService.generateInitialOffer(marketData, bossType);
    this.maxOffer = marketData.ranges.baseSalary.max * 0.95; // Boss won't go quite to max
  }

  async generateInitialMessage() {
    const prompt = `You are starting a salary negotiation for a ${this.marketData.role} position in ${this.marketData.location}.

Market data:
- Range: $${(this.marketData.ranges.baseSalary.min/1000).toFixed(0)}K - $${(this.marketData.ranges.baseSalary.max/1000).toFixed(0)}K
- Median: $${(this.marketData.ranges.baseSalary.median/1000).toFixed(0)}K
- Market trend: ${this.marketData.marketTrend}

Your initial offer: $${(this.currentOffer/1000).toFixed(0)}K

Generate your opening message to the candidate. Be brief and start the negotiation naturally.`;

    const message = await this._callClaude(prompt);
    this.conversationHistory.push({
      role: 'assistant',
      content: message
    });

    return message;
  }

  async respondToCandidate(candidateMessage, round) {
    const context = this._buildContext();

    const prompt = `${context}

Round: ${round}/5

Candidate just said: "${candidateMessage}"

Your current offer on the table: $${(this.currentOffer/1000).toFixed(0)}K
Maximum you can go: $${(this.maxOffer/1000).toFixed(0)}K

Respond to the candidate. Consider:
1. Their ask and how it compares to your current offer
2. Your personality and typical tactics
3. Whether to move, hold firm, or close
4. If they accept or the round limit is reached, conclude professionally

Remember: Stay in character. Keep responses brief (2-3 sentences).`;

    const response = await this._callClaude(prompt);

    this.conversationHistory.push({
      role: 'user',
      content: candidateMessage
    });
    this.conversationHistory.push({
      role: 'assistant',
      content: response
    });

    // Check if boss made a new offer in response
    const newOffer = this._extractOfferAmount(response);
    if (newOffer && newOffer !== this.currentOffer && newOffer <= this.maxOffer) {
      this.currentOffer = newOffer;
    }

    return {
      message: response,
      newOffer: this.currentOffer,
      isConclusion: this._isConclusion(response)
    };
  }

  _buildContext() {
    const recentHistory = this.conversationHistory.slice(-6).map(msg =>
      `${msg.role === 'assistant' ? 'You' : 'Candidate'}: ${msg.content}`
    ).join('\n');

    return `Negotiation context:
${recentHistory || 'This is the opening message.'}

Market range: $${(this.marketData.ranges.baseSalary.min/1000).toFixed(0)}K - $${(this.marketData.ranges.baseSalary.max/1000).toFixed(0)}K`;
  }

  async _callClaude(prompt) {
    try {
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 200,
        temperature: 0.7,
        system: this.personality.systemPrompt,
        messages: [
          ...this.conversationHistory.slice(-4),
          { role: 'user', content: prompt }
        ]
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Claude API error:', error);
      // Fallback responses
      const fallbacks = {
        pushy: "Look, I've been clear about our budget constraints. We need to move forward.",
        neutral: "I understand your position. Let me document this and discuss with the compensation team.",
        supportive: "I appreciate you sharing that. Let's see if we can find a solution that works for both of us."
      };
      return fallbacks[this.bossType] || fallbacks.neutral;
    }
  }

  _extractOfferAmount(message) {
    // Extract dollar amounts from message
    const matches = message.match(/\$?(\d{2,3}(?:,\d{3})?(?:K|k)?)/g);
    if (matches) {
      const numbers = matches.map(m => {
        let num = m.replace(/[$Kk]/g, '').replace(',', '');
        if (m.match(/[Kk]/)) num = parseInt(num) * 1000;
        return parseInt(num);
      }).filter(n => n >= 50000 && n <= 500000); // Reasonable salary range
      return numbers[numbers.length - 1]; // Return last (likely latest) offer
    }
    return null;
  }

  _isConclusion(message) {
    const conclusionSignals = ['congratulations', 'welcome aboard', 'deal', 'accepted', "i'll send", 'hr will'];
    return conclusionSignals.some(signal =>
      message.toLowerCase().includes(signal)
    );
  }

  getCurrentOffer() {
    return this.currentOffer;
  }
}

module.exports = BossAgent;
```

- [ ] **Step 2: Test boss agent (requires .env with ANTHROPIC_API_KEY)**

```bash
# Test the boss agent
cd backend
node -e "
const BossAgent = require('./services/bossAgent');
const salaryService = require('./services/salaryService');

(async () => {
  const marketData = salaryService.getMarketData('software-engineer', 'beijing');
  const boss = new BossAgent('pushy', marketData);
  const initial = await boss.generateInitialMessage();
  console.log('Boss:', initial);
  console.log('Offer:', boss.getCurrentOffer());
})();
"
```

Expected: Boss message with salary offer

- [ ] **Step 3: Commit**

```bash
git add backend/services/bossAgent.js
git commit -m "feat: implement AI boss agent with personality system"
```

---

## Task 6: Implement Negotiation Session Management

**Files:**
- Create: `backend/services/sessionManager.js`
- Modify: `backend/routes/negotiation.js`

- [ ] **Step 1: Create session manager**

```javascript
// backend/services/sessionManager.js
const { v4: uuidv4 } = require('uuid');
const BossAgent = require('./bossAgent');
const salaryService = require('./salaryService');

// In-memory session storage (use Redis for production)
const sessions = new Map();

class SessionManager {
  createSession(bossType, role, location) {
    const sessionId = uuidv4();
    const marketData = salaryService.getMarketData(role, location);
    const boss = new BossAgent(bossType, marketData);

    const session = {
      sessionId,
      bossType,
      targetRole: role,
      targetLocation: location,
      marketRange: marketData.ranges.baseSalary,
      boss,
      rounds: 0,
      maxRounds: 5,
      messages: [],
      status: 'active',
      startTime: new Date(),
      endTime: null,
      finalOffer: null,
      conversationHistory: [],
      tacticsUsed: [],
      missedOpportunities: []
    };

    sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId) {
    return sessions.get(sessionId);
  }

  async addMessage(sessionId, role, content, metadata = {}) {
    const session = this.getSession(sessionId);
    if (!session) throw new Error('Session not found');

    const message = {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date(),
      metadata
    };

    session.messages.push(message);
    return message;
  }

  incrementRound(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) throw new Error('Session not found');
    session.rounds++;
    return session.rounds;
  }

  updateOffer(sessionId, offer) {
    const session = this.getSession(sessionId);
    if (!session) throw new Error('Session not found');
    session.finalOffer = offer;
    return offer;
  }

  completeSession(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) throw new Error('Session not found');
    session.status = 'completed';
    session.endTime = new Date();
    return session;
  }

  getSessionSummary(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) return null;

    return {
      sessionId: session.sessionId,
      bossType: session.bossType,
      targetRole: session.targetRole,
      targetLocation: session.targetLocation,
      initialOffer: session.messages.find(m => m.role === 'boss')?.metadata?.offer,
      finalOffer: session.finalOffer,
      rounds: session.rounds,
      status: session.status,
      messages: session.messages.map(m => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp
      }))
    };
  }

  // Clean up old sessions (call periodically)
  cleanup(maxAge = 3600000) { // 1 hour default
    const now = Date.now();
    for (const [id, session] of sessions.entries()) {
      const age = now - new Date(session.startTime).getTime();
      if (age > maxAge) {
        sessions.delete(id);
      }
    }
  }
}

module.exports = new SessionManager();
```

- [ ] **Step 2: Install UUID dependency**

```bash
cd backend
npm install uuid
```

- [ ] **Step 3: Update negotiation route with full implementation**

```javascript
// backend/routes/negotiation.js
const express = require('express');
const router = express.Router();
const sessionManager = require('../services/sessionManager');
const coachAgent = require('../services/coachAgent');

// Start a new negotiation session
router.post('/start', async (req, res) => {
  try {
    const { bossType, role, location } = req.body;

    if (!bossType || !role || !location) {
      return res.status(400).json({
        error: 'Missing required fields: bossType, role, location'
      });
    }

    const session = sessionManager.createSession(bossType, role, location);

    // Generate boss's opening message
    const bossMessage = await session.boss.generateInitialMessage();
    const initialOffer = session.boss.getCurrentOffer();

    // Add boss message to session
    await sessionManager.addMessage(session.sessionId, 'boss', bossMessage, {
      offer: initialOffer,
      round: 0
    });

    res.json({
      sessionId: session.sessionId,
      bossType: session.bossType,
      targetRole: session.targetRole,
      targetLocation: session.targetLocation,
      marketRange: session.marketRange,
      initialMessage: bossMessage,
      initialOffer,
      maxRounds: session.maxRounds
    });
  } catch (error) {
    console.error('Start negotiation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send a message in the negotiation
router.post('/message', async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({
        error: 'Missing required fields: sessionId, message'
      });
    }

    const session = sessionManager.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.status !== 'active') {
      return res.status(400).json({ error: 'Session is not active' });
    }

    // Add user message
    await sessionManager.addMessage(sessionId, 'user', message);

    // Increment round
    const round = sessionManager.incrementRound(sessionId);

    // Get boss response
    const bossResponse = await session.boss.respondToCandidate(message, round);

    // Add boss message
    await sessionManager.addMessage(sessionId, 'boss', bossResponse.message, {
      offer: bossResponse.newOffer,
      round
    });

    // Update offer if changed
    if (bossResponse.newOffer) {
      sessionManager.updateOffer(sessionId, bossResponse.newOffer);
    }

    // Get coach analysis
    const coachNote = await coachAgent.analyzeMessage(
      message,
      bossResponse.message,
      session.bossType,
      round
    );

    // Check if negotiation is over
    let isComplete = bossResponse.isConclusion || round >= session.maxRounds;
    if (isComplete) {
      sessionManager.completeSession(sessionId);
    }

    res.json({
      response: bossResponse.message,
      newOffer: bossResponse.newOffer,
      round,
      coachNote,
      isComplete,
      currentOffer: bossResponse.newOffer
    });
  } catch (error) {
    console.error('Message error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get session analysis
router.get('/analysis/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = sessionManager.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Generate analysis
    const analysis = coachAgent.generateFullAnalysis(session);

    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get session status
router.get('/status/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const summary = sessionManager.getSessionSummary(sessionId);

    if (!summary) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

- [ ] **Step 4: Test negotiation endpoints**

```bash
# Start a session
curl -X POST http://localhost:3001/api/negotiation/start \
  -H "Content-Type: application/json" \
  -d '{"bossType":"pushy","role":"software-engineer","location":"beijing"}'

# Expected: sessionId, initialMessage, initialOffer
```

- [ ] **Step 5: Commit**

```bash
git add backend/services/sessionManager.js backend/routes/negotiation.js
git commit -m "feat: implement negotiation session management"
```

---

## Task 7: Implement Coach Agent

**Files:**
- Create: `backend/services/coachAgent.js`

- [ ] **Step 1: Create coach agent service**

```javascript
// backend/services/coachAgent.js
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const NEGOTIATION_TACTICS = [
  {
    name: 'Anchoring',
    description: 'Set reference point with market data early',
    indicator: ['market', 'research', 'data shows', 'according to', 'industry standard']
  },
  {
    name: 'Silence',
    description: 'Strategic pause after offer',
    indicator: ['...', 'let me think', 'pause', 'consider']
  },
  {
    name: 'Justification',
    description: 'Provide reasoning for your ask',
    indicator: ['because', 'given that', 'considering', 'based on']
  },
  {
    name: 'Precision',
    description: 'Use specific numbers',
    indicator: ['exact', 'precisely', digitsRegex]
  },
  {
    name: 'Appreciation',
    description: 'Thank then pivot',
    indicator: ['thank', 'appreciate', 'grateful', 'excited']
  },
  {
    name: 'Collaboration',
    description: 'Work together approach',
    indicator: ['we can', 'together', 'find a way', 'work with']
  },
  {
    name: 'Total Compensation',
    description: 'Look beyond base salary',
    indicator: ['bonus', 'equity', 'benefits', 'total package', 'stock']
  },
  {
    name: 'Alternatives',
    description: 'Offer non-monetary trade-offs',
    indicator: ['or', 'alternatively', 'what about', 'could we consider']
  },
  {
    name: 'Timeline',
    description: 'Ask about future reviews',
    indicator: ['review', 'future', 'growth', 'progression', 'six months']
  }
];

class CoachAgent {
  async analyzeMessage(userMessage, bossResponse, bossType, round) {
    const prompt = `You are a negotiation coach analyzing a salary negotiation round.

Boss Type: ${bossType}
Round: ${round}

Candidate said: "${userMessage}"
Boss responded: "${bossResponse}"

Provide brief coaching feedback (max 2 sentences). Focus on:
1. What tactic they used (if any)
2. What they could improve
3. A specific suggestion for next move

Be concise and actionable. No preamble.`;

    try {
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 150,
        temperature: 0.7,
        system: 'You are an expert negotiation coach providing concise, actionable feedback.',
        messages: [{ role: 'user', content: prompt }]
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Coach analysis error:', error);
      return this._getFallbackFeedback(userMessage, bossType);
    }
  }

  generateFullAnalysis(session) {
    const messages = session.messages;
    const userMessages = messages.filter(m => m.role === 'user');
    const bossMessages = messages.filter(m => m.role === 'boss');

    // Detect tactics used
    const tacticsUsed = this._detectTactics(userMessages.map(m => m.content).join(' '));

    // Calculate scores
    const scores = this._calculateScores(session);

    // Identify missed opportunities
    const missedOpportunities = this._identifyMissedOpportunities(tacticsUsed, session.bossType);

    // Money left on table
    const moneyLeftOnTable = session.marketRange.median - (session.finalOffer || 0);

    // Improvement suggestions
    const improvementSuggestions = this._generateSuggestions(tacticsUsed, missedOpportunities);

    return {
      sessionId: session.sessionId,
      tacticsUsed,
      missedOpportunities,
      strengths: this._identifyStrengths(tacticsUsed),
      weaknesses: this._identifyWeaknesses(tacticsUsed),
      scores,
      moneyLeftOnTable: Math.max(0, moneyLeftOnTable),
      improvementSuggestions,
      bossPersonalityAnalysis: this._analyzeBossExperience(session.bossType),
      finalOffer: session.finalOffer,
      marketMedian: session.marketRange.median
    };
  }

  _detectTactics(text) {
    const detected = [];
    const lowerText = text.toLowerCase();

    NEGOTIATION_TACTICS.forEach(tactic => {
      if (tactic.indicator.some(ind => {
        if (typeof ind === 'string') {
          return lowerText.includes(ind.toLowerCase());
        }
        return false;
      })) {
        detected.push(tactic.name);
      }
    });

    // Check for precision (specific numbers)
    if (/\d{3,000}/.test(text) || /\$\d{2,3}K/.test(text)) {
      if (!detected.includes('Precision')) detected.push('Precision');
    }

    return detected;
  }

  _calculateScores(session) {
    const userMessages = session.messages.filter(m => m.role === 'user');
    const tacticsUsed = this._detectTactics(userMessages.map(m => m.content).join(' '));

    // Preparation: Using market data, research references
    const preparation = Math.min(100, 40 + tacticsUsed.length * 10);

    // Execution: Number of tactics, message quality
    const execution = Math.min(100, 30 + tacticsUsed.length * 8 + session.rounds * 5);

    // Market awareness: How close to market median
    const finalOffer = session.finalOffer || 0;
    const marketMedian = session.marketRange.median;
    const marketAwareness = Math.min(100, 50 + (finalOffer / marketMedian) * 40);

    const total = Math.round((preparation + execution + marketAwareness) / 3);

    return {
      preparation: Math.round(preparation),
      execution: Math.round(execution),
      marketAwareness: Math.round(marketAwareness),
      total
    };
  }

  _identifyMissedOpportunities(tacticsUsed, bossType) {
    const allTactics = NEGOTIATION_TACTICS.map(t => t.name);
    const missed = allTactics.filter(t => !tacticsUsed.includes(t));

    // Boss-specific opportunities
    const bossSpecific = {
      pushy: ['You didn\'t push back on the urgency tactics'],
      neutral: ['You could have asked about bonus structure'],
      supportive: ['You could have explored creative alternatives']
    };

    return [...missed.slice(0, 3), ...(bossSpecific[bossType] || [])];
  }

  _identifyStrengths(tacticsUsed) {
    const strengths = [];
    if (tacticsUsed.includes('Anchoring')) strengths.push('Used market data effectively');
    if (tacticsUsed.includes('Justification')) strengths.push('Provided clear reasoning');
    if (tacticsUsed.includes('Precision')) strengths.push('Used specific, researched numbers');
    if (tacticsUsed.includes('Total Compensation')) strengths.push('Looked at full package');
    if (tacticsUsed.length >= 4) strengths.push('Used variety of negotiation tactics');
    if (strengths.length === 0) strengths.push('Engaged in the negotiation process');
    return strengths;
  }

  _identifyWeaknesses(tacticsUsed) {
    const weaknesses = [];
    if (!tacticsUsed.includes('Anchoring')) weaknesses.push('Didn\'t anchor with market data');
    if (!tacticsUsed.includes('Total Compensation')) weaknesses.push('Focused only on base salary');
    if (!tacticsUsed.includes('Precision')) weaknesses.push('Used vague numbers instead of specifics');
    if (tacticsUsed.length < 3) weaknesses.push('Limited variety of tactics used');
    if (weaknesses.length === 0) weaknesses.push('Room for refinement in delivery');
    return weaknesses;
  }

  _generateSuggestions(tacticsUsed, missed) {
    const suggestions = [];

    if (!tacticsUsed.includes('Total Compensation')) {
      suggestions.push('Ask about bonus, equity, and other benefits before accepting');
    }
    if (!tacticsUsed.includes('Timeline')) {
      suggestions.push('Consider asking about salary review timelines');
    }
    if (missed.includes('Alternatives')) {
      suggestions.push('Explore non-monetary alternatives like remote work or extra PTO');
    }
    if (!tacticsUsed.includes('Silence')) {
      suggestions.push('Try using strategic silence after receiving an offer');
    }
    if (suggestions.length === 0) {
      suggestions.push('Practice the same negotiation with a different boss personality');
    }

    return suggestions;
  }

  _analyzeBossExperience(bossType) {
    const analyses = {
      pushy: 'This boss uses pressure tactics. In the future, stay calm and anchor with data early.',
      neutral: 'This boss follows process. Be more persistent in asking about total compensation.',
      supportive: 'This boss wants to help. Leverage their support to explore creative solutions.'
    };
    return analyses[bossType] || analyses.neutral;
  }

  _getFallbackFeedback(userMessage, bossType) {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('accept') || lowerMessage.includes('deal')) {
      return 'You accepted quickly. In the future, consider countering at least once before accepting.';
    }
    if (lowerMessage.includes('think') || lowerMessage.includes('consider')) {
      return 'Good use of pause. Now follow up with a specific counter-offer backed by data.';
    }
    if (/\d/.test(userMessage)) {
      return 'You used a specific number. Good! Now explain the reasoning behind your ask.';
    }
    if (bossType === 'pushy') {
      return 'Don\'t be intimidated by urgency. Anchor with market data and stay firm.';
    }
    return 'Try to be more specific with your numbers and provide reasoning for your ask.';
  }
}

module.exports = new CoachAgent();
```

- [ ] **Step 2: Test coach agent**

```bash
cd backend
node -e "
const coach = require('./services/coachAgent');
(async () => {
  const feedback = await coach.analyzeMessage(
    'I was thinking \$280K would be more aligned with market',
    'Let me see what I can do',
    'neutral',
    1
  );
  console.log('Coach:', feedback);
})();
"
```

Expected: Coaching feedback

- [ ] **Step 3: Commit**

```bash
git add backend/services/coachAgent.js
git commit -m "feat: implement AI coach agent with tactic detection"
```

---

## Task 8: Build Frontend Negotiation Page

**Files:**
- Create: `frontend/app/negotiate/page.tsx`
- Create: `frontend/components/BossSelector.tsx`
- Create: `frontend/components/MarketBrief.tsx`
- Create: `frontend/components/ChatPanel.tsx`
- Create: `frontend/components/CoachPanel.tsx`

- [ ] **Step 1: Create negotiation page**

```typescript
// frontend/app/negotiate/page.tsx
'use client';

import { useState } from 'react';
import BossSelector from '@/components/BossSelector';
import MarketBrief from '@/components/MarketBrief';
import ChatPanel from '@/components/ChatPanel';
import CoachPanel from '@/components/CoachPanel';
import { getMarketData, startNegotiation, sendMessage } from '@/lib/api';
import type { BossType, NegotiationSession, Message } from '@/lib/types';
import { useRouter } from 'next/navigation';

export default function NegotiatePage() {
  const router = useRouter();
  const [step, setStep] = useState<'setup' | 'brief' | 'negotiate' | 'complete'>('setup');
  const [selectedBoss, setSelectedBoss] = useState<BossType>('neutral');
  const [selectedRole, setSelectedRole] = useState('software-engineer');
  const [selectedLocation, setSelectedLocation] = useState('beijing');
  const [marketData, setMarketData] = useState<any>(null);
  const [session, setSession] = useState<NegotiationSession | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentOffer, setCurrentOffer] = useState<number>(0);
  const [coachNote, setCoachNote] = useState<string>('');
  const [round, setRound] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  const roles = [
    { id: 'software-engineer', name: 'Software Engineer' },
    { id: 'product-manager', name: 'Product Manager' },
    { id: 'data-scientist', name: 'Data Scientist' },
    { id: 'ui-designer', name: 'UI/UX Designer' },
  ];

  const locations = [
    { id: 'beijing', name: 'Beijing' },
    { id: 'shanghai', name: 'Shanghai' },
    { id: 'shenzhen', name: 'Shenzhen' },
  ];

  const handleStartNegotiation = async () => {
    setIsLoading(true);
    try {
      // Fetch market data
      const data = await getMarketData(selectedRole, selectedLocation);
      setMarketData(data);
      setStep('brief');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to load market data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBeginNegotiation = async () => {
    setIsLoading(true);
    try {
      const sessionData = await startNegotiation({
        bossType: selectedBoss,
        role: selectedRole,
        location: selectedLocation,
      });

      setSession(sessionData);
      setCurrentOffer(sessionData.initialOffer);
      setMessages([{
        id: 'initial',
        role: 'boss',
        content: sessionData.initialMessage,
        timestamp: new Date(),
        metadata: { offer: sessionData.initialOffer, round: 0 }
      }]);
      setRound(0);
      setStep('negotiate');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to start negotiation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    setIsLoading(true);
    try {
      const response = await sendMessage(session!.sessionId, message);

      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'user',
          content: message,
          timestamp: new Date()
        },
        {
          id: (Date.now() + 1).toString(),
          role: 'boss',
          content: response.response,
          timestamp: new Date(),
          metadata: { offer: response.newOffer, round }
        }
      ]);

      setCurrentOffer(response.newOffer);
      setCoachNote(response.coachNote || '');
      setRound(response.round);

      if (response.isComplete) {
        setStep('complete');
        setTimeout(() => {
          router.push(`/analysis?sessionId=${session!.sessionId}`);
        }, 2000);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-gray-600 hover:text-gray-900 mb-4 inline-block"
          >
            ← Back to Home
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            Salary Negotiation Simulator
          </h1>
        </div>

        {/* Setup Step */}
        {step === 'setup' && (
          <BossSelector
            selectedBoss={selectedBoss}
            selectedRole={selectedRole}
            selectedLocation={selectedLocation}
            onBossChange={setSelectedBoss}
            onRoleChange={setSelectedRole}
            onLocationChange={setSelectedLocation}
            roles={roles}
            locations={locations}
            onStart={handleStartNegotiation}
            isLoading={isLoading}
          />
        )}

        {/* Market Brief Step */}
        {step === 'brief' && marketData && (
          <MarketBrief
            bossType={selectedBoss}
            marketData={marketData}
            onBegin={handleBeginNegotiation}
            isLoading={isLoading}
          />
        )}

        {/* Negotiate Step */}
        {step === 'negotiate' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ChatPanel
                messages={messages}
                currentOffer={currentOffer}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                round={round}
                maxRounds={session?.maxRounds || 5}
              />
            </div>
            <div>
              <CoachPanel
                coachNote={coachNote}
                currentOffer={currentOffer}
                marketData={marketData}
                bossType={selectedBoss}
              />
            </div>
          </div>
        )}

        {/* Complete Step */}
        {step === 'complete' && (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">Negotiation Complete!</h2>
            <p className="text-gray-600 mb-6">
              Final offer: <span className="font-bold text-green-600">\${(currentOffer / 1000).toFixed(0)}K</span>
            </p>
            <p className="text-gray-500">Generating your analysis...</p>
          </div>
        )}
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Create boss selector component**

```typescript
// frontend/components/BossSelector.tsx
'use client';

import type { BossType } from '@/lib/types';

interface BossOption {
  type: BossType;
  name: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  emoji: string;
}

const bosses: BossOption[] = [
  {
    type: 'pushy',
    name: 'The Pushy Boss',
    description: 'Aggressive, budget-focused recruiter',
    difficulty: 'Hard',
    emoji: '😤'
  },
  {
    type: 'neutral',
    name: 'The Neutral HR',
    description: 'Professional, policy-bound representative',
    difficulty: 'Medium',
    emoji: '😐'
  },
  {
    type: 'supportive',
    name: 'The Supportive Manager',
    description: 'Empathetic, growth-oriented leader',
    difficulty: 'Easy',
    emoji: '😊'
  }
];

interface Props {
  selectedBoss: BossType;
  selectedRole: string;
  selectedLocation: string;
  onBossChange: (boss: BossType) => void;
  onRoleChange: (role: string) => void;
  onLocationChange: (location: string) => void;
  roles: { id: string; name: string }[];
  locations: { id: string; name: string }[];
  onStart: () => void;
  isLoading: boolean;
}

export default function BossSelector({
  selectedBoss,
  selectedRole,
  selectedLocation,
  onBossChange,
  onRoleChange,
  onLocationChange,
  roles,
  locations,
  onStart,
  isLoading
}: Props) {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-xl font-semibold mb-6">Set Up Your Negotiation</h2>

        {/* Role Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {roles.map(role => (
              <option key={role.id} value={role.id}>{role.name}</option>
            ))}
          </select>
        </div>

        {/* Location Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <select
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>
        </div>

        {/* Boss Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Choose Your Opponent
          </label>
          <div className="grid gap-3">
            {bosses.map(boss => (
              <button
                key={boss.type}
                onClick={() => onBossChange(boss.type)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedBoss === boss.type
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{boss.emoji}</span>
                      <span className="font-semibold">{boss.name}</span>
                    </div>
                    <p className="text-sm text-gray-600">{boss.description}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    boss.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                    boss.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {boss.difficulty}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          disabled={isLoading}
          className="btn-primary w-full text-lg py-3"
        >
          {isLoading ? 'Loading...' : 'View Market Brief →'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create market brief component**

```typescript
// frontend/components/MarketBrief.tsx
'use client';

import type { BossType } from '@/lib/types';

interface Props {
  bossType: BossType;
  marketData: any;
  onBegin: () => void;
  isLoading: boolean;
}

const bossTips = {
  pushy: [
    'Anchor with market data early',
    'Don\'t be intimidated by urgency',
    'Use specific numbers to show research',
    'Stay calm and professional'
  ],
  neutral: [
    'Ask about the full compensation structure',
    'Inquire about growth potential',
    'Request details on performance bonuses',
    'Be professional and data-driven'
  ],
  supportive: [
    'Build on the collaborative tone',
    'Share your career goals',
    'Ask about growth opportunities',
    'Be authentic and appreciative'
  ]
};

export default function MarketBrief({ bossType, marketData, onBegin, isLoading }: Props) {
  const { ranges, marketTrend, keyFactors } = marketData;
  const trendEmoji = marketTrend === 'up' ? '↗️' : marketTrend === 'down' ? '↘️' : '➡️';

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <h2 className="text-xl font-semibold mb-6">
          Market Brief: {marketData.role} - {marketData.location}
        </h2>

        {/* Salary Range */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-2">Base Salary Range</div>
          <div className="text-2xl font-bold text-gray-900">
            ${(ranges.baseSalary.min / 1000).toFixed(0)}K - ${(ranges.baseSalary.max / 1000).toFixed(0)}K
          </div>
          <div className="text-sm text-gray-600 mt-1">
            Market Median: <span className="font-semibold text-primary-600">
              ${(ranges.baseSalary.median / 1000).toFixed(0)}K
            </span>
            <span className="ml-2">{trendEmoji} High demand for: {keyFactors.slice(0, 2).join(', ')}</span>
          </div>
        </div>

        {/* Total Compensation */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Total Compensation Breakdown</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Base Salary</span>
              <span className="font-medium">
                ${(ranges.baseSalary.min / 1000).toFixed(0)}K - ${(ranges.baseSalary.max / 1000).toFixed(0)}K
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Bonus</span>
              <span className="font-medium">
                ${(ranges.bonus.min / 1000).toFixed(0)}K - ${(ranges.bonus.max / 1000).toFixed(0)}K
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Equity</span>
              <span className="font-medium">
                ${(ranges.equity.min / 1000).toFixed(0)}K - ${(ranges.equity.max / 1000).toFixed(0)}K
              </span>
            </div>
          </div>
        </div>

        {/* Boss Tips */}
        <div className="mb-6 p-4 bg-primary-50 rounded-lg">
          <h3 className="text-sm font-medium text-primary-900 mb-2">
            💡 Tips for {bossType === 'pushy' ? 'The Pushy Boss' : bossType === 'neutral' ? 'The Neutral HR' : 'The Supportive Manager'}
          </h3>
          <ul className="text-sm text-primary-800 space-y-1">
            {bossTips[bossType].map((tip, i) => (
              <li key={i}>• {tip}</li>
            ))}
          </ul>
        </div>

        {/* Begin Button */}
        <button
          onClick={onBegin}
          disabled={isLoading}
          className="btn-primary w-full text-lg py-3"
        >
          {isLoading ? 'Starting...' : 'Start Negotiation →'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create chat panel component**

```typescript
// frontend/components/ChatPanel.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import type { Message } from '@/lib/types';

interface Props {
  messages: Message[];
  currentOffer: number;
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  round: number;
  maxRounds: number;
}

export default function ChatPanel({ messages, currentOffer, onSendMessage, isLoading, round, maxRounds }: Props) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="card">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4 mb-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">💬 Negotiation Chat</h2>
          <div className="text-sm text-gray-600">
            Round {round}/{maxRounds}
          </div>
        </div>
        {currentOffer > 0 && (
          <div className="mt-2 text-sm">
            Current offer: <span className="font-bold text-green-600">
              ${(currentOffer / 1000).toFixed(0)}K
            </span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] rounded-lg px-4 py-2 ${
              message.role === 'user'
                ? 'bg-primary-600 text-white'
                : message.role === 'boss'
                ? 'bg-gray-100 text-gray-900'
                : 'bg-blue-50 text-blue-900'
            }`}>
              {message.role === 'boss' && (
                <div className="text-xs font-semibold text-gray-700 mb-1">👔 Boss</div>
              )}
              <div className="text-sm">{message.content}</div>
              {message.metadata?.offer && (
                <div className="text-xs mt-1 opacity-80">
                  Offer: ${(message.metadata.offer / 1000).toFixed(0)}K
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-4 py-2">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your response..."
          disabled={isLoading}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 5: Create coach panel component**

```typescript
// frontend/components/CoachPanel.tsx
'use client';

import type { BossType } from '@/lib/types';
import { useEffect, useState } from 'react';

interface Props {
  coachNote: string;
  currentOffer: number;
  marketData: any;
  bossType: BossType;
}

export default function CoachPanel({ coachNote, currentOffer, marketData, bossType }: Props) {
  const [marketComparison, setMarketComparison] = useState<{
    position: number;
    message: string;
  }>({ position: 0, message: '' });

  useEffect(() => {
    if (currentOffer > 0 && marketData) {
      const { min, max, median } = marketData.ranges.baseSalary;
      const position = ((currentOffer - min) / (max - min)) * 100;

      let message = '';
      if (position < 25) message = 'Below market - room to negotiate!';
      else if (position < 50) message = 'Approaching market median';
      else if (position < 75) message = 'Above market - good position!';
      else message = 'Excellent! Near top of range.';

      setMarketComparison({ position, message });
    }
  }, [currentOffer, marketData]);

  return (
    <div className="space-y-4">
      {/* Coach Panel */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-3">💡 Live Coach</h3>
        {coachNote ? (
          <p className="text-sm text-gray-700">{coachNote}</p>
        ) : (
          <p className="text-sm text-gray-500 italic">
            Start negotiating to receive coaching tips...
          </p>
        )}
      </div>

      {/* Market Comparison */}
      {currentOffer > 0 && marketData && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-3">📊 Market Position</h3>

          <div className="mb-3">
            <div className="text-2xl font-bold text-primary-600">
              ${(currentOffer / 1000).toFixed(0)}K
            </div>
            <div className="text-xs text-gray-500">
              Market: ${(marketData.ranges.baseSalary.min / 1000).toFixed(0)}K - ${(marketData.ranges.baseSalary.max / 1000).toFixed(0)}K
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden mb-2">
            <div
              className="absolute h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(10, Math.min(90, marketComparison.position))}%` }}
            />
            {/* Market median marker */}
            <div
              className="absolute h-full w-0.5 bg-gray-800"
              style={{ left: '50%' }}
            />
          </div>
          <div className="text-xs text-gray-600 text-center">
            Median: ${(marketData.ranges.baseSalary.median / 1000).toFixed(0)}K
          </div>

          {/* Comparison Message */}
          <div className="mt-3 p-2 bg-primary-50 rounded text-sm text-primary-800">
            {marketComparison.message}
          </div>

          {/* Money Left on Table */}
          {currentOffer < marketData.ranges.baseSalary.median && (
            <div className="mt-3 p-2 bg-yellow-50 rounded text-sm text-yellow-800">
              💰 You could ask for up to +
              ${((marketData.ranges.baseSalary.median - currentOffer) / 1000).toFixed(0)}K more
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Test frontend**

```bash
cd frontend
npm run dev
```

Expected: App loads at http://localhost:3000

- [ ] **Step 7: Commit**

```bash
git add frontend/app/negotiate/ frontend/components/
git commit -m "feat: build negotiation page with boss selector and chat"
```

---

## Task 9: Build Analysis Page

**Files:**
- Create: `frontend/app/analysis/page.tsx`
- Create: `frontend/components/SalaryChart.tsx`
- Create: `frontend/components/TacticsRadar.tsx`

- [ ] **Step 1: Create analysis page**

```typescript
// frontend/app/analysis/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getAnalysis } from '@/lib/api';
import type { AnalysisResult } from '@/lib/types';
import SalaryChart from '@/components/SalaryChart';
import TacticsRadar from '@/components/TacticsRadar';

export default function AnalysisPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      router.push('/');
      return;
    }

    const fetchAnalysis = async () => {
      try {
        const data = await getAnalysis(sessionId);
        setAnalysis(data);
      } catch (error) {
        console.error('Error:', error);
        alert('Failed to load analysis');
        router.push('/');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysis();
  }, [sessionId, router]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Analyzing your negotiation...</p>
        </div>
      </main>
    );
  }

  if (!analysis) {
    return null;
  }

  const score = analysis.scores.total;
  const scoreColor = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600';

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-gray-600 hover:text-gray-900 mb-4 inline-block"
          >
            ← Back to Home
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            🎯 Negotiation Analysis
          </h1>
        </div>

        {/* Score Banner */}
        <div className="card mb-8 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-2">Negotiation Complete!</h2>
          <div className="text-4xl font-bold mb-2">
            Final Offer: <span className="text-green-600">\${(analysis.finalOffer / 1000).toFixed(0)}K</span>
          </div>
          <div className="text-xl">
            Score: <span className={scoreColor}>{score}/100</span>
          </div>
          {analysis.moneyLeftOnTable > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg inline-block">
              <span className="text-yellow-800">
                💰 You left \${(analysis.moneyLeftOnTable / 1000).toFixed(0)}K on the table vs market
              </span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Salary Chart */}
          <div>
            <SalaryChart
              finalOffer={analysis.finalOffer}
              marketMedian={analysis.marketMedian}
              marketMin={analysis.marketMedian * 0.75}
              marketMax={analysis.marketMedian * 1.25}
            />
          </div>

          {/* Score Breakdown */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Score Breakdown</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Preparation</span>
                  <span className="font-medium">{analysis.scores.preparation}/100</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${analysis.scores.preparation}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Execution</span>
                  <span className="font-medium">{analysis.scores.execution}/100</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${analysis.scores.execution}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Market Awareness</span>
                  <span className="font-medium">{analysis.scores.marketAwareness}/100</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-purple-500 rounded-full transition-all"
                    style={{ width: `${analysis.scores.marketAwareness}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tactics Used */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold mb-3">✅ Tactics You Used</h3>
            {analysis.tacticsUsed.length > 0 ? (
              <ul className="space-y-2">
                {analysis.tacticsUsed.map((tactic, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    <span>{tactic}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">No specific tactics detected</p>
            )}
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-3">❌ Missed Opportunities</h3>
            {analysis.missedOpportunities.length > 0 ? (
              <ul className="space-y-2">
                {analysis.missedOpportunities.slice(0, 5).map((opportunity, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-500">✗</span>
                    <span className="text-sm">{opportunity}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Great job! No major misses.</p>
            )}
          </div>
        </div>

        {/* Strengths and Weaknesses */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold mb-3 text-green-700">💪 Strengths</h3>
            <ul className="space-y-2">
              {analysis.strengths.map((strength, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span>•</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold mb-3 text-orange-700">🎯 Areas to Improve</h3>
            <ul className="space-y-2">
              {analysis.weaknesses.map((weakness, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span>•</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Improvement Suggestions */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-3">💡 Suggestions for Next Time</h3>
          <ul className="space-y-2">
            {analysis.improvementSuggestions.map((suggestion, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="font-bold text-primary-600">{i + 1}.</span>
                <span className="text-sm">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Boss Experience Analysis */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold mb-3">📝 Boss Experience Analysis</h3>
          <p className="text-gray-700">{analysis.bossPersonalityAnalysis}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/negotiate')}
            className="btn-primary text-lg px-8 py-3"
          >
            Try Again
          </button>
          <button
            onClick={() => {
              const text = `I just practiced salary negotiation and got a \$${(analysis.finalOffer / 1000).toFixed(0)}K offer with a score of ${analysis.scores.total}/100!`;
              if (navigator.share) {
                navigator.share({ title: 'Salary Negotiation Practice', text });
              }
            }}
            className="btn-secondary"
          >
            Share Results
          </button>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Create salary chart component**

```typescript
// frontend/components/SalaryChart.tsx
'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  finalOffer: number;
  marketMedian: number;
  marketMin: number;
  marketMax: number;
}

export default function SalaryChart({ finalOffer, marketMedian, marketMin, marketMax }: Props) {
  const data = [
    {
      name: 'Market Range',
      min: marketMin,
      max: marketMax,
      median: marketMedian
    },
    {
      name: 'Your Offer',
      offer: finalOffer
    }
  ];

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">📊 Market Comparison</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip
            formatter={(value: number) => [`$${(value / 1000).toFixed(0)}K`, '']}
            labelFormatter={(label) => label}
          />
          <Bar dataKey="min" fill="#86efac" name="Market Min" stackId="a" />
          <Bar dataKey="median" fill="#22c55e" name="Market Median" stackId="a" />
          <Bar dataKey="max" fill="#15803d" name="Market Max" stackId="a" />
          <Bar dataKey="offer" fill="#3b82f6" name="Your Offer" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded" />
            <span>Market Range</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-500 rounded" />
            <span>Your Offer</span>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create tactics radar component**

```typescript
// frontend/components/TacticsRadar.tsx
'use client';

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface Props {
  tacticsUsed: string[];
}

const ALL_TACtics = [
  'Anchoring',
  'Silence',
  'Justification',
  'Precision',
  'Appreciation',
  'Collaboration',
  'Total Compensation',
  'Alternatives',
  'Timeline'
];

export default function TacticsRadar({ tacticsUsed }: Props) {
  const data = ALL_TACtics.map(tactic => ({
    tactic: tactic.replace(/([A-Z])/g, ' $1').trim(),
    value: tacticsUsed.includes(tactic) ? 100 : 20,
    fullMark: 100
  }));

  const usedCount = tacticsUsed.length;
  const totalCount = ALL_TACtics.length;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">🎯 Tactics Used</h3>
      <ResponsiveContainer width="100%" height={250}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="tactic" className="text-xs" />
          <Radar
            name="Used"
            dataKey="value"
            stroke="#22c55e"
            fill="#22c55e"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
      <div className="mt-4 text-center text-sm text-gray-600">
        You used <span className="font-bold text-primary-600">{usedCount}</span> of <span className="font-bold">{totalCount}</span> tactics
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Test analysis page**

Complete a negotiation to trigger analysis page.

- [ ] **Step 5: Commit**

```bash
git add frontend/app/analysis/ frontend/components/SalaryChart.tsx frontend/components/TacticsRadar.tsx
git commit -m "feat: build analysis page with charts and tactics visualization"
```

---

## Task 10: Create README and Final Polish

**Files:**
- Create: `README.md`
- Create: `frontend/.env.local.example`
- Create: `backend/.env`

- [ ] **Step 1: Create project README**

```markdown
# 💰 Salary Negotiation Simulator

An AI-powered salary negotiation simulator where entry-level job seekers can practice negotiating with AI recruiters of different personalities, receiving real-time tactical feedback and market-based insights.

## 🎯 Problem

Students lose \$5,000-\$10,000 yearly by not negotiating salary offers. This simulator provides a safe environment to practice with realistic AI recruiters before the real thing.

## ✨ Features

- **3 AI Boss Personalities**: Pushy, Neutral, and Supportive recruiters
- **Real-Time Coaching**: Instant tactical feedback as you negotiate
- **Market Data Integration**: Salary benchmarks by role and location
- **Visual Analytics**: Charts and graphs showing your performance
- **Tactic Detection**: Identifies which negotiation techniques you used

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. Clone the repository
2. Install dependencies:

\`\`\`bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
\`\`\`

3. Set up environment variables:

\`\`\`bash
# Backend
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
\`\`\`

4. Start the servers:

\`\`\`bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
\`\`\`

5. Open http://localhost:3000

## 📖 Usage

1. **Select your target role and location**
2. **Choose a boss personality** to practice with
3. **Review market data** before negotiating
4. **Chat with the AI boss** and get real-time coaching
5. **View your analysis** with tactics used and improvement suggestions

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Recharts
- **Backend**: Express.js, Node.js
- **AI**: Anthropic Claude 3.5 Sonnet
- **Data**: JSON-based salary database

## 📊 Market Data

Includes salary data for:
- Software Engineer
- Product Manager
- Data Scientist
- UI/UX Designer

Locations:
- Beijing
- Shanghai
- Shenzhen

## 🎓 Demo Script

For hackathon demos:

1. **Show the landing page** (30 seconds)
2. **Set up a negotiation** - Select Software Engineer, Beijing, Pushy Boss (30 seconds)
3. **Review market brief** - Explain the salary data (30 seconds)
4. **Live negotiation** - Do 2-3 rounds, show coaching panel (90 seconds)
5. **View analysis** - Show tactics used and score (60 seconds)

Total: ~4 minutes

## 🔧 Environment Variables

**Backend (.env):**
\`\`\`
ANTHROPIC_API_KEY=your_key_here
PORT=3001
NODE_ENV=development
\`\`\`

**Frontend (.env.local):**
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:3001/api
\`\`\`

## 📝 License

MIT License - feel free to use for your hackathon project!

## 🙏 Credits

Built for [Hackathon Name] 2025
\`\`\`

- [ ] **Step 2: Create .env files**

```bash
# frontend/.env.local.example
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

```bash
# backend/.env (create with actual API key)
ANTHROPIC_API_KEY=your_actual_anthropic_api_key
PORT=3001
NODE_ENV=development
```

- [ ] **Step 3: Add error boundaries to frontend**

```typescript
// frontend/app/error.tsx
'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold mb-2">Something went wrong!</h2>
        <p className="text-gray-600 mb-4">{error.message}</p>
        <div className="flex gap-4 justify-center">
          <button onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/" className="btn-secondary">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Add loading states**

```typescript
// frontend/app/loading.tsx
export default function Loading() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Final commit**

```bash
git add README.md .env.example frontend/app/error.tsx frontend/app/loading.tsx
git commit -m "docs: add README and error handling"
```

---

## Task 11: End-to-End Testing

**Files:**
- None (testing)

- [ ] **Step 1: Start both servers**

```bash
# Terminal 1
cd backend
npm start

# Terminal 2
cd frontend
npm run dev
```

- [ ] **Step 2: Test complete user flow**

1. Navigate to http://localhost:3000
2. Click "Start Practicing"
3. Select "Software Engineer", "Beijing", "The Pushy Boss"
4. Click "View Market Brief"
5. Review market data
6. Click "Start Negotiation"
7. Send message: "I was thinking \$280K would be more aligned with market"
8. Wait for boss response and coaching
9. Send message: "Can we go to \$290K? I have other offers at that level"
10. Complete negotiation or reach round limit
11. View analysis page

Expected: All steps work without errors, coaching appears, analysis shows tactics

- [ ] **Step 3: Test all three boss types**

Repeat with each boss type to verify personalities work.

- [ ] **Step 4: Test error handling**

1. Try starting with invalid role/location
2. Try sending empty message
3. Test with backend offline

Expected: Graceful error messages

- [ ] **Step 5: Record demo video (for backup)**

Use screen recording to capture a perfect demo run for hackathon backup.

- [ ] **Step 6: Final commit**

```bash
git commit -m "test: complete end-to-end testing validation"
```

---

## Task 12: Deploy for Demo

**Files:**
- None (deployment)

- [ ] **Step 1: Deploy backend to Railway**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
cd backend
railway login
railway init
railway up
```

- [ ] **Step 2: Deploy frontend to Vercel**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel
```

- [ ] **Step 3: Update environment variables**

In Vercel dashboard, set:
- `NEXT_PUBLIC_API_URL` = your Railway backend URL

- [ ] **Step 4: Test deployed application**

Visit the deployed Vercel URL and test the full flow.

- [ ] **Step 5: Prepare demo script**

```markdown
# Demo Script

## Introduction (30 seconds)
"Hi everyone, I'm [Name]. Today I'm presenting Salary Negotiation Simulator.
Students lose $5-10K yearly by not negotiating. Our simulator solves this with AI practice."

## Demo (3 minutes)
- Show landing page
- Select Software Engineer, Beijing, Pushy Boss
- Show market brief with salary data
- Live negotiation with 2-3 rounds
- Show real-time coaching panel
- Complete and view analysis

## Conclusion (30 seconds)
"With Salary Negotiation Simulator, students can practice safely,
learn proven tactics, and avoid leaving thousands on the table.
Thank you!"
```

- [ ] **Step 6: Final deployment commit**

```bash
git add deployment/
git commit -m "deploy: application ready for demo"
```

---

## Summary

This implementation plan creates a fully functional Salary Negotiation Simulator with:

✅ **Frontend**: Next.js app with 5 pages (landing, negotiate, analysis, error, loading)
✅ **Backend**: Express server with negotiation, salary, and coach services
✅ **AI Integration**: Claude 3.5 Sonnet for boss personalities and coaching
✅ **Data**: JSON salary database with 4 roles × 3 locations
✅ **Visualizations**: Market charts and tactics radar
✅ **Complete Flow**: From setup → brief → negotiate → analysis

**Estimated build time**: 14-19 hours for a solo developer

**Tech stack**:
- Next.js 14, Tailwind CSS, Recharts
- Express.js, Node.js
- Anthropic Claude API
- TypeScript

**Ready for hackathon demo** with live negotiation and AI coaching!
