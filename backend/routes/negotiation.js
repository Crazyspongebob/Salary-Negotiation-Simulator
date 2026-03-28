const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const Q_FOLDER_ENV_PATH = path.join(__dirname, '..', '..', 'Q-folder', 'backend', '.env');
const hasQFolderEnv = fs.existsSync(Q_FOLDER_ENV_PATH);

let BossAgent, coachAgent, salaryService, voiceService;

if (hasQFolderEnv) {
  console.log('📁 Loading API config from Q-folder...');
  require('dotenv').config({ path: Q_FOLDER_ENV_PATH });
  
  BossAgent = require('../services/bossAgent');
  coachAgent = require('../services/coachAgent');
  salaryService = require('../services/salaryService');
  
  try {
    voiceService = require('../services/voiceService');
    console.log('✅ Full services loaded with Q-folder API keys');
  } catch (e) {
    console.log('⚠️ Voice service not available:', e.message);
    voiceService = null;
  }
} else {
  console.log('🎮 Using demo mode (no Q-folder/.env found)...');
  BossAgent = require('../services/demoBossAgent');
  coachAgent = {
    analyzeMessage: async () => '演示模式：这是一个预设的反馈示例。',
    generateFullAnalysis: async () => ({
      detailedAnalysis: '演示模式：这是一个预设的分析报告。',
      improvementSuggestions: ['继续练习谈判技巧'],
      strengths: ['完成了谈判练习'],
      weaknesses: ['演示模式']
    })
  };
  salaryService = require('../services/salaryService');
  voiceService = null;
}

const sessions = new Map();

setInterval(() => {
  const now = Date.now();
  const maxAge = 30 * 60 * 1000;
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > maxAge) {
      sessions.delete(id);
    }
  }
}, 10 * 60 * 1000);

router.post('/start', async (req, res) => {
  try {
    const { bossType, role, location } = req.body;
    
    if (!bossType || !role || !location) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const marketData = salaryService.getMarketData(role, location);
    const boss = new BossAgent(bossType, marketData);
    const response = await boss.generateInitialMessage();

    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    sessions.set(sessionId, {
      sessionId,
      bossType,
      boss,
      marketRange: marketData,
      messages: [{ role: 'boss', content: response.message, timestamp: new Date() }],
      rounds: 0,
      maxRounds: 5,
      status: 'active',
      createdAt: Date.now(),
      coachFeedbacks: []
    });

    res.json({
      sessionId,
      message: response.message,
      initialOffer: null,
      bossType,
      marketRange: {
        min: marketData.ranges.baseSalary.min,
        median: marketData.ranges.baseSalary.median,
        max: marketData.ranges.baseSalary.max
      }
    });
  } catch (error) {
    console.error('Error starting negotiation:', error);
    res.status(500).json({ error: error.message });
  }
});

router.post('/message', async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    
    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.status === 'completed') {
      return res.status(400).json({ error: 'Session already completed' });
    }

    session.rounds++;
    session.messages.push({ role: 'user', content: message, timestamp: new Date() });

    const bossResponse = await session.boss.respondToCandidate(message, session.rounds);
    session.messages.push({ role: 'boss', content: bossResponse.message, timestamp: new Date() });

    let coachNote = null;
    if (hasQFolderEnv && coachAgent && coachAgent.analyzeMessage) {
      try {
        coachNote = await coachAgent.analyzeMessage(
          message,
          bossResponse.message,
          session.bossType,
          session.rounds
        );
        if (coachNote) {
          session.coachFeedbacks.push({
            round: session.rounds,
            userMessage: message,
            bossResponse: bossResponse.message,
            feedback: coachNote
          });
        }
      } catch (e) {
        console.error('Coach analysis error:', e.message);
      }
    }

    if (bossResponse.isConclusion) {
      session.status = 'completed';
      session.finalOffer = bossResponse.newOffer;
    }

    res.json({
      concluded: bossResponse.isConclusion,
      message: bossResponse.message,
      offer: bossResponse.newOffer,
      round: session.rounds,
      maxRounds: session.maxRounds,
      coachNote,
      internalBudget: bossResponse.internalBudget,
      performanceScore: bossResponse.performanceScore
    });
  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/analysis/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = sessions.get(sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const analysis = await coachAgent.generateFullAnalysis(session);
    res.json(analysis);
  } catch (error) {
    console.error('Error generating analysis:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/voices', (req, res) => {
  if (voiceService && voiceService.getAvailableVoices) {
    try {
      res.json(voiceService.getAvailableVoices());
    } catch (e) {
      res.json([{ id: 'default', name: '默认音色', description: '演示模式' }]);
    }
  } else {
    res.json([
      { id: 'demo-voice-1', name: '演示音色1', description: '演示模式' },
      { id: 'demo-voice-2', name: '演示音色2', description: '演示模式' }
    ]);
  }
});

router.post('/synthesize', async (req, res) => {
  if (!voiceService || !voiceService.synthesizeSpeech) {
    return res.status(503).json({ error: 'Voice synthesis not available in demo mode' });
  }

  try {
    const { text, voiceId } = req.body;
    const result = await voiceService.synthesizeSpeech(text, voiceId);
    
    if (result.success) {
      res.json({ success: true, audioHex: result.audioHex });
    } else {
      res.status(500).json({ error: result.error });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
