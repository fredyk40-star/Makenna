import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  completeStory: vi.fn(),
  completeQuiz: vi.fn(),
}));

vi.mock('../../hooks/useBibleProgress', () => ({
  useBibleProgress: () => ({
    progress: { completed: [], completedQuizzes: [], memoryVerses: [] },
    completeStory: mocks.completeStory,
    completeQuiz: mocks.completeQuiz,
  }),
}));

vi.mock('framer-motion', async () => {
  const React = await import('react');
  const MockMotionDiv = ({ children, initial, animate, exit, transition, whileHover, ...props }) =>
    React.createElement('div', props, children);
  MockMotionDiv.displayName = 'MockMotionDiv';
  return {
    motion: { div: MockMotionDiv },
    AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
  };
});

const BibleTime = (await import('./BibleTime')).default;
const BibleStoryReader = (await import('./BibleStoryReader')).default;

const renderBibleApp = () => render(
  <MemoryRouter initialEntries={['/bible-time']}>
    <Routes>
      <Route path="/bible-time" element={<BibleTime />} />
      <Route path="/bible-time/:storyId" element={<BibleStoryReader />} />
    </Routes>
  </MemoryRouter>
);

describe('Bible story flow', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('does not mark a story complete when opened; finishes from the last page and supports its quiz', () => {
    renderBibleApp();

    fireEvent.click(screen.getByRole('link', { name: /the creation story/i }));
    expect(mocks.completeStory).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to read by myself' }));
    fireEvent.click(screen.getByRole('button', { name: 'Go to page 7' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish story' }));

    expect(mocks.completeStory).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'creation' })
    );
    expect(screen.getByRole('dialog', { name: 'Story Complete!' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seven' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rested' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }));
    fireEvent.click(screen.getByRole('button', { name: 'Adam and Eve' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish quiz' }));

    expect(mocks.completeQuiz).toHaveBeenCalledWith('creation');
    expect(screen.getByText(/Score: 4\/4/)).toBeInTheDocument();
  });
});
