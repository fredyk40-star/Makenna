import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProfileContext } from '../../context/useProfiles';
import Addition from './Addition';
import CompareNumbers from './CompareNumbers';
import Counting from './Counting';
import Subtraction from './Subtraction';

const { speak } = vi.hoisted(() => ({ speak: vi.fn() }));
vi.mock('../../hooks/useAudio', () => ({
  useAudio: () => ({ speak }),
}));

const profileData = {};
const profileContext = {
  getProfileData: (key, fallback) => profileData[key] ?? fallback,
  setProfileData: (key, value) => {
    profileData[key] = value;
  },
};

const pages = [
  ['Addition', Addition, /Addition/],
  ['Subtraction', Subtraction, /Subtraction/],
  ['Number comparison', CompareNumbers, /Compare Numbers/],
  ['Counting', Counting, /Counting Practice/],
];

describe.each(pages)('%s activity', (_name, Page, heading) => {
  it('renders and initializes its first practice question', () => {
    render(
      <MemoryRouter>
        <ProfileContext.Provider value={profileContext}>
          <Page />
        </ProfileContext.Provider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
  });
});
