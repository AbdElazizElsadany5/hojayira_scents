const path = require('path');
const fs = require('fs');
const express = require('express');
const app = require('./app');
const { ensureDbReady } = require('./config/db');

// Serve built React frontend in standalone Node production (outside Vercel)
const frontendDistDir = path.join(__dirname, '../frontend/dist');
if (!process.env.VERCEL && process.env.NODE_ENV === 'production' && fs.existsSync(path.join(frontendDistDir, 'index.html'))) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(frontendDistDir, 'index.html'));
    }
    return next();
  });
}

const PORT = process.env.PORT || 5000;

ensureDbReady()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Hojayira Scents Server running on port ${PORT}`);
    });
  })
  .catch(() => {
    process.exit(1);
  });
