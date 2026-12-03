const app = require('../backend/app');
const { ensureDbReady } = require('../backend/config/db');

module.exports = async (req, res) => {
  try {
    await ensureDbReady();
    return app(req, res);
  } catch (error) {
    console.error('Vercel API Error:', error.message);
    return res.status(500).json({
      message: 'Database connection error. Please check MONGO_URI environment variable on Vercel.',
      error: error.message,
    });
  }
};
