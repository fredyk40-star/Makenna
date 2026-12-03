import { afterEach, describe, expect, it, vi } from 'vitest';
import { AlphabetSpeechService } from './AlphabetSpeechService';
import { ProfileService } from './ProfileService';

describe('AlphabetSpeechService cancellation', () => {
  let utterances;
  let synthesis;
  let service;

  afterEach(() => {
    service?.cancel();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const createService = () => {
    utterances = [];
    synthesis = {
      cancel: vi.fn(),
      getVoices: vi.fn(() => []),
      speak: vi.fn(utterance => utterances.push(utterance)),
      speaking: false,
      pending: false,
    };
    vi.stubGlobal('speechSynthesis', synthesis);
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(text) {
        this.text = text;
      }
    });
    service = new AlphabetSpeechService();
  };

  it('resolves an active utterance as cancelled', async () => {
    createService();
    const speech = service.speak('A');

    service.cancel();

    await expect(speech).resolves.toBe(false);
    expect(synthesis.cancel).toHaveBeenCalled();
  });

  it('does not continue the next part of a cancelled sequence', async () => {
    createService();
    const sequence = service.speakSequence(['A', 'Apple'], { gap: 0 });

    utterances[0].onend();
    await vi.waitFor(() => expect(synthesis.speak).toHaveBeenCalledTimes(2));
    service.cancel();

    await expect(sequence).resolves.toBe(false);
    expect(synthesis.speak).toHaveBeenCalledTimes(2);
  });

  it('applies the active profile audio volume and playback speed settings', async () => {
    vi.spyOn(ProfileService, 'getActiveProfile').mockReturnValue({
      progress: {
        audio_settings: {
          masterVolume: 0.5,
          voiceVolume: 0.6,
          playbackSpeed: 1.5,
        },
      },
    });
    createService();

    const speech = service.speak('A', { rate: 0.8 });

    expect(utterances[0].rate).toBeCloseTo(1.2);
    expect(utterances[0].volume).toBeCloseTo(0.3);
    utterances[0].onend();
    await expect(speech).resolves.toBe(true);
  });

  it.each([
    ['voice is disabled', { voiceEnabled: false }],
    ['audio is muted', { mute: true }],
    ['voice volume is zero', { voiceVolume: 0 }],
  ])('does not speak when %s in audio settings', async (_label, settings) => {
    vi.spyOn(ProfileService, 'getActiveProfile').mockReturnValue({
      progress: { audio_settings: settings },
    });
    createService();

    await expect(service.speak('A')).resolves.toBe(false);
    expect(synthesis.speak).not.toHaveBeenCalled();
  });
});
