import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../context/useChildAccount', () => ({
  useChildAccount: vi.fn(),
}));

import { useChildAccount } from '../context/useChildAccount';
import { GamificationService } from '../services/GamificationService';
import { useMusicProgress } from './useMusicProgress';

describe('useMusicProgress', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    localStorage.clear();
    useChildAccount.mockReturnValue({ childId: 'kid00000001' });
    vi.spyOn(GamificationService, 'addXP').mockImplementation(() => {});
    vi.spyOn(GamificationService, 'addCoins').mockImplementation(() => {});
  });

  it('hydrates a child’s saved progress before writing to storage', () => {
    const savedProgress = {
      played: ['abc-song'],
      completed: ['abc-song'],
      favorites: ['vowel-song'],
      timesPlayed: { 'abc-song': 3 },
      recordedSongs: {},
    };
    localStorage.setItem('music_progress_kid00000001', JSON.stringify(savedProgress));

    const { result } = renderHook(() => useMusicProgress());

    expect(result.current.progress.completed).toEqual(['abc-song']);
    expect(result.current.progress.favorites).toEqual(['vowel-song']);
    expect(JSON.parse(localStorage.getItem('music_progress_kid00000001'))).toMatchObject(savedProgress);
  });

  it('normalizes malformed progress and keeps its category queries safe', () => {
    localStorage.setItem('music_progress_kid00000001', JSON.stringify({
      played: 'not-an-array',
      completed: null,
      favorites: {},
      timesPlayed: [],
    }));

    const { result } = renderHook(() => useMusicProgress());

    expect(result.current.progress.played).toEqual([]);
    expect(result.current.progress.completed).toEqual([]);
    expect(result.current.progress.favorites).toEqual([]);
    expect(result.current.getCategoryProgress('missing-category')).toBe(0);
  });

  it('awards song completion once even when called twice before rerender', () => {
    const { result } = renderHook(() => useMusicProgress());

    act(() => {
      result.current.markCompleted('abc-song');
      result.current.markCompleted('abc-song');
    });

    expect(result.current.progress.completed).toEqual(['abc-song']);
    expect(GamificationService.addXP).toHaveBeenCalledTimes(1);
    expect(GamificationService.addCoins).toHaveBeenCalledTimes(1);
  });
});
