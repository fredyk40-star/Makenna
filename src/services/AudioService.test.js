import { afterEach, describe, expect, it, vi } from 'vitest';
import audioService from './AudioService';

describe('AudioService speech synthesis', () => {
  let utterances;
  let synthesis;

  afterEach(() => {
    audioService.stop();
    audioService.setVolume(1);
    audioService.setMusicVolume(0.7);
    audioService.setEffectsVolume(0.8);
    audioService.setVoiceVolume(1);
    audioService.setMuted(false);
    audioService.setVoiceEnabled(true);
    audioService.setPlaybackRate(1);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const stubSpeechSynthesis = () => {
    utterances = [];
    synthesis = {
      cancel: vi.fn(),
      getVoices: vi.fn(() => []),
      pause: vi.fn(),
      resume: vi.fn(),
      speak: vi.fn(utterance => utterances.push(utterance)),
      paused: false,
    };
    vi.stubGlobal('speechSynthesis', synthesis);
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(text) {
        this.text = text;
      }
    });
  };

  it('resolves only after the utterance finishes', async () => {
    stubSpeechSynthesis();
    const onEnd = vi.fn();
    let result;

    const speech = audioService.speak('Hello there!', { onEnd }).then(value => {
      result = value;
    });

    expect(synthesis.speak).toHaveBeenCalledOnce();
    expect(result).toBeUndefined();
    utterances[0].onend();
    await speech;

    expect(result).toBe(true);
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it('resolves as cancelled when stopped before the utterance ends', async () => {
    stubSpeechSynthesis();
    const onEnd = vi.fn();
    const speech = audioService.speak('Hello there!', { onEnd });

    audioService.stop();

    await expect(speech).resolves.toBe(false);
    expect(onEnd).not.toHaveBeenCalled();
    expect(synthesis.cancel).toHaveBeenCalled();
  });

  it('combines master and channel volumes for voice, music, and effects', () => {
    audioService.setVolume(0.5);
    audioService.setMusicVolume(0.4);
    audioService.setEffectsVolume(0.2);
    audioService.setVoiceVolume(0.6);

    expect(audioService.getEffectiveVolume(1, 'music')).toBeCloseTo(0.2);
    expect(audioService.getEffectiveVolume(1, 'effects')).toBeCloseTo(0.1);
    expect(audioService.getEffectiveVolume(1, 'voice')).toBeCloseTo(0.3);
  });

  it('mutes all audio channels when the global mute setting is enabled', () => {
    audioService.setMuted(true);

    expect(audioService.getEffectiveVolume(0.7, 'music')).toBe(0);
    expect(audioService.getEffectiveVolume(0.7, 'effects')).toBe(0);
    expect(audioService.getEffectiveVolume(0.7, 'voice')).toBe(0);
  });

  it('updates voice volume immediately when global audio settings change', async () => {
    stubSpeechSynthesis();
    const speech = audioService.speak('Hello there!', { volume: 0.8 });

    audioService.setVolume(0.5);
    expect(utterances[0].volume).toBeCloseTo(0.4);
    audioService.setVoiceVolume(0.5);
    expect(utterances[0].volume).toBeCloseTo(0.2);
    audioService.setMuted(true);
    expect(utterances[0].volume).toBe(0);

    audioService.stop();
    await expect(speech).resolves.toBe(false);
  });
});
