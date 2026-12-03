import { useCallback, useEffect, useRef, useState } from 'react';
import { FaMicrophone, FaMicrophoneSlash } from 'react-icons/fa';
import { useChildAccount } from '../../context/ChildAccountContext';
import { AlphabetCoachSettingsService } from '../../services/AlphabetCoachSettingsService';
import { resolveSpeechLang } from '../../utils/speechLocale';

const getRecognitionConstructor = () => {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

const getRecognitionLanguage = () => {
  const locale = (
    typeof navigator !== 'undefined' && navigator.language
      ? navigator.language
      : 'en'
  );
  const base = String(locale || 'en').toLowerCase().split('-')[0];
  if (base === 'en') {
    return typeof navigator !== 'undefined' && /^en(?:-|$)/i.test(navigator.language || '') ? navigator.language : 'en-GB';
  }
  const languageCodes = {
    twi: 'twi-GH',
    gha: 'gaa-GH',
    ga: 'gaa-GH',
    ewe: 'ee-GH',
    fante: 'fat-GH',
  };
  return languageCodes[base] || resolveSpeechLang();
};

const messageForError = (error) => {
  if (error === 'not-allowed' || error === 'service-not-allowed') {
    return 'Microphone access is blocked. Ask a grown-up to check the browser permission.';
  }
  if (error === 'no-speech') return 'I did not hear speech. Try again when you are ready.';
  if (error === 'audio-capture') return 'No microphone was found. You can listen and repeat instead.';
  return 'Speech recognition is unavailable right now. You can listen and repeat instead.';
};

const PronunciationPractice = ({ word, onAttempt }) => {
  const { childId } = useChildAccount();
  const [enabled, setEnabled] = useState(
    () => AlphabetCoachSettingsService.getSettings(childId).allowPronunciationPractice,
  );
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState('');
  const recognitionRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    setEnabled(AlphabetCoachSettingsService.getSettings(childId).allowPronunciationPractice);
    return () => {
      mountedRef.current = false;
      try {
        recognitionRef.current?.abort();
      } catch {
        // The recognizer may already have stopped.
      }
      recognitionRef.current = null;
    };
  }, [childId]);

  const startPractice = useCallback(() => {
    const Recognition = getRecognitionConstructor();
    if (!enabled || !Recognition) return;

    setFeedback('');
    let recognition;
    try {
      recognition = new Recognition();
      recognition.lang = getRecognitionLanguage();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognitionRef.current = recognition;

      recognition.onresult = (event) => {
        const transcript = String(event.results?.[0]?.[0]?.transcript || '').trim();
        if (!transcript) {
          setFeedback('I did not catch a word. Listen once more, then try again.');
          return;
        }

        onAttempt?.();
        setFeedback(
          `The browser heard "${transcript}." This is only a rough hint; recognition can miss some voices. Listen to "${word}" and try again if you want.`,
        );
      };
      recognition.onerror = (event) => {
        if (mountedRef.current) setFeedback(messageForError(event.error));
      };
      recognition.onend = () => {
        if (mountedRef.current) setListening(false);
        if (recognitionRef.current === recognition) recognitionRef.current = null;
      };

      setListening(true);
      recognition.start();
    } catch (error) {
      recognitionRef.current = null;
      setListening(false);
      setFeedback(messageForError(error?.name === 'NotAllowedError' ? 'not-allowed' : 'unavailable'));
    }
  }, [enabled, onAttempt, word]);

  const stopPractice = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.stop();
    } catch {
      recognitionRef.current = null;
      setListening(false);
    }
  }, []);

  if (!enabled) {
    return (
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Microphone practice is off. Ask a grown-up to enable it in parent settings.
      </p>
    );
  }

  if (!getRecognitionConstructor()) {
    return (
      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Speech recognition is not available in this browser. You can still listen and repeat.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      <button
        type="button"
        onClick={listening ? stopPractice : startPractice}
        aria-label={listening ? `Stop saying ${word}` : `Try saying ${word}`}
        aria-pressed={listening}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white ${
          listening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'
        }`}
      >
        {listening ? <FaMicrophoneSlash aria-hidden="true" /> : <FaMicrophone aria-hidden="true" />}
        {listening ? 'Stop' : `Try saying ${word}`}
      </button>
      {feedback && (
        <p role="status" className="text-sm text-gray-600 dark:text-gray-300">
          {feedback}
        </p>
      )}
    </div>
  );
};

export default PronunciationPractice;
