import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PronunciationPractice from './PronunciationPractice';
import { AlphabetCoachSettingsService } from '../../services/AlphabetCoachSettingsService';
import { StorageService } from '../../services/StorageService';

const mockChildId = vi.hoisted(() => 'kid00000001');

vi.mock('../../context/ChildAccountContext', () => ({
  useChildAccount: () => ({ childId: mockChildId }),
}));

let recognition;

class MockSpeechRecognition {
  start = vi.fn();

  stop = vi.fn();

  abort = vi.fn();

  constructor() {
    recognition = this;
  }
}

describe('PronunciationPractice', () => {
  afterEach(() => {
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
    StorageService.remove('makenna_parent_alphabet_coach_settings_v1');
    vi.restoreAllMocks();
  });

  it('does not request the microphone before parent opt-in', () => {
    window.SpeechRecognition = MockSpeechRecognition;
    render(<PronunciationPractice word="Apple" />);

    expect(screen.queryByRole('button', { name: 'Try saying Apple' })).not.toBeInTheDocument();
    expect(screen.getByText(/Microphone practice is off/)).toBeInTheDocument();
  });

  it('shows an ephemeral transcript hint and records only an attempt count callback', () => {
    window.SpeechRecognition = MockSpeechRecognition;
    AlphabetCoachSettingsService.saveSettings(mockChildId, {
      allowPronunciationPractice: true,
    });
    const onAttempt = vi.fn();
    const storageWrite = vi.spyOn(StorageService, 'set');

    render(<PronunciationPractice word="Apple" onAttempt={onAttempt} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try saying Apple' }));
    expect(recognition.start).toHaveBeenCalledOnce();
    expect(recognition.lang).toBe('en-US');

    act(() => {
      recognition.onresult({ results: [[{ transcript: 'apple' }]] });
    });

    expect(onAttempt).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('The browser heard "apple."');
    expect(storageWrite).not.toHaveBeenCalled();
  });

  it('offers listen-and-repeat when speech recognition is unavailable', () => {
    AlphabetCoachSettingsService.saveSettings(mockChildId, {
      allowPronunciationPractice: true,
    });
    render(<PronunciationPractice word="Apple" />);
    expect(screen.getByText(/not available in this browser/)).toBeInTheDocument();
  });
});
