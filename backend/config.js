const fs = require('fs');
const path = require('path');

const Q_FOLDER_PATH = path.join(__dirname, '..', 'Q-folder');

function hasQFolder() {
  return fs.existsSync(Q_FOLDER_PATH);
}

function getEnvConfig() {
  const qFolderExists = hasQFolder();
  
  if (qFolderExists) {
    const envPath = path.join(Q_FOLDER_PATH, 'backend', '.env');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf-8');
      const config = {};
      envContent.split('\n').forEach(line => {
        const [key, value] = line.split('=');
        if (key && value) {
          config[key.trim()] = value.trim();
        }
      });
      return config;
    }
  }
  
  return {
    PORT: 5174,
    NODE_ENV: 'development',
    DEMO_MODE: 'true'
  };
}

module.exports = {
  hasQFolder,
  getEnvConfig,
  Q_FOLDER_PATH
};
