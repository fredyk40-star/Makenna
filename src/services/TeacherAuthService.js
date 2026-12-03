/**
 * TeacherAuthService - obtains and caches a short-lived server-issued teacher session.
 * Teacher mutations require this token (server-side authorization gate).
 */
import { ChildAccountService } from './ChildAccountService';

const TOKEN_PREFIX = 'makenna_teacher_session';
const EXP_PREFIX = 'makenna_teacher_session_exp';

const now = () => Date.now();
const sessionKeys = (childId) => {
  const suffix = String(childId || '').trim().toLowerCase();
  return {
    token: `${TOKEN_PREFIX}_${suffix}`,
    expiry: `${EXP_PREFIX}_${suffix}`,
  };
};

export const TeacherAuthService = {
  getToken() {
    try {
      const childId = ChildAccountService.getActiveChildId();
      if (!childId) return null;
      const keys = sessionKeys(childId);
      const token = localStorage.getItem(keys.token);
      const exp = Number(localStorage.getItem(keys.expiry) || 0);
      if (!token || !exp || now() > exp - 30_000) return null;
      return token;
    } catch {
      return null;
    }
  },

  clear() {
    try {
      Object.keys(localStorage)
        .filter(key => key.startsWith(`${TOKEN_PREFIX}_`) || key.startsWith(`${EXP_PREFIX}_`))
        .forEach(key => localStorage.removeItem(key));
      localStorage.removeItem(TOKEN_PREFIX);
      localStorage.removeItem(EXP_PREFIX);
    } catch { /* ignore */ }
  },

  async ensureSession() {
    const childId = ChildAccountService.getActiveChildId();
    if (!childId) {
      throw new Error('Sign in is required before teacher actions.');
    }
    const existing = this.getToken();
    if (existing) return existing;

    const childToken = ChildAccountService.getAuthToken?.() || null;
    if (!childToken) {
      throw new Error('Sign in is required before teacher actions.');
    }

    const res = await fetch('/api/teacher-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'session', childToken }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.token) {
      throw new Error(data?.error || 'Teacher authorization failed.');
    }
    try {
      const keys = sessionKeys(childId);
      localStorage.setItem(keys.token, data.token);
      localStorage.setItem(keys.expiry, String(now() + (Number(data.expiresIn || 1800) * 1000)));
    } catch { /* ignore */ }
    return data.token;
  },

  async authorizedFetch(url, options = {}) {
    const token = await this.ensureSession();
    const headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
    return fetch(url, { ...options, headers });
  },
};

export default TeacherAuthService;
