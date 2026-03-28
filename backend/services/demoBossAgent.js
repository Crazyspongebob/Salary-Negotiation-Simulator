const DEMO_RESPONSES = {
  pushy: {
    initial: "你好，我是沈傲霜，负责这边的人力资源。在谈薪资之前，我想先了解一下你的情况——你目前的工作年限、主要技术栈是什么？期望的薪资范围呢？",
    responses: [
      "嗯，我理解你的期望。不过坦白说，这个数字在我们公司目前的薪酬体系里偏高。你能说说为什么觉得自己值这个价吗？",
      "我看过你的背景，确实有一定竞争力。但公司有薪酬体系，我最多能给到市场水平的80%。",
      "好吧，考虑到你的经验，我可以再争取一点。但这是我的底线了。",
      "最终方案：这个数字已经超出我的权限了，但我会帮你申请。你确定接受吗？"
    ]
  },
  neutral: {
    initial: "你好，我是黄豆豆，这边的招聘经理。很高兴和你聊聊。我想先了解一下你的情况——你之前的工作经历、主要做的项目，以及你期望的薪资范围？",
    responses: [
      "感谢你的介绍。根据你的背景，我觉得你确实很有竞争力。要不这样，我给你详细说说我们的薪资结构？",
      "我理解你的期望。根据市场行情，这个岗位的薪资范围在20-30万之间。我可以给你开出接近市场中位数的offer。",
      "好的，我帮你争取一下。这个方案包括基本工资、年终奖和期权，整体package还是不错的。",
      "最终方案：这是我能争取到的最优方案了。你觉得怎么样？"
    ]
  },
  supportive: {
    initial: "你好呀，我是苏念卿，这边的HRBP。很高兴认识你！在聊薪资之前，我想先了解一下你的情况——你之前做什么方向、有哪些项目经验，还有你期望的薪资范围？",
    responses: [
      "我明白你的想法。根据你的背景，我觉得你确实值得更好的待遇。让我帮你争取一下！",
      "我跟业务部门沟通过了，他们对你的背景很感兴趣。我可以给你一个比较优厚的offer。",
      "太好了！我帮你申请了一些额外的福利，比如签字费和更快的调薪周期。",
      "最终方案：这是我能帮你争取到的最好方案了！希望你能加入我们！"
    ]
  }
};

class DemoBossAgent {
  constructor(bossType, marketData) {
    this.bossType = bossType || 'neutral';
    this.marketData = marketData;
    this.conversationHistory = [];
    this.responseIndex = 0;
    this.currentOffer = null;
    this.isConcluded = false;
    this.stage = 'intro';
    this.performanceScore = 50;
    this.internalBudget = marketData ? Math.round(marketData.ranges.baseSalary.median * 0.85) : 200000;

    if (marketData && marketData.ranges && marketData.ranges.baseSalary) {
      this.maxOffer = Math.round(marketData.ranges.baseSalary.max * 0.95);
    } else {
      this.maxOffer = 300000;
    }
  }

  async generateInitialMessage() {
    this.stage = 'intro';
    const message = DEMO_RESPONSES[this.bossType].initial;
    this.conversationHistory.push({ role: 'assistant', content: message });
    
    return {
      message,
      newOffer: null,
      isConclusion: false,
      stage: 'intro',
      internalBudget: this.internalBudget,
      performanceScore: this.performanceScore
    };
  }

  async respondToCandidate(candidateMessage, round) {
    this.conversationHistory.push({ role: 'user', content: candidateMessage });
    
    const responses = DEMO_RESPONSES[this.bossType].responses;
    const messageIndex = Math.min(this.responseIndex, responses.length - 1);
    const message = responses[messageIndex];
    
    this.responseIndex++;
    this.stage = 'negotiate';
    
    const offerMultiplier = this.bossType === 'pushy' ? 0.75 + (this.responseIndex * 0.05) :
                            this.bossType === 'supportive' ? 0.90 + (this.responseIndex * 0.03) :
                            0.82 + (this.responseIndex * 0.04);
    
    this.currentOffer = Math.round(this.internalBudget * offerMultiplier);
    this.currentOffer = Math.min(this.currentOffer, this.maxOffer);
    
    this.performanceScore = Math.min(90, 50 + (this.responseIndex * 10));
    
    const isConclusion = this.responseIndex >= 3;
    if (isConclusion) {
      this.isConcluded = true;
    }
    
    this.conversationHistory.push({ role: 'assistant', content: message });
    
    return {
      message,
      newOffer: this.currentOffer,
      isConclusion: isConclusion,
      stage: this.stage,
      internalBudget: this.internalBudget,
      performanceScore: this.performanceScore
    };
  }

  getCurrentOffer() {
    return this.currentOffer;
  }

  getMaxOffer() {
    return this.maxOffer;
  }

  getConversationHistory() {
    return this.conversationHistory;
  }
}

module.exports = DemoBossAgent;
