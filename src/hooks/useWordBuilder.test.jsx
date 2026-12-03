import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import wordBuilderService from '../services/WordBuilderService';
import { useWordBuilder } from './useWordBuilder';

describe('useWordBuilder', () => {
  beforeEach(() => {
    localStorage.clear();
    wordBuilderService.activeBuilds.clear();
    wordBuilderService.history.clear();
  });

  it('keeps tile indexes stable after placing letters and records completion', () => {
    const { result } = renderHook(() => useWordBuilder('cat'));
    const initialTiles = [...result.current.build.shuffled];
    const firstTileIndex = initialTiles.findIndex(letter => letter === 'c');

    act(() => {
      result.current.placeLetter(firstTileIndex, 0);
    });

    const remainingIndexes = initialTiles
      .map((letter, index) => letter !== null && index !== firstTileIndex ? index : null)
      .filter(index => index !== null);
    expect(result.current.getAvailableLetters().map(tile => tile.index)).toEqual(remainingIndexes);
    expect(result.current.getPlacementStatus(0)).toEqual({
      empty: false,
      letter: 'c',
      isCorrect: true,
    });

    for (let position = 1; position < 3; position++) {
      const tile = result.current.getAvailableLetters()
        .find(available => available.letter === result.current.getWordLetters()[position]);
      act(() => {
        result.current.placeLetter(tile.index, position);
      });
    }

    expect(result.current.completed).toBe(true);
    expect(result.current.progress).toBe(100);
    expect(wordBuilderService.getHistory().cat.completions).toBe(1);
  });

  it('offers the first correct letter as a hint before any placement', () => {
    const { result } = renderHook(() => useWordBuilder('cat'));

    act(() => {
      result.current.getHint();
    });

    expect(result.current.hint).toMatchObject({
      position: 0,
      letter: 'c',
    });
    expect(result.current.build.shuffled[result.current.hint.letterIndex]).toBe('c');

    act(() => {
      result.current.placeLetter(result.current.hint.letterIndex, 0);
      result.current.getHint();
    });

    expect(result.current.hint).toMatchObject({
      position: 1,
      letter: 'a',
    });
  });

  it('does not consume a tile or fill a slot after an incorrect placement', () => {
    const { result } = renderHook(() => useWordBuilder('cat'));
    const wrongTileIndex = result.current.build.shuffled.findIndex(letter => letter !== 'c');

    let placement;
    act(() => {
      placement = result.current.placeLetter(wrongTileIndex, 0);
    });

    expect(placement.correct).toBe(false);
    expect(result.current.progress).toBe(0);
    expect(result.current.getPlacementStatus(0).empty).toBe(true);
  });
});
