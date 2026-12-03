import { useState, useEffect, useCallback, useRef } from 'react';
import { useChildAccount } from '../context/useChildAccount';
import { GamificationService } from '../services/GamificationService';
import { BIBLE_STORIES_DATA } from '../data/bibleStoriesData';

const createEmptyProgress = () => ({
  completed: [],
  completedQuizzes: [],
  memoryVerses: [],
});

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const makeStorageKey = childId => `bible_progress_${childId}`;
const storyIds = new Set(BIBLE_STORIES_DATA.map(story => story.id));
const quizStoryIds = new Set(
  BIBLE_STORIES_DATA.filter(story => story.comprehension?.length).map(story => story.id)
);

const normalizeVerse = verse => {
  if (typeof verse === 'string') return { text: verse, reference: '' };
  if (!isRecord(verse) || typeof verse.text !== 'string' || !verse.text.trim()) return null;
  return {
    text: verse.text.trim(),
    reference: typeof verse.reference === 'string' ? verse.reference.trim() : '',
  };
};

const normalizeProgress = value => {
  const saved = isRecord(value) ? value : {};
  const verses = Array.isArray(saved.memoryVerses)
    ? saved.memoryVerses.map(normalizeVerse).filter(Boolean)
    : [];
  return {
    completed: Array.isArray(saved.completed)
      ? [...new Set(saved.completed.filter(id => typeof id === 'string' && storyIds.has(id)))]
      : [],
    completedQuizzes: Array.isArray(saved.completedQuizzes)
      ? [...new Set(saved.completedQuizzes.filter(id => typeof id === 'string' && quizStoryIds.has(id)))]
      : [],
    memoryVerses: verses.filter((verse, index) =>
      verses.findIndex(item => item.reference === verse.reference && item.text === verse.text) === index
    ),
  };
};

const addVerse = (verses, verse) => {
  const normalized = normalizeVerse(verse);
  if (!normalized || verses.some(item =>
    item.reference === normalized.reference && item.text === normalized.text
  )) return verses;
  return [...verses, normalized];
};

export const useBibleProgress = () => {
  const { childId } = useChildAccount();
  const normalizedChildId = childId ? String(childId).trim().toLowerCase() : null;
  const [progress, setProgress] = useState(createEmptyProgress);
  const [loadedChildId, setLoadedChildId] = useState(null);
  const completedStoryIdsRef = useRef(new Set());
  const completedQuizIdsRef = useRef(new Set());

  useEffect(() => {
    if (!normalizedChildId) {
      completedStoryIdsRef.current = new Set();
      completedQuizIdsRef.current = new Set();
      setProgress(createEmptyProgress());
      setLoadedChildId(null);
      return;
    }

    let restored = createEmptyProgress();
    try {
      const saved = localStorage.getItem(makeStorageKey(normalizedChildId));
      if (saved) restored = normalizeProgress(JSON.parse(saved));
    } catch (error) {
      console.warn('Could not load Bible progress:', error);
    }
    completedStoryIdsRef.current = new Set(restored.completed);
    completedQuizIdsRef.current = new Set(restored.completedQuizzes);
    setProgress(restored);
    setLoadedChildId(normalizedChildId);
  }, [normalizedChildId]);

  useEffect(() => {
    if (!normalizedChildId || loadedChildId !== normalizedChildId) return;
    try {
      localStorage.setItem(makeStorageKey(normalizedChildId), JSON.stringify(progress));
    } catch (error) {
      console.warn('Could not save Bible progress:', error);
    }
  }, [loadedChildId, normalizedChildId, progress]);

  const completeStory = useCallback((story) => {
    const storyId = typeof story === 'string' ? story : story?.id;
    if (typeof storyId !== 'string' || !storyIds.has(storyId) || completedStoryIdsRef.current.has(storyId)) return false;

    completedStoryIdsRef.current.add(storyId);
    setProgress(previous => ({
      ...previous,
      completed: previous.completed.includes(storyId)
        ? previous.completed
        : [...previous.completed, storyId],
      memoryVerses: addVerse(previous.memoryVerses, story?.memoryVerse),
    }));

    if (childId) {
      GamificationService.addXP(childId, 15, `Bible story completed: ${storyId}`);
      GamificationService.addCoins(childId, 3);
      if (completedStoryIdsRef.current.size >= 5) {
        GamificationService.addBadge(childId, 'bible_scholar');
      }
    }
    return true;
  }, [childId]);

  const saveMemoryVerse = useCallback((verse) => {
    const normalized = normalizeVerse(verse);
    if (!normalized) return;
    setProgress(previous => {
      const memoryVerses = addVerse(previous.memoryVerses, normalized);
      return memoryVerses === previous.memoryVerses ? previous : { ...previous, memoryVerses };
    });
  }, []);

  const completeQuiz = useCallback((storyId) => {
    if (typeof storyId !== 'string' || !quizStoryIds.has(storyId) || completedQuizIdsRef.current.has(storyId)) return false;
    completedQuizIdsRef.current.add(storyId);
    setProgress(previous => ({
      ...previous,
      completedQuizzes: previous.completedQuizzes.includes(storyId)
        ? previous.completedQuizzes
        : [...previous.completedQuizzes, storyId],
    }));
    if (childId) GamificationService.addXP(childId, 5, `Bible quiz completed: ${storyId}`);
    return true;
  }, [childId]);

  const visibleProgress = loadedChildId === normalizedChildId ? progress : createEmptyProgress();

  return {
    progress: visibleProgress,
    completeStory,
    saveMemoryVerse,
    completeQuiz,
  };
};

export default useBibleProgress;
