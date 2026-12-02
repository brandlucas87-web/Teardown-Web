const express = require('express');
const path = require('path');
const fs = require('fs');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 8080;
const DIST_DIR = __dirname;

// Enable compression
app.use(compression());

// CORS headers for GitHub raw requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

// Serve manifest.json (generated at build time)
app.get('/manifest.json', (req, res) => {
  const manifestPath = path.join(DIST_DIR, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(manifestPath);
  } else {
    res.status(404).json({ error: 'Manifest not found' });
  }
});

// Serve data_manifest.json (alias for compatibility)
app.get('/data_manifest.json', (req, res) => {
  const manifestPath = path.join(DIST_DIR, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    res.setHeader('Content-Type', 'application/json');
    res.sendFile(manifestPath);
  } else {
    res.status(404).json({ error: 'Manifest not found' });
  }
});

// Log endpoint for WASM console output
app.post('/td_log', express.text({ type: '*/*' }), (req, res) => {
  console.log('[WEB_LOG]', req.body);
  res.status(204).end();
});

// Static file serving with proper MIME types
app.use((req, res, next) => {
  console.log('[STATIC] Request:', req.method, req.url);
  next();
});
app.use(express.static(DIST_DIR, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.wasm')) {
      res.setHeader('Content-Type', 'application/wasm');
    } else if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
    // Cache static assets for 1 hour
    if (!filePath.endsWith('.html') && !filePath.endsWith('.json')) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    } else {
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

// SPA fallback - serve index.html for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

// Start server (for local development)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[Teardown Web] Server running at http://localhost:${PORT}/`);
    console.log(`[Teardown Web] Serving from: ${DIST_DIR}`);
  });
}

// Export for Netlify Functions / serverless
module.exports = app;