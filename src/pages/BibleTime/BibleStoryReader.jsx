import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaArrowLeft, FaArrowRight, FaPlay, FaPause,
  FaHeadphones, FaBook, FaForward, FaTachometerAlt,
  FaBible, FaCheck, FaStar
} from 'react-icons/fa';
import { Link, useParams, Navigate } from 'react-router-dom';
import { BIBLE_STORIES_DATA } from '../../data/bibleStoriesData';
import { reportSpeechError } from '../../utils/speech';
import { useBibleProgress } from '../../hooks/useBibleProgress';

const getSpeechSynthesis = () => typeof window !== 'undefined' ? window.speechSynthesis : null;
const getUtteranceConstructor = () => typeof window !== 'undefined'
  ? window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance
  : null;

const BibleStoryReader = () => {
  const { storyId } = useParams();
  const story = BIBLE_STORIES_DATA.find(s => s.id === storyId);
  const { progress: bibleProgress, completeStory, completeQuiz } = useBibleProgress();

  // Convert content paragraphs into pages
  const pages = story
    ? story.content
        .filter(item => item.type === 'paragraph')
        .map((item, idx) => ({
          pageNumber: idx,
          text: item.text,
        }))
    : [];

  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [readingMode, setReadingMode] = useState('read-to-me'); // 'read-to-me' | 'read-by-myself'
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [highlightRange, setHighlightRange] = useState({ start: 0, end: 0 });
  const [autoPlay, setAutoPlay] = useState(false);
  const [speed, setSpeed] = useState(0.85);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizFeedback, setQuizFeedback] = useState('');
  const [quizScore, setQuizScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);

  const utteranceRef = useRef(null);
  const autoPlayRef = useRef(autoPlay);
  const isPlayingRef = useRef(isPlaying);
  autoPlayRef.current = autoPlay;
  isPlayingRef.current = isPlaying;
  const totalPages = pages.length;

  // Reset when story changes
  useEffect(() => {
    setCurrentPageIndex(0);
    setIsPlaying(false);
    setIsComplete(false);
    setHighlightRange({ start: 0, end: 0 });
    utteranceRef.current = null;
    getSpeechSynthesis()?.cancel();
    return () => {
      utteranceRef.current = null;
      getSpeechSynthesis()?.cancel();
    };
  }, [storyId]);

  useEffect(() => {
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizFeedback('');
    setQuizScore(0);
    setQuizComplete(false);
    setSpeechError('');
  }, [storyId]);

  const currentPage = pages[currentPageIndex];
  const pageProgress = totalPages > 0 ? ((currentPageIndex + 1) / totalPages) * 100 : 0;
  const currentQuestion = story?.comprehension?.[quizIndex];

  const finishStory = useCallback(() => {
    if (isComplete) return;
    setIsComplete(true);
    completeStory(story);
  }, [completeStory, isComplete, story]);

  const handleQuizAnswer = (answerIndex) => {
    if (!currentQuestion || selectedAnswer === currentQuestion.correct) return;
    setSelectedAnswer(answerIndex);
    if (answerIndex === currentQuestion.correct) {
      setQuizScore(score => score + 1);
      setQuizFeedback('That’s right! Great remembering.');
    } else {
      setQuizFeedback('Not quite. Try another answer.');
    }
  };

  const handleNextQuestion = () => {
    if (!currentQuestion || selectedAnswer !== currentQuestion.correct) return;
    if (quizIndex < story.comprehension.length - 1) {
      setQuizIndex(index => index + 1);
      setSelectedAnswer(null);
      setQuizFeedback('');
      return;
    }
    setQuizComplete(true);
    completeQuiz(story.id);
  };

  /**
   * Read the current page smoothly using Speech Synthesis
   */
  const readPageSmooth = useCallback(() => {
    if (!currentPage) return;

    const speech = getSpeechSynthesis();
    const Utterance = getUtteranceConstructor();
    if (!speech || !Utterance) {
      setSpeechError('Audio reading is not available in this browser. You can still read the story on screen.');
      setIsPlaying(false);
      return;
    }

    utteranceRef.current = null;
    speech.cancel();

    setIsPlaying(true);
    const text = currentPage.text;

    const utterance = new Utterance(text);
    utterance.rate = speed;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    // Get best available voice
    const voices = speech.getVoices();
    const englishVoice =
      voices.find(v => v.lang.startsWith('en') && v.name.includes('Female')) ||
      voices.find(v => v.lang.startsWith('en-US')) ||
      voices.find(v => v.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onboundary = (event) => {
      if (utteranceRef.current === utterance && event.name === 'word') {
        setHighlightRange({
          start: event.charIndex,
          end: event.charIndex + (event.charLength || 1),
        });
      }
    };

    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return;
      setHighlightRange({ start: 0, end: 0 });
      setIsPlaying(false);
      utteranceRef.current = null;

      // Auto-play: advance to next page
      if (autoPlayRef.current) {
        if (currentPageIndex < totalPages - 1) {
          setCurrentPageIndex(prev => prev + 1);
        } else {
          finishStory();
        }
      } else if (currentPageIndex === totalPages - 1) {
        finishStory();
      }
    };

    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return;
      reportSpeechError(event);
      setHighlightRange({ start: 0, end: 0 });
      setIsPlaying(false);
      utteranceRef.current = null;
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setSpeechError('Audio reading stopped. You can continue reading the story on screen.');
      }
    };

    utteranceRef.current = utterance;
    try {
      speech.speak(utterance);
    } catch (error) {
      reportSpeechError(error);
      setIsPlaying(false);
      utteranceRef.current = null;
      setSpeechError('Audio reading could not start. You can continue reading the story on screen.');
    }
  }, [currentPage, speed, currentPageIndex, totalPages, finishStory]);

  // Auto-read new page when in read-to-me mode
  useEffect(() => {
    if (readingMode === 'read-to-me' && currentPageIndex < totalPages && !isPlayingRef.current && !isComplete) {
      readPageSmooth();
    }
  }, [currentPageIndex, readingMode, isComplete, readPageSmooth, totalPages]);

  const handleNext = () => {
    utteranceRef.current = null;
    getSpeechSynthesis()?.cancel();
    setIsPlaying(false);
    if (currentPageIndex < totalPages - 1) {
      setCurrentPageIndex(prev => prev + 1);
    } else {
      finishStory();
    }
  };

  const handlePrevious = () => {
    utteranceRef.current = null;
    getSpeechSynthesis()?.cancel();
    setIsPlaying(false);
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    }
  };

  const handleModeToggle = () => {
    const newMode = readingMode === 'read-to-me' ? 'read-by-myself' : 'read-to-me';
    setReadingMode(newMode);
    if (newMode === 'read-by-myself') {
      utteranceRef.current = null;
      getSpeechSynthesis()?.cancel();
      setIsPlaying(false);
      setHighlightRange({ start: 0, end: 0 });
    }
  };

  const handleTogglePlayPause = () => {
    const speech = getSpeechSynthesis();
    if (!speech) {
      setSpeechError('Audio reading is not available in this browser. You can still read the story on screen.');
      return;
    }
    if (isPlaying) {
      speech.pause();
      setIsPlaying(false);
    } else {
      if (speech.paused) {
        speech.resume();
        setIsPlaying(true);
      } else {
        readPageSmooth();
      }
    }
  };

  const handleReadWord = (word) => {
    if (readingMode !== 'read-by-myself') return;
    const speech = getSpeechSynthesis();
    const Utterance = getUtteranceConstructor();
    if (!speech || !Utterance) {
      setSpeechError('Word audio is not available in this browser. You can still read the word on screen.');
      return;
    }
    const utterance = new Utterance(word);
    utterance.rate = speed;
    utterance.lang = 'en-US';
    speech.cancel();
    utteranceRef.current = utterance;
    utterance.onend = () => {
      if (utteranceRef.current === utterance) utteranceRef.current = null;
    };
    utterance.onerror = () => {
      if (utteranceRef.current === utterance) utteranceRef.current = null;
    };
    window.speechSynthesis.speak(utterance);
  };

  const handleReset = () => {
    utteranceRef.current = null;
    getSpeechSynthesis()?.cancel();
    setCurrentPageIndex(0);
    setIsPlaying(false);
    setIsComplete(false);
    setHighlightRange({ start: 0, end: 0 });
    setAutoPlay(false);
    setQuizIndex(0);
    setSelectedAnswer(null);
    setQuizFeedback('');
    setQuizScore(0);
    setQuizComplete(false);
  };

  const speedOptions = [
    { value: 0.5, label: '0.5x' },
    { value: 0.75, label: '0.75x' },
    { value: 0.85, label: 'Normal' },
    { value: 1.1, label: '1.1x' },
    { value: 1.25, label: '1.25x' },
  ];

  if (!story) {
    return <Navigate to="/bible-time" replace />;
  }

  // Render text with character-level highlighting
  const renderHighlightedText = (text) => {
    if (readingMode !== 'read-to-me' || !isPlaying) {
      // In read-by-myself mode, make each word tappable
      if (readingMode === 'read-by-myself') {
        return (
          <p className="text-xl md:text-2xl font-baloo text-center leading-relaxed text-gray-800 dark:text-white">
            {text.split(/\s+/).map((word, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => handleReadWord(word)}
                className="cursor-pointer hover:text-primary hover:underline transition-colors inline-block mx-[2px]"
              >
                {word}
              </button>
            ))}
          </p>
        );
      }
      return (
        <p className="text-xl md:text-2xl font-baloo text-center leading-relaxed text-gray-800 dark:text-white">
          {text}
        </p>
      );
    }

    // Highlight current word during read-to-me
    const before = text.substring(0, highlightRange.start);
    const highlighted = text.substring(highlightRange.start, highlightRange.end);
    const after = text.substring(highlightRange.end);

    return (
      <p className="text-xl md:text-2xl font-baloo text-center leading-relaxed text-gray-800 dark:text-white">
        {before}
        <span className="bg-yellow-300 dark:bg-yellow-500/50 rounded px-1 transition-colors duration-100">
          {highlighted}
        </span>
        {after}
      </p>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-20"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/bible-time"
          className="text-gray-600 dark:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="Back to Bible Time"
        >
          <FaArrowLeft className="text-xl" />
        </Link>
        <div>
          <h1 className="font-baloo text-2xl md:text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span>{story.icon}</span> {story.title}
          </h1>
        </div>
      </div>

      {speechError && (
        <p role="status" className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-100">
          {speechError}
        </p>
      )}

      {/* Story Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden relative">
        {/* Top accent bar with story's color */}
        <div className={`h-2 bg-gradient-to-r ${story.color || 'from-blue-400 to-purple-400'}`} />

        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <FaBible className="text-primary text-lg" />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Page {currentPageIndex + 1} of {totalPages}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {/* Speed Control */}
            <div className="relative">
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="p-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                aria-label="Reading speed"
                title={`Speed: ${speedOptions.find(s => s.value === speed)?.label || 'Normal'}`}
              >
                <FaTachometerAlt className="text-sm" />
              </button>
              {showSpeedMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full right-0 mt-1 bg-white dark:bg-gray-700 rounded-xl shadow-lg border border-gray-200 dark:border-gray-600 p-1 z-30 min-w-[100px]"
                >
                  {speedOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSpeed(option.value);
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        speed === option.value
                          ? 'bg-primary text-white'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Auto-Play Toggle */}
            <button
              onClick={() => setAutoPlay(!autoPlay)}
              className={`p-2 rounded-xl transition-all duration-300 ${
                autoPlay
                  ? 'bg-green-500 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
              aria-label={autoPlay ? 'Disable auto-play' : 'Enable auto-play'}
              title={autoPlay ? 'Auto-play ON' : 'Auto-play OFF'}
            >
              <FaForward className="text-sm" />
            </button>

            {/* Mode Toggle */}
            <button
              onClick={handleModeToggle}
              className={`p-2 rounded-xl transition-colors ${
                readingMode === 'read-to-me'
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
              aria-label={readingMode === 'read-to-me' ? 'Switch to read by myself' : 'Switch to read to me'}
            >
              {readingMode === 'read-to-me' ? <FaHeadphones /> : <FaBook />}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-gray-200 dark:bg-gray-700">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pageProgress}%` }}
            transition={{ duration: 0.3 }}
            className={`h-full rounded-r-full bg-gradient-to-r ${story.color || 'from-blue-400 to-purple-400'}`}
          />
        </div>

        {/* Page Content */}
        <motion.div
          key={currentPageIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="p-6 md:p-10 min-h-[300px] flex items-center justify-center"
        >
          <div className="max-w-2xl w-full">
            {currentPage && renderHighlightedText(currentPage.text)}

            {/* Reading mode hint */}
            {readingMode === 'read-by-myself' && (
              <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
                👆 Tap any word to hear it spoken
              </p>
            )}
          </div>
        </motion.div>

        {/* Controls */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handlePrevious}
            disabled={currentPageIndex === 0 || isComplete}
            className={`p-2 rounded-xl transition-colors ${
              currentPageIndex === 0 || isComplete
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label="Previous page"
          >
            <FaArrowLeft />
          </button>

          <div className="flex items-center gap-3">
            {/* Play/Pause for read-to-me mode */}
            {readingMode === 'read-to-me' && !isComplete && (
              <button
                onClick={handleTogglePlayPause}
                className={`p-3 rounded-full transition-colors shadow-md ${
                  isPlaying
                    ? 'bg-orange-500 text-white hover:bg-orange-600'
                    : 'bg-primary text-white hover:bg-primary-dark'
                }`}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <FaPause /> : <FaPlay />}
              </button>
            )}

            {/* Page indicator dots */}
            <div className="hidden sm:flex items-center gap-1">
              {pages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    utteranceRef.current = null;
                    getSpeechSynthesis()?.cancel();
                    setIsPlaying(false);
                    setCurrentPageIndex(idx);
                    setIsComplete(false);
                  }}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    idx === currentPageIndex
                      ? 'bg-primary w-4'
                      : idx < currentPageIndex
                      ? 'bg-primary/40'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  aria-label={`Go to page ${idx + 1}`}
                />
              ))}
            </div>

            <span className="text-sm text-gray-500 dark:text-gray-400 sm:hidden">
              {currentPageIndex + 1} / {totalPages}
            </span>
          </div>

          <button
            onClick={handleNext}
            disabled={isComplete}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
              isComplete
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label={currentPageIndex === totalPages - 1 ? 'Finish story' : 'Next page'}
          >
            {currentPageIndex === totalPages - 1 ? <><FaCheck /> Finish story</> : <FaArrowRight />}
          </button>
        </div>
      </div>

      {/* Completion Overlay */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bible-story-complete-title"
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
                className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-5 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            >
                <div className="text-6xl mb-3 text-center" aria-hidden="true">{story.icon || '🙏'}</div>
                <h2 id="bible-story-complete-title" className="font-baloo text-3xl font-bold text-gray-800 dark:text-white mb-2 text-center">
                Story Complete!
              </h2>
                <p className="text-gray-600 dark:text-gray-300 mb-1 text-center">You finished reading</p>
                <p className="font-baloo text-xl font-bold text-primary mb-4 text-center">
                "{story.title}"
              </p>
                {story.memoryVerse && (
                  <section className="mb-5 rounded-2xl bg-purple-50 dark:bg-purple-900/30 p-4" aria-label="Memory verse">
                    <p className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-200">Memory verse · child-friendly retelling</p>
                    <p className="mt-2 font-semibold text-gray-800 dark:text-white">“{story.memoryVerse.text}”</p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">{story.memoryVerse.reference}</p>
                    {bibleProgress.memoryVerses.some(verse =>
                      verse.text === story.memoryVerse.text && verse.reference === story.memoryVerse.reference
                    ) && <p className="mt-2 text-sm text-green-700 dark:text-green-300">Saved to My Memory Verses ✓</p>}
                  </section>
                )}

                {story.vocabulary?.length > 0 && (
                  <section className="mb-5 text-left" aria-label="Story vocabulary">
                    <h3 className="font-baloo text-lg font-bold text-gray-800 dark:text-white mb-2">New words</h3>
                    <ul className="space-y-2">
                      {story.vocabulary.map(item => (
                        <li key={item.word} className="rounded-xl bg-gray-50 dark:bg-gray-700/70 p-3">
                          <span className="font-bold text-gray-800 dark:text-white">{item.emoji} {item.word}</span>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{item.definition}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {story.comprehension?.length > 0 && (
                  <section className="mb-5 rounded-2xl border border-blue-200 dark:border-blue-800 p-4 text-left" aria-label="Story quiz">
                    <h3 className="font-baloo text-lg font-bold text-gray-800 dark:text-white">
                      {quizComplete ? 'Story quiz complete!' : 'Check what you remember'}
                    </h3>
                    {quizComplete ? (
                      <div className="mt-3 text-center">
                        <FaStar className="inline text-yellow-500 text-2xl" aria-hidden="true" />
                        <p className="mt-2 text-gray-700 dark:text-gray-200">
                          You answered all {story.comprehension.length} questions correctly. Score: {quizScore}/{story.comprehension.length}
                        </p>
                      </div>
                    ) : currentQuestion && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-500 dark:text-gray-300">Question {quizIndex + 1} of {story.comprehension.length}</p>
                        <p className="font-semibold text-gray-800 dark:text-white mt-1">{currentQuestion.question}</p>
                        <div className="grid gap-2 mt-3">
                          {currentQuestion.options.map((option, answerIndex) => {
                            const isCorrectAnswer = selectedAnswer === currentQuestion.correct && answerIndex === currentQuestion.correct;
                            const isWrongAnswer = selectedAnswer === answerIndex && answerIndex !== currentQuestion.correct;
                            return (
                              <button
                                type="button"
                                key={option}
                                onClick={() => handleQuizAnswer(answerIndex)}
                                aria-pressed={selectedAnswer === answerIndex}
                                className={`w-full rounded-xl border px-4 py-3 text-left ${
                                  isCorrectAnswer
                                    ? 'border-green-500 bg-green-50 text-green-900 dark:bg-green-900/30 dark:text-green-100'
                                    : isWrongAnswer
                                    ? 'border-red-400 bg-red-50 text-red-900 dark:bg-red-900/30 dark:text-red-100'
                                    : 'border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 hover:bg-blue-50 dark:hover:bg-gray-700'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        {quizFeedback && <p role="status" className="mt-3 text-sm font-medium text-gray-700 dark:text-gray-200">{quizFeedback}</p>}
                        {selectedAnswer === currentQuestion.correct && (
                          <button
                            type="button"
                            onClick={handleNextQuestion}
                            className="mt-3 w-full rounded-xl bg-primary px-4 py-3 font-bold text-white"
                          >
                            {quizIndex === story.comprehension.length - 1 ? 'Finish quiz' : 'Next question'}
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                )}

                <div className="flex flex-col gap-3">
                <Link
                  to="/bible-time"
                  onClick={handleReset}
                  className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-colors shadow-lg"
                >
                  Back to Bible Time 📖
                </Link>
                <button
                  onClick={handleReset}
                  className="px-6 py-2 text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors text-sm"
                >
                  Read this story again
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default BibleStoryReader;