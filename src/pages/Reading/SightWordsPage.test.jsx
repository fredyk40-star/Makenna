import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProfileContext } from '../../context/useProfiles';
import SightWordsPage from './SightWordsPage';
import readingEngine from '../../services/ReadingEngine';

const { speak } = vi.hoisted(() => ({ speak: vi.fn() }));
vi.mock('../../hooks/useAudio', () => ({
  useAudio: () => ({ speak, isPlaying: false }),
}));

const profileData = {};
const profileContext = {
  getProfileData: (key, fallback) => profileData[key] ?? fallback,
  setProfileData: (key, value) => {
    profileData[key] = value;
  },
};

describe('SightWordsPage', () => {
  it('finishes a level without skipping ahead and persists word practice', async () => {
    vi.spyOn(readingEngine, 'getSightWords').mockImplementation((level) => [
      { word: `practice-${level}`, frequency: level, category: 'verb' },
    ]);
    render(
      <MemoryRouter>
        <ProfileContext.Provider value={profileContext}>
          <SightWordsPage />
        </ProfileContext.Provider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Level 1 · 1 word')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Practice' }));

    expect(await screen.findByText('Level Complete!')).toBeInTheDocument();
    expect(screen.getByText('Level 1 · 1 word')).toBeInTheDocument();
    expect(profileData.sight_words_progress['1']).toEqual(['practice-1']);

    fireEvent.click(screen.getByRole('button', { name: 'Next Level' }));
    expect(await screen.findByText('Level 2 · 1 word')).toBeInTheDocument();
  });
});
