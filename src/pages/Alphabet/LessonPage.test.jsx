import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LessonPage from './LessonPage';

const mockProgress = vi.hoisted(() => ({
  markOpened: vi.fn(),
  markCompleted: vi.fn(),
  markSkill: vi.fn(),
  markExampleAction: vi.fn(),
  addTimeSpent: vi.fn(),
  toggleFavoriteLetter: vi.fn(),
  isLetterCompleted: vi.fn(() => false),
  isLetterFavorited: vi.fn(() => false),
  isSkillComplete: vi.fn(() => false),
  getLetterSkillPercent: vi.fn(() => 0),
  getLetterExampleProgress: vi.fn(() => ({
    viewed: 0,
    heard: 0,
    pronunciationAttempts: 0,
  })),
  isWordFavorited: vi.fn(() => false),
  toggleFavoriteWord: vi.fn(),
}));

vi.mock('../../hooks/useAlphabetProgress', () => ({
  useAlphabetProgress: () => mockProgress,
}));

vi.mock('../../services/AlphabetSpeechService', () => ({
  default: {
    isSupported: () => false,
    speak: vi.fn(async () => false),
    speakSequence: vi.fn(async () => false),
    cancel: vi.fn(),
  },
}));

vi.mock('../../components/alphabet/LetterDisplay', () => ({
  default: () => null,
}));

vi.mock('../../components/alphabet/SoundPracticeCard', () => ({
  default: () => null,
}));

vi.mock('../../components/phonics/PhonicsPlayer', () => ({
  default: () => null,
}));

vi.mock('../../components/phonics/ListeningActivity', () => ({
  default: () => null,
}));

vi.mock('../../context/ChildAccountContext', () => ({
  useChildAccount: () => ({ childId: 'kid00000001' }),
}));

const renderLesson = () => render(
  <MemoryRouter initialEntries={['/alphabet/lesson/a']}>
    <Routes>
      <Route path="/alphabet/lesson/:letterId" element={<LessonPage />} />
      <Route path="/alphabet" element={<div>Alphabet letters</div>} />
      <Route path="/alphabet/trace/:letterId" element={<div>Tracing</div>} />
      <Route path="/tutor" element={<div>Tutor</div>} />
    </Routes>
  </MemoryRouter>,
);

describe('Alphabet lesson example batches', () => {
  beforeEach(() => {
    Object.values(mockProgress).forEach((value) => {
      if (typeof value === 'function' && 'mockClear' in value) value.mockClear();
    });
  });

  it('reveals five examples at a time and records views without completing mastery', async () => {
    renderLesson();

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Airplane' })).toBeInTheDocument());
    expect(screen.getAllByText('Starts with A')).toHaveLength(5);
    expect(screen.queryByRole('heading', { name: 'Acorn' })).not.toBeInTheDocument();
    expect(mockProgress.markExampleAction).toHaveBeenCalledTimes(5);
    expect(mockProgress.markExampleAction).toHaveBeenCalledWith('a', 'Apple', 'viewed');

    fireEvent.click(screen.getByRole('button', { name: 'Next 5 examples' }));

    await waitFor(() => expect(screen.getByRole('heading', { name: 'Anchor' })).toBeInTheDocument());
    expect(screen.getAllByText('Starts with A')).toHaveLength(5);
    expect(mockProgress.markExampleAction).toHaveBeenCalledTimes(10);
    expect(mockProgress.markCompleted).not.toHaveBeenCalled();
  });
});
