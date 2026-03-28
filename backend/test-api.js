const OpenAI = require('openai');

async function testAPI() {
  console.log('=== 测试智谱 GLM API ===\n');
  
  const tests = [
    {
      name: '智谱 GLM 官方 API',
      client: new OpenAI({
        apiKey: '95fbc9d36d354f85bfbef2b7c0eeba59.6VSmp2dKCcapPC9w',
        baseURL: 'https://open.bigmodel.cn/api/paas/v4'
      }),
      model: 'glm-4-flash'
    }
  ];
  
  for (const test of tests) {
    console.log(`测试: ${test.name}`);
    console.log(`Model: ${test.model}`);
    
    const results = [];
    
    for (let i = 1; i <= 3; i++) {
      const start = Date.now();
      try {
        const response = await test.client.chat.completions.create({
          model: test.model,
          messages: [
            { role: 'system', content: '你是一位中国企业的HR，正在和候选人谈薪资。请用中文回复。' },
            { role: 'user', content: '你好，我想了解一下薪资待遇。' }
          ],
          max_tokens: 100,
          temperature: 0.7
        });
        const elapsed = Date.now() - start;
        const content = response.choices[0].message.content;
        results.push({ round: i, elapsed, success: true });
        console.log(`  第${i}次: ${elapsed}ms - ${content.substring(0, 40)}...`);
      } catch (error) {
        const elapsed = Date.now() - start;
        results.push({ round: i, elapsed, success: false });
        console.log(`  第${i}次失败: ${error.message}`);
      }
    }
    
    const successTests = results.filter(t => t.success);
    if (successTests.length > 0) {
      const avgTime = successTests.reduce((a, b) => a + b.elapsed, 0) / successTests.length;
      console.log(`\n  结果: 成功 ${successTests.length}/3, 平均延迟 ${Math.round(avgTime)}ms`);
      console.log(`  最快: ${Math.min(...successTests.map(t => t.elapsed))}ms`);
      console.log(`  最慢: ${Math.max(...successTests.map(t => t.elapsed))}ms\n`);
    }
  }
}

testAPI().catch(console.error);
