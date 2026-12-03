import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ALPHABET_DATA } from '../../data/alphabetData';
import SoundPracticeCard from './SoundPracticeCard';

vi.mock('./VoiceButton', () => ({
  default: ({ label, onPracticed, text }) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => onPracticed?.({ text, spoken: true })}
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
    fireEvent.click(screen.getByRole('button', { name: 'Pronounce Apple' }));

    expect(onPracticed).toHaveBeenCalledOnce();
    expect(onPracticed).toHaveBeenCalledWith('sound', expect.objectContaining({
      text: 'Apple',
      spoken: true,
    }));
  });
});
