import { afterEach, describe, expect, it } from 'vitest';
import { RecommendationService } from './RecommendationService';
import { StorageService } from './StorageService';

describe('RecommendationService', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('resumes an unfinished alphabet lesson before suggesting new content', () => {
    const child = {
      childId: 'resume-child',
      progress: {
        alphabet_progress: {
          lastOpenedId: 'm',
          completed: ['a', 'b'],
        },
      },
    };

    expect(RecommendationService.getNextRecommendation('resume-child', child)).toMatchObject({
      type: 'resume',
      subject: 'alphabet',
      title: 'Letter M',
      path: '/alphabet/lesson/m',
    });
  });

  it('resumes an unfinished number lesson and skips lessons already completed', () => {
    const child = {
      childId: 'resume-child',
      progress: {
        numbers_progress: {
          lastOpenedId: '7',
          completed: ['1', '2'],
        },
      },
    };
    expect(RecommendationService.getNextRecommendation('resume-child', child)).toMatchObject({
      type: 'resume',
      subject: 'numbers',
      title: 'Number 7',
      path: '/numbers/lesson/7',
    });

    StorageService.set('makenna_child_accounts_v2', [{
      ...child,
      progress: {
        numbers_progress: { lastOpenedId: '7', completed: ['7'] },
      },
    }]);
    expect(RecommendationService.getNextRecommendation(
      'resume-child',
      StorageService.get('makenna_child_accounts_v2')[0],
    ).type).toBe('next');
  });
});
