import { beforeEach, describe, expect, it } from 'vitest';
import { GameProgressService } from './GameProgressService';

const setActiveChild = (childId) => {
  localStorage.setItem('makenna_active_child_id', JSON.stringify(childId));
};

describe('GameProgressService legacy migration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('migrates shared legacy progress to only the first active child', () => {
    localStorage.setItem('game_progress', JSON.stringify({ letters: { plays: 4 } }));
    setActiveChild('child-one');

    const firstChild = new GameProgressService();
    expect(firstChild.progress).toEqual({ letters: { plays: 4 } });

    setActiveChild('child-two');
    const secondChild = new GameProgressService();
    expect(secondChild.progress).toEqual({});
    expect(localStorage.getItem('game_progress_child-two')).toBeNull();
  });
});
