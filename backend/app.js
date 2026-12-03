const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// CORS (works seamlessly on same-origin Vercel AND split deployments)
app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : '*',
    credentials: true,
  })
);
app.use(express.json());

// Only touch local disk when NOT running on Vercel's read-only serverless filesystem
if (!process.env.VERCEL) {
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  const publicImagesDir = path.join(__dirname, '../frontend/public/images');
  const rootImagesDir = path.join(__dirname, '../images');
  if (fs.existsSync(publicImagesDir)) {
    app.use('/images', express.static(publicImagesDir));
  }
  if (fs.existsSync(rootImagesDir)) {
    app.use('/images', express.static(rootImagesDir));
  }
}

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/site', require('./routes/siteRoutes'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', brand: 'Hojayira Scents API', env: process.env.VERCEL ? 'vercel' : 'local' });
});

module.exports = app;
