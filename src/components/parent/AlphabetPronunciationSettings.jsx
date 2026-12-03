import { useEffect, useState } from 'react';
import { FaMicrophone, FaSave } from 'react-icons/fa';
import { useChildAccount } from '../../context/ChildAccountContext';
import { AlphabetCoachSettingsService } from '../../services/AlphabetCoachSettingsService';

const AlphabetPronunciationSettings = () => {
  const { childId } = useChildAccount();
  const [allowPronunciationPractice, setAllowPronunciationPractice] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAllowPronunciationPractice(
      AlphabetCoachSettingsService.getSettings(childId).allowPronunciationPractice,
    );
    setSaved(false);
  }, [childId]);

  const handleSave = () => {
    const settings = AlphabetCoachSettingsService.saveSettings(childId, {
      allowPronunciationPractice,
    });
    setSaved(Boolean(settings));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-900/30">
        <p className="flex items-center gap-2 font-semibold text-gray-800 dark:text-white">
          <FaMicrophone aria-hidden="true" /> Child pronunciation practice
        </p>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          When enabled, the child can choose to say a word and receive a rough speech-to-text
          hint. The microphone starts only after the child taps it. Results are not a pronunciation
          score.
        </p>
        <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
          Speech recognition is handled by the browser and may be processed by its service outside
          this app. Makenna does not save the audio or transcript, and does not send this practice
          to Gemini. If recognition is unavailable, the child can still listen and repeat.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Allow microphone practice
        </span>
        <button
          type="button"
          onClick={() => {
            setAllowPronunciationPractice(value => !value);
            setSaved(false);
          }}
          disabled={!childId}
          aria-pressed={allowPronunciationPractice}
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-bold text-gray-700 disabled:opacity-40 dark:bg-gray-700 dark:text-gray-200"
        >
          {allowPronunciationPractice ? 'On' : 'Off'}
        </button>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={!childId}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
      >
        <FaSave aria-hidden="true" /> Save pronunciation settings
      </button>
      {saved && (
        <p role="status" className="text-center text-sm text-green-600 dark:text-green-400">
          Saved. Microphone practice is {allowPronunciationPractice ? 'on' : 'off'} for this device.
        </p>
      )}
    </div>
  );
};

export default AlphabetPronunciationSettings;
