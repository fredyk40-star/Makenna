import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import wordBuilderService from '../../services/WordBuilderService';

vi.mock('../../components/reading/WordBuilder', () => ({
  default: ({ word, onComplete }) => (
    <button onClick={() => onComplete(word)}>Build {word}</button>
  ),
}));

vi.mock('../../components/reading/SentenceReader', () => ({
  default: () => null,
}));

import WordBuilderPage from './WordBuilderPage';

describe('WordBuilderPage', () => {
  beforeEach(() => {
    localStorage.clear();
    wordBuilderService.activeBuilds.clear();
    wordBuilderService.history.clear();
  });

  it('keeps the completed word visible until the child chooses Next', () => {
    render(
      <MemoryRouter>
        <WordBuilderPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Build cat' }));

    expect(screen.getByRole('button', { name: 'Build cat' })).toBeInTheDocument();
    expect(screen.getByText(/Completed: 1\/\d+/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Build bat' })).toBeInTheDocument();
  });

  it('restores completed-word progress and starts at the first unbuilt word', () => {
    wordBuilderService.history.set('cat', {
      word: 'cat',
      attempts: 3,
      completions: 1,
      bestTime: 9,
      firstAttempt: Date.now(),
    });
    wordBuilderService.saveToStorage();

    render(
      <MemoryRouter>
        <WordBuilderPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Completed: 1\/\d+/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Build bat' })).toBeInTheDocument();
  });
});
