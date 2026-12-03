import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaBible, FaArrowLeft, FaCheck, FaStar, FaBook, FaScroll, FaSearch } from 'react-icons/fa';
import { BIBLE_STORIES_DATA } from '../../data/bibleStoriesData';
import { useBibleProgress } from '../../hooks/useBibleProgress';

const BibleTime = () => {
  const { progress } = useBibleProgress();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('all');
  const completedStories = progress.completed;
  const completedStoryCount = BIBLE_STORIES_DATA.filter(story => completedStories.includes(story.id)).length;
  const memoryVerses = progress.memoryVerses;
  const sections = useMemo(
    () => [...new Set(BIBLE_STORIES_DATA.map(story => story.section).filter(Boolean))],
    []
  );
  const filteredStories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BIBLE_STORIES_DATA.filter(story => {
      const matchesQuery = !query ||
        story.title.toLowerCase().includes(query) ||
        story.summary.toLowerCase().includes(query);
      const matchesSection = selectedSection === 'all' || story.section === selectedSection;
      return matchesQuery && matchesSection;
    });
  }, [searchQuery, selectedSection]);
  const progressPercentage = BIBLE_STORIES_DATA.length
    ? Math.round((completedStoryCount / BIBLE_STORIES_DATA.length) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-20"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="text-gray-600 dark:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Back home"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <h1 className="font-baloo text-3xl md:text-4xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <FaBible />
            Bible Time
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-green-100 dark:bg-green-900/30 px-4 py-2 rounded-xl flex items-center gap-2">
            <FaCheck className="text-green-600" />
            <span className="font-semibold">{completedStoryCount} of {BIBLE_STORIES_DATA.length} stories</span>
          </div>
          <div className="bg-yellow-100 dark:bg-yellow-900/30 px-4 py-2 rounded-xl flex items-center gap-2">
            <FaBook className="text-yellow-600" />
            <span className="font-semibold">{memoryVerses.length} memory verses</span>
          </div>
          <div className="bg-purple-100 dark:bg-purple-900/30 px-4 py-2 rounded-xl flex items-center gap-2">
            <FaStar className="text-purple-600" />
            <span className="font-semibold">{progress.completedQuizzes.length} quizzes</span>
          </div>
        </div>
      </div>

      <section aria-label="Bible story progress">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300 mb-2">
          <span>Stories explored</span>
          <span>{progressPercentage}%</span>
        </div>
        <div
          className="bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden"
          role="progressbar"
          aria-label="Stories completed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercentage}
        >
          <div
            className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </section>

      <section className="space-y-4" aria-label="Find a Bible story">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search Bible stories..."
            aria-label="Search Bible stories"
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Filter by Bible section">
          <button
            type="button"
            onClick={() => setSelectedSection('all')}
            aria-pressed={selectedSection === 'all'}
            className={`shrink-0 px-4 py-2 rounded-full font-medium ${selectedSection === 'all' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
          >
            All stories
          </button>
          {sections.map(section => (
            <button
              type="button"
              key={section}
              onClick={() => setSelectedSection(section)}
              aria-pressed={selectedSection === section}
              className={`shrink-0 px-4 py-2 rounded-full font-medium ${selectedSection === section ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
            >
              {section}
            </button>
          ))}
        </div>
      </section>

      {filteredStories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story, index) => {
            const isCompleted = completedStories.includes(story.id);
            return (
              <Link to={`/bible-time/${story.id}`} key={story.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.04 }}
                  whileHover={{ scale: 1.03, y: -3 }}
                  className={`relative bg-gradient-to-br ${story.color} rounded-2xl p-6 shadow-soft text-white h-full flex flex-col justify-between ${
                    isCompleted ? 'ring-2 ring-green-400' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-5xl" aria-hidden="true">{story.icon}</span>
                      {isCompleted && <FaCheck className="text-green-200 text-xl" aria-label="Completed" />}
                    </div>
                    <p className="text-sm font-semibold opacity-80">{story.section}</p>
                    <h2 className="font-baloo text-2xl font-bold">{story.title}</h2>
                    <p className="opacity-90 mt-2">{story.summary}</p>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-semibold">{isCompleted ? 'Read again' : 'Read story'} →</span>
                    {isCompleted && <FaStar className="text-yellow-300" />}
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl bg-white dark:bg-gray-800 p-6 text-center text-gray-600 dark:text-gray-300">
          No stories match that search. Try another word or section.
        </p>
      )}

      <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft">
        <h2 className="font-baloo text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
          <FaScroll /> My Memory Verses
        </h2>
        {memoryVerses.length > 0 ? (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {memoryVerses.map((verse, index) => (
              <li key={`${verse.reference}-${verse.text}-${index}`} className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                <p className="text-sm text-gray-800 dark:text-gray-100">“{verse.text}”</p>
                {verse.reference && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{verse.reference} · child-friendly retelling</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">Finish a story to collect its memory verse.</p>
        )}
      </section>
    </motion.div>
  );
};

export default BibleTime;
