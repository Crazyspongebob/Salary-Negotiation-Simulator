const { v4: uuidv4 } = require('uuid');
const salaryService = require('./salaryService');
const BossAgent = require('./bossAgent');
const coachAgent = require('./coachAgent');

class SessionManager {
  constructor() {
    this.sessions = new Map();
    this.maxSessionAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  }

  createSession(bossType, role, location) {
    const sessionId = uuidv4();

    // Get market data for the role and location
    const marketRange = salaryService.getMarketData(role, location);

    // Create boss agent instance
    const boss = new BossAgent(bossType, marketRange);

    const session = {
      sessionId,
      bossType,
      targetRole: role,
      targetLocation: location,
      marketRange,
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

    this.sessions.set(sessionId, session);
    return session;
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  addMessage(sessionId, role, content, metadata = {}) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const message = {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date(),
      ...metadata
    };

    session.messages.push(message);
    return message;
  }

  incrementRound(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.rounds++;
    return session.rounds;
  }

  updateOffer(sessionId, offer) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.finalOffer = offer;
    return offer;
  }

  completeSession(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    session.status = 'completed';
    session.endTime = new Date();

    // Generate full analysis using coach agent
    const analysis = coachAgent.generateFullAnalysis(session);

    return analysis;
  }

  getSessionSummary(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    return {
      sessionId: session.sessionId,
      bossType: session.bossType,
      targetRole: session.targetRole,
      targetLocation: session.targetLocation,
      rounds: session.rounds,
      maxRounds: session.maxRounds,
      status: session.status,
      startTime: session.startTime,
      endTime: session.endTime,
      finalOffer: session.finalOffer,
      currentOffer: session.boss ? session.boss.getCurrentOffer() : null,
      maxOffer: session.boss ? session.boss.getMaxOffer() : null,
      messageCount: session.messages.length
    };
  }

  cleanup(maxAge = this.maxSessionAge) {
    const now = Date.now();
    const expiredSessions = [];

    for (const [sessionId, session] of this.sessions.entries()) {
      const sessionAge = now - session.startTime.getTime();

      // Clean up sessions older than maxAge or completed/abandoned sessions older than 1 hour
      const shouldClean = sessionAge > maxAge ||
                         (session.status !== 'active' && sessionAge > 60 * 60 * 1000);

      if (shouldClean) {
        expiredSessions.push(sessionId);
        this.sessions.delete(sessionId);
      }
    }

    return expiredSessions.length;
  }

  // Helper method to check if session is active
  isSessionActive(sessionId) {
    const session = this.getSession(sessionId);
    return session && session.status === 'active';
  }

  // Helper method to check if session has reached max rounds
  isSessionComplete(sessionId) {
    const session = this.getSession(sessionId);
    return session && session.rounds >= session.maxRounds;
  }
}

module.exports = new SessionManager();

// Auto-cleanup old sessions every hour
setInterval(() => {
  const before = module.exports.sessions.size;
  module.exports.cleanup(3600000); // 1 hour
  const after = module.exports.sessions.size;
  if (before > after) {
    console.log(`Cleaned up ${before - after} expired sessions`);
  }
}, 3600000); // Run every hour
