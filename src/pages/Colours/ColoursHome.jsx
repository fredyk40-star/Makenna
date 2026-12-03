import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { COLOURS_DATA, getColourTextColor } from '../../data/coloursData';


const ColoursHome = () => {
  const [filter, setFilter] = useState('starter');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(24);
  const matchingColours = useMemo(() => {
    const query = search.trim().toLowerCase();
    return COLOURS_DATA.filter((colour) => {
      const matchesFilter = filter === 'all'
        || (filter === 'starter' ? colour.category !== 'advanced' : colour.category === 'advanced');
      const matchesSearch = !query
        || colour.name.toLowerCase().includes(query)
        || colour.realObject.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search]);
  const visibleColours = matchingColours.slice(0, visibleCount);

  const changeFilter = (nextFilter) => {
    setFilter(nextFilter);
    setVisibleCount(24);
  };

  return (
    <div className="p-4 md:p-6">
      <Link
        to="/learn"
        className="inline-block mb-4 text-sm font-semibold text-primary dark:text-blue-400 hover:underline"
        aria-label="Back to learning modules"
      >
        ← Back to Learning
      </Link>
      <h1 className="text-3xl md:text-4xl font-bold font-baloo text-center text-gray-800 dark:text-white mb-6">
        Colours Adventure
      </h1>
      <p className="mb-4 text-center text-gray-600 dark:text-gray-300">
        Start with 8 familiar colours or explore {COLOURS_DATA.length - 8} generated shades.
      </p>
      <div className="mx-auto mb-4 flex max-w-xl flex-wrap justify-center gap-2">
        {[
          { id: 'starter', label: 'Starter colours' },
          { id: 'shades', label: 'Explore shades' },
          { id: 'all', label: 'All colours' },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => changeFilter(option.id)}
            aria-pressed={filter === option.id}
            className={`rounded-xl px-4 py-2 font-semibold ${
              filter === option.id
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <label className="mx-auto mb-2 block max-w-xl text-sm font-medium text-gray-700 dark:text-gray-200">
        Find a colour
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setVisibleCount(24);
          }}
          placeholder="Search colour names"
          className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        />
      </label>
      <p className="mb-4 text-center text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
        Showing {visibleColours.length} of {matchingColours.length} colours
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {visibleColours.map((colour, index) => (
          <Link to={`/colours/lesson/${colour.id}`} key={colour.id}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(index * 0.01, 0.12) }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="aspect-square rounded-2xl border border-gray-300 p-4 flex flex-col justify-end font-bold dark:border-gray-600"
              style={{ backgroundColor: colour.hex, color: getColourTextColor(colour.hex) }}
            >
              <span className="text-lg">{colour.name}</span>
            </motion.div>
          </Link>
        ))}
      </div>
      {visibleCount < matchingColours.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + 24)}
          className="mx-auto mt-6 block btn-primary"
        >
          Show 24 more colours
        </button>
      )}
      {matchingColours.length === 0 && (
        <p className="py-8 text-center text-gray-600 dark:text-gray-300">
          No colours match that search yet.
        </p>
      )}
    </div>
  );
};

export default ColoursHome;
