import { useState, useEffect, useCallback, useRef } from 'react';
import { useChildAccount } from '../context/useChildAccount';
import { MUSIC_LIBRARY } from '../data/musicData';
import { GamificationService } from '../services/GamificationService';

const STORAGE_KEY = 'music_progress';

const createEmptyProgress = () => ({
  played: [],
  completed: [],
  favorites: [],
  timesPlayed: {},
  timeSpent: {},
  lastPlayed: null,
  totalTime: 0,
  recentSongs: [],
  recordedSongs: {},
  streakDays: [],
  totalXP: 0,
  totalStars: 0,
});

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonNegativeNumber = value => (Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0);

const normalizeProgress = (value) => {
  const saved = isRecord(value) ? value : {};
  const defaults = createEmptyProgress();
  return {
    ...defaults,
    ...saved,
    played: Array.isArray(saved.played) ? saved.played.filter(id => typeof id === 'string') : [],
    completed: Array.isArray(saved.completed) ? saved.completed.filter(id => typeof id === 'string') : [],
    favorites: Array.isArray(saved.favorites) ? saved.favorites.filter(id => typeof id === 'string') : [],
    recentSongs: Array.isArray(saved.recentSongs) ? saved.recentSongs.filter(id => typeof id === 'string').slice(0, 10) : [],
    streakDays: Array.isArray(saved.streakDays) ? saved.streakDays.filter(day => typeof day === 'string') : [],
    timesPlayed: isRecord(saved.timesPlayed) ? saved.timesPlayed : {},
    timeSpent: isRecord(saved.timeSpent) ? saved.timeSpent : {},
    recordedSongs: isRecord(saved.recordedSongs) ? saved.recordedSongs : {},
    totalTime: nonNegativeNumber(saved.totalTime),
    totalXP: nonNegativeNumber(saved.totalXP),
    totalStars: nonNegativeNumber(saved.totalStars),
  };
};

export const useMusicProgress = () => {
  const { childId } = useChildAccount();
  const normalizedChildId = childId ? String(childId).toLowerCase() : null;
  const [progress, setProgress] = useState(createEmptyProgress);
  const [loadedChildId, setLoadedChildId] = useState(null);
  const completedSongsRef = useRef(new Set());

  useEffect(() => {
    if (!normalizedChildId) {
      completedSongsRef.current = new Set();
      setProgress(createEmptyProgress());
      setLoadedChildId(null);
      return;
    }

    let restoredProgress = createEmptyProgress();
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_${normalizedChildId}`);
      if (saved) restoredProgress = normalizeProgress(JSON.parse(saved));
    } catch (error) {
      console.warn('Failed to load music progress:', error);
    }
    completedSongsRef.current = new Set(restoredProgress.completed);
    setProgress(restoredProgress);
    setLoadedChildId(normalizedChildId);
  }, [normalizedChildId]);

  useEffect(() => {
    if (!normalizedChildId || loadedChildId !== normalizedChildId) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_${normalizedChildId}`, JSON.stringify(progress));
    } catch (error) {
      console.warn('Failed to save music progress:', error);
    }
  }, [progress, normalizedChildId, loadedChildId]);

  const recordPlay = useCallback((songId, duration = 0) => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const xpEarned = 10;
    const starsEarned = 1;

    // State updaters must stay pure: StrictMode may call them twice, which
    // would award XP twice. Side effects run once, outside the updater.
    setProgress(prev => {
      const played = prev.played.includes(songId)
        ? prev.played
        : [...prev.played, songId];
      const timesPlayed = {
        ...prev.timesPlayed,
        [songId]: (prev.timesPlayed[songId] || 0) + 1
      };
      const streakDays = prev.streakDays.includes(today)
        ? prev.streakDays
        : [...prev.streakDays, today];

      return {
        ...prev,
        played,
        timesPlayed,
        lastPlayed: now.toISOString(),
        totalTime: prev.totalTime + nonNegativeNumber(duration),
        streakDays,
        totalXP: prev.totalXP + xpEarned,
        totalStars: prev.totalStars + starsEarned,
        recentSongs: [songId, ...prev.recentSongs.filter(id => id !== songId)].slice(0, 10)
      };
    });

    if (childId) {
      GamificationService.addXP(childId, xpEarned, `Song played: ${songId}`);
    }
  }, [childId]);

  const markCompleted = useCallback((songId) => {
    if (completedSongsRef.current.has(songId)) return false;
    completedSongsRef.current.add(songId);
    const now = new Date();
    const xpEarned = 20;
    const starsEarned = 2;

    setProgress(prev => {
      if (prev.completed.includes(songId)) return prev;
      return {
        ...prev,
        completed: [...prev.completed, songId],
        lastPlayed: now.toISOString(),
        totalXP: prev.totalXP + xpEarned,
        totalStars: prev.totalStars + starsEarned,
        recentSongs: [songId, ...prev.recentSongs.filter(id => id !== songId)].slice(0, 10)
      };
    });

    if (childId) {
      GamificationService.addXP(childId, xpEarned, `Song completed: ${songId}`);
      GamificationService.addCoins(childId, 5);
    }
    return true;
  }, [childId]);

  const toggleFavorite = useCallback((songId) => {
    setProgress(prev => {
      const favorites = prev.favorites.includes(songId)
        ? prev.favorites.filter(id => id !== songId)
        : [...prev.favorites, songId];
      
      return {
        ...prev,
        favorites
      };
    });
  }, []);

  const saveRecording = useCallback((songId, recordingId) => {
    setProgress(prev => ({
      ...prev,
      recordedSongs: {
        ...prev.recordedSongs,
        [songId]: recordingId
      }
    }));
  }, []);

  const clearRecording = useCallback((songId) => {
    setProgress(prev => {
      if (!prev.recordedSongs[songId]) return prev;
      const recordedSongs = { ...prev.recordedSongs };
      delete recordedSongs[songId];
      return { ...prev, recordedSongs };
    });
  }, []);

  const addTimeSpent = useCallback((songId, seconds) => {
    const safeSeconds = nonNegativeNumber(seconds);
    if (!safeSeconds) return;
    setProgress(prev => ({
      ...prev,
      timeSpent: {
        ...prev.timeSpent,
        [songId]: nonNegativeNumber(prev.timeSpent[songId]) + safeSeconds
      },
      totalTime: prev.totalTime + safeSeconds
    }));
  }, []);

  const isPlayed = useCallback((songId) => {
    return progress?.played.includes(songId) || false;
  }, [progress]);

  const isCompleted = useCallback((songId) => {
    return progress?.completed.includes(songId) || false;
  }, [progress]);

  const isFavorited = useCallback((songId) => {
    return progress?.favorites.includes(songId) || false;
  }, [progress]);

  const getPlayCount = useCallback((songId) => {
    return progress?.timesPlayed[songId] || 0;
  }, [progress]);

  const getCompletionPercentage = useCallback(() => {
    if (!progress) return 0;
    const total = MUSIC_LIBRARY.length;
    const completed = progress.completed.length;
    return Math.round((completed / total) * 100);
  }, [progress]);

  const getCategoryProgress = useCallback((category) => {
    if (!progress) return 0;
    const categorySongs = MUSIC_LIBRARY.filter(s => s.category === category);
    if (categorySongs.length === 0) return 0;
    const completedInCategory = categorySongs.filter(s => progress.completed.includes(s.id));
    return Math.round((completedInCategory.length / categorySongs.length) * 100);
  }, [progress]);

  const resetProgress = useCallback(() => {
    completedSongsRef.current = new Set();
    setProgress(createEmptyProgress());
  }, []);

  return {
    progress,
    recordPlay,
    markCompleted,
    toggleFavorite,
    saveRecording,
    clearRecording,
    addTimeSpent,
    isPlayed,
    isCompleted,
    isFavorited,
    getPlayCount,
    getCompletionPercentage,
    getCategoryProgress,
    resetProgress
  };
};