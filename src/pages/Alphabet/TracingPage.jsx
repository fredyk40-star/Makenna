import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight, FaBook, FaPen, FaCheck } from 'react-icons/fa';
import TracingCanvas from '../../components/tracing/TracingCanvas';
import VoiceButton from '../../components/alphabet/VoiceButton';
import { ALPHABET_DATA } from '../../data/alphabetData';
import { useAlphabetProgress } from '../../hooks/useAlphabetProgress';
import { useProfiles } from '../../context/useProfiles';
import { useChildAccount } from '../../context/useChildAccount';
import { PortfolioService } from '../../services/PortfolioService';
import { createThumbnail } from '../../utils/imageStorage';

const TracingPage = () => {
  const { letterId, mode = 'trace' } = useParams();
  const navigate = useNavigate();
  const [letter, setLetter] = useState(null);
  const [selectedCase, setSelectedCase] = useState('uppercase');
  const [selectedMode, setSelectedMode] = useState(mode);
  const [traceProgress, setTraceProgress] = useState(0);
  const [portfolioMessage, setPortfolioMessage] = useState('');
  const displayLetter = letter
    ? selectedCase === 'uppercase'
      ? letter.letter
      : letter.lowercase
    : '';
  const {
    markOpened,
    markSkill,
    addTimeSpent,
    isSkillComplete,
  } = useAlphabetProgress();
  const { getProfileData, setProfileData } = useProfiles();
  const { childId } = useChildAccount();
  const markOpenedRef = useRef(markOpened);
  const addTimeSpentRef = useRef(addTimeSpent);

  useEffect(() => {
    markOpenedRef.current = markOpened;
    addTimeSpentRef.current = addTimeSpent;
  }, [markOpened, addTimeSpent]);

  useEffect(() => {
    const foundLetter = ALPHABET_DATA.find(item => item.id === letterId);
    if (foundLetter) {
      setLetter(foundLetter);
      setSelectedMode(mode);
      setTraceProgress(0);
      markOpenedRef.current(letterId);
    } else {
      navigate('/alphabet', { replace: true });
    }
  }, [letterId, mode, navigate]);

  // Reset progress when the letter case changes so each case starts fresh.
  useEffect(() => {
    setTraceProgress(0);
  }, [selectedCase, letterId]);

  useEffect(() => {
    const startedAt = Date.now();
    return () => {
      const seconds = Math.round((Date.now() - startedAt) / 1000);
      if (seconds > 0) addTimeSpentRef.current(letterId, seconds);
    };
  }, [letterId]);

  const handleSave = useCallback(async ({ image, guide, letter: tracedLetter, caseType, accuracy }) => {
    if (!childId || !image) return;
    if (PortfolioService.getCapacity(childId).full
      && !window.confirm('Your portfolio is full. Saving this trace will replace the oldest piece. Continue?')) {
      setPortfolioMessage('This trace was not saved. Your portfolio is unchanged.');
      return;
    }

    try {
      const thumbnail = await createThumbnail(image);
      const saved = PortfolioService.save(childId, {
        kind: 'trace',
        title: `Letter ${tracedLetter || letter?.letter || ''} (${caseType || selectedCase})`.trim(),
        image: thumbnail,
        guide,
        letter: tracedLetter || letter?.letter || null,
        caseType: caseType || selectedCase,
        accuracy,
      });
      setPortfolioMessage(saved
        ? 'Your trace is saved in My Portfolio!'
        : 'Your trace could not be saved. Check available device storage and try again.');
    } catch (error) {
      console.error('Could not prepare trace for the portfolio:', error);
      setPortfolioMessage('Your trace could not be prepared for saving. Please try again.');
    }
  }, [childId, letter, selectedCase]);

  if (!letter) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  const handleComplete = (result) => {
    const accuracy = Math.max(0, Math.min(100, Math.round(Number(result?.accuracy) || 0)));
    if (!childId) {
      const currentProgress = getProfileData('tracing_progress', {});
      const letterProgress = currentProgress[letter.id] || { attempts: 0 };

      setProfileData('tracing_progress', {
        ...currentProgress,
        [letter.id]: {
          ...letterProgress,
          completed: true,
          lastTraced: new Date().toISOString(),
          attempts: (letterProgress.attempts || 0) + 1,
          accuracy: Math.max(accuracy, letterProgress.accuracy || 0),
        },
      });
    }

    // The same completion event updates the cloud-synced alphabet progress.
    markSkill(letter.id, 'trace', { accuracy });

    setTimeout(() => {
      navigate(`/alphabet/lesson/${letter.id}`);
    }, 3000);
  };

  const handleProgress = (progress) => {
    setTraceProgress(Math.min(100, Math.max(0, Math.round((progress || 0) * 100))));
  };

  const traceComplete = isSkillComplete(letter.id, 'trace');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4 pb-28 pt-2 sm:pb-24"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to={`/alphabet/lesson/${letter.id}`}
            className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Back to lesson"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-baloo text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
              Trace Letter {displayLetter}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {selectedMode === 'trace' ? 'Follow the guide to trace' : 'Practice freehand'}
            </p>
          </div>
          <VoiceButton
            text={`Listen for the first sound in ${letter.words[0].word}.`}
            label={`Hear ${letter.letter} in ${letter.words[0].word}`}
          />
          {traceComplete && (
            <span className="flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
              <FaCheck /> Practiced
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Case toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1" role="group" aria-label="Letter case">
            <button
              onClick={() => setSelectedCase('uppercase')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCase === 'uppercase'
                  ? 'bg-white dark:bg-gray-600 text-primary dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
              }`}
              aria-pressed={selectedCase === 'uppercase'}
              aria-label={`Trace capital letter ${letter.letter}`}
              type="button"
            >
              {`A (${letter.letter})`}
            </button>
            <button
              onClick={() => setSelectedCase('lowercase')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCase === 'lowercase'
                  ? 'bg-white dark:bg-gray-600 text-primary dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
              }`}
              aria-pressed={selectedCase === 'lowercase'}
              aria-label={`Trace small letter ${letter.lowercase}`}
              type="button"
            >
              {`a (${letter.lowercase})`}
            </button>
          </div>

          {/* Mode toggle */}
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-xl p-1" role="group" aria-label="Tracing mode">
            <button
              onClick={() => setSelectedMode('trace')}
              className={`flex min-h-[44px] items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedMode === 'trace'
                  ? 'bg-white dark:bg-gray-600 text-primary dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
              }`}
              aria-pressed={selectedMode === 'trace'}
              type="button"
            >
              <FaBook className="text-xs" />
              Trace
            </button>
            <button
              onClick={() => setSelectedMode('practice')}
              className={`flex min-h-[44px] items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedMode === 'practice'
                  ? 'bg-white dark:bg-gray-600 text-primary dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white'
              }`}
              aria-pressed={selectedMode === 'practice'}
              type="button"
            >
              <FaPen className="text-xs" />
              Practice
            </button>
          </div>
        </div>
      </div>

      {/* Tracing Canvas */}
      <div className="relative min-h-[300px] h-[55dvh] max-h-[420px] rounded-2xl overflow-hidden bg-white dark:bg-gray-800 shadow-soft sm:h-[500px] sm:max-h-none lg:h-[560px]">
        <TracingCanvas
          letter={selectedCase === 'uppercase' ? letter.letter : letter.lowercase}
          caseType={selectedCase}
          mode={selectedMode}
          onComplete={handleComplete}
          onProgress={handleProgress}
          onSave={handleSave}
        />
      </div>
      {portfolioMessage && (
        <p className="text-sm text-blue-700 dark:text-blue-300" role="status">
          {portfolioMessage}
        </p>
      )}

      {/* Instructions */}
      <div className="text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400">
        {selectedMode === 'trace' ? (
          <p>👆 Follow the guide arrows to trace the letter correctly</p>
        ) : (
          <p>✏️ Practice writing the letter freely. Try different colors!</p>
        )}
        {selectedMode === 'trace' && (
          <p className="mt-1" aria-live="polite">Trace progress: {traceProgress}%</p>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center gap-2 pt-4">
        <button
          onClick={() => navigate(`/alphabet/lesson/${letter.id}`)}
          className="flex min-h-[44px] min-w-[44px] items-center gap-2 px-2 text-sm sm:text-base text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors"
          type="button"
        >
          <FaArrowLeft className="text-sm" />
          <span className="hidden sm:inline">Back to Lesson</span>
        </button>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {displayLetter} • {selectedCase}
        </div>
        <button
          onClick={() => {
            const currentIndex = ALPHABET_DATA.findIndex(item => item.id === letterId);
            const nextIndex = (currentIndex + 1) % ALPHABET_DATA.length;
            navigate(`/alphabet/trace/${ALPHABET_DATA[nextIndex].id}/${selectedMode}`);
          }}
          className="flex min-h-[44px] min-w-[44px] items-center gap-2 px-2 text-sm sm:text-base text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors"
          type="button"
        >
          <span className="hidden sm:inline">Next Letter</span>
          <FaArrowRight className="text-sm" />
        </button>
      </div>
    </motion.div>
  );
};

export default TracingPage;
