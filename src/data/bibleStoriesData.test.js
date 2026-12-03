import { describe, expect, it } from 'vitest';
import { BIBLE_STORIES_DATA } from './bibleStoriesData';

describe('Bible story catalog', () => {
  it('contains unique stories with narration, a child-friendly memory verse, vocabulary, and a quiz', () => {
    const ids = BIBLE_STORIES_DATA.map(story => story.id);

    expect(BIBLE_STORIES_DATA.length).toBeGreaterThanOrEqual(8);
    expect(new Set(ids).size).toBe(ids.length);
    for (const story of BIBLE_STORIES_DATA) {
      expect(story.section).toMatch(/^(Old|New) Testament$/);
      expect(story.content.some(item => item.type === 'paragraph' && item.text.trim())).toBe(true);
      expect(story.memoryVerse).toEqual({
        text: expect.any(String),
        reference: expect.any(String),
      });
      expect(story.vocabulary.length).toBeGreaterThan(0);
      expect(story.comprehension.length).toBeGreaterThan(0);
      for (const question of story.comprehension) {
        expect(question.correct).toBeGreaterThanOrEqual(0);
        expect(question.correct).toBeLessThan(question.options.length);
      }
    }
  });
});
