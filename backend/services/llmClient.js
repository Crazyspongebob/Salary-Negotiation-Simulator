/**
 * LLM client with automatic fallback to GLM when primary (kimi) fails.
 *
 * Usage:
 *   const { callLLM } = require('./llmClient');
 *   const content = await callLLM({ model, messages, max_tokens, temperature });
 *   // Returns the text content string, or throws if both providers fail.
 */

const OpenAI = require('openai');

function buildClient(baseURL, apiKey) {
  if (!apiKey) return null;
  return new OpenAI({ apiKey, baseURL });
}

function getPrimaryClient() {
  return buildClient(
    process.env.LLM_BASE_URL || 'https://aiping.cn/api/v1',
    process.env.LLM_API_KEY
  );
}

function getFallbackClient() {
  return buildClient(
    process.env.GLM_BASE_URL || 'https://open.bigmodel.cn/api/coding/paas/v4',
    process.env.GLM_API_KEY
  );
}

function extractContent(response) {
  const msg = response.choices[0]?.message;
  return msg?.content || msg?.reasoning_content || null;
}

/**
 * Call LLM with automatic fallback.
 * @param {object} params - { messages, max_tokens, temperature, system? }
 * @param {string} [primaryModel] - overrides LLM_MODEL env
 * @param {string} [fallbackModel] - overrides GLM_MODEL env
 * @returns {Promise<string>} the response text
 */
async function callLLM(params, primaryModel, fallbackModel) {
  const primary = getPrimaryClient();
  const fallback = getFallbackClient();

  const pModel = primaryModel || process.env.LLM_MODEL || 'kimi-k2.5';
  const fModel = fallbackModel || process.env.GLM_MODEL || 'glm-4-flash';

  const requestParams = {
    messages: params.messages,
    max_tokens: params.max_tokens || 2000,
    temperature: params.temperature ?? 0.7,
  };

  // Try primary
  if (primary) {
    try {
      const response = await primary.chat.completions.create({
        ...requestParams,
        model: pModel,
      });
      const content = extractContent(response);
      if (content) return content;
      throw new Error('Empty response from primary LLM');
    } catch (err) {
      console.warn(`[LLM] Primary (${pModel}) failed: ${err.message} — trying fallback`);
    }
  }

  // Try fallback
  if (fallback) {
    try {
      const response = await fallback.chat.completions.create({
        ...requestParams,
        model: fModel,
      });
      const content = extractContent(response);
      if (content) return content;
      throw new Error('Empty response from fallback LLM');
    } catch (err) {
      console.error(`[LLM] Fallback (${fModel}) also failed: ${err.message}`);
      throw err;
    }
  }

  throw new Error('No LLM client available (missing API keys)');
}

/**
 * Returns true if at least one LLM provider is configured.
 */
function hasLLM() {
  return !!(process.env.LLM_API_KEY || process.env.GLM_API_KEY);
}

module.exports = { callLLM, hasLLM, getPrimaryClient, getFallbackClient };
