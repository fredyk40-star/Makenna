import { afterEach, describe, expect, it } from 'vitest';
import { GamificationService } from './GamificationService';
import { LearningProgressService } from './LearningProgressService';
import { StorageService } from './StorageService';

describe('LearningProgressService', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('summarizes the active child’s real stars, badges, lessons, and learning time', () => {
    StorageService.set('makenna_child_accounts_v2', [{
      childId: 'progress-child',
      progress: {
        alphabet_progress: { completed: ['a', 'b'], totalTime: 60 },
        numbers_progress: { completed: ['1'] },
        learningTimeSeconds: 180,
      },
    }]);
    StorageService.set('makenna_analytics_events', [
      {
        childId: 'progress-child',
        id: 'same-completion',
        type: 'lesson_complete',
        timestamp: '2026-12-03T10:00:00Z',
        data: { subject: 'alphabet', lessonId: 'a' },
      },
      {
        childId: 'progress-child',
        id: 'duplicate-completion',
        type: 'lesson_complete',
        timestamp: '2026-12-03T10:01:00Z',
        data: { subject: 'alphabet', lessonId: 'a' },
      },
      { childId: 'other-child', type: 'lesson_complete', timestamp: '2026-12-03T10:00:00Z' },
    ]);
    GamificationService.saveState('progress-child', {
      ...GamificationService.getDefaultState(),
      stars: 14,
      badges: [{ id: 'first_lesson' }],
    });

    expect(LearningProgressService.getSummary('progress-child')).toEqual({
      stars: 14,
      badges: 1,
      lessons: 3,
      minutes: 3,
    });
    expect(LearningProgressService.getSummary(null)).toEqual({
      stars: 0,
      badges: 0,
      lessons: 0,
      minutes: 0,
    });
  });

  it('persists active learning time inside that learner’s synced progress', () => {
    StorageService.set('makenna_child_accounts_v2', [{
      childId: 'progress-child',
      progress: { learningTimeSeconds: 90, notes: 'preserve' },
    }]);

    expect(LearningProgressService.recordLearningSeconds('progress-child', 30)).toBe(true);
    expect(StorageService.get('makenna_child_accounts_v2')[0].progress).toMatchObject({
      learningTimeSeconds: 120,
      notes: 'preserve',
    });
    expect(LearningProgressService.getSummary('progress-child').minutes).toBe(2);
  });

  it('carries forward legacy subject time before adding newly tracked time', () => {
    StorageService.set('makenna_child_accounts_v2', [{
      childId: 'progress-child',
      progress: { alphabet_progress: { totalTime: 60 } },
    }]);

    expect(LearningProgressService.recordLearningSeconds('progress-child', 30)).toBe(true);
    expect(StorageService.get('makenna_child_accounts_v2')[0].progress.learningTimeSeconds).toBe(90);
  });
});
