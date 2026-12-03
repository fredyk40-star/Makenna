import { beforeEach, describe, expect, it } from 'vitest';
import { ReadingAnalyticsService } from './ReadingAnalyticsService';

const setActiveChild = (childId) => {
  localStorage.setItem('makenna_active_child_id', JSON.stringify(childId));
};

describe('ReadingAnalyticsService legacy migration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('migrates shared legacy analytics to only the first active child', () => {
    localStorage.setItem('reading_analytics', JSON.stringify({
      storiesCompleted: 3,
      wordsLearned: ['sun'],
    }));
    setActiveChild('child-one');

    const firstChild = new ReadingAnalyticsService();
    expect(firstChild.getStats()).toMatchObject({
      storiesCompleted: 3,
      wordsLearned: ['sun'],
    });

    setActiveChild('child-two');
    const secondChild = new ReadingAnalyticsService();
    expect(secondChild.getStats()).toMatchObject({
      storiesCompleted: 0,
      wordsLearned: [],
    });
  });
});
