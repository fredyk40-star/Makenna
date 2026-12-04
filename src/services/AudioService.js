/**
 * Audio Service - Core audio engine for Makenna Learning Lab
 * Supports: Play, Pause, Replay, Queue, Preload, Offline Caching
 */
import { isBenignSpeechError } from '../utils/speech';
import { resolveSpeechLang } from '../utils/speechLocale';
import { StorageService } from './StorageService';

const AUDIO_SETTINGS_KEY = 'makenna_audio_settings_v1';
const clampVolume = (value) => Math.min(1, Math.max(0, Number(value) || 0));

class AudioService {
  constructor() {
    const savedSettings = StorageService.get(AUDIO_SETTINGS_KEY, {});
    this.audioContext = null;
    this.currentAudio = null;
    this.audioQueue = [];
    this.isPlaying = false;
    this.isPaused = false;
    this.volume = clampVolume(savedSettings.masterVolume ?? 1);
    this.musicVolume = clampVolume(savedSettings.musicVolume ?? 0.7);
    this.effectsVolume = clampVolume(savedSettings.effectsVolume ?? 0.8);
    this.voiceVolume = clampVolume(savedSettings.voiceVolume ?? 1);
    this.voiceEnabled = savedSettings.voiceEnabled !== false;
    this.muted = Boolean(savedSettings.mute);
    this.playbackRate = Math.min(2, Math.max(0.5, Number(savedSettings.playbackSpeed) || 1));
    this.currentSource = null;
    this.currentUtterance = null;
    this.currentSpeechBaseVolume = 1;
    this.speechFinish = null;
    this.analyser = null;
    this.dataArray = null;
    this.audioCache = new Map();
    this.eventListeners = new Map();
    this.settingsListeners = new Set();

    // Initialize audio context on user interaction
    this.initAudioContext();
  }

  /**
   * Initialize Audio Context (must be called on user gesture)
   */
  initAudioContext() {
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      } catch (error) {
        console.warn('Web Audio API not supported:', error);
      }
    }
    return this.audioContext;
  }

  /**
   * Resume audio context (needed after user interaction)
   */
  async resumeContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  /**
   * Load an audio file into an AudioBuffer.
   */
  async loadAudio(source, options = {}) {
    if (options.useTTS) {
      throw new Error('Text-to-speech cannot be loaded as an audio buffer. Use the speak method instead.');
    }

    // Check cache first
    if (this.audioCache.has(source)) {
      return this.audioCache.get(source);
    }

    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error(`Audio request failed (${response.status}).`);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      // Cache for offline use
      this.audioCache.set(source, audioBuffer);
      return audioBuffer;
    } catch (error) {
      console.error('Failed to load audio:', error);
      throw error;
    }
  }

  /**
   * Play audio with options
   */
  async play(audioBuffer, options = {}) {
    await this.resumeContext();

    const {
      volume = 1,
      channel = 'effects',
      playbackRate = this.playbackRate,
      loop = false,
      onEnd = null,
      onStart = null,
      onError = null
    } = options;

    // Stop current audio if playing
    this.stop();

    if (!this.audioContext) {
      this.initAudioContext();
    }

    try {
      this.currentSource = this.audioContext.createBufferSource();
      this.currentSource.buffer = audioBuffer;
      this.currentSource.playbackRate.value = playbackRate;
      this.currentSource.loop = loop;

      // Create gain node for volume control
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = this.getEffectiveVolume(volume, channel);

      // Connect nodes
      this.currentSource.connect(gainNode);
      gainNode.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);

      this.currentAudio = {
        source: this.currentSource,
        gainNode,
        audioBuffer,
        options,
        baseVolume: volume,
        channel,
      };

      this.isPlaying = true;
      this.isPaused = false;

      // Event handlers
      this.currentSource.onended = () => {
        this.isPlaying = false;
        if (onEnd) onEnd();
        this.processQueue();
      };

      if (onStart) onStart();

      this.currentSource.start(0);
      return true;
    } catch (error) {
      console.error('Play error:', error);
      if (onError) onError(error);
      return false;
    }
  }

  /**
   * Play text using TTS
   */
  async speak(text, options = {}) {
    const {
      rate = 0.9,
      pitch = 1.1,
      volume = 1,
      onEnd = null,
      onStart = null,
      onError = null,
      lang = resolveSpeechLang(),
      audioKey = null,
    } = options;

    if (!this.voiceEnabled) return false;

    // Bundled pronunciation audio fallback (e.g. letters/numbers).
    if (audioKey) {
      try {
        const { PronunciationAudioService } = await import('./PronunciationAudioService.js');
        const result = await PronunciationAudioService.playKey(audioKey, {
          lang, rate, pitch, volume: this.getEffectiveVolume(volume, 'voice'),
          fallbackText: text,
        });
        if (result?.ok) { onStart?.(); onEnd?.(); return true; }
      } catch { /* fall through to TTS */ }
    }

    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      if (onError) onError(new Error('Speech synthesis not supported'));
      return false;
    }

    const Utterance = window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance;
    if (!Utterance) {
      const error = new Error('Speech synthesis is not supported');
      if (onError) onError(error);
      return false;
    }

    this.stop();
    window.speechSynthesis.cancel();

    const utterance = new Utterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = this.getEffectiveVolume(volume, 'voice');
    utterance.lang = lang;

    // Try to find a kid-friendly voice in the target language.
    const voices = window.speechSynthesis.getVoices();
    const kidFriendlyVoice = voices.find(v =>
      v.lang?.toLowerCase().startsWith(String(lang || 'en').toLowerCase().split('-')[0].toLowerCase())
      && (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google UK English Female') || v.name.includes('Microsoft Zira'))
    ) || voices.find(v =>
      String(v?.lang || '').toLowerCase().startsWith('en') && (
        v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Google UK English Female') || v.name.includes('Microsoft Zira')
      )
    );
    if (kidFriendlyVoice) {
      utterance.voice = kidFriendlyVoice;
    }

    return new Promise((resolve) => {
      let settled = false;
      const finish = (success, error = null) => {
        if (settled) return;
        settled = true;
        if (this.currentUtterance === utterance) {
          this.currentUtterance = null;
          this.currentSpeechBaseVolume = 1;
          this.speechFinish = null;
          this.isPlaying = false;
          this.isPaused = false;
        }

        try {
          if (success) onEnd?.();
          else if (!isBenignSpeechError(error)) onError?.(error);
        } finally {
          resolve(success);
        }
      };

      this.currentUtterance = utterance;
      this.currentSpeechBaseVolume = volume;
      this.speechFinish = finish;
      utterance.onstart = () => {
        if (this.currentUtterance !== utterance) return;
        this.isPlaying = true;
        this.isPaused = false;
        onStart?.();
      };
      utterance.onend = () => finish(true);
      utterance.onerror = (error) => finish(false, error);

      try {
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        finish(false, error);
      }
    });
  }

  cancelSpeech() {
    if (!this.currentUtterance) return;

    const finish = this.speechFinish;
    this.currentUtterance = null;
    this.currentSpeechBaseVolume = 1;
    this.speechFinish = null;
    this.isPlaying = false;
    this.isPaused = false;
    window.speechSynthesis.cancel();
    finish?.(false, { error: 'canceled' });
  }

  /**
   * Pause current audio
   */
  pause() {
    if (this.currentUtterance) {
      window.speechSynthesis.pause();
      this.isPaused = true;
      this.isPlaying = false;
      return;
    }

    if (this.isPlaying && this.currentSource) {
      this.currentSource.stop();
      this.isPaused = true;
      this.isPlaying = false;
    }
  }

  /**
   * Resume paused audio
   */
  resume() {
    if (this.currentUtterance && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      this.isPaused = false;
      this.isPlaying = true;
      return;
    }

    if (this.isPaused && this.currentAudio) {
      // Recreate source from buffer
      const { audioBuffer, options } = this.currentAudio;
      this.play(audioBuffer, {
        ...options,
        onEnd: options.onEnd
      });
      this.isPaused = false;
    }
  }

  /**
   * Stop current audio
   */
  stop() {
    this.cancelSpeech();
    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch (error) {
        // Ignore errors on stop
      }
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.currentAudio = null;
    this.currentSource = null;
  }

  /**
   * Queue audio for sequential playback
   */
  queue(audioBuffer, options = {}) {
    this.audioQueue.push({ audioBuffer, options });
    if (!this.isPlaying) {
      this.processQueue();
    }
  }

  /**
   * Process audio queue
   */
  processQueue() {
    if (this.audioQueue.length === 0) return;

    const item = this.audioQueue.shift();
    this.play(item.audioBuffer, {
      ...item.options,
      onEnd: () => {
        this.processQueue();
        if (item.options.onEnd) item.options.onEnd();
      }
    });
  }

  /**
   * Clear audio queue
   */
  clearQueue() {
    this.audioQueue = [];
  }

  /**
   * Set volume (0-1)
   */
  setVolume(volume) {
    this.volume = clampVolume(volume);
    this.refreshCurrentAudioVolume();
    this.refreshCurrentSpeechVolume();
    this.notifySettingsListeners();
  }

  setMusicVolume(volume) {
    this.musicVolume = clampVolume(volume);
    this.notifySettingsListeners();
  }

  setEffectsVolume(volume) {
    this.effectsVolume = clampVolume(volume);
    this.refreshCurrentAudioVolume();
    this.notifySettingsListeners();
  }

  getEffectiveVolume(volume = 1, channel = 'effects') {
    const channelVolume = channel === 'music'
      ? this.musicVolume
      : channel === 'voice'
        ? this.voiceVolume
        : this.effectsVolume;
    return this.muted ? 0 : clampVolume(volume) * this.volume * channelVolume;
  }

  subscribeSettings(listener) {
    this.settingsListeners.add(listener);
    return () => this.settingsListeners.delete(listener);
  }

  notifySettingsListeners() {
    this.settingsListeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        console.warn('Audio settings listener failed:', error);
      }
    });
  }

  refreshCurrentAudioVolume() {
    if (this.currentAudio?.gainNode) {
      this.currentAudio.gainNode.gain.value = this.getEffectiveVolume(
        this.currentAudio.baseVolume,
        this.currentAudio.channel,
      );
    }
  }

  refreshCurrentSpeechVolume() {
    if (this.currentUtterance) {
      this.currentUtterance.volume = this.getEffectiveVolume(this.currentSpeechBaseVolume, 'voice');
    }
  }

  /**
   * Toggle mute
   */
  toggleMute() {
    return this.setMuted(!this.muted);
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.refreshCurrentAudioVolume();
    this.refreshCurrentSpeechVolume();
    this.notifySettingsListeners();
    return this.muted;
  }

  /**
   * Set playback rate (0.5 - 2.0)
   */
  setPlaybackRate(rate) {
    this.playbackRate = Math.max(0.5, Math.min(2, rate));
    if (this.currentSource) {
      this.currentSource.playbackRate.value = this.playbackRate;
    }
  }

  /** Enable or disable spoken prompts without muting effects and music. */
  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (!this.voiceEnabled) this.cancelSpeech();
    this.notifySettingsListeners();
    return this.voiceEnabled;
  }

  /** Voice prompts have their own volume, separate from master volume. */
  setVoiceVolume(volume) {
    this.voiceVolume = clampVolume(volume);
    this.refreshCurrentSpeechVolume();
    this.notifySettingsListeners();
    return this.voiceVolume;
  }

  /**
   * Get waveform data for visualization
   */
  getWaveformData() {
    if (!this.analyser) return null;
    this.analyser.getByteTimeDomainData(this.dataArray);
    return this.dataArray;
  }

  /**
   * Get frequency data for visualization
   */
  getFrequencyData() {
    if (!this.analyser) return null;
    this.analyser.getByteFrequencyData(this.dataArray);
    return this.dataArray;
  }

  /**
   * Preload audio for offline use
   */
  async preloadAudio(sources) {
    const promises = sources.map(async (source) => {
      try {
        const response = await fetch(source);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
        this.audioCache.set(source, audioBuffer);
        return { source, success: true };
      } catch (error) {
        console.warn(`Failed to preload ${source}:`, error);
        return { source, success: false };
      }
    });
    return Promise.all(promises);
  }

  /**
   * Get cache status
   */
  getCacheStatus() {
    return {
      size: this.audioCache.size,
      keys: Array.from(this.audioCache.keys())
    };
  }

  /**
   * Clear audio cache
   */
  clearCache() {
    this.audioCache.clear();
  }

  /**
   * Clean up resources
   */
  dispose() {
    this.stop();
    this.clearQueue();
    this.audioCache.clear();
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.eventListeners.clear();
    this.settingsListeners.clear();
  }
}

// Singleton instance
const audioService = new AudioService();
export default audioService;