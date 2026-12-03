import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import alphabetSpeech from '../../services/AlphabetSpeechService';

const getLessonIntroduction = (letter) => {
  const sample = letter.words[0]?.word || letter.letter;
  const category = letter.category === 'vowels'
    ? `${letter.letter} is a vowel. A, E, I, O, and U are vowel letters.`
    : `${letter.letter} is a consonant. Consonants are the other letters.`;
  const positionNote = letter.id === 'x'
    ? 'X can make different sounds. Listen for the /ks/ sound at the end of a word, like box or fox, and for the /z/ sound at the start of xylophone.'
    : letter.id === 'q'
      ? 'Q usually works with U at the start of a word, as in queen. Today we will also find Q in other words.'
      : letter.id === 'y'
        ? 'Y is usually a consonant, but it can act like a vowel in some words.'
        : '';

  const introduction = [
    `This is capital ${letter.letter} and lowercase ${letter.lowercase}.`,
    `We often use a capital letter at the start of a sentence and for a person's name. We use lowercase letters in most other parts of words.`,
    category,
    positionNote,
  ].filter(Boolean).join(' ');

  return {
    introduction,
    soundPrompt: `Listen to the first sound in ${sample}.`,
  };
};

const LetterCoach = ({ letter, onSoundFocus }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const mountedRef = useRef(true);
  const lesson = useMemo(() => getLessonIntroduction(letter), [letter]);

  const playIntroduction = useCallback(async () => {
    if (!alphabetSpeech.isSupported()) {
      setSpeechAvailable(false);
      return;
    }
    setSpeechAvailable(true);
    setIsSpeaking(true);
    const introductionSpoken = await alphabetSpeech.speak(
      lesson.introduction,
      { rate: 0.78, pitch: 1.08 }
    );
    if (!mountedRef.current) return;

    let spoken = introductionSpoken;
    if (introductionSpoken) {
      onSoundFocus?.();
      spoken = await alphabetSpeech.speak(lesson.soundPrompt, { rate: 0.78, pitch: 1.08 });
    }

    if (mountedRef.current) {
      setIsSpeaking(false);
      if (!spoken) setSpeechAvailable(alphabetSpeech.isSupported());
    }
  }, [lesson, onSoundFocus]);

  useEffect(() => {
    mountedRef.current = true;
    void playIntroduction();
    return () => {
      mountedRef.current = false;
      alphabetSpeech.cancel();
    };
  }, [letter.id, playIntroduction]);

  const handleReplay = () => {
    if (isSpeaking) {
      alphabetSpeech.cancel();
      setIsSpeaking(false);
      return;
    }
    void playIntroduction();
  };

  return (
    <section
      className="rounded-2xl bg-gradient-to-br from-amber-50 to-blue-50 p-4 shadow-soft dark:from-amber-900/20 dark:to-blue-900/20 sm:p-6"
      aria-labelledby="letter-coach-heading"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3
            id="letter-coach-heading"
            className="font-baloo text-xl font-bold text-gray-800 dark:text-white"
          >
            Big letter, small letter
          </h3>
          <p className="mt-1 text-2xl font-bold text-gray-800 dark:text-white">
            {letter.letter} <span className="text-gray-500">→</span> {letter.lowercase}
          </p>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
            We often use capital letters to begin a sentence or write a person&apos;s name.
            Lowercase letters are used in most other parts of words.
          </p>
          <p className="mt-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
            {letter.category === 'vowels'
              ? `${letter.letter} is a vowel. The vowel letters are A, E, I, O, and U.`
              : `${letter.letter} is a consonant. The other letters are consonants.`}
          </p>
          {letter.id === 'y' && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Y is usually a consonant, but sometimes it works like a vowel, as in &quot;my.&quot;
            </p>
          )}
          {letter.id === 'q' && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Q usually works with U at the start of a word, as in &quot;queen.&quot;
            </p>
          )}
          {letter.id === 'x' && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              X can make different sounds. Listen for it in &quot;xylophone&quot; and &quot;box.&quot;
            </p>
          )}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Letters can make different sounds. Listen to the word examples.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReplay}
          aria-label={isSpeaking ? 'Stop letter introduction' : 'Replay letter introduction'}
          aria-pressed={isSpeaking}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 font-semibold text-white hover:bg-primary-dark"
        >
          {isSpeaking ? <FaVolumeMute aria-hidden="true" /> : <FaVolumeUp aria-hidden="true" />}
          {isSpeaking ? 'Stop' : 'Hear it'}
        </button>
      </div>
      {!speechAvailable && (
        <p role="status" className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          Audio is not available in this browser. You can still explore the letter and pictures.
        </p>
      )}
    </section>
  );
};

export default LetterCoach;
