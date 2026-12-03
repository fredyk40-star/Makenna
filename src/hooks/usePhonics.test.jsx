import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  cancel: vi.fn(),
  pronounceWord: vi.fn(),
  speak: vi.fn(),
  speakSequence: vi.fn(),
}));

vi.mock('../services/AlphabetSpeechService', () => ({
  default: mocks,
}));

import { usePhonics } from './usePhonics';

describe('usePhonics speech controls', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('stops an active sequence without letting its completion reset a newer run', async () => {
    let finishSequence;
    mocks.speakSequence.mockImplementation(() => new Promise(resolve => {
      finishSequence = resolve;
    }));
    const { result } = renderHook(() => usePhonics());
    let playback;

    act(() => {
      playback = result.current.playWordWithSound('a');
    });
    expect(result.current.isPlaying).toBe(true);

    act(() => result.current.stop());
    expect(result.current.isPlaying).toBe(false);
    expect(mocks.cancel).toHaveBeenCalledOnce();

    await act(async () => {
      finishSequence(false);
      await expect(playback).resolves.toBe(false);
    });
    expect(result.current.isPlaying).toBe(false);
  });

  it('models a letter sound with a real example word instead of reading phonetic notation', async () => {
    mocks.speakSequence.mockResolvedValue(true);
    const { result } = renderHook(() => usePhonics());

    await act(async () => {
      await result.current.playLetterSound('b');
    });

    expect(mocks.speakSequence).toHaveBeenCalledWith([
      { text: 'Listen to a word that starts with B.', rate: 0.72, pitch: 1.08 },
      { text: 'Ball', rate: 0.62, pitch: 1.08 },
    ], { gap: 350 });
    expect(mocks.speak).not.toHaveBeenCalled();
  });
});
