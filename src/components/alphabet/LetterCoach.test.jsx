import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALPHABET_DATA } from '../../data/alphabetData';
import LetterCoach from './LetterCoach';

const speechMocks = vi.hoisted(() => ({
  cancel: vi.fn(),
  isSupported: vi.fn(() => true),
  speak: vi.fn(async () => true),
}));

vi.mock('../../services/AlphabetSpeechService', () => ({
  default: speechMocks,
}));

describe('LetterCoach', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('guides the child to the sound example between the introduction and sound prompt', async () => {
    const letter = ALPHABET_DATA.find(item => item.id === 'a');
    const onSoundFocus = vi.fn();
    render(<LetterCoach letter={letter} onSoundFocus={onSoundFocus} />);

    await waitFor(() => {
      expect(speechMocks.speak).toHaveBeenCalledTimes(2);
      expect(speechMocks.speak).toHaveBeenNthCalledWith(
        1,
        expect.stringContaining('capital A and lowercase a'),
        expect.objectContaining({ rate: 0.78 }),
      );
    });
    expect(speechMocks.speak.mock.calls[0][0]).toContain('A is a vowel');
    expect(speechMocks.speak.mock.calls[0][0]).not.toContain('Listen to the first sound');
    expect(onSoundFocus).toHaveBeenCalledOnce();
    expect(onSoundFocus.mock.invocationCallOrder[0])
      .toBeLessThan(speechMocks.speak.mock.invocationCallOrder[1]);
    expect(speechMocks.speak.mock.calls[1][0]).toBe('Listen to the first sound in Apple.');

    await screen.findByRole('button', { name: 'Replay letter introduction' });
    fireEvent.click(screen.getByRole('button', { name: 'Replay letter introduction' }));
    await waitFor(() => expect(speechMocks.speak).toHaveBeenCalledTimes(4));
  });
});
