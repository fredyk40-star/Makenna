import { describe, expect, it } from 'vitest';
import { calculateLetterMastery, summarizeMastery } from './useMastery';

describe('alphabet mastery calculation', () => {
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
