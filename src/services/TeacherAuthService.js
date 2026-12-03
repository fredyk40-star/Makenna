/**
 * TeacherAuthService - obtains and caches a short-lived server-issued teacher session.
 * Teacher mutations require this token (server-side authorization gate).
 */
import { ChildAccountService } from './ChildAccountService';

const TOKEN_KEY = 'makenna_teacher_session';
const EXP_KEY = 'makenna_teacher_session_exp';

const now = () => Date.now();

export const TeacherAuthService = {
  getToken() {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const exp = Number(localStorage.getItem(EXP_KEY) || 0);
      if (!token || !exp || now() > exp - 30_000) return null;
      return token;
    } catch {
      return null;
    }
  },

  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(EXP_KEY);
    } catch { /* ignore */ }
  },

  async ensureSession() {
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
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(EXP_KEY, String(now() + (Number(data.expiresIn || 1800) * 1000)));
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
