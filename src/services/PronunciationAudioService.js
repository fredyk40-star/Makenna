/**
 * PronunciationAudioService - plays bundled pronunciation audio files with TTS fallback.
 * Bundled files live under /audio/pronunciation/<locale>/<key>.wav (or .mp3).
 * Self-contained (no audioService import) to avoid circular dependencies.
 */
import { resolveSpeechLang } from '../utils/speechLocale';
import { isBenignSpeechError } from '../utils/speech';

const cache = new Map(); // url -> 'hit' | 'miss'
const inflight = new Map();

const sanitizeKey = (value) => String(value || '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9_-]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 64);

const candidatesFor = (lang, key) => {
  const short = String(lang || 'en').toLowerCase().split('-')[0];
  const bases = [lang, short, 'en'];
  const exts = ['wav', 'mp3'];
  const out = [];
  for (const b of bases) {
    for (const ext of exts) {
      out.push(`/audio/pronunciation/${sanitizeKey(b)}/${key}.${ext}`);
    }
  }
  return [...new Set(out)];
};

const probe = async (url) => {
  if (cache.get(url) === 'miss') return false;
  if (cache.get(url) === 'hit') return true;
  if (inflight.has(url)) return inflight.get(url);
  const p = (async () => {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const ok = res.ok;
      cache.set(url, ok ? 'hit' : 'miss');
      return ok;
    } catch {
      cache.set(url, 'miss');
      return false;
    } finally {
      inflight.delete(url);
    }
  })();
  inflight.set(url, p);
  return p;
};

export const PronunciationAudioService = {
  keyForLetter(letter) {
    return `letter-${sanitizeKey(letter)}`;
  },
  keyForWord(word) {
    return `word-${sanitizeKey(word)}`;
  },
  keyForNumber(number) {
    return `number-${sanitizeKey(number)}`;
  },

  async playKey(key, { lang, rate = 0.9, pitch = 1.1, volume = 1, fallbackText } = {}) {
    const safeKey = sanitizeKey(key);
    if (!safeKey) return this.fallback(fallbackText || key, { lang, rate, pitch, volume });
    const resolvedLang = resolveSpeechLang(lang);
    const urls = candidatesFor(resolvedLang, safeKey);
    for (const url of urls) {
      if (await probe(url)) {
        const played = await this.playUrl(url, volume).catch(() => false);
        if (played) return { ok: true, source: 'audio', url };
        cache.set(url, 'miss');
      }
    }
    return this.fallback(fallbackText || key, { lang: resolvedLang, rate, pitch, volume });
  },

  playUrl(url, volume = 1) {
    return new Promise((resolve, reject) => {
      try {
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.onended = () => resolve(true);
        audio.onerror = () => reject(new Error('Audio playback failed'));
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(reject);
      } catch (e) {
        reject(e);
      }
    });
  },

  async fallback(text, opts = {}) {
    const spoken = String(text || '').trim();
    if (!spoken) return { ok: false, source: 'none' };
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { ok: false, source: 'none' };
    }
    const Utterance = window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance;
    if (!Utterance) return { ok: false, source: 'none' };
    try {
      window.speechSynthesis.cancel();
      await new Promise((resolve) => {
        const u = new Utterance(spoken);
        u.lang = resolveSpeechLang(opts.lang);
        u.rate = opts.rate ?? 0.9;
        u.pitch = opts.pitch ?? 1.1;
        u.volume = Math.max(0, Math.min(1, opts.volume ?? 1));
        let settled = false;
        const finish = (ok) => { if (settled) return; settled = true; resolve(ok); };
        u.onend = () => finish(true);
        u.onerror = (e) => finish(isBenignSpeechError(e));
        window.speechSynthesis.speak(u);
      });
      return { ok: true, source: 'tts' };
    } catch (e) {
      return { ok: false, source: 'tts', error: e };
    }
  },
};

export default PronunciationAudioService;
