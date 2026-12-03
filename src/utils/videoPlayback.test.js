import { describe, expect, it } from 'vitest';
import { getVideoPlayback } from './videoPlayback';

describe('getVideoPlayback', () => {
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
