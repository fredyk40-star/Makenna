import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  recordPlay: vi.fn(),
  addTimeSpent: vi.fn(),
  markCompleted: vi.fn(),
  isCompleted: vi.fn(() => false),
  speak: vi.fn(),
  cancel: vi.fn(),
}));

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({ childName: 'Makenna' }),
}));

vi.mock('../../hooks/useMusicProgress', () => ({
  useMusicProgress: () => ({
    recordPlay: mocks.recordPlay,
    addTimeSpent: mocks.addTimeSpent,
    markCompleted: mocks.markCompleted,
    isCompleted: mocks.isCompleted,
  }),
}));

vi.mock('../../services/VoiceGuideService', () => ({
  voiceGuide: { speak: mocks.speak, cancel: mocks.cancel },
}));

vi.mock('framer-motion', async () => {
  const React = await import('react');
  const createMotionElement = tag => {
    const MockMotionElement = ({ children, initial, animate, exit, transition, whileHover, whileTap, ...props }) =>
      React.createElement(tag, props, children);
    MockMotionElement.displayName = `MockMotion${tag}`;
    return MockMotionElement;
  };
  return {
    motion: {
      div: createMotionElement('div'),
      button: createMotionElement('button'),
    },
    AnimatePresence: ({ children }) => React.createElement(React.Fragment, null, children),
  };
});

const KaraokePlayer = (await import('./KaraokePlayer')).default;

describe('KaraokePlayer', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('tracks a play, speaks lyrics on their second-based schedule, and gates completion until playback ends', () => {
    vi.useFakeTimers();
    render(
      <MemoryRouter initialEntries={['/music/karaoke/abc-song']}>
        <Routes>
          <Route path="/music/karaoke/:songId" element={<KaraokePlayer />} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(mocks.recordPlay).toHaveBeenCalledWith('abc-song');
    expect(screen.queryByRole('button', { name: 'I Finished Singing!' })).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5_100);
    });
    expect(mocks.speak).toHaveBeenCalledWith('H, I, J, K, L, M, N, O, P', { rate: 0.8 });

    act(() => {
      vi.advanceTimersByTime(25_000);
    });
    const finishedButton = screen.getByRole('button', { name: 'I Finished Singing!' });
    fireEvent.click(finishedButton);
    expect(mocks.markCompleted).toHaveBeenCalledWith('abc-song');
  });
});
