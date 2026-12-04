import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../context/useChildAccount', () => ({
  useChildAccount: () => ({ activeChild: { childId: 'kid-1' } }),
}));

vi.mock('../../services/LearningVideoService', () => ({
  LearningVideoService: {
    getPublishedVideos: vi.fn(),
  },
}));

const { LearningVideoService } = await import('../../services/LearningVideoService');
const VideoLibrary = (await import('./VideoLibrary')).default;

const lessonVideo = {
  id: 'video-1',
  title: 'Count the stars',
  description: 'Count along with the stars.',
  category: 'Numbers',
  sourceType: 'url',
  videoUrl: 'https://youtu.be/abcdefghijk',
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('VideoLibrary', () => {
  beforeEach(() => {
    localStorage.clear();
    LearningVideoService.getPublishedVideos.mockReset().mockResolvedValue([lessonVideo]);
  });

  it('plays a selected lesson in an in-app modal', async () => {
    render(<VideoLibrary />);

    const card = await screen.findByRole('button', { name: /watch count the stars/i });
    expect(card.querySelector('img')).toHaveAttribute(
      'src',
      'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg',
    );
    fireEvent.click(card);

    expect(await screen.findByRole('dialog', { name: 'Count the stars' })).toBeInTheDocument();
    expect(screen.getByTitle('Count the stars')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0',
    );
  });

  it('uses a supplied thumbnail and keeps the video playable when its image fails', async () => {
    LearningVideoService.getPublishedVideos.mockResolvedValue([{
      ...lessonVideo,
      videoUrl: 'https://cdn.example/counting.mp4',
      thumbnailUrl: 'https://cdn.example/counting.jpg',
    }]);
    render(<VideoLibrary />);

    const card = await screen.findByRole('button', { name: /watch count the stars/i });
    const image = card.querySelector('img');
    expect(image).toHaveAttribute('src', 'https://cdn.example/counting.jpg');

    fireEvent.error(image);

    expect(card.querySelector('img')).toBeNull();
    expect(card).toBeEnabled();
    fireEvent.click(card);
    expect(await screen.findByRole('dialog', { name: 'Count the stars' })).toBeInTheDocument();
  });

  it('renders only a real supplied WebVTT track for direct videos', async () => {
    LearningVideoService.getPublishedVideos.mockResolvedValue([{
      ...lessonVideo,
      videoUrl: 'https://cdn.example/counting.mp4',
      captionsUrl: 'https://cdn.example/counting.vtt',
    }]);
    const { container } = render(<VideoLibrary />);

    fireEvent.click(await screen.findByRole('button', { name: /watch count the stars/i }));

    expect(container.querySelector('track[kind="captions"]')).toHaveAttribute('src', 'https://cdn.example/counting.vtt');
    expect(screen.queryByText('Captions are not available for this video.')).not.toBeInTheDocument();
  });

  it('clearly notes when direct video captions were not supplied', async () => {
    LearningVideoService.getPublishedVideos.mockResolvedValue([{
      ...lessonVideo,
      videoUrl: 'https://cdn.example/counting.mp4',
    }]);
    const { container } = render(<VideoLibrary />);

    fireEvent.click(await screen.findByRole('button', { name: /watch count the stars/i }));

    expect(container.querySelector('track')).toBeNull();
    expect(screen.getByText('Captions are not available for this video.')).toBeInTheDocument();
  });

  it('notifies the child once when a video appears after their last library visit', async () => {
    localStorage.setItem('makenna_video_notification_check_v1_kid-1', JSON.stringify('2026-11-30T10:00:00.000Z'));
    render(<VideoLibrary />);

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem('makenna_notifications_kid-1'))).toEqual([
        expect.objectContaining({ id: 'new_video_video-1', type: 'video' }),
      ]);
    });
  });
});
