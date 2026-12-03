import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const { speak } = vi.hoisted(() => ({
  speak: vi.fn().mockResolvedValue(true),
}));

vi.mock('../../hooks/useAudio', () => ({
  useAudio: () => ({ speak, isPlaying: false }),
}));

import WordBuilder from './WordBuilder';

describe('WordBuilder', () => {
  it('lets a child hear the word, retry a wrong slot, and finish the word', async () => {
    const onComplete = vi.fn();
    const { rerender } = render(<WordBuilder word="cat" onComplete={onComplete} />);

    fireEvent.click(screen.getByRole('button', { name: 'Hear word cat' }));
    expect(speak).toHaveBeenCalledWith('cat', { rate: 0.75, pitch: 1.05 });

    fireEvent.click(screen.getByRole('button', { name: /^Letter a, tile \d+$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Letter position 1, empty' }));
    expect(screen.getByRole('button', { name: /^Letter a, tile \d+$/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Letter position 2, empty' }));
    fireEvent.click(screen.getByRole('button', { name: /^Letter c, tile \d+$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Letter position 1, empty' }));
    fireEvent.click(screen.getByRole('button', { name: /^Letter t, tile \d+$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Letter position 3, empty' }));

    await waitFor(() => expect(onComplete).toHaveBeenCalledWith('cat'));
    expect(screen.getByText('Word completed! You built "cat"!')).toBeInTheDocument();

    rerender(<WordBuilder word="bat" onComplete={onComplete} />);
    await screen.findByRole('button', { name: 'Hear word bat' });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
