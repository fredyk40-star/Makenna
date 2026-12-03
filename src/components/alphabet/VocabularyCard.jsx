import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAlphabetProgress } from '../../hooks/useAlphabetProgress';
import VoiceButton from './VoiceButton';
import FavoriteButton from './FavoriteButton';
import PronunciationPractice from './PronunciationPractice';

const VocabularyCard = memo(({
  word,
  letter,
  letterId,
  onPracticed = null,
  onPronunciationAttempt = null,
}) => {
  const { isWordFavorited, toggleFavoriteWord } = useAlphabetProgress();
  const [isFlipped, setIsFlipped] = useState(false);

  const isFavorited = isWordFavorited(word.word, letterId);
  const letterIndex = word.word.toLowerCase().indexOf(letterId.toLowerCase());
  const letterPosition = word.letterPosition === 'middle'
    ? `Has ${letter} in the middle`
    : word.letterPosition === 'end'
      ? `Ends with ${letter}`
      : `Starts with ${letter}`;
  const funFact = word.letterPosition === 'beginning'
    ? `The word "${word.word}" starts with the letter ${letter}.`
    : word.letterPosition === 'end'
      ? `The word "${word.word}" ends with the letter ${letter}.`
      : `The word "${word.word}" has the letter ${letter} in the middle.`;

  const handleFavoriteToggle = () => {
    toggleFavoriteWord(word.word, letterId);
  };

  const renderHighlightedWord = () => {
    if (letterIndex < 0) return word.word;
    return (
      <>
        {word.word.slice(0, letterIndex)}
        <mark className="rounded bg-yellow-200 px-0.5 text-gray-900 dark:bg-yellow-300">
          {word.word[letterIndex]}
        </mark>
        {word.word.slice(letterIndex + 1)}
      </>
    );
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -2 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden"
    >
      <div className="p-4 sm:p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <span className="text-5xl md:text-6xl" role="img" aria-label={word.word}>
                {word.image}
              </span>
              <div className="min-w-0">
                <h3 className="font-baloo text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
                  {renderHighlightedWord()}
                </h3>
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                  {letterPosition}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <VoiceButton
              text={word.word}
              label={`Pronounce ${word.word}`}
              onPracticed={detail => onPracticed?.('word', detail)}
            />
            <VoiceButton
              text={word.word}
              label={`Say ${word.word} slowly`}
              slow
              onPracticed={detail => onPracticed?.('word', detail)}
            />
            <FavoriteButton
              isFavorited={isFavorited}
              onToggle={handleFavoriteToggle}
              label={`${isFavorited ? 'Remove' : 'Add'} ${word.word} to favorites`}
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-start gap-2">
            <p className="text-lg text-gray-700 dark:text-gray-200 flex-1 min-w-[12rem]">
              {word.sentence}
            </p>
            <VoiceButton
              text={word.sentence}
              label="Read the sentence"
              onPracticed={detail => onPracticed?.('sentence', detail)}
            />
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <p className="flex-1 text-sm text-gray-600 dark:text-gray-300">
              <span className="font-semibold">Means:</span> {word.description}
            </p>
            <VoiceButton
              text={word.description}
              label={`Read the meaning of ${word.word}`}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Tap a speaker to hear the word, sentence, or meaning.
          </p>
        </div>

        <PronunciationPractice
          word={word.word}
          onAttempt={onPronunciationAttempt}
        />

        <button
          onClick={() => setIsFlipped(prev => !prev)}
          className="mt-4 text-sm text-primary dark:text-blue-400 hover:underline font-medium"
          aria-expanded={isFlipped}
        >
          {isFlipped ? 'Show less' : 'Learn more'} →
        </button>

        {isFlipped && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl"
          >
            <p className="text-gray-700 dark:text-gray-200">
              <span className="font-semibold">Fun fact:</span> {funFact} {word.description}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
});

VocabularyCard.displayName = 'VocabularyCard';

export default VocabularyCard;
