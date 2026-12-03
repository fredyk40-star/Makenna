import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch } from 'react-icons/fa';
import StoryCard from './StoryCard';
import { STORY_INDEX, searchStories } from '../../data/stories';
import readingAnalyticsService from '../../services/ReadingAnalyticsService';

const baseLevels = [
  { id: 'all', label: 'All levels' },
  { id: '1', label: 'Level 1' },
  { id: '2', label: 'Level 2' },
  { id: '3', label: 'Level 3' }
];

const baseDifficulties = [
  { id: 'all', label: 'All difficulties' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' }
];

const levels = [
  { id: 'all', label: 'All levels' },
  ...baseLevels.filter(level => level.id === 'all' || STORY_INDEX.some((story) => Number(story.level) === Number(level.id))).map(({ id, label }) => ({ id, label })),
];

const difficulties = [
  { id: 'all', label: 'All difficulties' },
  ...baseDifficulties.filter(difficulty => difficulty.id === 'all' || STORY_INDEX.some((story) => story.difficulty === difficulty.id)).map(({ id, label }) => ({ id, label })),
];

const StoryLibrary = ({
  title = 'Story Library 📚',
  subtitle = 'Choose a story to read!',
  className = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(
    () => readingAnalyticsService.getStats().favoriteStories || []
  );
  const stats = readingAnalyticsService.getStats();

  const categories = useMemo(
    () => [...new Set(STORY_INDEX.map((story) => story.category))].sort(),
    []
  );

  const filteredStories = useMemo(() => {
    let filtered = [...searchStories(searchQuery)];

    if (filterLevel !== 'all') {
      filtered = filtered.filter((story) => story.level === Number(filterLevel));
    }
    if (filterDifficulty !== 'all') {
      filtered = filtered.filter((story) => story.difficulty === filterDifficulty);
    }
    if (filterCategory !== 'all') {
      filtered = filtered.filter((story) => story.category === filterCategory);
    }
    if (favoritesOnly) {
      filtered = filtered.filter((story) => favorites.includes(story.id));
    }

    return filtered.sort((first, second) => {
      const firstProgress = readingAnalyticsService.getStoryProgress(first.id);
      const secondProgress = readingAnalyticsService.getStoryProgress(second.id);
      const firstPriority = firstProgress.pageIndex > 0 && !firstProgress.completed ? 2 : 0;
      const secondPriority = secondProgress.pageIndex > 0 && !secondProgress.completed ? 2 : 0;
      const favoritePriority =
        Number(favorites.includes(second.id)) - Number(favorites.includes(first.id));
      return secondPriority - firstPriority || favoritePriority || first.title.localeCompare(second.title);
    });
  }, [searchQuery, filterLevel, filterDifficulty, filterCategory, favoritesOnly, favorites]);

  const toggleFavorite = (storyId) => {
    const newFavorites = favorites.includes(storyId)
      ? favorites.filter((id) => id !== storyId)
      : [...favorites, storyId];

    setFavorites(newFavorites);
    if (newFavorites.includes(storyId)) {
      readingAnalyticsService.addFavoriteStory(storyId);
    } else {
      readingAnalyticsService.removeFavoriteStory(storyId);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterLevel('all');
    setFilterDifficulty('all');
    setFilterCategory('all');
    setFavoritesOnly(false);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h1 className="font-baloo text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
          {title}
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-1">{subtitle}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          {STORY_INDEX.length} original stories to explore
        </p>
      </div>

      <section aria-label="Find a story" className="space-y-4">
        <div className="relative">
          <label htmlFor="story-search" className="sr-only">Search stories</label>
          <FaSearch
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            id="story-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by title, topic, or category..."
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="text-sm text-gray-600 dark:text-gray-300">
            <span className="sr-only">Reading level</span>
            <select
              aria-label="Filter by reading level"
              value={filterLevel}
              onChange={(event) => setFilterLevel(event.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              {levels.map((level) => (
                <option key={level.id} value={level.id}>{level.label}</option>
              ))}
            </select>
          </label>

          <label className="text-sm text-gray-600 dark:text-gray-300">
            <span className="sr-only">Story category</span>
            <select
              aria-label="Filter by category"
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              <option value="all">All topics</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm text-gray-600 dark:text-gray-300">
            <span className="sr-only">Story difficulty</span>
            <select
              aria-label="Filter by difficulty"
              value={filterDifficulty}
              onChange={(event) => setFilterDifficulty(event.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              {difficulties.map((difficulty) => (
                <option key={difficulty.id} value={difficulty.id}>{difficulty.label}</option>
              ))}
            </select>
          </label>

          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={() => setFavoritesOnly((value) => !value)}
            className={`p-3 rounded-xl border font-medium transition-colors ${
              favoritesOnly
                ? 'bg-pink-100 border-pink-300 text-pink-700 dark:bg-pink-900/30 dark:border-pink-700 dark:text-pink-200'
                : 'bg-white border-gray-200 text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200'
            }`}
          >
            {favoritesOnly ? 'Showing favorites' : 'Show favorites'}
          </button>
        </div>
      </section>

      <p className="text-sm text-gray-500 dark:text-gray-400" role="status" aria-live="polite">
        Showing {filteredStories.length} of {STORY_INDEX.length} stories
      </p>

      {filteredStories.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredStories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              isFavorite={favorites.includes(story.id)}
              onFavoriteToggle={() => toggleFavorite(story.id)}
              progress={readingAnalyticsService.getStoryProgress(story.id)}
            />
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4" aria-hidden="true">📖</div>
          <h3 className="font-baloo text-2xl text-gray-600 dark:text-gray-300">
            No stories found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Try another word or clear your filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-primary text-white hover:bg-primary-dark"
          >
            Clear filters
          </button>
        </motion.div>
      )}

      <section
        aria-label="Reading progress"
        className="mt-8 p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">📚</span>
            <div>
              <h2 className="font-bold text-gray-800 dark:text-white">Your Reading Progress</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {stats.storiesCompleted} stories completed · {stats.minutesRead} minutes read
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span>Level: {readingAnalyticsService.getReadingLevelLabel()}</span>
            <span>· 🔥 {stats.readingStreak} day streak</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StoryLibrary;
