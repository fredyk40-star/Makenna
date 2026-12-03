import { describe, expect, it } from 'vitest';
import {
  calculateLetterMastery,
  getLetterTracingProgress,
  readChildLegacyProgress,
  summarizeMastery,
} from './useMastery';

describe('alphabet mastery calculation', () => {
  it('reads legacy mastery evidence only from the active child keys', () => {
    localStorage.clear();
    localStorage.setItem('game_progress', JSON.stringify({ A: { score: 100 } }));
    localStorage.setItem('reading_progress_A', JSON.stringify({ storyCompleted: true }));
    localStorage.setItem('game_progress_child-one', JSON.stringify({ A: { score: 70 } }));
    localStorage.setItem('reading_progress_child-one', JSON.stringify({
      A: { storyCompleted: true },
    }));

    expect(readChildLegacyProgress('child-one')).toEqual({
      games: { A: { score: 70 } },
      reading: { A: { storyCompleted: true } },
    });
    expect(readChildLegacyProgress('child-two')).toEqual({
      games: {},
      reading: {},
    });
    expect(readChildLegacyProgress(null)).toEqual({ games: {}, reading: {} });
  });

  it('uses the child canonical trace record instead of another profile trace', () => {
    const canonicalProgress = {
      skills: {
        a: { trace: { completed: true, accuracy: 85 } },
      },
    };
    const profileProgress = {
      a: { completed: true, accuracy: 100 },
    };

    expect(getLetterTracingProgress(
      'child-one',
      canonicalProgress,
      profileProgress,
      'a',
    )).toEqual({ completed: true, accuracy: 85 });
    expect(getLetterTracingProgress(
      null,
      canonicalProgress,
      profileProgress,
      'a',
    )).toEqual({ completed: true, accuracy: 100 });
  });

  it('does not count opening a letter lesson as mastery', () => {
    expect(calculateLetterMastery({ opened: true })).toBe(10);
  });

  it('uses the full skill rubric and supplies every dashboard category', () => {
    const completeEvidence = {
      progress: { opened: true, completed: true },
      tracing: { completed: true, accuracy: 100 },
      games: { completed: true, score: 100 },
      reading: { storyCompleted: true, wordsLearned: 8 },
    };
    expect(calculateLetterMastery(
      completeEvidence.progress,
      completeEvidence.tracing,
      completeEvidence.games,
      completeEvidence.reading
    )).toBe(100);

    expect(summarizeMastery({
      A: { mastery: 100 },
      B: { mastery: 50 },
      C: { mastery: 10 },
      D: { mastery: 0 },
    })).toEqual({
      mastered: 1,
      inProgress: 1,
      needsWork: 1,
      notStarted: 1,
      total: 4,
      progress: 25,
    });
  });
});
