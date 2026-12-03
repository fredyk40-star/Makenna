import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LessonPage from './LessonPage';

const mockSpeech = vi.hoisted(() => ({
  cancel: vi.fn(),
  isSupported: vi.fn(() => false),
  speak: vi.fn(async () => true),
  speakSequence: vi.fn(async () => true),
}));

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

const originalScrollIntoView = Element.prototype.scrollIntoView;
const scrollIntoViewMock = vi.fn();

vi.mock('../../hooks/useAlphabetProgress', () => ({
  useAlphabetProgress: () => mockProgress,
}));

vi.mock('../../services/AlphabetSpeechService', () => ({
  default: mockSpeech,
}));

vi.mock('../../components/alphabet/LetterDisplay', () => ({
  default: () => null,
}));

vi.mock('../../components/alphabet/SoundPracticeCard', () => ({
  default: ({ sectionRef, showSoundHint }) => (
    <div ref={sectionRef} data-testid="sound-practice-card">
      {showSoundHint && <span>Pointed speaker cue</span>}
    </div>
  ),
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
    Object.values(mockSpeech).forEach(value => value.mockClear());
    mockSpeech.isSupported.mockReturnValue(false);
    mockSpeech.speak.mockResolvedValue(true);
    scrollIntoViewMock.mockClear();
    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoViewMock,
    });
  });

  afterEach(() => {
    if (originalScrollIntoView) {
      Object.defineProperty(Element.prototype, 'scrollIntoView', {
        configurable: true,
        value: originalScrollIntoView,
      });
    } else {
      delete Element.prototype.scrollIntoView;
    }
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
    expect(screen.getByRole('heading', { name: 'Word examples 6-10' })).toBeInTheDocument();
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });

  it('scrolls to the sound example and shows its cue after the spoken prompt', async () => {
    mockSpeech.isSupported.mockReturnValue(true);
    renderLesson();

    await waitFor(() => expect(mockSpeech.speak).toHaveBeenCalledTimes(2));

    expect(mockSpeech.speak.mock.calls[1][0]).toBe('Listen to the first sound in Apple.');
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    expect(screen.getByText('Pointed speaker cue')).toBeInTheDocument();
  });
});
