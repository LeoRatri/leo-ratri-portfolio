import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createId, getPublicPayload, readDB, writeDB } from './store.js';
import {
  clearSessionCookie,
  getAuthenticatedUser,
  hashPassword,
  requireAuth,
  seedAdminFromEnvIfPresent,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from './auth.js';
import {
  sanitizeString,
  validateHighlight,
  validatePillar,
  validateProject,
  validateSite,
  validateSocialLink,
  validateWriting,
} from './validate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

seedAdminFromEnvIfPresent();

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);
app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again shortly.' },
});

// --- Health Check ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// --- Public Portfolio Endpoint ---
app.get('/api/portfolio', (_req, res) => {
  try {
    const db = readDB();
    const payload = getPublicPayload(db);
    // Only expose published writing posts to the public site
    payload.writings = payload.writings.filter((post) => post.published !== false);
    res.json(payload);
  } catch {
    res.status(500).json({ error: 'Failed to load portfolio data.' });
  }
});

// --- Auth Endpoints ---
app.get('/api/auth/status', (req, res) => {
  const db = readDB();
  const user = getAuthenticatedUser(req);
  res.json({
    needsSetup: !db.admin,
    authenticated: Boolean(user),
    username: user?.username || null,
  });
});

app.post('/api/auth/setup', authLimiter, (req, res) => {
  const db = readDB();
  if (db.admin) {
    return res.status(409).json({ error: 'Admin account is already configured.' });
  }
  const username = sanitizeString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (username.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  db.admin = {
    username,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  writeDB(db);

  const token = signSessionToken(username);
  setSessionCookie(res, token);
  return res.status(201).json({ authenticated: true, username });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const db = readDB();
  if (!db.admin) {
    return res.status(400).json({
      error: 'Admin account not set up yet.',
      needsSetup: true,
    });
  }
  const username = sanitizeString(req.body?.username, 40);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (
    username !== db.admin.username ||
    !verifyPassword(password, db.admin.passwordHash)
  ) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  const token = signSessionToken(db.admin.username);
  setSessionCookie(res, token);
  return res.json({ authenticated: true, username: db.admin.username });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const db = readDB();
  const currentPassword =
    typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword =
    typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!db.admin || !verifyPassword(currentPassword, db.admin.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  db.admin.passwordHash = hashPassword(newPassword);
  db.admin.updatedAt = new Date().toISOString();
  writeDB(db);
  return res.json({ ok: true });
});

// --- Protected Admin Data Endpoint ---
app.get('/api/admin/portfolio', requireAuth, (_req, res) => {
  try {
    const db = readDB();
    res.json(getPublicPayload(db));
  } catch {
    res.status(500).json({ error: 'Failed to load admin portfolio data.' });
  }
});

// --- Site / Profile Settings ---
app.put('/api/admin/site', requireAuth, (req, res) => {
  const db = readDB();
  db.site = validateSite(req.body, db.site);
  writeDB(db);
  res.json({ site: db.site });
});

// --- Generic CRUD Helper for List Collections ---
function registerCollectionRoutes(collectionName, prefix, validator) {
  app.post(`/api/admin/${collectionName}`, requireAuth, (req, res) => {
    const { value, error } = validator(req.body);
    if (error) return res.status(400).json({ error });

    const db = readDB();
    const record = {
      id: createId(prefix),
      ...value,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db[collectionName].unshift(record);
    writeDB(db);
    return res.status(201).json({ item: record, items: db[collectionName] });
  });

  app.put(`/api/admin/${collectionName}/:id`, requireAuth, (req, res) => {
    const { value, error } = validator(req.body);
    if (error) return res.status(400).json({ error });

    const db = readDB();
    const idx = db[collectionName].findIndex((entry) => entry.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Item not found.' });

    const updated = {
      ...db[collectionName][idx],
      ...value,
      id: db[collectionName][idx].id,
      updatedAt: new Date().toISOString(),
    };
    db[collectionName][idx] = updated;
    writeDB(db);
    return res.json({ item: updated, items: db[collectionName] });
  });

  app.delete(`/api/admin/${collectionName}/:id`, requireAuth, (req, res) => {
    const db = readDB();
    const before = db[collectionName].length;
    db[collectionName] = db[collectionName].filter(
      (entry) => entry.id !== req.params.id
    );
    if (db[collectionName].length === before) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    writeDB(db);
    return res.json({ ok: true, items: db[collectionName] });
  });
}

registerCollectionRoutes('projects', 'proj', validateProject);
registerCollectionRoutes('writings', 'post', validateWriting);
registerCollectionRoutes('highlights', 'hl', validateHighlight);
registerCollectionRoutes('pillars', 'pillar', validatePillar);
registerCollectionRoutes('socialLinks', 'social', validateSocialLink);

// --- Serve Built Frontend in Production ---
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(PORT, () => {
  console.log(`[Leo_Ratri API] Running at http://localhost:${PORT}`);
});
