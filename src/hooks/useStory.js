import { useState, useEffect, useCallback, useRef } from 'react';
import storyEngine from '../services/StoryEngine';
import readingAnalyticsService from '../services/ReadingAnalyticsService';
import { AnalyticsService } from '../services/AnalyticsService';
import { isBenignSpeechError, reportSpeechError } from '../utils/speech';

const getSpeechSynthesis = () =>
  typeof window === 'undefined'
    ? null
    : window.speechSynthesis || window.webkitSpeechSynthesis || null;

const getUtteranceConstructor = () =>
  typeof window === 'undefined'
    ? null
    : window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance || null;

export const useStory = (storyId = null) => {
  const [story, setStory] = useState(null);
  const [currentPage, setCurrentPage] = useState(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [readingMode, setReadingMode] = useState('read-to-me');
  const [isPlaying, setIsPlaying] = useState(false);
  const [highlightedWord, setHighlightedWord] = useState('');
  const [vocabulary, setVocabulary] = useState([]);
  const [comprehension, setComprehension] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const [speed, setSpeed] = useState(0.85);
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState(() => {
    try {
      return localStorage.getItem('story_voice_uri') || '';
    } catch (error) {
      console.warn('Failed to load story voice preference:', error);
      return '';
    }
  });
  const [speechError, setSpeechError] = useState('');
  const [playbackNotice, setPlaybackNotice] = useState('');
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(Boolean(storyId));

  const utteranceRef = useRef(null);
  const audioRef = useRef(null);
  const speakPageRef = useRef(null);
  const wordMapRef = useRef([]);
  const autoPlayRef = useRef(autoPlay);
  const readingModeRef = useRef(readingMode);
  const playbackGenerationRef = useRef(0);
  const loadGenerationRef = useRef(0);
  autoPlayRef.current = autoPlay;
  readingModeRef.current = readingMode;

  const speechSupported = Boolean(getSpeechSynthesis() && getUtteranceConstructor());

  useEffect(() => {
    const synth = getSpeechSynthesis();
    if (!synth || typeof synth.getVoices !== 'function') return undefined;

    const updateVoices = () => setVoices(synth.getVoices());
    updateVoices();

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', updateVoices);
      return () => synth.removeEventListener('voiceschanged', updateVoices);
    }

    const previousHandler = synth.onvoiceschanged;
    const handleVoicesChanged = (event) => {
      previousHandler?.call(synth, event);
      updateVoices();
    };
    synth.onvoiceschanged = handleVoicesChanged;
    return () => {
      if (synth.onvoiceschanged === handleVoicesChanged) {
        synth.onvoiceschanged = previousHandler || null;
      }
    };
  }, []);

  const setVoice = useCallback((voiceURI) => {
    setSelectedVoiceURI(voiceURI);
    try {
      if (voiceURI) localStorage.setItem('story_voice_uri', voiceURI);
      else localStorage.removeItem('story_voice_uri');
    } catch (error) {
      console.warn('Failed to save story voice preference:', error);
    }
  }, []);

  const stopReading = useCallback(() => {
    playbackGenerationRef.current += 1;
    utteranceRef.current = null;
    const synth = getSpeechSynthesis();
    synth?.cancel();

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current = null;
    }

    setIsPlaying(false);
    setHighlightedWord('');
    storyEngine.stopReading();
  }, []);

  const loadStory = useCallback(async (id) => {
    const generation = ++loadGenerationRef.current;
    setIsLoading(true);
    setLoadError('');
    setStory(null);
    setCurrentPage(null);

    try {
      const { getStoryById } = await import('../data/stories');
      const storyData = await getStoryById(id);
      if (generation !== loadGenerationRef.current) return;
      if (!storyData) {
        setLoadError('We could not find that story. Return to the library and choose another one.');
        return;
      }

      storyEngine.loadStory(storyData);
      const savedProgress = readingAnalyticsService.getStoryProgress(id);
      const resumePage = savedProgress.completed
        ? 0
        : Math.max(0, Math.min(savedProgress.pageIndex, storyData.pages.length - 1));
      const startingPage = resumePage > 0
        ? storyEngine.goToPage(resumePage)
        : storyData.pages[0];

      setStory(storyData);
      setCurrentPage(startingPage);
      setPageNumber(resumePage);
      setTotalPages(storyData.pages.length);
      setVocabulary(storyData.vocabulary || []);
      setComprehension(storyData.comprehension || []);
      setCharacters(storyData.characters || []);
      setProgress(storyEngine.progress);
      setIsComplete(false);
      setHighlightedWord('');
      setAutoPlay(false);
      setIsPlaying(false);
      setSpeechError('');
      setPlaybackNotice('');
      wordMapRef.current = [];
      readingAnalyticsService.recordStoryProgress(id, resumePage, storyData.pages.length);
    } catch (error) {
      if (generation !== loadGenerationRef.current) return;
      console.error(`Failed to load story "${id}":`, error);
      setLoadError('This story could not be loaded. Please return to the library and try again.');
    } finally {
      if (generation === loadGenerationRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (storyId) loadStory(storyId);
    return () => {
      loadGenerationRef.current += 1;
      stopReading();
    };
  }, [storyId, loadStory, stopReading]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  const recordPageProgress = useCallback((pageIndex) => {
    if (!story || !totalPages) return;
    readingAnalyticsService.recordStoryProgress(story.id, pageIndex, totalPages);
  }, [story, totalPages]);

  const goToPage = useCallback((pageIndex) => {
    stopReading();
    const previousIndex = storyEngine.currentPage;
    const page = storyEngine.goToPage(pageIndex);
    if (page) {
      setCurrentPage(page);
      setPageNumber(pageIndex);
      setProgress(storyEngine.progress);
      setIsComplete(false);
      recordPageProgress(pageIndex);
      if (pageIndex > previousIndex) {
        readingAnalyticsService.recordReadingTime((pageIndex - previousIndex) * 0.5);
      }
    }
  }, [recordPageProgress, stopReading]);

  const nextPage = useCallback(() => {
    const page = storyEngine.nextPage();
    if (!page) return false;

    const nextIndex = storyEngine.currentPage;
    setCurrentPage(page);
    setPageNumber(nextIndex);
    setProgress(storyEngine.progress);
    setIsComplete(false);
    recordPageProgress(nextIndex);
    readingAnalyticsService.recordReadingTime(0.5);
    return true;
  }, [recordPageProgress]);

  const previousPage = useCallback(() => {
    stopReading();
    const page = storyEngine.previousPage();
    if (!page) return false;

    const previousIndex = storyEngine.currentPage;
    setCurrentPage(page);
    setPageNumber(previousIndex);
    setProgress(storyEngine.progress);
    recordPageProgress(previousIndex);
    return true;
  }, [recordPageProgress, stopReading]);

  const completeStory = useCallback(() => {
    if (
      !story ||
      storyEngine.isStoryComplete() ||
      storyEngine.currentPage < story.pages.length - 1
    ) return false;
    storyEngine.completeStory();
    setProgress(100);
    setIsComplete(true);
    const firstCompletion = readingAnalyticsService.recordStoryCompletion(story.id);
    if (firstCompletion) {
      AnalyticsService.track('story_complete', {
        storyId: story.id,
        subject: 'Reading',
        score: 100
      });
    }
    return true;
  }, [story]);

  const finishPage = useCallback((generation) => {
    if (generation !== playbackGenerationRef.current) return;
    utteranceRef.current = null;
    audioRef.current = null;
    setIsPlaying(false);
    setHighlightedWord('');
    storyEngine.stopReading();

    if (pageNumber >= totalPages - 1) {
      completeStory();
      return;
    }
    if (autoPlayRef.current && readingModeRef.current === 'read-to-me') {
      nextPage();
    }
  }, [completeStory, nextPage, pageNumber, totalPages]);

  const buildWordMap = useCallback((text) => {
    const words = [];
    let currentIndex = 0;
    for (const word of text.split(/\s+/)) {
      const start = text.indexOf(word, currentIndex);
      if (start >= 0) {
        words.push({ word, start, end: start + word.length });
        currentIndex = start + word.length;
      }
    }
    wordMapRef.current = words;
  }, []);

  const readPageSmooth = useCallback(() => {
    if (!currentPage) return;

    stopReading();
    const generation = ++playbackGenerationRef.current;
    const text = currentPage.text;
    buildWordMap(text);
    setSpeechError('');
    setPlaybackNotice('');
    setIsPlaying(true);

    const audioUrl = currentPage.audioUrl;
    if (audioUrl && typeof Audio !== 'undefined') {
      const audio = new Audio(audioUrl);
      audio.playbackRate = speed;
      audioRef.current = audio;
      const wordTimings = currentPage.wordTimings || [];
      audio.ontimeupdate = () => {
        if (audioRef.current !== audio || generation !== playbackGenerationRef.current) return;
        const activeWord = wordTimings.find(
          (timing) => audio.currentTime >= timing.start && audio.currentTime < timing.end
        );
        setHighlightedWord(activeWord?.word || '');
      };
      audio.onended = () => {
        if (audioRef.current === audio) finishPage(generation);
      };
      audio.onerror = () => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setPlaybackNotice('The recording could not play, so we are trying a device voice.');
        speakPageRef.current?.(text, generation);
      };

      audio.play().catch((error) => {
        if (audioRef.current !== audio) return;
        audioRef.current = null;
        setPlaybackNotice('The recording could not play, so we are trying a device voice.');
        if (error?.name !== 'NotAllowedError') {
          reportSpeechError(error);
        }
        speakPageRef.current?.(text, generation);
      });
      return;
    }

    speakPageRef.current?.(text, generation);
  }, [buildWordMap, currentPage, finishPage, speed, stopReading]);

  const speakPage = useCallback((text, generation) => {
    const synth = getSpeechSynthesis();
    const Utterance = getUtteranceConstructor();
    if (!synth || !Utterance) {
      setIsPlaying(false);
      setSpeechError('Read-aloud is unavailable on this device. You can still read the story text.');
      return;
    }

    const utterance = new Utterance(text);
    const voice = voices.find((item) => item.voiceURI === selectedVoiceURI) ||
      voices.find((item) => item.lang?.toLowerCase().startsWith('en-us')) ||
      voices.find((item) => item.lang?.toLowerCase().startsWith('en')) ||
      voices.find((item) => item.default) ||
      voices[0];
    const speechLang = selectedVoiceURI ? (voice?.lang || 'en-GB') : 'en-GB';
    utterance.rate = speed;
    utterance.pitch = 1;
    utterance.lang = speechLang;
    if (voice) utterance.voice = voice;

    utterance.onstart = () => {
      if (generation === playbackGenerationRef.current) setIsPlaying(true);
    };
    utterance.onboundary = (event) => {
      if (generation !== playbackGenerationRef.current || event.name !== 'word') return;
      const word = wordMapRef.current.find(
        (entry) => event.charIndex >= entry.start && event.charIndex < entry.end
      );
      if (word) setHighlightedWord(word.word);
    };
    utterance.onend = () => finishPage(generation);
    utterance.onerror = (event) => {
      if (generation !== playbackGenerationRef.current) return;
      utteranceRef.current = null;
      setIsPlaying(false);
      setHighlightedWord('');
      if (!isBenignSpeechError(event)) {
        reportSpeechError(event);
        setSpeechError('The voice stopped unexpectedly. Try Play again or choose another voice.');
      }
    };

    utteranceRef.current = utterance;
    try {
      synth.speak(utterance);
    } catch (error) {
      if (generation === playbackGenerationRef.current) {
        utteranceRef.current = null;
        setIsPlaying(false);
        setSpeechError('The voice could not start. Try again or read the story yourself.');
      }
      reportSpeechError(error);
    }
  }, [finishPage, selectedVoiceURI, speed, voices]);
  speakPageRef.current = speakPage;

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      else getSpeechSynthesis()?.pause();
      setIsPlaying(false);
      return { isPlaying: false };
    }

    if (audioRef.current?.paused) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch((error) => {
        reportSpeechError(error);
        setSpeechError('The recording could not resume. Press Play to try again.');
      });
      return { isPlaying: true };
    }

    const synth = getSpeechSynthesis();
    if (synth?.paused) {
      synth.resume();
      setIsPlaying(true);
      return { isPlaying: true };
    }

    readPageSmooth();
    return { isPlaying: true };
  }, [isPlaying, readPageSmooth]);

  const readPage = useCallback(async () => {
    if (currentPage) readPageSmooth();
  }, [currentPage, readPageSmooth]);

  const readWord = useCallback(async (word) => {
    const synth = getSpeechSynthesis();
    const Utterance = getUtteranceConstructor();
    if (!synth || !Utterance) {
      setSpeechError('Word audio is unavailable on this device.');
      return false;
    }

    stopReading();
    const utterance = new Utterance(word);
    const voice = voices.find((item) => item.voiceURI === selectedVoiceURI) ||
      voices.find((item) => item.lang?.toLowerCase().startsWith('en')) ||
      voices[0];
    const speechLang = selectedVoiceURI ? (voice?.lang || 'en-GB') : 'en-GB';
    utterance.rate = speed;
    utterance.lang = speechLang;
    if (voice) utterance.voice = voice;

    return new Promise((resolve) => {
      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => {
        setIsPlaying(false);
        setHighlightedWord('');
        resolve(true);
      };
      utterance.onerror = (error) => {
        setIsPlaying(false);
        if (!isBenignSpeechError(error)) {
          reportSpeechError(error);
          setSpeechError('This word could not be read aloud. Try again.');
        }
        resolve(false);
      };
      utteranceRef.current = utterance;
      try {
        synth.speak(utterance);
      } catch (error) {
        reportSpeechError(error);
        setIsPlaying(false);
        setSpeechError('This word could not be read aloud. Try again.');
        resolve(false);
      }
    });
  }, [selectedVoiceURI, speed, stopReading, voices]);

  const changeMode = useCallback((mode) => {
    if (mode !== 'read-to-me' && mode !== 'read-by-myself') return false;
    setReadingMode(mode);
    if (mode === 'read-by-myself') stopReading();
    return true;
  }, [stopReading]);

  const recordComprehension = useCallback((score) => {
    if (story) storyEngine.recordComprehension(story.id, score);
  }, [story]);

  const getComprehensionScore = useCallback(() => (
    story ? storyEngine.getComprehensionScore(story.id) : null
  ), [story]);

  const resetStory = useCallback(() => {
    stopReading();
    storyEngine.resetStory();
    setPageNumber(0);
    setCurrentPage(story?.pages[0] || null);
    setProgress(0);
    setIsComplete(false);
    setAutoPlay(false);
    wordMapRef.current = [];
    if (story) readingAnalyticsService.recordStoryProgress(story.id, 0, story.pages.length);
  }, [stopReading, story]);

  return {
    story,
    currentPage,
    pageNumber,
    totalPages,
    progress,
    isComplete,
    readingMode,
    isPlaying,
    highlightedWord,
    vocabulary,
    comprehension,
    characters,
    autoPlay,
    setAutoPlay,
    speed,
    setSpeed,
    voices,
    selectedVoiceURI,
    setVoice,
    speechSupported,
    speechError,
    playbackNotice,
    loadError,
    isLoading,
    loadStory,
    goToPage,
    nextPage,
    previousPage,
    completeStory,
    togglePlayPause,
    readPage,
    readWord,
    stopReading,
    changeMode,
    recordComprehension,
    getComprehensionScore,
    getVocabulary: () => vocabulary,
    getCharacters: () => characters,
    getProgress: () => progress,
    isStoryComplete: () => isComplete,
    resetStory
  };
};
