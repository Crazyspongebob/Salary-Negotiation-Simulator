require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5174;

// Check if Q-folder exists
const Q_FOLDER_PATH = path.join(__dirname, '..', 'Q-folder');
const hasQFolder = fs.existsSync(Q_FOLDER_PATH);

console.log(`📁 Q-folder exists: ${hasQFolder}`);
console.log(`🎮 Demo mode: ${!hasQFolder}`);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/negotiation', require('./routes/negotiation'));
app.use('/api/salary', require('./routes/salary'));

// Demo routes
try {
  const { router: demoRouter, preGenerateAudio } = require('./routes/demo');
  app.use('/api/demo', demoRouter);
  
  if (hasQFolder) {
    preGenerateAudio().then(() => {
      console.log('✅ Demo audio pre-generated');
    }).catch(e => {
      console.log('⚠️ Demo audio generation skipped:', e.message);
    });
  }
} catch (e) {
  console.log('⚠️ Demo routes not available');
}

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    mode: hasQFolder ? 'full' : 'demo',
    timestamp: new Date().toISOString() 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  if (hasQFolder) {
    console.log('✅ Full mode enabled with API keys');
  } else {
    console.log('🎮 Demo mode enabled (no API keys)');
    console.log('💡 Add Q-folder with .env file to enable full features');
  }
});
