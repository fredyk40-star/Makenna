import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  addFavoriteStory: vi.fn(),
  removeFavoriteStory: vi.fn()
}));

vi.mock('../../services/ReadingAnalyticsService', () => ({
  default: {
    getStats: () => ({
      favoriteStories: ['a-story'],
      storiesCompleted: 2,
      minutesRead: 12,
      readingStreak: 1
    }),
    getStoryProgress: () => ({
      pageIndex: 0,
      totalPages: 8,
      progress: 0,
      completed: false
    }),
    getReadingLevelLabel: () => 'Emerging Reader',
    addFavoriteStory: mocks.addFavoriteStory,
    removeFavoriteStory: mocks.removeFavoriteStory
  }
}));

vi.mock('./StoryCard', () => ({
  default: ({ story }) => (
    <article data-testid="story-card" data-category={story.category}>
      {story.title}
    </article>
  )
}));

import StoryLibrary from './StoryLibrary';

describe('StoryLibrary discovery', () => {
  it('filters by category and reports the visible result count', () => {
    render(<StoryLibrary />);

    expect(screen.getByText('522 original stories to explore')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by category' }), {
      target: { value: 'animals' }
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      `Showing ${screen.getAllByTestId('story-card').length} of 522 stories`
    );
    expect(screen.getAllByTestId('story-card').every((card) => card.dataset.category === 'animals'))
      .toBe(true);
  });

  it('can show favorites and clear an empty search', () => {
    render(<StoryLibrary />);
    fireEvent.click(screen.getByRole('button', { name: 'Show favorites' }));

    expect(screen.getByRole('button', { name: 'Showing favorites' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByTestId('story-card')).toHaveLength(1);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search stories' }), {
      target: { value: 'no matching story' }
    });
    expect(screen.getByText('No stories found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getAllByTestId('story-card')).toHaveLength(522);
  });
});
