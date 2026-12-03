import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaArrowLeft, FaVolumeUp, FaStar,
  FaRegStar
} from 'react-icons/fa';
import { getColourById, getColourQuizOptions, getColourTextColor } from '../../data/coloursData';
import { useAudio } from '../../hooks/useAudio';
import { useChildAccount } from '../../context/useChildAccount';
import { ChildAccountService } from '../../services/ChildAccountService';
import { announceToScreenReader } from '../../utils/accessibility';

const ColourLesson = () => {
  const { colourId } = useParams();
  const navigate = useNavigate();
  const [colour, setColour] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [, setIsCompleted] = useState(false);
  const [selectedColourId, setSelectedColourId] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [quizOptions, setQuizOptions] = useState([]);
  const [showCelebration, setShowCelebration] = useState(false);

  const { speak } = useAudio();
  const { childId } = useChildAccount();

  useEffect(() => {
    const found = getColourById(colourId);
    if (found) {
      setColour(found);
      setSelectedColourId(null);
      setIsCorrect(null);
      setQuizOptions(getColourQuizOptions(found));

      // Load progress from child account or localStorage
      if (childId) {
        const progress = ChildAccountService.getChildProgress(childId, 'colour_progress', {});
        setIsCompleted(progress[colourId]?.completed || false);

        // Load favorites
        const favorites = ChildAccountService.getChildProgress(childId, 'colour_favorites', []);
        setIsFavorite(favorites.includes(colourId));
      } else {
        // Fallback to localStorage for backward compatibility
        const progress = JSON.parse(localStorage.getItem('colour_progress') || '{}');
        setIsCompleted(progress[colourId]?.completed || false);
        const favorites = JSON.parse(localStorage.getItem('colour_favorites') || '[]');
        setIsFavorite(favorites.includes(colourId));
      }

      // Speak colour name
      setTimeout(() => {
        speak(`${found.name}. ${found.description}`, { rate: 0.7, pitch: 1.1 });
      }, 500);
    } else {
      navigate('/colours');
    }
  }, [colourId, navigate, speak, childId]);

  const toggleFavorite = useCallback(() => {
    const newIsFavorite = !isFavorite;

    if (childId) {
      // Save through ChildAccountService so the sync timestamp, version and queue are updated.
      const favorites = ChildAccountService.getChildProgress(childId, 'colour_favorites', []);
      const newFavorites = newIsFavorite
        ? [...favorites, colourId]
        : favorites.filter(id => id !== colourId);
      ChildAccountService.setChildProgress(childId, 'colour_favorites', newFavorites);
    } else {
      // Fallback to localStorage
      const favorites = JSON.parse(localStorage.getItem('colour_favorites') || '[]');
      const newFavorites = newIsFavorite
        ? [...favorites, colourId]
        : favorites.filter(id => id !== colourId);
      localStorage.setItem('colour_favorites', JSON.stringify(newFavorites));
    }

    setIsFavorite(newIsFavorite);
  }, [isFavorite, colourId, childId]);

  const handleSpeak = (text) => {
    speak(text, { rate: 0.7, pitch: 1.1 });
  };

  const handleColourSelect = (selectedId) => {
    if (selectedColourId !== null) return;

    setSelectedColourId(selectedId);
    const correct = selectedId === colour.id;
    setIsCorrect(correct);

    if (correct) {
      speak('Correct! 🎉', { rate: 0.8, pitch: 1.2 });
      announceToScreenReader('Correct!');

      // Mark as completed
      if (childId) {
        const progress = ChildAccountService.getChildProgress(childId, 'colour_progress', {});
        ChildAccountService.setChildProgress(childId, 'colour_progress', {
          ...progress,
          [colourId]: { completed: true },
        });
      } else {
        // Fallback to localStorage
        const progress = JSON.parse(localStorage.getItem('colour_progress') || '{}');
        progress[colourId] = { completed: true };
        localStorage.setItem('colour_progress', JSON.stringify(progress));
      }

      setIsCompleted(true);
      setShowCelebration(true);

      setTimeout(() => setShowCelebration(false), 3000);
    } else {
      speak('Try again!', { rate: 0.7, pitch: 1.0 });
      announceToScreenReader('Not quite, try again');
      setTimeout(() => {
        setSelectedColourId(null);
        setIsCorrect(null);
      }, 1000);
    }
  };

  if (!colour) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🎨</div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/colours"
            className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <h1 className="font-baloo text-2xl font-bold text-gray-800 dark:text-white">
            Colour: {colour.name}
          </h1>
        </div>
        <button
          onClick={toggleFavorite}
          className={`p-2 rounded-full transition-colors ${
            isFavorite
              ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30'
              : 'text-gray-400 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'}
        >
          {isFavorite ? <FaStar className="text-xl" /> : <FaRegStar className="text-xl" />}
        </button>
      </div>

      {/* Colour Display */}
      <div
        className="rounded-2xl p-8 text-center min-h-[200px] flex flex-col items-center justify-center shadow-soft"
        style={{ backgroundColor: colour.hex, color: getColourTextColor(colour.hex) }}
      >
        <div className="text-8xl">{colour.emoji}</div>
        <h2 className="font-baloo text-4xl font-bold drop-shadow-lg mt-4">
          {colour.name}
        </h2>
        <p className="text-lg drop-shadow">
          {colour.description}
        </p>
        <button
          onClick={() => handleSpeak(`${colour.name}. ${colour.description}`)}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white/30 hover:bg-white/50 rounded-xl transition-colors backdrop-blur-sm"
        >
          <FaVolumeUp className="text-sm" />
          Listen
        </button>
      </div>

      {/* Emotion and Example */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-4 text-center">
          <div className="text-3xl">😊</div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {colour.emotion}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-4 text-center">
          <div className="text-3xl">{colour.objectEmoji}</div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {colour.realObject}
          </p>
        </div>
      </div>

      {/* Colour Matching Quiz */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6">
        <h3 className="font-baloo text-lg font-bold text-gray-800 dark:text-white mb-4">
          🎯 Match the Colour
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Which swatch matches {colour.name}?
        </p>
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          {quizOptions.map((option) => (
            <motion.button
              key={option.id}
              whileHover={{ scale: selectedColourId === null ? 1.05 : 1 }}
              whileTap={{ scale: selectedColourId === null ? 0.95 : 1 }}
              onClick={() => handleColourSelect(option.id)}
              disabled={selectedColourId !== null}
              aria-label={`Choose ${option.name} swatch`}
              className={`min-h-[88px] rounded-xl border-4 border-gray-300 transition-all duration-300 dark:border-gray-600 ${
                selectedColourId === option.id
                  ? isCorrect
                    ? 'border-green-500 dark:border-green-500 shadow-glow'
                    : 'border-red-500 dark:border-red-500'
                  : selectedColourId !== null && option.id === colour.id
                    ? 'border-green-500 dark:border-green-500'
                    : 'hover:border-primary'
              } ${selectedColourId !== null && selectedColourId !== option.id && option.id !== colour.id ? 'opacity-50' : ''}`}
              style={{ backgroundColor: option.hex }}
            >
              <span className="sr-only">{option.name}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Celebration Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="max-w-md w-full bg-white dark:bg-gray-800 rounded-3xl p-8 text-center shadow-soft"
            >
              <div className="text-7xl mb-4 animate-bounce">🎨</div>
              <h2 className="font-baloo text-2xl font-bold text-gray-800 dark:text-white">
                You learned {colour.name}!
              </h2>
              <div className="flex justify-center gap-2 mt-4">
                {[...Array(3)].map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="text-3xl"
                  >
                    ⭐
                  </motion.span>
                ))}
              </div>
              <button
                onClick={() => {
                  setShowCelebration(false);
                  navigate('/colours');
                }}
                className="mt-6 btn-primary"
              >
                Continue Learning
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ColourLesson;