import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaArrowLeft,
  FaBookOpen,
  FaMicrophone,
  FaMicrophoneSlash,
  FaPaperPlane,
  FaRobot,
  FaRedo,
  FaVolumeUp,
} from 'react-icons/fa';
import { AIAssistantService } from '../../services/AIAssistantService';
import { AlphabetTutorService } from '../../services/AlphabetTutorService';
import { getLetterById } from '../../data/alphabetData';
import { CurriculumTutorService } from '../../services/CurriculumTutorService';
import { GeminiTutorService } from '../../services/GeminiTutorService';
import audioService from '../../services/AudioService';
import { useChildAccount } from '../../context/useChildAccount';

const LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'twi', label: 'Twi' },
  { value: 'ewe', label: 'Ewe' },
  { value: 'ga', label: 'Ga' },
  { value: 'fante', label: 'Fante' },
];

const firstName = (fullName) => (fullName ? String(fullName).trim().split(/\s+/)[0] : 'Friend');

// Browser speech recognition only reliably supports the English curriculum.
// Sending Twi/Ewe/Ga/Fante speech to an English recognizer produced nonsense
// transcripts, so the mic is limited to English and the UI explains why.
const VOICE_RECOGNITION_LANGUAGES = {
  english: 'en-US',
};

const SPEECH_SYNTHESIS_LANGUAGES = {
  english: ['en'],
  twi: ['ak', 'tw'],
  ewe: ['ee'],
  ga: ['gaa'],
  fante: ['ak', 'fat'],
};

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'also', 'and', 'are', 'because', 'been', 'before',
  'but', 'can', 'could', 'does', 'each', 'for', 'from', 'have', 'into', 'learn',
  'like', 'more', 'most', 'much', 'must', 'our', 'out', 'should', 'some', 'such',
  'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'was', 'were', 'what', 'when', 'where', 'which',
  'while', 'will', 'with', 'would', 'your',
]);

const firstSentenceOf = (content) => String(content || '')
  .split(/(?<=[.!?])\s+/)
  .map(sentence => sentence.trim())
  .filter(Boolean)[0] || String(content || '').trim();

const keyTopicWords = (unit) => {
  const words = `${unit?.title || ''} ${unit?.content || ''}`
    .toLowerCase()
    .match(/[a-z]+/g) || [];
  return [...new Set(words.filter(word => word.length > 3 && !STOP_WORDS.has(word)))].slice(0, 4);
};

const localTaskAnswer = (task, unit, fullName, language = 'english') => {
  const name = firstName(fullName);
  const title = unit?.title || 'this lesson';
  const languageName = LANGUAGES.find(item => item.value === language)?.label || 'English';
  const content = String(unit?.content || '').trim();
  const sentence = firstSentenceOf(content);
  const topics = keyTopicWords(unit);
  const topic = topics[0] || title.toLowerCase();
  const lessonNumbers = (content.match(/\d+/g) || []).map(Number).filter(Number.isFinite);
  const startingCount = Math.min(10, Math.max(2, lessonNumbers[0] ?? 3));

  const summaries = {
    hint: `${name}, here's a clue about ${title}: look for ${topic} in the lesson. ${sentence} What do you notice?`,
    practice: `${name}, here are three practice questions about ${title}:\n1. What did you learn about ${topic}?\n2. Can you explain "${sentence}" in your own words?\n3. Find one example of ${title.toLowerCase()} at home or in class.`,
    story: `${name}, here is a short story about ${title}:\nOnce, a learner wanted to understand ${topic}. ${sentence} They practised a little every day, and soon they could explain it to a friend. The end.`,
    pronunciation: `${name}, let's say the important words slowly.\n${topics.length > 0
      ? topics.map(word => `• ${word} — say it slowly, one sound at a time.`).join('\n')
      : `• ${title} — say it slowly, one sound at a time.`}\nClap once for each sound you hear in ${topic}.`,
    math: lessonNumbers.length > 0
      ? `${name}, try this ${title} problem:\nAma has ${startingCount} mangoes. She buys ${Math.min(10, startingCount)} more. How many mangoes does she have now? Count them aloud.`
      : `${name}, let's count with ${title}. ${sentence} Try counting the chairs in your room.`,
    why: `${name}, ${title} matters because it helps you understand ${topic} step by step. ${sentence}`,
    translate: language === 'english'
      ? `${name}, here is ${title} in simple words: ${sentence} That means you can explain ${topic} to a friend.`
      : `${name}, the local tutor cannot translate ${title} into ${languageName} right now. The lesson says: ${sentence}`,
  };
  return summaries[task] || `${name}, let's learn about ${title}. ${sentence}`;
};

const QUICK_ACTIONS = [
  {
    task: 'hint',
    label: 'Hint',
    question: 'Give me one small hint about this lesson without telling me the answer.',
  },
  {
    task: 'practice',
    label: 'Practice',
    question: 'Create three short practice questions from this lesson.',
  },
  {
    task: 'story',
    label: 'Story',
    question: 'Tell a short story using words from this lesson.',
  },
  {
    task: 'pronunciation',
    label: 'Sounds',
    question: 'Break the main words into syllables and sounds-like hints.',
  },
  {
    task: 'math',
    label: 'Math',
    question: 'Create a Ghanaian-context counting or money word problem.',
  },
  {
    task: 'why',
    label: 'Why?',
    question: 'Why is this lesson important for a child?',
  },
  {
    task: 'translate',
    label: 'Translate',
    question: 'Explain this lesson simply.',
  },
];

const TutorPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeChild } = useChildAccount();
  const childId = activeChild?.childId;
  const childName = activeChild?.fullName;
  const alphabetLetterId = location.state?.alphabetLetterId || null;
  const alphabetLetter = alphabetLetterId ? getLetterById(alphabetLetterId) : null;

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [tutorEnabled, setTutorEnabled] = useState(() => CurriculumTutorService.isEnabled(childId));
  const [allowVoice, setAllowVoice] = useState(
    () => CurriculumTutorService.getSettings(childId).allowVoice,
  );
  const [allowOnlineAI, setAllowOnlineAI] = useState(
    () => CurriculumTutorService.getSettings(childId).allowOnlineAI,
  );
  const [tutorLanguage, setTutorLanguage] = useState('english');
  const [mood, setMood] = useState('happy');
  const [isReplying, setIsReplying] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [onlineNotice, setOnlineNotice] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [units, setUnits] = useState(() => CurriculumTutorService.getUnits(childId));
  const [selectedUnitKey, setSelectedUnitKey] = useState(
    () => CurriculumTutorService.getUnits(childId)[0]?.source || null,
  );

  const activeUnit = units.find(unit => unit.source === selectedUnitKey) || units[0] || null;

  const recognitionRef = useRef(null);
  const recognitionActiveRef = useRef(false);
  const replyInProgressRef = useRef(false);
  const transcriptRef = useRef('');
  const messagesEndRef = useRef(null);
  const handleVoiceInputRef = useRef(null);
  const messageIdRef = useRef(0);

  const nextMessageId = useCallback(() => {
    messageIdRef.current += 1;
    return `${Date.now()}-${messageIdRef.current}`;
  }, []);

  const recognitionLanguage = VOICE_RECOGNITION_LANGUAGES[tutorLanguage] || null;

  // Keep fixed app chrome from covering the full-screen chat.
  useEffect(() => {
    document.body.dataset.tutorOpen = 'true';
    return () => {
      delete document.body.dataset.tutorOpen;
    };
  }, []);

  // The tutor is controlled by a parent in Settings.
  useEffect(() => {
    const refresh = () => {
      const settings = CurriculumTutorService.getSettings(childId);
      setTutorEnabled(settings.enabled);
      setAllowVoice(settings.allowVoice);
      setAllowOnlineAI(settings.allowOnlineAI);

      const nextUnits = CurriculumTutorService.getUnits(childId);
      setUnits(nextUnits);
      setSelectedUnitKey((current) => {
        if (nextUnits.some(unit => unit.source === current)) return current;
        return nextUnits[0]?.source || null;
      });
    };
    refresh();
    return CurriculumTutorService.subscribe(refresh);
  }, [childId]);

  const speak = useCallback((text) => {
    if (
      typeof window === 'undefined'
      || !('speechSynthesis' in window)
      || !audioService.voiceEnabled
    ) return;

    window.speechSynthesis.cancel();
    const SpeechSynthesisUtterance = window.SpeechSynthesisUtterance
      || window.webkitSpeechSynthesisUtterance;
    if (!SpeechSynthesisUtterance) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = audioService.getEffectiveVolume(0.8, 'voice');

    const voices = window.speechSynthesis.getVoices();
    const languagePrefixes = SPEECH_SYNTHESIS_LANGUAGES[tutorLanguage] || ['en'];
    const languageVoices = voices.filter((voice) => languagePrefixes.some(
      prefix => String(voice.lang || '').toLowerCase().startsWith(prefix),
    ));
    const childFriendlyVoice = languageVoices.find((voice) => (
      /female|samantha|google uk english female|microsoft zira/i.test(voice.name)
    ));
    const englishVoice = voices.find((voice) => String(voice.lang || '').toLowerCase().startsWith('en'));
    const kidVoice = childFriendlyVoice || languageVoices[0] || englishVoice;
    if (kidVoice) utterance.voice = kidVoice;
    utterance.lang = String(kidVoice?.lang || languagePrefixes[0] || 'en-US');

    window.speechSynthesis.speak(utterance);
  }, [tutorLanguage]);

  const askTutor = useCallback(async (question, task = 'answer', language = tutorLanguage) => {
    const cleanQuestion = question?.trim();
    if (!cleanQuestion || !childId || !tutorEnabled || replyInProgressRef.current) return;

    replyInProgressRef.current = true;
    setIsReplying(true);
    setMessages(previous => [
      ...previous,
      { id: nextMessageId(), text: cleanQuestion, sender: 'user' },
    ]);
    setOnlineNotice('');
    setMood('thinking');

    try {
      // Match the child's words to a real curriculum unit. Quick actions use the
      // lesson selected in the toolbar because their text is task-only.
      const localAnswer = alphabetLetter
        ? AlphabetTutorService.answer({
          letterId: alphabetLetter.id,
          query: cleanQuestion,
          task,
          progress: activeChild?.progress?.alphabet_progress || {},
          fullName: childName,
        })
        : task === 'answer'
          ? CurriculumTutorService.answer(childId, cleanQuestion, childName)
          : null;
      const matchedUnit = localAnswer?.matched ? localAnswer.unit : null;
      // A typed question must match a real lesson before it can have an
      // "Open lesson" link. Quick activities use the selected lesson.
      const unit = matchedUnit || (task !== 'answer' ? activeUnit : null);
      const localResult = unit
        ? {
          unit,
          matched: Boolean(matchedUnit) || task !== 'answer',
          text: matchedUnit && localAnswer?.text
            ? localAnswer.text
            : localTaskAnswer(task, unit, childName, language),
        }
        : {
          unit: null,
          matched: false,
          text: localAnswer?.text || 'Choose a lesson first, then ask me about it.',
        };

      if (matchedUnit && !alphabetLetter) setSelectedUnitKey(matchedUnit.source);

      const result = alphabetLetter
        ? localResult
        : await GeminiTutorService.answer(
          childId,
          cleanQuestion,
          localResult,
          childName,
          allowOnlineAI,
          task,
          language,
        );

      const response = result?.text || localResult.text;
      if (result?.onlineError) setOnlineNotice(result.onlineError);
      setMessages(previous => [
        ...previous,
        {
          id: nextMessageId(),
          text: response,
          sender: 'assistant',
          unit: result?.unit || null,
          matched: result?.matched === true,
          onlineError: result?.onlineError || '',
        },
      ]);
      speak(response);
      CurriculumTutorService.recordQuestion(childId, result?.unit || null);
      AIAssistantService.recordAIInteraction({
        childId,
        type: `${task}_query`,
        query: cleanQuestion,
        response,
      });
    } catch (error) {
      console.error('Tutor could not complete the request:', error);
      setMessages(previous => [
        ...previous,
        {
          id: nextMessageId(),
          text: 'I could not finish that just now. Please try again or choose another lesson.',
          sender: 'assistant',
          unit: null,
          matched: false,
        },
      ]);
    } finally {
      replyInProgressRef.current = false;
      setIsReplying(false);
      setMood('happy');
    }
  }, [
    activeUnit,
    activeChild?.progress?.alphabet_progress,
    alphabetLetter,
    allowOnlineAI,
    childId,
    childName,
    nextMessageId,
    speak,
    tutorEnabled,
    tutorLanguage,
  ]);

  const handleVoiceInput = useCallback(async (transcript) => {
    if (!tutorEnabled || !allowVoice) return;
    await askTutor(transcript, 'answer');
    transcriptRef.current = '';
  }, [allowVoice, askTutor, tutorEnabled]);

  useEffect(() => {
    handleVoiceInputRef.current = handleVoiceInput;
  }, [handleVoiceInput]);

  useEffect(() => {
    if (
      tutorEnabled
      && allowVoice
      && recognitionLanguage
      && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
    ) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = recognitionLanguage;

      recognitionRef.current.onresult = (event) => {
        const results = Array.from(event.results || []);
        const transcriptFor = (result) => result?.[0]?.transcript || '';
        const finalText = results
          .filter(result => result.isFinal)
          .map(transcriptFor)
          .join(' ')
          .trim();
        const interimText = results
          .filter(result => !result.isFinal)
          .map(transcriptFor)
          .join(' ')
          .trim();
        // Prefer settled words; fall back to the live interim transcript so a
        // child who stops quickly is not left with an empty question.
        transcriptRef.current = (finalText || interimText).replace(/\s+/g, ' ').trim();
      };

      recognitionRef.current.onend = () => {
        const shouldSubmit = recognitionActiveRef.current;
        const recognizedText = transcriptRef.current.trim();
        recognitionActiveRef.current = false;
        transcriptRef.current = '';
        if (!shouldSubmit) return;
        setIsListening(false);
        if (recognizedText) {
          handleVoiceInputRef.current?.(recognizedText);
        }
      };

      recognitionRef.current.onerror = (error) => {
        const wasActive = recognitionActiveRef.current;
        recognitionActiveRef.current = false;
        if (!wasActive) return;
        transcriptRef.current = '';
        setIsListening(false);
        if (error.error !== 'aborted' && error.error !== 'no-speech') {
          console.warn('Voice recognition failed:', error.error);
          setVoiceError(error.error === 'network'
            ? 'Voice input needs an internet connection. Please type your question instead.'
            : 'Voice input is unavailable here. Please type your question instead.');
        }
      };
    }

    return () => {
      if (recognitionRef.current && recognitionActiveRef.current) {
        recognitionActiveRef.current = false;
        setIsListening(false);
        try {
          recognitionRef.current.abort();
        } catch (error) {
          console.warn('Voice recognition could not be aborted:', error);
        }
      }
      recognitionRef.current = null;
    };
  }, [allowVoice, recognitionLanguage, tutorEnabled]);

  // A different child must never inherit the previous conversation.
  const conversationChildRef = useRef(childId);
  useEffect(() => {
    if (conversationChildRef.current === childId) return;
    conversationChildRef.current = childId;
    setMessages([]);
    setVoiceError('');
    setOnlineNotice('');
  }, [childId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!childId || !tutorEnabled) return;
      const suggestion = CurriculumTutorService.getSuggestion(childId, childName);
      const greeting = alphabetLetter
        ? `${firstName(childName)}, let us learn letter ${alphabetLetter.letter}. This lesson context stays on this device.`
        : suggestion?.text || AIAssistantService.getGreeting(childId, childName);
      // Never wipe a conversation the child has already started while the
      // greeting was waiting on its two-second timer.
      setMessages(previous => (
        previous.length > 0
          ? previous
          : [{
            id: nextMessageId(),
            text: greeting,
            sender: 'assistant',
            unit: null,
            matched: false,
          }]
      ));
    }, 2000);

    return () => clearTimeout(timer);
  }, [alphabetLetter, childId, childName, nextMessageId, tutorEnabled]);

  useEffect(() => {
    if (typeof messagesEndRef.current?.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const startListening = () => {
    if (!tutorEnabled || !allowVoice || !childId) return;
    if (!recognitionLanguage) {
      setVoiceError('Voice questions currently work in English. Please switch the tutor language to English or type your question.');
      return;
    }
    if (!recognitionRef.current) {
      setVoiceError('Voice input is not ready here. Please type your question instead.');
      return;
    }
    transcriptRef.current = '';
    setVoiceError('');
    try {
      recognitionActiveRef.current = true;
      recognitionRef.current.start();
      setIsListening(true);
    } catch (error) {
      recognitionActiveRef.current = false;
      setIsListening(false);
      console.warn('Voice recognition could not start:', error);
      setVoiceError('Voice input could not start here. Please type your question instead.');
    }
  };

  const stopListening = () => {
    if (!recognitionRef.current || !recognitionActiveRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (error) {
      recognitionActiveRef.current = false;
      setIsListening(false);
      console.warn('Voice recognition could not stop:', error);
    }
  };

  const startNewConversation = () => {
    if (recognitionActiveRef.current) stopListening();
    window.speechSynthesis?.cancel();
    setInputText('');
    setOnlineNotice('');
    setVoiceError('');
    setMood('happy');
    if (!tutorEnabled) {
      setMessages([]);
      return;
    }

    const suggestion = alphabetLetter
      ? null
      : CurriculumTutorService.getSuggestion(childId, childName);
    setMessages([{
      id: nextMessageId(),
      text: alphabetLetter
        ? `${firstName(childName)}, let us learn letter ${alphabetLetter.letter}. This lesson context stays on this device.`
        : suggestion?.text || AIAssistantService.getGreeting(childId, childName),
      sender: 'assistant',
      unit: suggestion?.unit || null,
      matched: false,
    }]);
  };

  const handleTextSubmit = (event) => {
    event.preventDefault();
    if (!inputText.trim() || !childId || !tutorEnabled || isReplying) return;
    const question = inputText.trim();
    setInputText('');
    askTutor(question, 'answer');
  };

  const isSpeechSupported = typeof window !== 'undefined'
    && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  const canUseVoice = isSpeechSupported && Boolean(recognitionLanguage);
  const voiceButtonLabel = !allowVoice
    ? 'Voice questions are off in parent settings'
    : (!recognitionLanguage
      ? 'Voice questions work in English only'
      : 'Ask with your voice');

  return (
    <div className="tutor-shell min-h-dvh h-[100dvh] flex flex-col overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-gray-800 dark:text-white">
      <header
        className="tutor-header shrink-0 border-b border-purple-100 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
        style={{ paddingTop: 'calc(0.5rem + env(safe-area-inset-top))' }}
      >
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-3 pb-2">
          <button
            type="button"
            onClick={() => {
              if (Number.isInteger(window.history.state?.idx) && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate('/', { replace: true });
              }
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Back to previous page"
            title="Back"
          >
            <FaArrowLeft />
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <FaRobot className="shrink-0 text-xl" />
            <div className="min-w-0">
              <h1 className="truncate font-baloo text-lg font-bold">Makenna Tutor</h1>
              <p className="truncate text-xs text-white/85">
                {tutorEnabled
                  ? (mood === 'thinking' ? 'Thinking…' : 'Ready to help with your lessons')
                  : 'Locked by a grown-up'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={startNewConversation}
            disabled={!tutorEnabled || isReplying}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white disabled:opacity-50"
            aria-label="Start a new conversation"
            title="New conversation"
          >
            <FaRedo />
          </button>
        </div>
      </header>

      <main
        className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
        aria-label="Tutor conversation"
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 pb-2">
          {onlineNotice && (
            <p
              role="status"
              className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
            >
              {onlineNotice}
            </p>
          )}
          {voiceError && (
            <p
              role="alert"
              className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800 dark:bg-blue-900/30 dark:text-blue-200"
            >
              {voiceError}
            </p>
          )}
          {alphabetLetter && (
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800 dark:bg-blue-900/30 dark:text-blue-200">
              Local letter context: {alphabetLetter.letter}. Letter progress stays on this device
              and is not sent to Gemini.
            </p>
          )}
          {!tutorEnabled ? (
            <div className="rounded-xl bg-purple-50 p-4 text-sm text-purple-900 dark:bg-purple-900/40 dark:text-purple-100">
              <p className="font-semibold">Tutor is locked</p>
              <p className="mt-1">
                Ask a grown-up to open Settings → AI tutor and switch it on. Answers come only
                from your school work stored on this device.
              </p>
            </div>
          ) : messages.map(message => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-sm sm:max-w-[75%] ${
                  message.sender === 'user'
                    ? 'bg-purple-500 text-white'
                    : 'bg-white text-gray-800 dark:bg-gray-700 dark:text-white'
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                {message.sender === 'assistant' && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => speak(message.text)}
                      className="rounded-md bg-purple-100 px-2 py-1 text-xs text-purple-700 dark:bg-purple-900/40 dark:text-purple-200"
                    >
                      <FaVolumeUp className="mr-1 inline" /> Read
                    </button>
                    {message.matched && message.unit?.path && (
                      <button
                        type="button"
                        onClick={() => navigate(message.unit.path)}
                        className="rounded-md bg-blue-100 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-200"
                      >
                        <FaBookOpen className="mr-1 inline" /> Open lesson
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isReplying && (
            <div className="flex justify-start">
              <div
                className="rounded-2xl bg-blue-100 px-3 py-2 text-sm italic text-blue-600 dark:bg-blue-900/40 dark:text-blue-200"
                role="status"
                aria-live="polite"
              >
                Makenna is thinking…
              </div>
            </div>
          )}
          {isListening && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-blue-100 px-3 py-2 text-sm italic text-blue-600 dark:bg-blue-900/40 dark:text-blue-200">
                Listening…
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {tutorEnabled && (
        <div className="shrink-0 border-t border-gray-200 bg-white/80 dark:border-gray-700 dark:bg-gray-900/80">
          <div className="mx-auto w-full max-w-3xl px-3 py-2">
            <div className="grid min-w-0 grid-cols-2 gap-2">
              <select
                value={activeUnit?.source || ''}
                onChange={event => {
                  setSelectedUnitKey(event.target.value);
                  setOnlineNotice('');
                }}
                disabled={units.length === 0 || isReplying}
                className="h-9 min-w-0 w-full rounded-lg bg-purple-100 px-2 text-xs text-purple-800 dark:bg-purple-900/40 dark:text-purple-200"
                aria-label="Tutor lesson"
                title="Lesson used for practice and story activities"
              >
                {units.length === 0 && <option value="">No lesson</option>}
                {units.map(unit => (
                  <option key={unit.source} value={unit.source}>
                    {unit.subject}: {unit.title}
                  </option>
                ))}
              </select>
              <select
                value={tutorLanguage}
                onChange={event => setTutorLanguage(event.target.value)}
                disabled={isReplying}
                className="h-9 min-w-0 w-full rounded-lg bg-gray-100 px-2 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                aria-label="Tutor language"
              >
                {LANGUAGES.map(language => (
                  <option key={language.value} value={language.value}>{language.label}</option>
                ))}
              </select>
            </div>
            <div
              className="mt-2 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
              role="group"
              aria-label="Tutor activities"
            >
              {QUICK_ACTIONS.map(action => (
                <button
                  key={action.task}
                  type="button"
                  onClick={() => askTutor(action.question, action.task, tutorLanguage)}
                  disabled={isReplying || !activeUnit}
                  className="min-h-9 min-w-0 rounded-lg bg-gray-100 px-2 text-xs text-gray-700 hover:bg-purple-100 disabled:opacity-50 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-purple-900/40"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={handleTextSubmit}
        className="flex w-full shrink-0 items-center gap-2 border-t border-gray-200 bg-white/90 px-3 py-2 backdrop-blur dark:border-gray-700 dark:bg-gray-900/90"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={event => setInputText(event.target.value)}
            disabled={!tutorEnabled || isReplying}
            placeholder={tutorEnabled ? 'Ask about your lessons...' : 'Ask a parent to unlock the tutor'}
            className="h-10 min-w-0 flex-1 rounded-lg bg-gray-100 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 dark:bg-gray-700"
            aria-label="Ask about your lessons"
          />
          <button
            type="submit"
            disabled={!tutorEnabled || isReplying || !inputText.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50"
            aria-label="Send question"
            title="Send"
          >
            <FaPaperPlane />
          </button>
          {isSpeechSupported && (
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              disabled={!childId || !tutorEnabled || !allowVoice || isReplying}
              title={voiceButtonLabel}
              aria-label={voiceButtonLabel}
              aria-pressed={isListening}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white disabled:opacity-50 ${
                isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-purple-500 hover:bg-purple-600'
              }`}
            >
              {isListening ? <FaMicrophoneSlash /> : <FaMicrophone />}
            </button>
          )}
          {isSpeechSupported && !canUseVoice && allowVoice && tutorEnabled && (
            <span className="sr-only">Voice questions work in English only</span>
          )}
        </div>
      </form>
    </div>
  );
};

export default TutorPage;
