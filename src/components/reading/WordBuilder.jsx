import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUndo, FaLightbulb, FaVolumeUp } from 'react-icons/fa';
import { useWordBuilder } from '../../hooks/useWordBuilder';
import { useAudio } from '../../hooks/useAudio';
import LetterTile from './LetterTile';

const WordBuilder = ({
  word,
  onComplete = null,
  className = ''
}) => {
  const {
    progress,
    completed,
    message,
    hint,
    placeLetter,
    getHint,
    reset,
    getAvailableLetters,
    getWordLetters,
    getPlacementStatus
  } = useWordBuilder(word);

  const [selectedLetter, setSelectedLetter] = useState(null);
  const { speak, isPlaying } = useAudio();
  const previousWordRef = useRef(word);
  const completionReportedRef = useRef(false);

  useEffect(() => {
    if (previousWordRef.current !== word) {
      previousWordRef.current = word;
      completionReportedRef.current = false;
      return;
    }

    if (!completed) {
      completionReportedRef.current = false;
      return;
    }

    if (onComplete && !completionReportedRef.current) {
      completionReportedRef.current = true;
      onComplete(word);
    }
  }, [completed, word, onComplete]);

  const handleLetterClick = (letter, index) => {
    if (completed || !letter) return;
    setSelectedLetter({ letter, index });
  };

  const handlePositionClick = (position) => {
    if (!selectedLetter || completed) return;

    const result = placeLetter(selectedLetter.index, position);
    if (result?.correct) {
      setSelectedLetter(null);
    }
  };

  const handleHearWord = () => {
    void speak(word, { rate: 0.75, pitch: 1.05 });
  };

  const handleReset = () => {
    reset();
    setSelectedLetter(null);
  };

  const letters = getWordLetters();
  const availableLetters = getAvailableLetters();

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-baloo text-xl font-bold text-gray-800 dark:text-white">
          Build the Word
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleHearWord}
            disabled={isPlaying}
            className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50"
            aria-label={`Hear word ${word}`}
          >
            <FaVolumeUp className="text-lg" />
          </button>
          <button
            onClick={getHint}
            disabled={completed}
            className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/50 transition-colors"
            aria-label="Get hint"
          >
            <FaLightbulb className="text-lg" />
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label="Reset"
          >
            <FaUndo className="text-lg" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
          className="h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
        />
      </div>

      {/* Message */}
      <AnimatePresence>
        {message && (
          <motion.p
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`text-center mb-4 font-medium ${
              completed ? 'text-green-500' : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Hint Display */}
      <AnimatePresence>
        {hint && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-center"
          >
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              💡 Tap the “{hint.letter}” tile, then tap box {hint.position + 1}.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Letter Positions */}
      <div className="flex justify-center gap-2 mb-6" aria-label="Word letter positions">
        {letters.map((_, index) => {
          const placement = getPlacementStatus(index);
          const isHintedPosition = hint?.position === index && placement.empty;

          return (
            <motion.button
              key={index}
              type="button"
              whileHover={{ scale: selectedLetter && placement.empty ? 1.05 : 1 }}
              whileTap={{ scale: selectedLetter && placement.empty ? 0.95 : 1 }}
              onClick={() => handlePositionClick(index)}
              disabled={!selectedLetter || completed || !placement.empty}
              className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-default ${
                selectedLetter && placement.empty
                  ? 'border-primary bg-blue-50 dark:bg-blue-900/20 hover:border-primary-dark'
                  : 'border-gray-300 dark:border-gray-600'
              } ${
                placement.letter
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                  : ''
              } ${
                isHintedPosition
                  ? 'ring-4 ring-yellow-300 dark:ring-yellow-500'
                  : ''
              }`}
              aria-label={`Letter position ${index + 1}${placement.letter ? `, ${placement.letter}` : ', empty'}`}
            >
              {placement.letter || <span className="text-gray-400 dark:text-gray-500">_</span>}
            </motion.button>
          );
        })}
      </div>

      {/* Available Letters */}
      <div className="flex justify-center gap-2 flex-wrap">
        {availableLetters.map(({ letter, index }) => (
          <LetterTile
            key={index}
            letter={letter}
            index={index}
            isSelected={selectedLetter?.index === index}
            isHinted={hint?.letterIndex === index}
            onClick={() => handleLetterClick(letter, index)}
            disabled={completed}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-sm text-gray-500 dark:text-gray-400">
        Listen to the word, choose a letter, then choose its matching box.
      </p>

      {/* Completion Status */}
      {completed && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-4 text-center"
        >
          <div className="text-4xl mb-2">🌟</div>
          <p className="text-green-500 font-bold text-lg">
            Word completed! You built "{word}"!
          </p>
          <p className="mt-1 text-sm text-green-700 dark:text-green-300">
            Tap Next when you are ready for another word.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default WordBuilder;