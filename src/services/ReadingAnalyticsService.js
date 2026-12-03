/**
 * Reading Analytics Service - Tracks reading progress and achievements
 * Child-scoped: data is keyed per active child to prevent cross-child bleed.
 */
import { ChildAccountService } from './ChildAccountService';

const LEGACY_KEY = 'reading_analytics';
const LEGACY_MIGRATION_KEY = 'reading_analytics_legacy_migrated_v1';

export class ReadingAnalyticsService {
  constructor(childId = null) {
    this.childId = null;
    this.stats = this.createDefaultStats();
    this.setChild(childId || this.resolveActiveChildId());
  }

  resolveActiveChildId() {
    try {
      return ChildAccountService.getActiveChildId() || null;
    } catch {
      return null;
    }
  }

  storageKey(childId = this.childId) {
    return childId ? `${LEGACY_KEY}_${String(childId).toLowerCase()}` : LEGACY_KEY;
  }

  setChild(childId = null) {
    const normalized = childId ? String(childId).toLowerCase() : null;
    if (this.childId === normalized) return;
    this.childId = normalized;
    this.stats = this.createDefaultStats();
    this.loadFromStorage();
  }

  ensureActiveChild() {
    const active = this.resolveActiveChildId();
    if (active !== this.childId) {
      this.setChild(active);
    }
  }

  createDefaultStats() {
    return {
      storiesCompleted: 0,
      minutesRead: 0,
      wordsLearned: [],
      questionsAnswered: 0,
      correctAnswers: 0,
      readingStreak: 0,
      lastReadDate: null,
      favoriteStories: [],
      completedStoryIds: [],
      storyProgress: {},
      readingLevel: 1
    };
  }

  /**
   * Load data from localStorage for the active child.
   * Migrates legacy global data once if no child-scoped data exists.
   */
  loadFromStorage() {
    try {
      const key = this.storageKey();
      let data = localStorage.getItem(key);
      if (this.childId && !localStorage.getItem(LEGACY_MIGRATION_KEY)) {
        if (!data) {
          const legacy = localStorage.getItem(LEGACY_KEY);
          if (legacy) {
            data = legacy;
            localStorage.setItem(key, legacy);
          }
        }
        localStorage.setItem(LEGACY_MIGRATION_KEY, this.childId);
      }
      if (data) {
        const savedStats = JSON.parse(data);
        this.stats = {
          ...this.createDefaultStats(),
          ...savedStats,
          wordsLearned: Array.isArray(savedStats.wordsLearned) ? savedStats.wordsLearned : [],
          favoriteStories: Array.isArray(savedStats.favoriteStories) ? savedStats.favoriteStories : [],
          completedStoryIds: Array.isArray(savedStats.completedStoryIds)
            ? savedStats.completedStoryIds
            : [],
          storyProgress: savedStats.storyProgress && typeof savedStats.storyProgress === 'object'
            ? savedStats.storyProgress
            : {}
        };
      }
    } catch (error) {
      console.warn('Failed to load reading analytics:', error);
    }
  }

  /**
   * Save data to localStorage
   */
  saveToStorage() {
    try {
      localStorage.setItem(this.storageKey(), JSON.stringify(this.stats));
    } catch (error) {
      console.warn('Failed to save reading analytics:', error);
    }
  }

  /**
   * Record story completion
   */
  recordStoryCompletion(storyId) {
    this.ensureActiveChild();
    if (!storyId || this.stats.completedStoryIds.includes(storyId)) return false;

    this.stats.completedStoryIds.push(storyId);
    this.stats.storiesCompleted++;
    this.stats.storyProgress[storyId] = {
      ...(this.stats.storyProgress[storyId] || {}),
      pageIndex: Math.max(0, (this.stats.storyProgress[storyId]?.totalPages || 1) - 1),
      progress: 100,
      completed: true
    };

    // Update streak
    const today = new Date().toDateString();
    if (this.stats.lastReadDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (this.stats.lastReadDate === yesterdayStr) {
        this.stats.readingStreak++;
      } else {
        this.stats.readingStreak = 1;
      }
      this.stats.lastReadDate = today;
    }

    // Update reading level (every 5 stories)
    this.stats.readingLevel = Math.floor(this.stats.storiesCompleted / 5) + 1;

    this.saveToStorage();
    return true;
  }

  recordStoryProgress(storyId, pageIndex, totalPages) {
    this.ensureActiveChild();
    if (!storyId || !Number.isInteger(totalPages) || totalPages < 1) return;

    const safePageIndex = Math.max(0, Math.min(Number(pageIndex) || 0, totalPages - 1));
    const current = this.stats.storyProgress[storyId];
    this.stats.storyProgress[storyId] = {
      pageIndex: current?.completed ? current.pageIndex : safePageIndex,
      totalPages,
      progress: current?.completed
        ? 100
        : Math.round((safePageIndex / totalPages) * 100),
      completed: current?.completed || false
    };
    this.saveToStorage();
  }

  getStoryProgress(storyId) {
    this.ensureActiveChild();
    return this.stats.storyProgress[storyId] || {
      pageIndex: 0,
      totalPages: 0,
      progress: 0,
      completed: false
    };
  }

  /**
   * Record reading time
   */
  recordReadingTime(minutes) {
    this.ensureActiveChild();
    this.stats.minutesRead += minutes;
    this.saveToStorage();
  }

  /**
   * Record vocabulary learned
   */
  recordVocabulary(word) {
    this.ensureActiveChild();
    if (!this.stats.wordsLearned.includes(word)) {
      this.stats.wordsLearned.push(word);
      this.saveToStorage();
    }
  }

  /**
   * Record question answer
   */
  recordQuestionAnswer(correct) {
    this.ensureActiveChild();
    this.stats.questionsAnswered++;
    if (correct) {
      this.stats.correctAnswers++;
    }
    this.saveToStorage();
  }

  /**
   * Add favorite story
   */
  addFavoriteStory(storyId) {
    this.ensureActiveChild();
    if (!this.stats.favoriteStories.includes(storyId)) {
      this.stats.favoriteStories.push(storyId);
      this.saveToStorage();
    }
  }

  /**
   * Remove favorite story
   */
  removeFavoriteStory(storyId) {
    this.ensureActiveChild();
    this.stats.favoriteStories = this.stats.favoriteStories.filter(id => id !== storyId);
    this.saveToStorage();
  }

  /**
   * Check if story is favorite
   */
  isFavoriteStory(storyId) {
    this.ensureActiveChild();
    return this.stats.favoriteStories.includes(storyId);
  }

  /**
   * Get stats
   */
  getStats() {
    this.ensureActiveChild();
    return {
      ...this.stats,
      wordsLearned: [...this.stats.wordsLearned],
      favoriteStories: [...this.stats.favoriteStories],
      completedStoryIds: [...this.stats.completedStoryIds],
      storyProgress: { ...this.stats.storyProgress }
    };
  }

  /**
   * Get comprehension accuracy
   */
  getComprehensionAccuracy() {
    this.ensureActiveChild();
    if (this.stats.questionsAnswered === 0) return 0;
    return Math.round((this.stats.correctAnswers / this.stats.questionsAnswered) * 100);
  }

  /**
   * Get reading level label
   */
  getReadingLevelLabel() {
    this.ensureActiveChild();
    const level = this.stats.readingLevel;
    if (level <= 1) return 'Emerging Reader 🌱';
    if (level <= 2) return 'Beginning Reader 📖';
    if (level <= 3) return 'Growing Reader 🌟';
    if (level <= 4) return 'Confident Reader 📚';
    return 'Advanced Reader 🏆';
  }

  /**
   * Get achievement badges
   */
  getAchievements() {
    this.ensureActiveChild();
    const achievements = [];

    if (this.stats.storiesCompleted >= 1) {
      achievements.push({ id: 'first-story', name: 'First Story', icon: '🌟' });
    }
    if (this.stats.storiesCompleted >= 5) {
      achievements.push({ id: 'story-collector', name: 'Story Collector', icon: '📚' });
    }
    if (this.stats.storiesCompleted >= 10) {
      achievements.push({ id: 'bookworm', name: 'Bookworm', icon: '🐛' });
    }
    if (this.stats.minutesRead >= 60) {
      achievements.push({ id: 'reading-60', name: 'One Hour Read', icon: '⏰' });
    }
    if (this.stats.minutesRead >= 300) {
      achievements.push({ id: 'reading-300', name: 'Reading Champion', icon: '🏆' });
    }
    if (this.stats.wordsLearned.length >= 10) {
      achievements.push({ id: 'vocabulary-10', name: 'Vocabulary Builder', icon: '💪' });
    }
    if (this.stats.wordsLearned.length >= 50) {
      achievements.push({ id: 'vocabulary-50', name: 'Word Wizard', icon: '🔮' });
    }
    if (this.stats.readingStreak >= 7) {
      achievements.push({ id: 'streak-7', name: 'Week Streak', icon: '🔥' });
    }
    if (this.stats.readingStreak >= 30) {
      achievements.push({ id: 'streak-30', name: 'Month Streak', icon: '🌙' });
    }

    return achievements;
  }

  /**
   * Reset all data
   */
  resetAll() {
    this.ensureActiveChild();
    this.stats = this.createDefaultStats();
    this.saveToStorage();
  }
}

// Singleton instance
const readingAnalyticsService = new ReadingAnalyticsService();
export default readingAnalyticsService;