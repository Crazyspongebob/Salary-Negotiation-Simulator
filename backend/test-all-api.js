const OpenAI = require('openai');

async function testAPI() {
  console.log('=== AI API 速度测试 ===\n');
  console.log('测试时间:', new Date().toLocaleString('zh-CN'));
  console.log('');
  
  const aipingKey = 'QC-4f4bead3280ea8ee690be5084d64f7b7-1ad47a423d73a981b22590db9fa18bec';
  const zhipuKey = '95fbc9d36d354f85bfbef2b7c0eeba59.6VSmp2dKCcapPC9w';
  
  const tests = [
    {
      name: 'AIping - Kimi-K2.5',
      client: new OpenAI({ apiKey: aipingKey, baseURL: 'https://aiping.cn/api/v1' }),
      model: 'kimi-k2.5'
    },
    {
      name: 'AIping - GLM-5',
      client: new OpenAI({ apiKey: aipingKey, baseURL: 'https://aiping.cn/api/v1' }),
      model: 'glm-5'
    },
    {
      name: 'AIping - GLM-4.7-Flash',
      client: new OpenAI({ apiKey: aipingKey, baseURL: 'https://aiping.cn/api/v1' }),
      model: 'glm-4.7-flash'
    },
    {
      name: 'AIping - MiniMax-M2.5',
      client: new OpenAI({ apiKey: aipingKey, baseURL: 'https://aiping.cn/api/v1' }),
      model: 'minimax-m2.5'
    },
    {
      name: 'AIping - MiniMax-M2.7',
      client: new OpenAI({ apiKey: aipingKey, baseURL: 'https://aiping.cn/api/v1' }),
      model: 'minimax-m2.7'
    },
    {
      name: '智谱官方 - GLM-4.7',
      client: new OpenAI({ apiKey: zhipuKey, baseURL: 'https://open.bigmodel.cn/api/paas/v4' }),
      model: 'glm-4.7'
    },
    {
      name: '智谱官方 - GLM-4.7-Flash',
      client: new OpenAI({ apiKey: zhipuKey, baseURL: 'https://open.bigmodel.cn/api/paas/v4' }),
      model: 'glm-4.7-flash'
    },
    {
      name: '智谱官方 - GLM-4-Flash (对照)',
      client: new OpenAI({ apiKey: zhipuKey, baseURL: 'https://open.bigmodel.cn/api/paas/v4' }),
      model: 'glm-4-flash'
    }
  ];
  
  const results = [];
  
  for (const test of tests) {
    console.log(`\n【${test.name}】`);
    console.log(`  Model: ${test.model}`);
    
    const testResults = [];
    
    for (let i = 1; i <= 3; i++) {
      const start = Date.now();
      try {
        const response = await test.client.chat.completions.create({
          model: test.model,
          messages: [
            { role: 'system', content: '你是沈傲霜，一位中国企业的HR总监。' },
            { role: 'user', content: '你好，我想了解一下薪资待遇。' }
          ],
          max_tokens: 80,
          temperature: 0.7
        });
        const elapsed = Date.now() - start;
        const content = response.choices[0].message.content;
        testResults.push({ round: i, elapsed, success: true });
        console.log(`  第${i}次: ${elapsed}ms ✓`);
      } catch (error) {
        const elapsed = Date.now() - start;
        testResults.push({ round: i, elapsed, success: false });
        console.log(`  第${i}次: 失败 - ${error.message.substring(0, 60)}`);
      }
    }
    
    const successTests = testResults.filter(t => t.success);
    if (successTests.length > 0) {
      const avgTime = successTests.reduce((a, b) => a + b.elapsed, 0) / successTests.length;
      results.push({
        name: test.name,
        model: test.model,
        success: successTests.length,
        avgTime: Math.round(avgTime),
        minTime: Math.min(...successTests.map(t => t.elapsed)),
        maxTime: Math.max(...successTests.map(t => t.elapsed))
      });
    } else {
      results.push({
        name: test.name,
        model: test.model,
        success: 0,
        avgTime: null
      });
    }
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('测试结果汇总');
  console.log('='.repeat(70));
  console.log('');
  console.log('排名 | API/模型 | 成功率 | 平均延迟 | 最快 | 最慢');
  console.log('-'.repeat(70));
  
  const successResults = results
    .filter(r => r.success > 0)
    .sort((a, b) => a.avgTime - b.avgTime);
  
  successResults.forEach((r, i) => {
    console.log(`#${i + 1} | ${r.name.substring(0, 25).padEnd(25)} | ${r.success}/3 | ${r.avgTime}ms | ${r.minTime}ms | ${r.maxTime}ms`);
  });
  
  const failedResults = results.filter(r => r.success === 0);
  if (failedResults.length > 0) {
    console.log('');
    console.log('失败的API:');
    failedResults.forEach(r => {
      console.log(`  ✗ ${r.name} (${r.model})`);
    });
  }
  
  console.log('');
  console.log('推荐: 延迟越低越好，建议选择平均延迟 < 3000ms 的模型');
}

testAPI().catch(console.error);
