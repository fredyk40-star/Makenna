import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ALPHABET_DATA } from '../../data/alphabetData';
import SoundPracticeCard from './SoundPracticeCard';

vi.mock('./VoiceButton', () => ({
  default: ({ label, onPracticed, onHintDismiss, showHint, text }) => (
    <button
      type="button"
      aria-label={label}
      data-hint={showHint}
      onClick={() => {
        onHintDismiss?.();
        onPracticed?.({ text, spoken: true });
      }}
    >
      {label}
    </button>
  ),
}));

describe('SoundPracticeCard', () => {
  it('uses separate buttons and reports only the clicked word pronunciation', () => {
    const onPracticed = vi.fn();
    const { container } = render(
      <SoundPracticeCard letter={ALPHABET_DATA[0]} onPracticed={onPracticed} />
    );

    expect(container.querySelector('button button')).toBeNull();
    expect(container.querySelector('mark')).toHaveTextContent('A');
    fireEvent.click(screen.getByRole('button', { name: 'Pronounce Apple' }));

    expect(onPracticed).toHaveBeenCalledOnce();
    expect(onPracticed).toHaveBeenCalledWith('sound', expect.objectContaining({
      text: 'Apple',
      spoken: true,
    }));
  });

  it('points to the first sound speaker and dismisses the cue when tapped', () => {
    const onSoundHintDismiss = vi.fn();
    render(
      <SoundPracticeCard
        letter={ALPHABET_DATA[0]}
        onPracticed={vi.fn()}
        showSoundHint
        onSoundHintDismiss={onSoundHintDismiss}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent('Tap the pointed speaker to hear Apple.');
    const firstSoundButton = screen.getByRole('button', {
      name: 'Hear Apple and listen for the first sound',
    });
    expect(firstSoundButton).toHaveAttribute('data-hint', 'true');

    fireEvent.click(firstSoundButton);
    expect(onSoundHintDismiss).toHaveBeenCalledOnce();
  });
});
