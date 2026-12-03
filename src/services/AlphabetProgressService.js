/**
 * AlphabetProgressService - pure progress model for the alphabet curriculum.
 *
 * Progress is stored inside the active child account so it survives reloads and
 * syncs through the serverless cloud queue. These helpers keep the shape stable
 * while older local records are upgraded in place.
 */
import { ALPHABET_DATA } from '../data/alphabetData';
import { StorageService } from './StorageService';

export const ALPHABET_PROGRESS_KEY = 'alphabet_progress';

export const ALPHABET_SKILLS = [
  'letter',
  'sound',
  'word',
  'sentence',
  'wordWithSound',
  'listening',
  'trace',
];

export const CORE_ALPHABET_SKILLS = [
  'letter',
  'sound',
  'word',
  'sentence',
  'wordWithSound',
];

const arrayOrEmpty = value => (Array.isArray(value) ? value : []);
const objectOrEmpty = value => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);
const clampPercent = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(100, Math.max(0, Math.round(number)));
};

const normalizeSkillRecord = (value) => {
  if (typeof value === 'boolean') {
    return value
      ? { completed: true, attempts: 1, accuracy: null, lastPracticed: null }
      : null;
  }
  if (typeof value === 'number') {
    return value > 0
      ? { completed: true, attempts: Math.round(value), accuracy: null, lastPracticed: null }
      : null;
  }

  const record = objectOrEmpty(value);
  if (!Object.keys(record).length) return null;
  const attempts = Math.max(0, Math.round(Number(record.attempts) || 0));
  const hasCompletionStatus = Object.prototype.hasOwnProperty.call(record, 'completed');

  return {
    completed: hasCompletionStatus
      ? record.completed === true || Number(record.completed) > 0
      : attempts > 0,
    attempts,
    accuracy: clampPercent(record.accuracy),
    lastPracticed: record.lastPracticed || null,
  };
};

const normalizeExampleActivity = (value) => {
  const source = objectOrEmpty(value);
  return Object.entries(source).reduce((letters, [letterId, records]) => {
    const wordRecords = objectOrEmpty(records);
    const normalizedWords = Object.entries(wordRecords).reduce((words, [wordKey, record]) => {
      const item = objectOrEmpty(record);
      const viewed = item.viewed === true;
      const heardCount = Math.max(0, Math.round(Number(item.heardCount) || 0));
      const pronunciationAttempts = Math.max(
        0,
        Math.round(Number(item.pronunciationAttempts) || 0),
      );
      if (viewed || heardCount || pronunciationAttempts) {
        words[wordKey] = {
          viewed,
          heardCount,
          pronunciationAttempts,
          lastPracticed: item.lastPracticed || null,
        };
      }
      return words;
    }, {});
    if (Object.keys(normalizedWords).length) letters[letterId] = normalizedWords;
    return letters;
  }, {});
};

export const normalizeAlphabetProgress = (raw = {}) => {
  const source = objectOrEmpty(raw);
  const favorites = objectOrEmpty(source.favorites);
  const skills = objectOrEmpty(source.skills);
  const examples = normalizeExampleActivity(source.examples);
  const normalizedSkills = Object.keys(skills).reduce((result, letterId) => {
    const letterSkills = objectOrEmpty(skills[letterId]);
    const entries = ALPHABET_SKILLS.reduce((letters, skill) => {
      const record = normalizeSkillRecord(letterSkills[skill]);
      if (record) letters[skill] = record;
      return letters;
    }, {});
    if (Object.keys(entries).length) result[letterId] = entries;
    return result;
  }, {});

  return {
    opened: arrayOrEmpty(source.opened),
    completed: arrayOrEmpty(source.completed),
    lastOpenedId: /^[a-z]$/i.test(String(source.lastOpenedId || ''))
      ? String(source.lastOpenedId).toLowerCase()
      : null,
    favorites: {
      letters: arrayOrEmpty(favorites.letters),
      words: arrayOrEmpty(favorites.words),
    },
    timeSpent: objectOrEmpty(source.timeSpent),
    lastVisited: source.lastVisited || null,
    totalTime: Math.max(0, Math.round(Number(source.totalTime) || 0)),
    recentLessons: arrayOrEmpty(source.recentLessons),
    skills: normalizedSkills,
    examples,
    lastSkill: source.lastSkill && typeof source.lastSkill === 'object'
      ? {
        letterId: source.lastSkill.letterId || null,
        skill: source.lastSkill.skill || null,
        at: source.lastSkill.at || null,
        accuracy: clampPercent(source.lastSkill.accuracy),
      }
      : null,
  };
};

export const readStoredAlphabetProgress = (childId) => {
  if (!childId) return normalizeAlphabetProgress();
  const accounts = StorageService.get('makenna_child_accounts_v2', []);
  const account = accounts.find(a => a.childId?.toLowerCase() === String(childId).toLowerCase());
  return normalizeAlphabetProgress(account?.progress?.[ALPHABET_PROGRESS_KEY]);
};

export const getLetterSkills = (progress, letterId) => (
  normalizeAlphabetProgress(progress).skills[letterId] || {}
);

export const getLetterExampleProgress = (progress, letterId) => {
  const examples = normalizeAlphabetProgress(progress).examples[letterId] || {};
  const records = Object.values(examples);
  return {
    viewed: records.filter(record => record.viewed).length,
    heard: records.filter(record => record.heardCount > 0).length,
    pronunciationAttempts: records.reduce(
      (total, record) => total + record.pronunciationAttempts,
      0,
    ),
  };
};

export const isSkillComplete = (progress, letterId, skill) => {
  const record = getLetterSkills(progress, letterId)[skill];
  if (!record) return false;
  return record.completed === true;
};

export const getLetterSkillCount = (progress, letterId) => (
  ALPHABET_SKILLS.filter(skill => isSkillComplete(progress, letterId, skill)).length
);

export const getLetterSkillPercent = (progress, letterId) => (
  Math.round((getLetterSkillCount(progress, letterId) / ALPHABET_SKILLS.length) * 100)
);

export const isLetterMastered = (progress, letterId) => (
  CORE_ALPHABET_SKILLS.every(skill => isSkillComplete(progress, letterId, skill))
);

export const getSkillCompletionPercentage = (progress) => {
  const normalized = normalizeAlphabetProgress(progress);
  const letters = ALPHABET_DATA.length || 26;
  const mastered = ALPHABET_DATA.filter(letter => isLetterMastered(normalized, letter.id)).length;
  return Math.round((mastered / letters) * 100);
};

export const toSkillName = (mode) => {
  const aliases = {
    'word-with-sound': 'wordWithSound',
    'word_with_sound': 'wordWithSound',
    pronunciation: 'word',
    speaking: 'letter',
  };
  const skill = aliases[mode] || mode;
  return ALPHABET_SKILLS.includes(skill) ? skill : null;
};

export const markSkillInProgress = (progress, letterId, skill, options = {}) => {
  const normalized = normalizeAlphabetProgress(progress);
  const skillName = toSkillName(skill);
  if (!letterId || !skillName) return normalized;

  const config = typeof options === 'boolean' || typeof options === 'number'
    ? { completed: options !== false && options !== 0 }
    : objectOrEmpty(options);
  const previous = normalized.skills[letterId]?.[skillName] || {
    completed: false,
    attempts: 0,
    accuracy: null,
    lastPracticed: null,
  };
  const requestedAttempts = Math.max(0, Math.round(Number(config.attempts ?? 1) || 0));
  const requestedAccuracy = clampPercent(config.accuracy);
  const completed = config.completed !== false || previous.completed;
  const at = config.at || new Date().toISOString();

  const record = {
    completed,
    attempts: previous.attempts + requestedAttempts,
    accuracy: requestedAccuracy == null
      ? previous.accuracy
      : Math.max(previous.accuracy || 0, requestedAccuracy),
    lastPracticed: at,
  };

  return {
    ...normalized,
    skills: {
      ...normalized.skills,
      [letterId]: {
        ...(normalized.skills[letterId] || {}),
        [skillName]: record,
      },
    },
    lastVisited: at,
    lastSkill: {
      letterId,
      skill: skillName,
      at,
      accuracy: record.accuracy,
    },
  };
};

export const markWordExampleAction = (progress, letterId, word, action) => {
  const normalized = normalizeAlphabetProgress(progress);
  const wordKey = String(word || '').trim().toLowerCase();
  if (
    !ALPHABET_DATA.some(letter => letter.id === letterId)
    || !wordKey
    || !['viewed', 'heard', 'pronunciationAttempt'].includes(action)
  ) {
    return normalized;
  }

  const previous = normalized.examples[letterId]?.[wordKey] || {
    viewed: false,
    heardCount: 0,
    pronunciationAttempts: 0,
    lastPracticed: null,
  };
  const at = new Date().toISOString();
  const record = {
    ...previous,
    viewed: previous.viewed || action === 'viewed',
    heardCount: previous.heardCount + Number(action === 'heard'),
    pronunciationAttempts: previous.pronunciationAttempts
      + Number(action === 'pronunciationAttempt'),
    lastPracticed: action === 'viewed' ? previous.lastPracticed : at,
  };

  return {
    ...normalized,
    examples: {
      ...normalized.examples,
      [letterId]: {
        ...normalized.examples[letterId],
        [wordKey]: record,
      },
    },
    lastVisited: at,
  };
};

export const withCoreCompletion = (progress, letterId) => {
  const normalized = normalizeAlphabetProgress(progress);
  if (!letterId || !isLetterMastered(normalized, letterId)) return normalized;
  if (normalized.completed.includes(letterId)) return normalized;

  return {
    ...normalized,
    completed: [...normalized.completed, letterId],
    recentLessons: [letterId, ...normalized.recentLessons.filter(id => id !== letterId)].slice(0, 10),
  };
};

export default {
  ALPHABET_PROGRESS_KEY,
  ALPHABET_SKILLS,
  CORE_ALPHABET_SKILLS,
  normalizeAlphabetProgress,
  readStoredAlphabetProgress,
  getLetterSkills,
  getLetterExampleProgress,
  isSkillComplete,
  getLetterSkillCount,
  getLetterSkillPercent,
  isLetterMastered,
  getSkillCompletionPercentage,
  toSkillName,
  markSkillInProgress,
  markWordExampleAction,
  withCoreCompletion,
};
