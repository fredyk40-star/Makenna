import { describe, expect, it } from 'vitest';
import { getVideoPlayback } from './videoPlayback';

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
