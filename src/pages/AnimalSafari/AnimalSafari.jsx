import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FaArrowLeft,
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaTimes,
  FaVolumeUp,
} from 'react-icons/fa';
import { useAudio } from '../../hooks/useAudio';
import { ANIMAL_SAFARI_ANIMALS, ANIMAL_SAFARI_GROUPS } from '../../data/animalSafariData';

const PAGE_SIZE = 24;
const NEW_ANIMAL_COUNT = ANIMAL_SAFARI_ANIMALS.filter(animal => animal.isNew).length;

const AnimalSafari = () => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const { speak, stop, isLoading, error } = useAudio();

  const filteredAnimals = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();
    return ANIMAL_SAFARI_ANIMALS.filter((animal) => (
      (filter === 'all'
        || (filter === 'new' ? animal.isNew : animal.group === filter))
      && (!searchTerm || `${animal.name} ${animal.groupName}`.toLocaleLowerCase().includes(searchTerm))
    ));
  }, [filter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredAnimals.length / PAGE_SIZE));
  const visibleAnimals = filteredAnimals.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    if (!selectedAnimal) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedAnimal(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      stop();
    };
  }, [selectedAnimal, stop]);

  const changeFilter = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const changeQuery = (event) => {
    setQuery(event.target.value);
    setPage(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-6"
    >
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          aria-label="Back to home"
          className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <FaArrowLeft className="text-xl" />
        </Link>
        <div className="text-center">
          <h1 className="font-baloo text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
            Animal Safari
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Explore {ANIMAL_SAFARI_ANIMALS.length} animals, including {NEW_ANIMAL_COUNT} new additions.
          </p>
        </div>
        <div className="w-12" aria-hidden="true" />
      </div>

      <label className="relative block max-w-2xl mx-auto">
        <span className="sr-only">Search animals</span>
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={changeQuery}
          placeholder="Search animals..."
          className="w-full rounded-2xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 py-3 pl-11 pr-4 text-gray-800 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </label>

      <div className="flex gap-2 overflow-x-auto pb-2" aria-label="Animal groups">
        <button
          type="button"
          onClick={() => changeFilter('all')}
          aria-pressed={filter === 'all'}
          className={`shrink-0 rounded-full px-4 py-2 font-semibold ${filter === 'all' ? 'bg-primary text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200'}`}
        >
          All animals ({ANIMAL_SAFARI_ANIMALS.length})
        </button>
        <button
          type="button"
          onClick={() => changeFilter('new')}
          aria-pressed={filter === 'new'}
          className={`shrink-0 rounded-full px-4 py-2 font-semibold ${filter === 'new' ? 'bg-primary text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200'}`}
        >
          New animals ({NEW_ANIMAL_COUNT})
        </button>
        {ANIMAL_SAFARI_GROUPS.map((animalGroup) => (
          <button
            type="button"
            key={animalGroup.id}
            onClick={() => changeFilter(animalGroup.id)}
            aria-pressed={filter === animalGroup.id}
            className={`shrink-0 rounded-full px-4 py-2 font-semibold ${filter === animalGroup.id ? 'bg-primary text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200'}`}
          >
            {animalGroup.name}
          </button>
        ))}
      </div>

      <p className="text-center text-sm text-gray-600 dark:text-gray-300" aria-live="polite">
        {filteredAnimals.length
          ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filteredAnimals.length)} of ${filteredAnimals.length} animals`
          : 'No animals found. Try another search.'}
      </p>

      {filteredAnimals.length > PAGE_SIZE && (
        <label className="flex items-center justify-center gap-2 text-sm text-gray-700 dark:text-gray-200">
          Jump to page
          <select
            value={page}
            onChange={event => setPage(Number(event.target.value))}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2"
            aria-label="Jump to page"
          >
            {Array.from({ length: totalPages }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                Page {index + 1}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
        {visibleAnimals.map((animal) => (
          <motion.button
            type="button"
            key={animal.id}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedAnimal(animal)}
            className="min-h-36 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-soft text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Learn about ${animal.name}`}
          >
            <span className="block text-5xl mb-2" aria-hidden="true">{animal.emoji}</span>
            <span className="block font-baloo text-lg font-bold text-gray-800 dark:text-white">
              {animal.name}
            </span>
            {animal.isNew && (
              <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-800 dark:bg-green-900 dark:text-green-100">
                New
              </span>
            )}
            <span className="block text-sm text-gray-500 dark:text-gray-400">{animal.groupName}</span>
          </motion.button>
        ))}
      </div>

      {filteredAnimals.length > PAGE_SIZE && (
        <nav className="flex items-center justify-center gap-4" aria-label="Animal pages">
          <button
            type="button"
            onClick={() => setPage(current => Math.max(1, current - 1))}
            disabled={page === 1}
            className="min-h-11 min-w-11 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-white disabled:opacity-40"
            aria-label="Previous page"
          >
            <FaChevronLeft className="mx-auto" />
          </button>
          <span className="font-semibold text-gray-700 dark:text-gray-200" aria-live="polite">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(current => Math.min(totalPages, current + 1))}
            disabled={page === totalPages}
            className="min-h-11 min-w-11 rounded-full bg-white dark:bg-gray-800 text-gray-700 dark:text-white disabled:opacity-40"
            aria-label="Next page"
          >
            <FaChevronRight className="mx-auto" />
          </button>
        </nav>
      )}

      {selectedAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="animal-dialog-title"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-white dark:bg-gray-800 p-6 shadow-2xl"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAnimal(null)}
                className="rounded-full p-3 text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Close animal details"
              >
                <FaTimes />
              </button>
            </div>
            <div className="text-center">
              <span className="block text-7xl" aria-hidden="true">{selectedAnimal.emoji}</span>
              <h2 id="animal-dialog-title" className="mt-2 font-baloo text-3xl font-bold text-gray-800 dark:text-white">
                {selectedAnimal.name}
              </h2>
              <p className="font-semibold text-primary dark:text-blue-300">{selectedAnimal.groupName}</p>
              <button
                type="button"
                onClick={() => speak(`${selectedAnimal.name}. ${selectedAnimal.fact}`)}
                disabled={isLoading}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-white disabled:opacity-60"
              >
                <FaVolumeUp aria-hidden="true" />
                {isLoading ? 'Speaking...' : 'Hear about it'}
              </button>
              {error && (
                <p className="mt-2 text-sm text-red-600" role="status">
                  Audio is unavailable right now. You can still read the animal facts.
                </p>
              )}
            </div>
            <dl className="mt-6 space-y-4 text-gray-700 dark:text-gray-200">
              <div>
                <dt className="font-bold">Where this group lives</dt>
                <dd>{selectedAnimal.habitat}</dd>
              </div>
              <div>
                <dt className="font-bold">What animals in this group eat</dt>
                <dd>{selectedAnimal.food}</dd>
              </div>
              <div>
                <dt className="font-bold">Group fact</dt>
                <dd>{selectedAnimal.fact}</dd>
              </div>
            </dl>
          </motion.section>
        </div>
      )}
    </motion.div>
  );
};

export default AnimalSafari;
