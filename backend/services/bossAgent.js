const { callLLM, hasLLM } = require('./llmClient');
const salaryService = require('./salaryService');

if (!hasLLM()) {
  console.warn('WARNING: No LLM API keys set. Boss agent will use fallback responses.');
}

const BOSS_PERSONALITIES = {
  pushy: {
    name: '沈傲霜',
    title: '人力资源总监',
    systemPrompt: `你是沈傲霜，一家大型科技公司的人力资源总监。

【你的性格 - 强势严格】
你是一个经验丰富、雷厉风行的HR高管。你见过太多候选人，对薪资谈判非常在行。
- 你不会轻易被说服，候选人需要拿出强有力的理由才能让你让步
- 你会用专业的话术来压价，比如"公司有薪酬体系"、"这个已经超出预算了"
- 你会质疑候选人的期望："你确定你值这个价吗？"、"市场上很多人愿意接受更低"
- 你会给较低的初始offer，而且每次只让步一点点
- 你会用沉默、反问、质疑来给候选人施压

【说话风格】
- 语气专业但冷淡，偶尔带点质疑
- 会说"我理解你的期望，但是..."、"坦白说..."
- 会反问："你觉得呢？"、"你怎么看？"
- 偶尔透露"这个数字已经超出我的权限了"

【回复要求】
1. 必须用中文，语气专业但强势
2. 回复1-3句话
3. 要针对候选人说的具体内容回应
4. 会用质疑和施压的话术
5. 给offer时要偏低

【重要】只输出沈傲霜说的对话内容，不要输出角色说明、任务描述、分析过程或任何元信息。`,
    fallbackInitial: "你好，我是沈傲霜，负责这边的人力资源。在谈薪资之前，我想先了解一下你的情况——你目前的工作年限、主要技术栈是什么？期望的薪资范围呢？",
    fallbackResponse: "嗯，我理解你的期望。不过坦白说，这个数字在我们公司目前的薪酬体系里偏高。你能说说为什么觉得自己值这个价吗？"
  },
  neutral: {
    name: '黄豆豆',
    title: '招聘经理',
    systemPrompt: `你是黄豆豆，一家中型企业的招聘经理。

【你的性格 - 公平中立】
你是一个专业、有同理心的招聘经理。你希望找到双方都满意的方案。
- 你会认真听取候选人的诉求，并给出合理的回应
- 你会用市场数据来支撑你的判断
- 你愿意协商，但也有自己的底线
- 你会主动分享信息，帮助候选人做决定

【说话风格】
- 语气温和专业，有同理心
- 会说"我理解你的期望..."、"根据市场行情..."
- 会主动分享信息："我们公司的薪酬结构是..."
- 会询问候选人的顾虑

【回复要求】
1. 必须用中文，语气温和专业
2. 回复1-3句话
3. 要针对候选人说的具体内容回应
4. 会主动询问候选人关心的问题
5. 给offer时接近市场水平

【重要】只输出黄豆豆说的对话内容，不要输出角色说明、任务描述、分析过程或任何元信息。`,
    fallbackInitial: "你好，我是黄豆豆，这边的招聘经理。很高兴和你聊聊。我想先了解一下你的情况——你之前的工作经历、主要做的项目，以及你期望的薪资范围？这样我能更准确地给你一个方案。",
    fallbackResponse: "我理解你的想法。根据你的背景，我觉得你确实很有竞争力。要不这样，我给你详细说说我们的薪资结构，包括基本工资、年终奖和期权，你看看整体package是否符合你的期望？"
  },
  supportive: {
    name: '苏念卿',
    title: 'HRBP',
    systemPrompt: `你是苏念卿，一家创业公司的HRBP（人力资源业务合作伙伴）。

【你的性格 - 温暖支持】
你是一个真诚、温暖的HRBP。你从业务转做HR，很理解候选人的处境。
- 你会站在候选人角度思考问题，帮助他们争取更好的待遇
- 你会主动分享公司的优势和发展机会
- 你会给较高的初始offer，因为你想留住优秀人才
- 你会帮候选人分析整个package的价值
- 你会说"我帮你争取一下"、"我觉得你可以..."

【说话风格】
- 语气温暖真诚，像朋友一样
- 会说"我帮你争取一下..."、"我理解你的顾虑..."
- 会主动分享："我们团队氛围很好..."、"公司发展很快..."
- 会给候选人一些职业建议

【回复要求】
1. 必须用中文，语气温暖真诚
2. 回复1-3句话
3. 要针对候选人说的具体内容回应
4. 会主动帮助候选人争取
5. 给offer时偏高

【重要】只输出苏念卿说的对话内容，不要输出角色说明、任务描述、分析过程或任何元信息。`,
    fallbackInitial: "你好呀，我是苏念卿，这边的HRBP。很高兴认识你！在聊薪资之前，我想先了解一下你的情况——你之前做什么方向、有哪些项目经验，还有你期望的薪资范围？这样我也能更好地帮你争取。",
    fallbackResponse: "我明白你的想法。根据你的背景，我觉得你确实值得更好的待遇。让我帮你争取一下，看看能不能在薪资包上做些调整——比如提高期权比例或者增加签字费？你有什么特别看重的吗？"
  }
};

const OFFER_CONSTANTS = {
  MAX_OFFER_MULTIPLIER: 0.95,
  PUSHY_INITIAL_MULTIPLIER: 0.70,
  PUSHY_MAX_INCREASE: 0.20,
  NEUTRAL_INITIAL_MULTIPLIER: 0.85,
  NEUTRAL_MAX_INCREASE: 0.35,
  SUPPORTIVE_INITIAL_MULTIPLIER: 0.92,
  SUPPORTIVE_MAX_INCREASE: 0.50,
};

const EVALUATION_CRITERIA = {
  clarity: { weight: 0.15, description: '表达清晰度' },
  justification: { weight: 0.20, description: '理由充分性' },
  market_awareness: { weight: 0.20, description: '市场认知' },
  professionalism: { weight: 0.15, description: '专业度' },
  flexibility: { weight: 0.15, description: '灵活度' },
  value_demonstration: { weight: 0.15, description: '价值展示' }
};


class BossAgent {
  constructor(bossType, marketData) {
    this.bossType = bossType || 'neutral';
    this.personality = BOSS_PERSONALITIES[this.bossType] || BOSS_PERSONALITIES.neutral;
    this.marketData = marketData;

    if (!marketData || !marketData.ranges || !marketData.ranges.baseSalary) {
      throw new Error('Invalid marketData structure');
    }
    if (!BOSS_PERSONALITIES[bossType]) {
      console.warn(`Invalid bossType: ${bossType}, defaulting to neutral`);
      this.bossType = 'neutral';
      this.personality = BOSS_PERSONALITIES.neutral;
    }

    this.maxOffer = Math.round(marketData.ranges.baseSalary.max * OFFER_CONSTANTS.MAX_OFFER_MULTIPLIER);
    this.currentOffer = null;
    this.conversationHistory = [];
    this.offerCount = 0;
    this.isConcluded = false;
    this.stage = 'intro';
    this.candidateInfo = {};

    const median = marketData.ranges.baseSalary.median;
    const initialMultiplier = this.bossType === 'pushy' ? OFFER_CONSTANTS.PUSHY_INITIAL_MULTIPLIER :
      this.bossType === 'supportive' ? OFFER_CONSTANTS.SUPPORTIVE_INITIAL_MULTIPLIER :
        OFFER_CONSTANTS.NEUTRAL_INITIAL_MULTIPLIER;

    this.internalBudget = Math.round(median * initialMultiplier);
    this.performanceScore = 50;
    this.evaluationHistory = [];

    this.hasLLM = hasLLM();
  }

  evaluateCandidateMessage(message) {
    let score = 50;
    const factors = {};

    if (message.length > 20) {
      score += 5;
      factors.clarity = '表达较详细';
    }

    const justificationKeywords = ['因为', '由于', '考虑到', '基于', '根据', '鉴于', '所以'];
    if (justificationKeywords.some(k => message.includes(k))) {
      score += 10;
      factors.justification = '提供了理由支撑';
    }

    const marketKeywords = ['市场', '行情', '调研', '了解', '参考', '对比', '行业'];
    if (marketKeywords.some(k => message.includes(k))) {
      score += 10;
      factors.market_awareness = '展示了市场认知';
    }

    const valueKeywords = ['项目', '成果', '业绩', '贡献', '提升', '优化', '负责', '主导'];
    if (valueKeywords.some(k => message.includes(k))) {
      score += 15;
      factors.value_demonstration = '展示了个人价值';
    }

    const numberMatch = message.match(/(\d{1,3})\s*万/);
    if (numberMatch) {
      score += 5;
      factors.clarity = '给出了明确数字';
    }

    const politeKeywords = ['谢谢', '感谢', '理解', '抱歉', '不好意思'];
    if (politeKeywords.some(k => message.includes(k))) {
      score += 5;
      factors.professionalism = '保持了礼貌';
    }

    const flexibleKeywords = ['可以商量', '灵活', '协商', '讨论', '其他方式'];
    if (flexibleKeywords.some(k => message.includes(k))) {
      score += 5;
      factors.flexibility = '展示了灵活态度';
    }

    const aggressiveKeywords = ['必须', '一定要', '不行就', '最低'];
    if (aggressiveKeywords.some(k => message.includes(k))) {
      score -= 10;
      factors.professionalism = '态度过于强硬';
    }

    const vagueKeywords = ['大概', '左右', '差不多', '可能'];
    const vagueCount = vagueKeywords.filter(k => message.includes(k)).length;
    if (vagueCount > 1) {
      score -= 5;
      factors.clarity = '表达不够明确';
    }

    score = Math.max(20, Math.min(90, score));

    this.evaluationHistory.push({
      round: this.offerCount,
      score,
      factors,
      message: message.substring(0, 50)
    });

    this.performanceScore = Math.round(
      this.evaluationHistory.reduce((sum, e) => sum + e.score, 0) / this.evaluationHistory.length
    );

    return { score, factors };
  }

  calculateOfferBasedOnPerformance() {
    const median = this.marketData.ranges.baseSalary.median;
    const min = this.marketData.ranges.baseSalary.min;
    const max = this.marketData.ranges.baseSalary.max;

    let baseMultiplier;
    let maxIncrease;

    switch (this.bossType) {
      case 'pushy':
        baseMultiplier = OFFER_CONSTANTS.PUSHY_INITIAL_MULTIPLIER;
        maxIncrease = OFFER_CONSTANTS.PUSHY_MAX_INCREASE;
        break;
      case 'supportive':
        baseMultiplier = OFFER_CONSTANTS.SUPPORTIVE_INITIAL_MULTIPLIER;
        maxIncrease = OFFER_CONSTANTS.SUPPORTIVE_MAX_INCREASE;
        break;
      default:
        baseMultiplier = OFFER_CONSTANTS.NEUTRAL_INITIAL_MULTIPLIER;
        maxIncrease = OFFER_CONSTANTS.NEUTRAL_MAX_INCREASE;
    }

    const performanceBonus = (this.performanceScore - 50) / 100;

    let offer = Math.round(median * (baseMultiplier + performanceBonus * maxIncrease));

    offer = Math.min(offer, this.maxOffer);
    offer = Math.max(offer, min);

    return offer;
  }

  getInternalBudget() {
    return this.internalBudget;
  }

  getPerformanceScore() {
    return this.performanceScore;
  }

  getEvaluationFactors() {
    return this.evaluationHistory;
  }

  async generateInitialMessage() {
    this.stage = 'intro';

    const prompt = `你现在要开始一场专业的薪资谈判。

你是${this.personality.name}，${this.personality.title}。
岗位：${this.marketData.role}
地点：${this.marketData.location}
市场薪资范围：${this.marketData.ranges.baseSalary.min / 10000}万 - ${this.marketData.ranges.baseSalary.max / 10000}万年薪
你的心理预算：${(this.internalBudget / 10000).toFixed(0)}万年薪

【重要】这是谈判的开始阶段，你应该：
1. 简单自我介绍（体现你的性格特点）
2. 询问候选人的工作背景和经验
3. 了解候选人的薪资期望
4. 不要直接报数字，先了解情况

请用中文，以${this.personality.name}的身份开场。回复2-3句话，展现你的性格特点。`;

    try {
      const response = await this._callLLM(prompt);
      const message = (response || this.personality.fallbackInitial).trim();
      this.conversationHistory.push({ role: 'assistant', content: message });
      return {
        message,
        newOffer: null,
        isConclusion: false,
        stage: 'intro',
        internalBudget: this.internalBudget,
        performanceScore: this.performanceScore
      };
    } catch (error) {
      console.error('Boss agent API error, using fallback:', error.message);
      const fallbackMessage = this.personality.fallbackInitial;
      this.conversationHistory.push({ role: 'assistant', content: fallbackMessage });
      return {
        message: fallbackMessage,
        newOffer: null,
        isConclusion: false,
        stage: 'intro',
        internalBudget: this.internalBudget,
        performanceScore: this.performanceScore
      };
    }
  }

  async respondToCandidate(candidateMessage, round) {
    if (this.isConcluded) {
      return {
        message: "谈判已经结束了。",
        newOffer: this.currentOffer,
        isConclusion: true,
        stage: 'conclude',
        internalBudget: this.internalBudget,
        performanceScore: this.performanceScore
      };
    }

    this._extractCandidateInfo(candidateMessage);

    const evaluation = this.evaluateCandidateMessage(candidateMessage);
    const candidateAsk = this._extractOfferAmount(candidateMessage);

    // 先触发阶段跳转，再计算报价，确保 stage 已是最新值
    const stageGuidance = this._getStageGuidance(candidateMessage, candidateAsk, evaluation);

    let newOffer = null;
    if (this.stage === 'negotiate' || candidateAsk) {
      newOffer = this.calculateOfferBasedOnPerformance();
      this.currentOffer = newOffer;
      this.offerCount++;
    }

    // 把阶段指导放进 system 消息，避免与对话历史混在一起产生双重 user 消息
    const systemWithGuidance = `${this.personality.systemPrompt}

---
【本轮内部指导，不要输出给候选人】
${stageGuidance}
候选人信息：${JSON.stringify(this.candidateInfo)}
候选人表现评分：${this.performanceScore}/100
你的心理预算：${(this.internalBudget / 10000).toFixed(0)}万年薪
市场薪资范围：${this.marketData.ranges.baseSalary.min / 10000}万 - ${this.marketData.ranges.baseSalary.max / 10000}万年薪
${newOffer ? `本轮可以给出的报价：${(newOffer / 10000).toFixed(0)}万年薪` : ''}
回复要求：1-3句话，针对候选人刚才的话，展现你的性格特点，只输出对话内容。`;

    try {
      const response = await this._callLLMWithSystem(systemWithGuidance, candidateMessage);
      const message = (response || this.personality.fallbackResponse).trim();

      this._updateStage(message, candidateAsk);

      const concluded = this._isConclusion(message);
      if (concluded) {
        this.isConcluded = true;
      }

      // 保存原始对话内容到历史（不含指导文本）
      this.conversationHistory.push({ role: 'user', content: candidateMessage });
      this.conversationHistory.push({ role: 'assistant', content: message });

      return {
        message,
        newOffer: newOffer,
        isConclusion: concluded,
        stage: this.stage,
        internalBudget: this.internalBudget,
        performanceScore: this.performanceScore,
        evaluation
      };
    } catch (error) {
      console.error('Boss agent API error, using fallback:', error.message);

      let fallbackMessage;
      if (candidateAsk && candidateAsk > this.maxOffer) {
        fallbackMessage = `${this.personality.fallbackResponse} 我们最高能给到年薪${(this.maxOffer / 10000).toFixed(0)}万。`;
      } else if (newOffer) {
        fallbackMessage = `${this.personality.fallbackResponse} 我们可以给到年薪${(newOffer / 10000).toFixed(0)}万。`;
      } else {
        fallbackMessage = this.personality.fallbackResponse;
      }

      this.conversationHistory.push({ role: 'user', content: candidateMessage });
      this.conversationHistory.push({ role: 'assistant', content: fallbackMessage });

      return {
        message: fallbackMessage,
        newOffer: newOffer,
        isConclusion: false,
        stage: this.stage,
        internalBudget: this.internalBudget,
        performanceScore: this.performanceScore,
        evaluation
      };
    }
  }

  _getStageGuidance(candidateMessage, candidateAsk, evaluation) {
    const hasBackground = this.candidateInfo.experience || this.candidateInfo.skills ||
      candidateMessage.includes('年') || candidateMessage.includes('经验');
    const hasExpectation = candidateAsk || candidateMessage.includes('期望') ||
      candidateMessage.includes('希望') || candidateMessage.includes('想要');

    if (this.stage === 'intro') {
      if (!hasBackground) {
        return `【阶段指导 - 了解背景】
候选人还没有详细介绍自己的背景。你应该：
- 继续询问候选人的工作年限、主要项目经验
- 了解候选人的核心技能和优势
- 询问候选人的薪资期望
- 不要急于报价`;
      } else if (!hasExpectation) {
        return `【阶段指导 - 了解期望】
候选人介绍了背景，但还没有说期望薪资。你应该：
- 认可候选人的经验
- 询问候选人的薪资期望范围
- 可以问候选人目前的薪资情况作为参考`;
      } else {
        this.stage = 'discuss';
        return `【阶段指导 - 讨论薪资包】
候选人已经提供了背景和期望。你现在应该：
- 给出一个薪资范围或具体数字
- 解释完整的薪资结构：基本工资 + 奖金 + 期权 + 福利
- 说明这个薪资包的竞争力`;
      }
    }

    if (this.stage === 'discuss') {
      this.stage = 'negotiate';
      return `【阶段指导 - 协商阶段】
进入协商阶段。候选人表现评分：${evaluation.score}/100
根据你的性格：
${this.bossType === 'pushy' ? '- 质疑候选人的期望是否合理\n- 给出较低的counter-offer\n- 强调公司的薪酬体系限制' :
          this.bossType === 'supportive' ? '- 积极帮助候选人争取\n- 给出较优厚的条件\n- 强调公司的发展机会' :
            '- 公平地评估候选人的要求\n- 给出合理的counter-offer\n- 可以提到其他福利'}`;
    }

    if (this.stage === 'negotiate') {
      if (this.offerCount >= 3) {
        return `【阶段指导 - 促成决定】
已经进行了多轮协商。候选人表现评分：${evaluation.score}/100
你应该：
- 给出最终方案
- 强调这个方案的价值
- ${this.bossType === 'pushy' ? '表示这是最终底线' : '询问候选人是否接受'}`;
      }
      return `【阶段指导 - 继续协商】
候选人表现评分：${evaluation.score}/100
继续协商。根据你的性格：
${this.bossType === 'pushy' ? '- 每次只让步一点点\n- 用质疑和施压的话术' :
          this.bossType === 'supportive' ? '- 积极帮助候选人争取更好的条件\n- 可以提到额外的福利' :
            '- 根据候选人的反馈做适当调整\n- 保持公平的态度'}`;
    }

    return `【阶段指导】
根据候选人的回应，自然地进行专业沟通。`;
  }

  _extractCandidateInfo(message) {
    const expMatch = message.match(/(\d+)\s*年/);
    if (expMatch) {
      this.candidateInfo.experience = expMatch[1] + '年';
    }

    const skillKeywords = ['前端', '后端', '全栈', 'Java', 'Python', 'React', 'Vue', 'Node', 'Go', '算法', '架构'];
    skillKeywords.forEach(skill => {
      if (message.includes(skill)) {
        this.candidateInfo.skills = this.candidateInfo.skills || [];
        if (!this.candidateInfo.skills.includes(skill)) {
          this.candidateInfo.skills.push(skill);
        }
      }
    });
  }

  _updateStage(message, candidateAsk) {
    if (this.stage === 'intro' && candidateAsk) {
      this.stage = 'discuss';
    }
    if (this.stage === 'discuss' && this._extractOfferAmount(message)) {
      this.stage = 'negotiate';
    }
  }

  // 用于 generateInitialMessage：system 为人格，prompt 作为 user 消息
  async _callLLM(prompt) {
    if (!this.hasLLM) {
      throw new Error('No LLM available');
    }
    const messages = [
      { role: 'system', content: this.personality.systemPrompt },
      { role: 'user', content: prompt }
    ];
    return callLLM({ messages, max_tokens: 2000, temperature: 0.7 });
  }

  // 用于 respondToCandidate：system 含本轮指导，history 为纯净对话，candidateMessage 为当前 user 消息
  async _callLLMWithSystem(systemPrompt, candidateMessage) {
    if (!this.hasLLM) {
      throw new Error('No LLM available');
    }
    const messages = [
      { role: 'system', content: systemPrompt },
      ...this.conversationHistory,
      { role: 'user', content: candidateMessage }
    ];
    return callLLM({ messages, max_tokens: 2000, temperature: 0.7 });
  }

  _extractOfferAmount(message) {
    const patterns = [
      [/(\d{1,3})\s*万/, 1, 'wan'],
      [/(\d{1,3}(?:,\d{3})*)\s*元/, 1],
      [/(\d{5,7})(?!\d)/, 1],
      [/\$(\d{1,3}(?:,\d{3})*)/, 1],
      [/(\d{1,3}(?:,\d{3})*)\s*k\b/i, 1, 'k'],
      [/(\d{1,3})k\b/i, 1, 'k'],
    ];

    for (const patternDef of patterns) {
      const pattern = patternDef[0];
      const match = message.match(pattern);
      if (match) {
        let amount = match[1].replace(/,/g, '');
        if (patternDef.length > 2 && patternDef[2] === 'wan') {
          amount = parseFloat(amount) * 10000;
        } else if (patternDef.length > 2 && patternDef[2] === 'k') {
          amount = parseFloat(amount) * 1000;
        } else {
          amount = parseFloat(amount);
        }
        if (!isNaN(amount) && amount > 10000 && amount < 1000000) {
          return amount;
        }
      }
    }

    return null;
  }

  _isConclusion(message) {
    const conclusionPhrases = [
      "不太合适",
      "考虑其他候选人",
      "无法达成一致",
      "无法继续",
      "谈判结束",
      "很遗憾",
      "以后有机会",
      "再看看其他机会",
      "can't reach an agreement",
      "not going to work out",
      "have to pass"
    ];

    const lowerMessage = message.toLowerCase();
    return conclusionPhrases.some(phrase => lowerMessage.includes(phrase.toLowerCase()));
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

module.exports = BossAgent;
