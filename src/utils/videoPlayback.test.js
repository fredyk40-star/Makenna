import { describe, expect, it } from 'vitest';
import { getVideoPlayback, getVideoThumbnail } from './videoPlayback';

describe('getVideoThumbnail', () => {
  it('derives YouTube thumbnails and prefers a safe supplied thumbnail', () => {
    expect(getVideoThumbnail('https://youtu.be/abcdefghijk')).toBe(
      'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg',
    );
    expect(getVideoThumbnail(
      'https://youtu.be/abcdefghijk',
      'https://cdn.example/lesson.jpg',
    )).toBe('https://cdn.example/lesson.jpg');
    expect(getVideoThumbnail(
      '',
      '/api/learning-video-thumbnail?id=123e4567-e89b-42d3-a456-426614174000',
    )).toBe('/api/learning-video-thumbnail?id=123e4567-e89b-42d3-a456-426614174000');
    expect(getVideoThumbnail(
      'https://vimeo.com/123456',
      'http://cdn.example/lesson.jpg',
    )).toBeNull();
  });

  it('does not derive thumbnails for unsupported or unsafe video URLs', () => {
    expect(getVideoThumbnail('https://cdn.example/lesson.mp4')).toBeNull();
    expect(getVideoThumbnail('javascript:alert(1)', 'https://user:pass@cdn.example/thumb.jpg')).toBeNull();
    expect(getVideoThumbnail('', '//example.com/api/learning-video-thumbnail?id=123e4567-e89b-42d3-a456-426614174000')).toBeNull();
  });
});

describe('getVideoPlayback', () => {
  it('accepts only the first-party TiDB media endpoint for uploaded videos', () => {
    expect(getVideoPlayback('/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000')).toEqual({
      type: 'file',
      src: '/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000',
    });
    expect(getVideoPlayback('//other.example/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000')).toBeNull();
  });

  it('embeds supported YouTube links without allowing arbitrary iframe hosts', () => {
    expect(getVideoPlayback('https://youtu.be/abcdefghijk')).toEqual({
      type: 'embed',
      src: 'https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0',
    });
    expect(getVideoPlayback('https://youtube.com.evil.example/embed/abcdefghijk')).toBeNull();
  });

  it('plays direct HTTPS video files and rejects unsafe protocols', () => {
    expect(getVideoPlayback('https://cdn.example.com/lesson.webm?download=1')).toEqual({
      type: 'file',
      src: 'https://cdn.example.com/lesson.webm?download=1',
    });
    expect(getVideoPlayback('javascript:alert(1)')).toBeNull();
    expect(getVideoPlayback('http://cdn.example.com/lesson.mp4')).toBeNull();
  });
});
