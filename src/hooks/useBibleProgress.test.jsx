import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../context/useChildAccount', () => ({
  useChildAccount: vi.fn(),
}));

import { useChildAccount } from '../context/useChildAccount';
import { GamificationService } from '../services/GamificationService';
import { isAppStorageKey } from '../services/AppStorageKeys';
import { useBibleProgress } from './useBibleProgress';

describe('useBibleProgress', () => {
  beforeEach(() => {
    localStorage.clear();
    useChildAccount.mockReturnValue({ childId: 'kid-1' });
    vi.spyOn(GamificationService, 'addXP').mockImplementation(() => {});
    vi.spyOn(GamificationService, 'addCoins').mockImplementation(() => {});
    vi.spyOn(GamificationService, 'addBadge').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('hydrates a child profile without overwriting its saved progress', () => {
    const saved = {
      completed: ['creation'],
      completedQuizzes: ['creation'],
      memoryVerses: [{ text: 'A verse to remember', reference: 'Genesis 1:1' }],
    };
    localStorage.setItem('bible_progress_kid-1', JSON.stringify(saved));

    const { result } = renderHook(() => useBibleProgress());

    expect(result.current.progress.completed).toEqual(['creation']);
    expect(result.current.progress.memoryVerses).toEqual(saved.memoryVerses);
    expect(JSON.parse(localStorage.getItem('bible_progress_kid-1'))).toEqual(saved);
  });

  it('normalizes invalid stored data and awards a story completion once', () => {
    localStorage.setItem('bible_progress_kid-1', JSON.stringify({
      completed: 'not-an-array',
      completedQuizzes: null,
      memoryVerses: [{ text: '', reference: 'invalid' }],
    }));
    const { result } = renderHook(() => useBibleProgress());
    const story = {
      id: 'creation',
      memoryVerse: { text: 'God made the world.', reference: 'Genesis 1:31' },
    };

    act(() => {
      expect(result.current.completeStory(story)).toBe(true);
      expect(result.current.completeStory(story)).toBe(false);
    });

    expect(result.current.progress.completed).toEqual(['creation']);
    expect(result.current.progress.memoryVerses).toEqual([story.memoryVerse]);
    expect(GamificationService.addXP).toHaveBeenCalledTimes(1);
    expect(GamificationService.addCoins).toHaveBeenCalledTimes(1);
  });

  it('does not expose one child profile’s progress to another', () => {
    localStorage.setItem('bible_progress_kid-1', JSON.stringify({
      completed: ['creation'],
      completedQuizzes: [],
      memoryVerses: [],
    }));
    const { result, rerender } = renderHook(() => useBibleProgress());
    expect(result.current.progress.completed).toEqual(['creation']);

    useChildAccount.mockReturnValue({ childId: 'kid-2' });
    rerender();

    expect(result.current.progress.completed).toEqual([]);
    expect(localStorage.getItem('bible_progress_kid-2')).toBe(JSON.stringify({
      completed: [],
      completedQuizzes: [],
      memoryVerses: [],
    }));
  });

  it('includes child-specific Bible data in app storage management', () => {
    expect(isAppStorageKey('bible_progress_kid-1')).toBe(true);
  });
});
