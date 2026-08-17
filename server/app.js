const express = require('express');
const cors = require('cors');
const path = require('path');
const { seed } = require('./seed');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api')) {
      console.log(`[HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Auto seed database on startup
seed();

// API Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/wishlist', require('./routes/wishlist'));
app.use('/api/newsletter', require('./routes/newsletter'));
app.use('/api/admin', require('./routes/admin'));

// Public Site Settings for Dynamic Storefront Hydration
app.get('/api/settings', (req, res) => {
  try {
    const { getDb } = require('./db');
    const db = getDb();
    const settings = db.getSettings();
    res.json({
      success: true,
      data: settings
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    brand: 'AVANZO STREETWEAR',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.static(path.join(__dirname, '..')));

// Dedicated Admin Panel Route (Secret URL)
app.get('/ladkilekebhagofiradminbanoge', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});

// Fallback for SPA/Frontend root
app.get('/', (req, res) => {
  const indexPath = path.join(__dirname, '..', 'index.html');
  const codeHtmlPath = path.join(__dirname, '..', 'code.html');
  const fs = require('fs');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.sendFile(codeHtmlPath);
  }
});

// 404 API Route handler
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `API route ${req.originalUrl} not found`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

// Start Server if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`⚡ AVANZO STREETWEAR BACKEND SERVER LIVE`);
    console.log(`📡 Listening at http://localhost:${PORT}`);
    console.log(`🔥 API Health: http://localhost:${PORT}/api/health`);
    console.log(`🛍️  API Products: http://localhost:${PORT}/api/products`);
    console.log(`======================================================\n`);
  });
}

module.exports = app;
