import { describe, expect, it } from 'vitest';
import { getStoryById, searchStories, STORY_INDEX } from './stories';

describe('Story Library catalog', () => {
  it('contains 522 unique stories with complete, child-ready lesson data', async () => {
    expect(STORY_INDEX).toHaveLength(522);
    expect(new Set(STORY_INDEX.map((story) => story.id)).size).toBe(522);
    expect(new Set(STORY_INDEX.map((story) => story.title)).size).toBe(522);

    const stories = await Promise.all(STORY_INDEX.map(({ id }) => getStoryById(id)));
    expect(stories).toHaveLength(522);

    stories.forEach((story) => {
      const wordCount = story.pages
        .map((page) => page.text)
        .join(' ')
        .trim()
        .split(/\s+/).length;

      expect(story.pages).toHaveLength(8);
      expect(wordCount, `${story.id} should have at least 500 words`).toBeGreaterThanOrEqual(500);
      expect(wordCount, `${story.id} should have no more than 1,000 words`).toBeLessThanOrEqual(1000);
      expect(story.estimatedTime).toBeGreaterThanOrEqual(5);
      expect(story.estimatedTime).toBeLessThanOrEqual(10);
      expect(story.vocabulary).toHaveLength(3);
      expect(story.comprehension.length).toBeGreaterThanOrEqual(3);
      expect(story.sequencing.length).toBeGreaterThanOrEqual(5);
      expect(story.characters.length).toBeGreaterThanOrEqual(1);
      expect(
        story.pages.every((page) => page.interactive?.tap?.action === 'speak'),
        `All pages in ${story.id} should have a working illustration action`
      ).toBe(true);
    });

    expect(new Set(stories.map((story) => story.pages.map((page) => page.text).join(' '))).size)
      .toBe(522);
  });

  it('searches normalized text and returns no story for an unknown identifier', async () => {
    expect(searchStories('   ')).toHaveLength(522);
    expect(searchStories('  ADVENTURE ').length).toBeGreaterThan(0);
    await expect(getStoryById('missing-story')).resolves.toBeNull();
  });
});
