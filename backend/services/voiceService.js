const fetch = require('node-fetch');

const APIPING_API_KEY = process.env.VOICE_API_KEY || process.env.LLM_API_KEY;
const APIPING_BASE_URL = process.env.VOICE_BASE_URL || process.env.LLM_BASE_URL || 'https://aiping.cn/api/v1';

if (!APIPING_API_KEY) {
  console.warn('WARNING: VOICE_API_KEY and LLM_API_KEY not set. Voice synthesis will fail.');
}

const DEFAULT_VOICES = {
  pushy: {
    voiceId: 'female-yujie',
    name: '御姐音色',
    description: '成熟干练，气场强大'
  },
  neutral: {
    voiceId: 'Chinese (Mandarin)_Reliable_Executive',
    name: '沉稳高管',
    description: '沉稳大气，领导风范'
  },
  supportive: {
    voiceId: 'Chinese (Mandarin)_Gentleman',
    name: '温润男声',
    description: '温和儒雅，平易近人'
  }
};

const AVAILABLE_VOICES = [
  { id: 'female-yujie', name: '御姐音色', description: '成熟干练，气场强大', gender: 'female' },
  { id: 'female-shaonv', name: '少女音色', description: '青春活泼，元气满满', gender: 'female' },
  { id: 'female-chengshu', name: '成熟女性', description: '稳重专业，值得信赖', gender: 'female' },
  { id: 'female-tianmei', name: '甜美女性', description: '温柔甜美，亲和力强', gender: 'female' },
  { id: 'male-qn-jingying', name: '精英青年', description: '干练专业，职场精英', gender: 'male' },
  { id: 'male-qn-badao', name: '霸道青年', description: '强势果断，气场强大', gender: 'male' },
  { id: 'Chinese (Mandarin)_Gentleman', name: '温润男声', description: '温和儒雅，平易近人', gender: 'male' },
  { id: 'Chinese (Mandarin)_Radio_Host', name: '电台男主播', description: '磁性嗓音，专业播报', gender: 'male' },
  { id: 'Chinese (Mandarin)_News_Anchor', name: '新闻女声', description: '专业播报，字正腔圆', gender: 'female' },
  { id: 'Chinese (Mandarin)_Warm_Bestie', name: '温暖闺蜜', description: '温暖真诚，亲切友好', gender: 'female' },
  { id: 'Chinese (Mandarin)_Sweet_Lady', name: '甜美女声', description: '甜美可人，亲和力强', gender: 'female' },
  { id: 'Chinese (Mandarin)_Southern_Young_Man', name: '南方小哥', description: '温和亲切，邻家男孩', gender: 'male' },
  { id: 'Chinese (Mandarin)_Sincere_Adult', name: '真诚青年', description: '真诚可靠，值得信赖', gender: 'male' },
  { id: 'Chinese (Mandarin)_Mature_Woman', name: '傲娇御姐', description: '成熟魅力，气场强大', gender: 'female' },
  { id: 'Chinese (Mandarin)_Reliable_Executive', name: '沉稳高管', description: '沉稳大气，领导风范', gender: 'male' }
];

async function synthesizeSpeech(text, voiceId = 'female-yujie', options = {}) {
  if (!APIPING_API_KEY) {
    return { success: false, error: 'Voice API key not configured' };
  }

  const { speed = 1.0, volume = 1.0, pitch = 0 } = (options && typeof options === 'object' ? options : {});

  try {
    const response = await fetch(`${APIPING_BASE_URL}/audio/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${APIPING_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'MiniMax-Speech-2.8-hd',
        text: text,
        stream: false,
        voice_setting: {
          voice_id: voiceId,
          speed: speed,
          vol: volume,
          pitch: pitch
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Speech synthesis failed: ${error}`);
    }

    const data = await response.json();

    if (data.data && data.data.audio) {
      return {
        success: true,
        audioHex: data.data.audio,
        format: 'mp3'
      };
    }

    throw new Error('No audio data in response');
  } catch (error) {
    console.error('Speech synthesis error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

function hexToBuffer(hexString) {
  return Buffer.from(hexString, 'hex');
}

function getDefaultVoiceForBoss(bossType) {
  return DEFAULT_VOICES[bossType] || DEFAULT_VOICES.neutral;
}

function getAvailableVoices() {
  return AVAILABLE_VOICES;
}

function getVoiceById(voiceId) {
  return AVAILABLE_VOICES.find(v => v.id === voiceId);
}

module.exports = {
  synthesizeSpeech,
  hexToBuffer,
  getDefaultVoiceForBoss,
  getAvailableVoices,
  getVoiceById,
  DEFAULT_VOICES,
  AVAILABLE_VOICES
};
