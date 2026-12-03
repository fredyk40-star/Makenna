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

  it('speaks the case and letter category introduction and can replay it', async () => {
    const letter = ALPHABET_DATA.find(item => item.id === 'a');
    render(<LetterCoach letter={letter} />);

    await waitFor(() => {
      expect(speechMocks.speak).toHaveBeenCalledWith(
        expect.stringContaining('capital A and lowercase a'),
        expect.objectContaining({ rate: 0.78 }),
      );
    });
    expect(speechMocks.speak.mock.calls[0][0]).toContain('A is a vowel');

    await screen.findByRole('button', { name: 'Replay letter introduction' });
    fireEvent.click(screen.getByRole('button', { name: 'Replay letter introduction' }));
    await waitFor(() => expect(speechMocks.speak).toHaveBeenCalledTimes(2));
  });
});
