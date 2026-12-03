import { useCallback, useEffect, useRef, useState } from 'react';
import { ALPHABET_DATA } from '../data/alphabetData';
import alphabetSpeech from '../services/AlphabetSpeechService';

const findLetter = letterId => ALPHABET_DATA.find(l => l.id === letterId);
const findWord = (letter, wordIndex) => letter?.words?.[wordIndex] || letter?.words?.[0];

export const usePhonics = () => {
  const [currentLetter, setCurrentLetter] = useState(null);
  const [currentWord, setCurrentWord] = useState(null);
  const [listeningMode, setListeningMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const runRef = useRef(0);

  const run = useCallback(async (task) => {
    const runId = ++runRef.current;
    setIsPlaying(true);
    try {
      const result = await task();
      return runRef.current === runId ? result : false;
    } finally {
      if (runRef.current === runId) setIsPlaying(false);
    }
  }, []);

  const stop = useCallback(() => {
    runRef.current += 1;
    alphabetSpeech.cancel();
    setIsPlaying(false);
  }, []);

  useEffect(() => () => {
    runRef.current += 1;
    alphabetSpeech.cancel();
  }, []);

  const startListeningMode = useCallback(() => setListeningMode(true), []);
  const stopListeningMode = useCallback(() => {
    stop();
    setListeningMode(false);
  }, [stop]);

  /** Say the letter name. */
  const playLetterName = useCallback(async (letterId) => {
    const letter = findLetter(letterId);
    if (!letter) return false;

    setCurrentLetter(letter);
    return run(() => alphabetSpeech.speak(letter.letter, { rate: 0.75, pitch: 1.15 }));
  }, [run]);

  /** Model the letter in a familiar word instead of asking TTS to read a phonetic hint. */
  const playLetterSound = useCallback(async (letterId) => {
    const letter = findLetter(letterId);
    if (!letter) return false;

    const example = findWord(letter, 0);
    setCurrentLetter(letter);
    const prompt = letter.id === 'x'
      ? 'X can make different sounds. Listen for the /ks/ sound at the end of a word, like box.'
      : `Listen to a word that starts with ${letter.letter}.`;
    return run(() => alphabetSpeech.speakSequence([
      { text: prompt, rate: 0.72, pitch: 1.08 },
      { text: example.word, rate: 0.62, pitch: 1.08 },
    ], { gap: 350 }));
  }, [run]);

  /** Pronounce a vocabulary word twice: slowly, then naturally. */
  const playWord = useCallback(async (letterId, wordIndex = 0) => {
    const letter = findLetter(letterId);
    const word = findWord(letter, wordIndex);
    if (!letter || !word) return false;

    setCurrentLetter(letter);
    setCurrentWord(word);
    return run(() => alphabetSpeech.pronounceWord(word.word));
  }, [run]);

  /** Say sound first, then the word. */
  const playWordWithSound = useCallback(async (letterId, wordIndex = 0) => {
    const letter = findLetter(letterId);
    const word = findWord(letter, wordIndex);
    if (!letter || !word) return false;

    setCurrentLetter(letter);
    setCurrentWord(word);

    return run(() => alphabetSpeech.speakSequence([
      { text: letter.id === 'x' && word.letterPosition !== 'beginning'
        ? `Listen for the ${letter.phonetic} sound at the end of ${word.word}.`
        : `Listen for ${letter.letter} at the start of ${word.word}.`, rate: 0.7, pitch: 1.08 },
      { text: word.word, rate: 0.85, pitch: 1.05 },
    ], { gap: 420 }));
  }, [run]);

  /** Read the example sentence. */
  const playSentence = useCallback(async (letterId, wordIndex = 0) => {
    const letter = findLetter(letterId);
    const word = findWord(letter, wordIndex);
    if (!letter || !word) return false;

    setCurrentLetter(letter);
    setCurrentWord(word);
    return run(() => alphabetSpeech.speak(word.sentence, { rate: 0.78, pitch: 1.0 }));
  }, [run]);

  const playSlow = useCallback(async (text) => (
    run(() => alphabetSpeech.speak(text, { rate: 0.5, pitch: 1.05 }))
  ), [run]);

  const playNormal = useCallback(async (text) => (
    run(() => alphabetSpeech.speak(text, { rate: 0.85, pitch: 1.05 }))
  ), [run]);

  const playBeginningSounds = useCallback(async (letterId) => {
    const letter = findLetter(letterId);
    if (!letter) return false;

    setCurrentLetter(letter);
    return run(() => alphabetSpeech.speakSequence([
      { text: `These words start with ${letter.letter}.`, rate: 0.72, pitch: 1.08 },
      ...letter.words.slice(0, 3).map(word => ({ text: word.word, rate: 0.8, pitch: 1.05 })),
    ], { gap: 420 }));
  }, [run]);

  const getPhonicsData = useCallback((letterId) => {
    const letter = findLetter(letterId);
    if (!letter) return null;

    return {
      letter: letter.letter,
      lowercase: letter.lowercase,
      sound: letter.sound,
      phonetic: letter.phonetic,
      words: letter.words.map(w => w.word),
      examples: letter.words.slice(0, 3).map(w => ({
        word: w.word,
        image: w.image,
        sentence: w.sentence,
      })),
    };
  }, []);

  return {
    playLetterName,
    playLetterSound,
    playWord,
    playWordWithSound,
    playSentence,
    playSlow,
    playNormal,
    playBeginningSounds,
    stop,
    startListeningMode,
    stopListeningMode,
    getPhonicsData,
    currentLetter,
    currentWord,
    listeningMode,
    isPlaying,
  };
};

export default usePhonics;
