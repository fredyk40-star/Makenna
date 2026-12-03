/**
 * Speech locale helpers.
 *
 * The app teaches Ghanaian early readers, but the Web Speech API voices and
 * recognition engines are locale aware. A child using Twi, Ga, Ewe or Fante
 * should hear the letter/word model in that language instead of an English voice.
 */

const EN = { lang: 'en-GB', label: 'English (UK)' };

const GHANAIAN_LOCALES = {
  en: EN,
  en_us: EN,
  en_gb: EN,
  english: EN,
  twi: { lang: 'twi-GH', label: 'Twi' },
  ga: { lang: 'gaa-GH', label: 'Ga' },
  ewe: { lang: 'ee-GH', label: 'Ewe' },
  fante: { lang: 'fat-GH', label: 'Fante' },
};



export const getSpeechLocale = (locale) => {
  const key = String(locale || 'en').trim().toLowerCase().replace('_', '-');
  if (Object.prototype.hasOwnProperty.call(GHANAIAN_LOCALES, key)) {
    return GHANAIAN_LOCALES[key];
  }
  if (Object.prototype.hasOwnProperty.call(GHANAIAN_LOCALES, key.split('-')[0])) {
    return GHANAIAN_LOCALES[key.split('-')[0]];
  }
  return EN;
};

export const resolveSpeechLang = (locale) => getSpeechLocale(locale).lang;

export const resolveSpeechLabel = (locale) => getSpeechLocale(locale).label;

/**
 * Pick the best voice for a language tag. Prefers a female/child-friendly voice
 * in the target language, then any voice in that language, then the first
 * English voice as a last resort.
 */
export const pickVoiceForLang = (voices = [], lang, preferredNamePattern) => {
  const target = String(lang || 'en-GB');
  const targetPrefix = target.split('-')[0].toLowerCase();
  const sameLang = voices.filter((v) => String(v?.lang || '').toLowerCase().startsWith(targetPrefix));
  const sameLangVoice = sameLang.find((v) => preferredNamePattern.test(v?.name || ''))
    || sameLang.find((v) => /female|samantha|zira|google uk english|google|natural|aria|zira|google us english female/i.test(v?.name || ''))
    || sameLang[0];
  if (sameLangVoice) return sameLangVoice;
  const englishVoices = voices.filter((v) => String(v?.lang || '').toLowerCase().startsWith('en'));
  const englishVoice = englishVoices.find((v) => preferredNamePattern.test(v?.name || ''))
    || englishVoices.find((v) => /female|samantha|zira|google uk english|google us english female/i.test(v?.name || ''))
    || englishVoices[0];
  return englishVoice || null;
};

export const getStoredLocale = () => {
  if (typeof localStorage === 'undefined') return 'en';
  try {
    return localStorage.getItem('makenna_locale') || 'en';
  } catch {
    return 'en';
  }
};

export default { getSpeechLocale, resolveSpeechLang, resolveSpeechLabel, pickVoiceForLang, getStoredLocale };
