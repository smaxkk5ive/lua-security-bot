/**
 * Lua Security - Web Dashboard Server
 * Modern dark-themed dashboard for script management
 */

const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

require('dotenv').config();

const app = express();
const PORT = process.env.WEB_PORT || 3000;
const API_BASE = process.env.API_BASE || `http://localhost:${PORT}`;
const API_SECRET = process.env.API_SECRET || 'dev-secret';

// ===== MIDDLEWARE =====
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// ===== PASSPORT DISCORD STRATEGY =====
passport.use(new DiscordStrategy({
  clientID: process.env.DISCORD_CLIENT_ID,
  clientSecret: process.env.DISCORD_CLIENT_SECRET,
  callbackURL: process.env.DISCORD_CALLBACK_URL || `${API_BASE}/auth/discord/callback`,
  scope: ['identify', 'guilds', 'guilds.members.read']
}, (accessToken, refreshToken, profile, done) => {
  profile.accessToken = accessToken;
  profile.refreshToken = refreshToken;
  return done(null, profile);
}));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// ===== HELPER FUNCTIONS =====
async function apiRequest(endpoint, method = 'GET', data = null, userToken = null) {
  const headers = {
    'Content-Type': 'application/json',
    'x-api-secret': API_SECRET
  };
  if (userToken) headers['Authorization'] = `Bearer ${userToken}`;

  try {
    const config = { method, url: `${API_BASE}/api${endpoint}`, headers, timeout: 10000 };
    if (data) config.data = data;
    const res = await axios(config);
    return res.data;
  } catch (err) {
    console.error(`API Error [${method} ${endpoint}]:`, err.response?.data || err.message);
    throw err;
  }
}

function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
}

function requireOwner(req, res, next) {
  const ownerIds = (process.env.OWNER_IDS || '').split(',').map(id => id.trim());
  if (req.isAuthenticated() && ownerIds.includes(req.user.id)) return next();
  return res.status(403).render('error', { message: 'Owner access required', user: req.user });
}

// ===== TEMPLATE ENGINE (Simple) =====
app.set('views', path.join(__dirname, 'views'));
app.engine('html', (filePath, options, callback) => {
  fs.readFile(filePath, 'utf8', (err, content) => {
    if (err) return callback(err);
    let rendered = content;
    for (const [key, value] of Object.entries(options)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      rendered = rendered.replace(regex, typeof value === 'object' ? JSON.stringify(value) : value);
    }
    // Handle conditionals
    rendered = rendered.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, key, content) => {
      return options[key] ? content : '';
    });
    rendered = rendered.replace(/\{\{#unless\s+(\w+)\}\}([\s\S]*?)\{\{\/unless\}\}/g, (match, key, content) => {
      return !options[key] ? content : '';
    });
    // Handle loops
    rendered = rendered.replace(/\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g, (match, key, content) => {
      const arr = options[key] || [];
      return arr.map((item, i) => content
        .replace(/\{\{this\}\}/g, item)
        .replace(/\{\{(\w+)\}\}/g, (m, k) => item[k] ?? '')
        .replace(/\{\{@index\}\}/g, i)
      ).join('');
    });
    callback(null, rendered);
  });
});
app.set('view engine', 'html');

// ===== ROUTES =====

// Auth routes
app.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('login', { user: req.user });
});

app.get('/auth/discord', passport.authenticate('discord'));

app.get('/auth/discord/callback',
  passport.authenticate('discord', { failureRedirect: '/login' }),
  (req, res) => res.redirect('/dashboard')
);

app.get('/logout', (req, res) => {
  req.logout(() => res.redirect('/'));
});

// Main pages
app.get('/', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('landing', { user: req.user });
});

app.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const [scripts, keys, premium, stats] = await Promise.all([
      apiRequest('/scripts/internal', 'GET', null, req.user.accessToken).catch(() => []),
      apiRequest('/keys', 'GET', null, req.user.accessToken).catch(() => []),
      apiRequest('/premium/status', 'GET', null, req.user.accessToken).catch(() => ({ premium: false, ultra: false })),
      apiRequest('/user/stats', 'GET', null, req.user.accessToken).catch(() => ({}))
    ]);
    res.render('dashboard', { user: req.user, scripts, keys, premium, stats });
  } catch (err) {
    res.render('dashboard', { user: req.user, scripts: [], keys: [], premium: { premium: false }, stats: {} });
  }
});

app.get('/scripts', requireAuth, async (req, res) => {
  const scripts = await apiRequest('/scripts/internal', 'GET', null, req.user.accessToken).catch(() => []);
  res.render('scripts', { user: req.user, scripts });
});

app.get('/scripts/new', requireAuth, (req, res) => {
  res.render('script-editor', { user: req.user, script: null, isNew: true });
});

app.get('/scripts/:id/edit', requireAuth, async (req, res) => {
  const script = await apiRequest(`/scripts/internal/${req.params.id}`, 'GET', null, req.user.accessToken).catch(() => null);
  if (!script) return res.status(404).render('error', { message: 'Script not found', user: req.user });
  if (script.ownerId !== req.user.id) return res.status(403).render('error', { message: 'Not your script', user: req.user });
  res.render('script-editor', { user: req.user, script, isNew: false });
});

app.get('/keys', requireAuth, async (req, res) => {
  const keys = await apiRequest('/keys', 'GET', null, req.user.accessToken).catch(() => []);
  const scripts = await apiRequest('/scripts/internal', 'GET', null, req.user.accessToken).catch(() => []);
  res.render('keys', { user: req.user, keys, scripts });
});

app.get('/premium', requireAuth, async (req, res) => {
  const premium = await apiRequest('/premium/status', 'GET', null, req.user.accessToken).catch(() => ({ premium: false, ultra: false, plan: 'free' }));
  res.render('premium', { user: req.user, premium });
});

app.get('/panels', requireAuth, async (req, res) => {
  const panels = await apiRequest('/panels', 'GET', null, req.user.accessToken).catch(() => []);
  const scripts = await apiRequest('/scripts/internal', 'GET', null, req.user.accessToken).catch(() => []);
  const guilds = req.user.guilds || [];
  res.render('panels', { user: req.user, panels, scripts, guilds });
});

// API Routes (for frontend AJAX)
app.post('/api/scripts', requireAuth, async (req, res) => {
  try {
    const result = await apiRequest('/scripts', 'POST', { ...req.body, ownerId: req.user.id }, req.user.accessToken);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to create script' });
  }
});

app.put('/api/scripts/:id', requireAuth, async (req, res) => {
  try {
    const script = await apiRequest(`/scripts/internal/${req.params.id}`, 'GET', null, req.user.accessToken);
    if (script.ownerId !== req.user.id) return res.status(403).json({ error: 'Not your script' });
    const result = await apiRequest(`/scripts/${req.params.id}`, 'PUT', req.body, req.user.accessToken);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to update script' });
  }
});

app.delete('/api/scripts/:id', requireAuth, async (req, res) => {
  try {
    const script = await apiRequest(`/scripts/internal/${req.params.id}`, 'GET', null, req.user.accessToken);
    if (script.ownerId !== req.user.id) return res.status(403).json({ error: 'Not your script' });
    await apiRequest(`/scripts/${req.params.id}`, 'DELETE', null, req.user.accessToken);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to delete script' });
  }
});

app.post('/api/keys', requireAuth, async (req, res) => {
  try {
    const result = await apiRequest('/keys', 'POST', { ...req.body, createdBy: req.user.id }, req.user.accessToken);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to create key' });
  }
});

app.post('/api/panels', requireAuth, async (req, res) => {
  try {
    const result = await apiRequest('/panels', 'POST', { ...req.body, ownerId: req.user.id }, req.user.accessToken);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to create panel' });
  }
});

// Owner-only API
app.post('/api/admin/premium-keys', requireOwner, async (req, res) => {
  try {
    const result = await apiRequest('/premiumkey/create', 'POST', { ...req.body, createdBy: req.user.id });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.response?.data?.message || 'Failed to create premium key' });
  }
});

app.get('/api/admin/stats', requireOwner, async (req, res) => {
  try {
    const result = await apiRequest('/admin/stats', 'GET');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: Date.now() }));

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found', user: req.user });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).render('error', { message: 'Internal server error', user: req.user });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║           Lua Security Dashboard Server                  ║
║                    Running on port ${PORT}                   ║
╚══════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;