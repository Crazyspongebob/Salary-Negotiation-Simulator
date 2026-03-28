const express = require('express');
const router = express.Router();
const salaryService = require('../services/salaryService');
const { callLLM, hasLLM } = require('../services/llmClient');

// Get market data for a role and location
router.get('/market/:role/:location', (req, res, next) => {
  try {
    const { role, location } = req.params;
    const data = salaryService.getMarketData(role, location);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

// Get LLM-generated market insights (dynamic, per role+location+industry+education)
router.get('/insights', async (req, res) => {
  const { role, location, industry, education } = req.query;
  if (!role || !location) {
    return res.status(400).json({ error: 'role and location required' });
  }

  if (!hasLLM()) {
    return res.json({ insights: null });
  }

  try {
    const educationLabel = { bachelor: '本科', master: '硕士', phd: '博士' }[education] || '本科';
    const prompt = `你是一名专业的薪资顾问，请针对以下求职场景，给出简洁的市场分析（150字以内，要有具体数据感）：

岗位：${role}
城市：${location}
行业：${industry || '互联网'}
学历：${educationLabel}

请输出3条关键市场洞察，每条一句话，涵盖：薪资竞争力、谈判空间、市场需求趋势。直接输出三条，不要标题和编号前缀以外的内容。`;

    const content = await callLLM({
      messages: [
        { role: 'system', content: '你是薪资市场分析专家，只输出分析内容，不输出任何思考过程。' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 800,
      temperature: 0.7
    });

    const lines = (content || '').trim().split('\n').filter(l => l.trim()).slice(0, 3);
    res.json({ insights: lines });
  } catch (error) {
    console.error('Market insights error:', error.message);
    res.json({ insights: null });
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
