const { callLLM, hasLLM } = require('./llmClient');

const NEGOTIATION_TACTICS = [
  {
    name: 'Anchoring',
    description: 'Setting a specific number early to frame the negotiation',
    indicators: ['starting at', 'looking for', 'expecting', 'hoping for', 'target is', '期望', '想要', '希望']
  },
  {
    name: 'Justification',
    description: 'Providing reasons to support your position',
    indicators: ['because', 'since', 'given that', 'based on', 'considering', 'reason', '因为', '由于', '考虑到', '基于', '根据']
  },
  {
    name: 'Precision',
    description: 'Using exact numbers rather than round figures',
    indicators: [/\d{1,3}\s*万/, /\d{5,7}/, 'precisely', 'exactly', 'specifically', '具体', '精确']
  },
  {
    name: 'Appreciation',
    description: 'Expressing gratitude before making requests',
    indicators: ['thank', 'appreciate', 'grateful', 'really like', 'excited about', '谢谢', '感谢', '很荣幸']
  },
  {
    name: 'Collaboration',
    description: 'Framing negotiation as a win-win partnership',
    indicators: ['together', 'partnership', 'mutually beneficial', 'work with', 'collaborate', 'both sides', '一起', '双方', '合作']
  },
  {
    name: 'Total Compensation',
    description: 'Looking at the full package, not just salary',
    indicators: ['total compensation', 'benefits', 'bonus', 'equity', 'stock', 'perks', 'package', '奖金', '股权', '福利', '期权', '总包']
  },
  {
    name: 'Alternatives',
    description: 'Being willing to consider non-monetary compensation',
    indicators: ['instead of', 'alternative', 'could we', 'what about', 'flexible', 'remote', '其他', '远程', '弹性']
  },
  {
    name: 'Timeline',
    description: 'Using timing as a negotiation lever',
    indicators: ['review', 'six months', 'year', 'timeline', 'future', 'growth', 'progression', '调薪', '晋升', '发展']
  }
];

class CoachAgent {
  constructor() {
    this.hasLLM = hasLLM();
  }

  async analyzeMessage(userMessage, bossResponse, bossType, round) {
    if (!this.hasLLM) {
      return this._getFallbackFeedback(userMessage, bossType);
    }

    try {
      const systemPrompt = `你是薪资谈判教练。只输出给用户的反馈正文，不要重复任务说明，不要输出分析框架或标题，不要解释你在做什么。直接用3-5句中文说出：用户做得好的地方、可以改进的地方、下一步建议。`;
      const bossTypeLabel = bossType === 'pushy' ? '强势严格' : bossType === 'supportive' ? '温暖支持' : '公平中立';
      const userPrompt = `第${round + 1}轮谈判，HR类型：${bossTypeLabel}。
用户说："${userMessage}"
HR回复："${bossResponse}"
请直接给出3-5句反馈：`;

      const content = await callLLM({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.7
      });
      return content ? content.trim() : this._getFallbackFeedback(userMessage, bossType);
    } catch (error) {
      console.error('Coach analysis error:', error.message);
      return this._getFallbackFeedback(userMessage, bossType);
    }
  }

  async generateFullAnalysis(session) {
    if (!session || !session.messages || !Array.isArray(session.messages)) {
      throw new Error('Invalid session: messages array required');
    }

    const allMessages = session.messages.map(m => m.content).join(' ');
    const tacticsUsed = this._detectTactics(allMessages);
    const userMessages = session.messages.filter(m => m.role === 'user').map(m => m.content);
    const bossMessages = session.messages.filter(m => m.role === 'boss').map(m => m.content);

    const scores = this._calculateScores(session, tacticsUsed);

    if (this.hasLLM) {
      try {
        const llmAnalysis = await this._generateLLMAnalysis(session, userMessages, bossMessages, tacticsUsed, scores);
        if (llmAnalysis) {
          return llmAnalysis;
        }
      } catch (error) {
        console.error('LLM analysis error:', error.message);
      }
    }

    return this._generateFallbackAnalysis(session, tacticsUsed, scores);
  }

  async _generateLLMAnalysis(session, userMessages, bossMessages, tacticsUsed, scores) {
    const conversationHistory = session.messages.map(m =>
      `${m.role === 'user' ? '候选人' : 'HR'}: ${m.content}`
    ).join('\n');

    const coachFeedbacks = session.coachFeedbacks || [];
    const feedbacksText = coachFeedbacks.length > 0
      ? coachFeedbacks.map((fb, i) =>
          `第${fb.round}轮 - 候选人："${fb.userMessage}" → 教练反馈：${fb.feedback}`
        ).join('\n')
      : '（无逐轮点评）';

    const systemPrompt = `你是薪资谈判教练，只输出最终分析内容，不要输出思考过程。`;

    const bossLabel = session.bossType === 'pushy' ? '沈傲霜（强势严格）' : session.bossType === 'supportive' ? '苏念卿（温暖支持）' : '黄豆豆（公平中立）';
    const finalOfferText = session.finalOffer ? `${(session.finalOffer / 10000).toFixed(0)}万` : '未达成';
    const medianText = session.marketRange?.ranges?.baseSalary?.median ? `${(session.marketRange.ranges.baseSalary.median / 10000).toFixed(0)}万` : '未知';
    const roundCount = session.messages.filter(m => m.role === 'user').length;

    const userPrompt = `HR类型：${bossLabel}，共${roundCount}轮，最终报价${finalOfferText}，市场中位数${medianText}

【完整对话记录】
${conversationHistory}

【每轮教练反馈】
${feedbacksText}

请严格按照下面的格式输出，每个区块用标记行分隔，不要添加任何额外解释：

===分析总结===
（200-300字，综合点评，必须引用候选人说的具体话）

===优势===
- （引用候选人原话）点评：...
- （引用候选人原话）点评：...
- （引用候选人原话）点评：...

===不足===
- （引用候选人原话）问题：...
- （引用候选人原话）问题：...
- （引用候选人原话）问题：...

===改进建议===
- 第X轮问题："候选人原话"→改进说法："更好的表达方式"
- 第X轮问题："候选人原话"→改进说法："更好的表达方式"
- 第X轮问题："候选人原话"→改进说法："更好的表达方式"
- 第X轮问题："候选人原话"→改进说法："更好的表达方式"
- 第X轮问题："候选人原话"→改进说法："更好的表达方式"

===推荐话术===
（如果重来，针对${bossLabel}这种HR，完整的谈判开场+关键时刻台词，至少150字）`;

    const rawContent = await callLLM({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 8000,
      temperature: 0.7
    });
    if (!rawContent) return null;

    // 用区块标记解析，比 JSON 更可靠
    const extractSection = (text, marker) => {
      const regex = new RegExp(`===${marker}===([\\s\\S]*?)(?:===|$)`);
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    const parseBullets = (text) =>
      text.split('\n')
        .map(l => l.replace(/^[-•*]\s*/, '').trim())
        .filter(l => l.length > 5);

    const detailedAnalysis = extractSection(rawContent, '分析总结') || rawContent;
    const strengthsRaw = extractSection(rawContent, '优势');
    const weaknessesRaw = extractSection(rawContent, '不足');
    const suggestionsRaw = extractSection(rawContent, '改进建议');
    const script = extractSection(rawContent, '推荐话术');

    const strengths = parseBullets(strengthsRaw);
    const weaknesses = parseBullets(weaknessesRaw);
    const improvementSuggestions = parseBullets(suggestionsRaw);

    return {
      sessionId: session.sessionId,
      tacticsUsed,
      scores,
      finalOffer: session.finalOffer,
      marketMedian: session.marketRange?.ranges?.baseSalary?.median,
      detailedAnalysis,
      coachFeedbacks,
      strengths: strengths.length > 0 ? strengths : ['请重新生成分析以获取具体评价'],
      weaknesses: weaknesses.length > 0 ? weaknesses : ['请重新生成分析以获取具体评价'],
      improvementSuggestions: improvementSuggestions.length > 0 ? improvementSuggestions : ['请重新生成分析以获取针对本次谈判的具体建议'],
      recommendedScript: script
    };
  }

  _extractSuggestions(analysis) {
    const suggestions = [];
    const lines = analysis.split('\n');
    let inSuggestionSection = false;

    for (const line of lines) {
      if (line.includes('建议') || line.includes('改进')) {
        inSuggestionSection = true;
      }
      if (inSuggestionSection && (line.startsWith('-') || line.startsWith('•') || line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.'))) {
        suggestions.push(line.replace(/^[-•\d.]\s*/, '').trim());
      }
    }

    if (suggestions.length === 0) {
      const match = analysis.match(/建议[：:]\s*([^\n]+)/);
      if (match) {
        suggestions.push(match[1].trim());
      }
    }

    return suggestions.length > 0 ? suggestions.slice(0, 5) : ['继续保持练习，提升谈判技巧'];
  }

  _extractStrengths(analysis) {
    const strengths = [];
    const lines = analysis.split('\n');
    let inStrengthSection = false;

    for (const line of lines) {
      if (line.includes('好') || line.includes('优点') || line.includes('亮点')) {
        inStrengthSection = true;
      }
      if (inStrengthSection && (line.startsWith('-') || line.startsWith('•') || line.match(/^\d+\./))) {
        strengths.push(line.replace(/^[-•\d.]\s*/, '').trim());
      }
    }

    return strengths.length > 0 ? strengths.slice(0, 3) : ['完成了谈判练习'];
  }

  _extractWeaknesses(analysis) {
    const weaknesses = [];
    const lines = analysis.split('\n');
    let inWeaknessSection = false;

    for (const line of lines) {
      if (line.includes('改进') || line.includes('不足') || line.includes('问题')) {
        inWeaknessSection = true;
      }
      if (inWeaknessSection && (line.startsWith('-') || line.startsWith('•') || line.match(/^\d+\./))) {
        weaknesses.push(line.replace(/^[-•\d.]\s*/, '').trim());
      }
    }

    return weaknesses.length > 0 ? weaknesses.slice(0, 3) : ['继续练习提升'];
  }

  _generateFallbackAnalysis(session, tacticsUsed, scores) {
    const allMessages = session.messages.map(m => m.content).join(' ');
    const suggestions = this._generateSuggestions(tacticsUsed, []);

    return {
      sessionId: session.sessionId,
      tacticsUsed,
      scores,
      finalOffer: session.finalOffer,
      marketMedian: session.marketRange?.ranges?.baseSalary?.median,
      detailedAnalysis: this._generateFallbackDetailedAnalysis(session, tacticsUsed),
      coachFeedbacks: session.coachFeedbacks || [],
      improvementSuggestions: suggestions,
      strengths: this._identifyStrengths(tacticsUsed),
      weaknesses: this._identifyWeaknesses(tacticsUsed)
    };
  }

  _generateFallbackDetailedAnalysis(session, tacticsUsed) {
    const userMessages = session.messages.filter(m => m.role === 'user');
    const bossMessages = session.messages.filter(m => m.role === 'boss');

    let analysis = `## 谈判表现分析\n\n`;
    analysis += `本次谈判共进行了${userMessages.length}轮对话。\n\n`;

    if (session.finalOffer && session.marketRange?.ranges?.baseSalary?.median) {
      const diff = session.finalOffer - session.marketRange.ranges.baseSalary.median;
      if (diff >= 0) {
        analysis += `**结果评价**：你成功获得了高于市场中位数的报价，表现不错！\n\n`;
      } else {
        analysis += `**结果评价**：最终报价略低于市场中位数，还有提升空间。\n\n`;
      }
    }

    if (tacticsUsed.length > 0) {
      analysis += `**使用的谈判技巧**：${tacticsUsed.map(t => t.name).join('、')}\n\n`;
    }

    analysis += `**建议**：\n`;
    analysis += `- 提前了解目标公司的薪资范围和福利待遇\n`;
    analysis += `- 准备好展示自己的优势和过往成果\n`;
    analysis += `- 不要只关注基本工资，也要考虑奖金、股权、福利\n`;

    return analysis;
  }

  _detectTactics(text) {
    const detected = [];
    const lowerText = text.toLowerCase();

    NEGOTIATION_TACTICS.forEach(tactic => {
      const found = tactic.indicators.some(indicator => {
        try {
          const regex = new RegExp(indicator, 'i');
          return regex.test(lowerText);
        } catch (e) {
          return lowerText.includes(indicator.toLowerCase());
        }
      });

      if (found) {
        detected.push({
          name: tactic.name,
          description: tactic.description
        });
      }
    });

    return detected;
  }

  _calculateScores(session, tacticsUsed) {
    const allMessages = session.messages.map(m => m.content).join(' ');
    const tacticsCount = tacticsUsed.length;

    let preparation = 50;
    if (allMessages.includes('市场') || allMessages.includes('调研') || allMessages.includes('了解')) {
      preparation += 20;
    }
    if (allMessages.match(/\d{1,3}\s*万/)) {
      preparation += 15;
    }
    if (tacticsUsed.some(t => t.name === 'Precision')) {
      preparation += 15;
    }

    let execution = Math.min(100, 40 + (tacticsCount * 10));

    let marketAwareness = 50;
    if (allMessages.includes('市场') || allMessages.includes('行情')) {
      marketAwareness += 20;
    }
    if (allMessages.includes('行业')) {
      marketAwareness += 15;
    }

    const total = Math.round((preparation + execution + marketAwareness) / 3);

    return {
      preparation: Math.min(100, preparation),
      execution: Math.min(100, execution),
      marketAwareness: Math.min(100, marketAwareness),
      total
    };
  }

  _identifyStrengths(tacticsUsed) {
    const strengths = [];

    if (tacticsUsed.some(t => t.name === 'Precision')) {
      strengths.push('使用了具体的数字，增加了可信度');
    }
    if (tacticsUsed.some(t => t.name === 'Justification')) {
      strengths.push('提供了理由支撑你的要求');
    }
    if (tacticsUsed.some(t => t.name === 'Appreciation')) {
      strengths.push('保持了礼貌专业的态度');
    }
    if (tacticsUsed.some(t => t.name === 'Total Compensation')) {
      strengths.push('关注了整体薪酬包，不仅仅是基本工资');
    }
    if (tacticsUsed.length >= 4) {
      strengths.push('使用了多种谈判技巧');
    }

    return strengths.length > 0 ? strengths : ['完成了谈判练习'];
  }

  _identifyWeaknesses(tacticsUsed) {
    const weaknesses = [];
    const usedNames = tacticsUsed.map(t => t.name);

    if (!usedNames.includes('Total Compensation')) {
      weaknesses.push('可以更多地讨论总薪酬包，包括奖金、股权、福利');
    }
    if (!usedNames.includes('Timeline')) {
      weaknesses.push('可以协商未来的薪资复议机会');
    }
    if (!usedNames.includes('Justification')) {
      weaknesses.push('可以提供更多理由来支撑你的要求');
    }
    if (tacticsUsed.length < 3) {
      weaknesses.push('可以使用更多样化的谈判技巧');
    }

    return weaknesses.length > 0 ? weaknesses : ['继续练习提升'];
  }

  _generateSuggestions(tacticsUsed, missedOpportunities) {
    const suggestions = [];

    if (!tacticsUsed.some(t => t.name === 'Total Compensation')) {
      suggestions.push('询问奖金结构、股权、福利等，最大化总薪酬');
    }
    if (!tacticsUsed.some(t => t.name === 'Timeline')) {
      suggestions.push('协商6个月后的薪资复议机会');
    }
    if (!tacticsUsed.some(t => t.name === 'Alternatives')) {
      suggestions.push('考虑协商远程办公、弹性时间等非薪资福利');
    }
    if (!tacticsUsed.some(t => t.name === 'Justification')) {
      suggestions.push('用具体的成果和数据来支撑你的薪资要求');
    }
    if (!tacticsUsed.some(t => t.name === 'Precision')) {
      suggestions.push('使用精确的数字而不是模糊的范围');
    }

    return suggestions.length > 0 ? suggestions : ['继续练习，尝试不同的谈判策略'];
  }

  _analyzeBossExperience(bossType) {
    const analyses = {
      pushy: '沈傲霜是强势严格的HR，需要用数据和成果来说服她。她会对你的要求提出质疑，需要准备好应对。',
      neutral: '林婉清是公平中立的HR，她会认真听取你的诉求。保持专业和礼貌，用合理的理由来支撑你的要求。',
      supportive: '苏念卿是温暖支持的HR，她会站在你的角度考虑问题。可以更开放地分享你的期望和顾虑。'
    };

    return analyses[bossType] || '这是一个标准的谈判场景。';
  }

  _getFallbackFeedback(userMessage, bossType) {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('谢谢') || lowerMessage.includes('感谢')) {
      return '很好，使用了感谢的表达！现在可以转向你的具体要求。';
    }
    if (lowerMessage.includes('因为') || lowerMessage.includes('由于') || lowerMessage.includes('考虑到')) {
      return '提供了很好的理由！试着用更具体的数字来支持你的要求。';
    }
    if (userMessage.match(/\d{1,3}\s*万/)) {
      return '使用了具体的数字，很好！可以考虑讨论总薪酬包。';
    }
    if (lowerMessage.includes('奖金') || lowerMessage.includes('股权') || lowerMessage.includes('福利')) {
      return '很好地关注了整体薪酬包！可以考虑协商未来的调薪时间表。';
    }

    const genericFeedback = [
      '试着用具体的市场数据来支撑你的要求。',
      '可以先表达感谢，然后提出你的具体期望。',
      '使用精确的数字而不是范围，这样可以增加可信度。',
      '记得讨论总薪酬，而不仅仅是基本工资。',
      '试着将你的要求框架化为对双方都有利。'
    ];

    return genericFeedback[Math.floor(Math.random() * genericFeedback.length)];
  }
}

module.exports = new CoachAgent();
