import { STORY_INDEX } from './storyCatalog';

const storyPackLoaders = {
  featured: () => import('./storyPacks/featured.js'),
  'pack-01': () => import('./storyPacks/pack-01.js'),
  'pack-02': () => import('./storyPacks/pack-02.js'),
  'pack-03': () => import('./storyPacks/pack-03.js'),
  'pack-04': () => import('./storyPacks/pack-04.js'),
  'pack-05': () => import('./storyPacks/pack-05.js'),
  'pack-06': () => import('./storyPacks/pack-06.js'),
  'pack-07': () => import('./storyPacks/pack-07.js'),
  'pack-08': () => import('./storyPacks/pack-08.js')
};

const loadedPacks = new Map();

export const STORIES = STORY_INDEX;
export { STORY_INDEX };

export const getStoryById = async (id) => {
  const metadata = STORY_INDEX.find((story) => story.id === id);
  if (!metadata) return null;

  const loadPack = storyPackLoaders[metadata.packId];
  if (!loadPack) {
    throw new Error(`No story pack is registered for "${metadata.packId}".`);
  }

  if (!loadedPacks.has(metadata.packId)) {
    loadedPacks.set(metadata.packId, loadPack());
  }

  const pack = await loadedPacks.get(metadata.packId);
  const story = pack.STORIES.find((item) => item.id === id);
  if (!story) {
    throw new Error(`Story "${id}" is missing from its registered pack.`);
  }
  return story;
};

export const getStoriesByLetter = (letter) => {
  const normalizedLetter = String(letter || '').trim().toUpperCase();
  return STORY_INDEX.filter((story) => story.letter === normalizedLetter);
};

export const getStoriesByLevel = (level) =>
  STORY_INDEX.filter((story) => story.level === Number(level));

export const getStoriesByDifficulty = (difficulty) =>
  STORY_INDEX.filter((story) => story.difficulty === difficulty);

export const getStoriesByCategory = (category) =>
  STORY_INDEX.filter((story) => story.category === category);

export const searchStories = (query) => {
  const normalizedQuery = String(query || '').trim().toLocaleLowerCase();
  if (!normalizedQuery) return STORY_INDEX;

  return STORY_INDEX.filter((story) =>
    [story.title, story.description, story.category, story.letter]
      .filter(Boolean)
      .some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
  );
};
