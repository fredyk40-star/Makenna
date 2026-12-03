import crypto from 'node:crypto';
import { requireActiveChild, verifyChildToken } from './child-auth.js';
import { HttpError } from './http.js';

const TEACHER_TTL_SECONDS = 30 * 60;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getSecret() {
  const secret = process.env.TEACHER_JWT_SECRET || process.env.DEVELOPER_JWT_SECRET;
  if (secret) return secret;
  const isProduction = process.env.NODE_ENV === 'production' || !!process.env.VERCEL || !!process.env.VERCEL_ENV;
  if (isProduction) throw new Error('TEACHER_JWT_SECRET is required in production.');
  if (process.env.ALLOW_INSECURE_LOCAL !== '1') throw new Error('TEACHER_JWT_SECRET is required outside local development.');
  return 'makenna-local-development-secret';
}

const b64url = (value) => Buffer.from(value).toString('base64url');
const fromB64url = (value) => Buffer.from(value, 'base64url').toString('utf8');

export function createTeacherSessionToken({ childId, email }) {
  const payload = {
    type: 'teacher-session',
    childId: String(childId || '').toLowerCase(),
    email: String(email || '').toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + TEACHER_TTL_SECONDS,
    jti: crypto.randomUUID(),
  };
  const encoded = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyTeacherSessionToken(token) {
  try {
    const [encoded, sig] = String(token || '').split('.');
    if (!encoded || !sig) return null;
    const expected = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(fromB64url(encoded));
    if (payload.type !== 'teacher-session') return null;
    if (!payload.exp || Date.now() > payload.exp * 1000) return null;
    if (!payload.childId) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getTeacherOwnerId(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new HttpError(401, 'A verified parent email is required for teacher access.');
  }
  return crypto.createHash('sha256')
    .update(`makenna-teacher-owner:${normalizedEmail}`)
    .digest('hex');
}

export function requireTeacherSession(req) {
  const header = String(req.headers?.authorization || '');
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  const session = verifyTeacherSessionToken(token);
  if (!session) throw new HttpError(401, 'Teacher session required.');
  getTeacherOwnerId(session.email);
  return session;
}

/**
 * Issue a teacher session only for an authenticated child session token.
 * This ensures the caller is an authenticated account-holder on the device.
 * UI-level ParentGate remains the UX gate; this is server-side authorization.
 */
export async function issueTeacherSessionFromChildToken(store, childToken) {
  const childId = verifyChildToken(childToken);
  if (!childId) throw new HttpError(401, 'Valid child session required.');
  const { row } = await requireActiveChild(store, childToken, childId);
  const email = String(row.parent_email || '').trim().toLowerCase();
  getTeacherOwnerId(email);
  return {
    token: createTeacherSessionToken({ childId, email }),
    childId,
    expiresIn: TEACHER_TTL_SECONDS,
  };
}
