import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { readDB, writeDB } from './store.js';

export const COOKIE_NAME = 'leo_ratri_session';

// Use env JWT_SECRET or generate a random ephemeral secret per boot with a warning.
let resolvedSecret = process.env.JWT_SECRET;
if (!resolvedSecret) {
  resolvedSecret = crypto.randomBytes(48).toString('hex');
  console.warn(
    '[auth] JWT_SECRET not set in .env — using a temporary secret for this session. Set JWT_SECRET in server/.env for persistent sessions across restarts.'
  );
}

export function hashPassword(plain) {
  return bcrypt.hashSync(plain, 12);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

export function signSessionToken(username) {
  return jwt.sign({ sub: username, role: 'admin' }, resolvedSecret, {
    expiresIn: '7d',
  });
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

export function seedAdminFromEnvIfPresent() {
  const envUser = (process.env.ADMIN_USERNAME || '').trim();
  const envPass = process.env.ADMIN_PASSWORD || '';
  if (!envUser || !envPass) return;

  const db = readDB();
  if (!db.admin) {
    db.admin = {
      username: envUser,
      passwordHash: hashPassword(envPass),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    writeDB(db);
    console.log(`[auth] Admin account initialized from environment for "${envUser}".`);
  }
}

export function extractToken(req) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken) return cookieToken;
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function getAuthenticatedUser(req) {
  const token = extractToken(req);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, resolvedSecret);
    if (payload && payload.role === 'admin' && payload.sub) {
      return { username: payload.sub };
    }
    return null;
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.user = user;
  return next();
}
