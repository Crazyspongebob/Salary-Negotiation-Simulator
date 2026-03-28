const express = require('express');
const router = express.Router();
const DEMO_DATA = require('../data/demo-data');
const voiceService = require('../services/voiceService');
const fs = require('fs');
const path = require('path');

let preGeneratedAudio = null;

async function preGenerateAudio() {
  if (preGeneratedAudio) return preGeneratedAudio;
  
  const audioBuffers = [];
  const defaultVoice = 'Chinese (Mandarin)_Warm_Bestie';
  
  for (const message of DEMO_DATA.messages) {
    if (message.role === 'boss') {
      try {
        const result = await voiceService.synthesizeSpeech(message.content, defaultVoice);
        if (result.success) {
          audioBuffers.push({
            messageIndex: DEMO_DATA.messages.indexOf(message),
            audioHex: result.audioHex
          });
        }
      } catch (error) {
        console.error('Failed to generate audio for demo:', error.message);
      }
    }
  }
  
  preGeneratedAudio = audioBuffers;
  return audioBuffers;
}

router.get('/data', (req, res) => {
  res.json({
    ...DEMO_DATA,
    audioReady: preGeneratedAudio !== null
  });
});

router.get('/audio/:index', (req, res) => {
  const index = parseInt(req.params.index);
  
  if (!preGeneratedAudio) {
    return res.status(404).json({ error: 'Audio not pre-generated' });
  }
  
  const audioData = preGeneratedAudio.find(a => a.messageIndex === index);
  if (!audioData) {
    return res.status(404).json({ error: 'Audio not found' });
  }
  
  const audioBuffer = voiceService.hexToBuffer(audioData.audioHex);
  
  res.set({
    'Content-Type': 'audio/mp3',
    'Content-Length': audioBuffer.length
  });
  
  res.send(audioBuffer);
});

router.post('/generate', async (req, res) => {
  try {
    const audioBuffers = await preGenerateAudio();
    res.json({ 
      success: true, 
      message: 'Demo audio generated',
      audioCount: audioBuffers.length 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = { router, preGenerateAudio };
