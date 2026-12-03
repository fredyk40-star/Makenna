import { memo } from 'react';
import { motion } from 'framer-motion';
import { FaRegLightbulb } from 'react-icons/fa';
import VoiceButton from './VoiceButton';

const SoundPracticeCard = memo(({
  letter,
  onPracticed,
  sectionRef = null,
  showSoundHint = false,
  onSoundHintDismiss = null,
}) => {
  const examples = letter.words.slice(0, 3);
  const soundExample = examples[0];

  return (
    <motion.div
      ref={sectionRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-5 md:p-7"
    >
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-300">
          Letter sound in a word
        </p>
        <div className="mt-2 flex items-center justify-center gap-3">
          <span className="text-5xl md:text-6xl" role="img" aria-label={soundExample.word}>
            {soundExample.image}
          </span>
          <span className="text-3xl md:text-4xl font-baloo font-bold text-primary dark:text-blue-300">
            {letter.letter} →{' '}
            <span aria-label={soundExample.word}>
              <mark className="rounded bg-amber-200 px-1 text-gray-900 dark:bg-amber-300">
                {soundExample.word[0]}
              </mark>
              {soundExample.word.slice(1)}
            </span>
          </span>
        </div>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          {letter.id === 'x'
            ? 'X can make different sounds. Listen for the /z/ sound at the start of xylophone and the /ks/ sound at the end of box.'
            : `Listen for ${letter.letter} at the start of ${soundExample.word}.`}
        </p>
        {showSoundHint && (
          <p role="status" className="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
            Tap the pointed speaker to hear {soundExample.word}.
          </p>
        )}
        <div className="flex justify-center gap-2 mt-3">
          <VoiceButton
            text={soundExample.word}
            label={`Hear ${soundExample.word} and listen for the first sound`}
            showHint={showSoundHint}
            onHintDismiss={onSoundHintDismiss}
            onPracticed={detail => onPracticed?.('sound', detail)}
          />
          <VoiceButton
            text={soundExample.word}
            label={`Hear ${soundExample.word} slowly`}
            slow
            onPracticed={detail => onPracticed?.('sound', detail)}
          />
        </div>
      </div>

      <div className="mt-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
          <FaRegLightbulb className="text-yellow-500" aria-hidden="true" />
          Words with {letter.letter}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {examples.map((word) => (
            <div
              key={word.word}
              className="flex items-center gap-3 p-3 rounded-xl bg-white/80 dark:bg-gray-900/50 hover:bg-white dark:hover:bg-gray-900 text-left transition-colors"
            >
              <span className="text-3xl" role="img" aria-label={word.word}>{word.image}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-gray-800 dark:text-white truncate">{word.word}</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400 truncate">
                  {word.letterPosition === 'beginning'
                    ? `Starts with ${letter.letter}`
                    : word.letterPosition === 'end'
                      ? `Ends with ${letter.letter}`
                      : `Has ${letter.letter} in the middle`}
                </span>
              </span>
              <VoiceButton
                text={word.word}
                label={`Pronounce ${word.word}`}
                onPracticed={detail => onPracticed?.('sound', detail)}
              />
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
});

SoundPracticeCard.displayName = 'SoundPracticeCard';

export default SoundPracticeCard;
