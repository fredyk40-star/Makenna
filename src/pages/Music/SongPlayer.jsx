import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaPlay, FaPause, FaRedo, FaStop, FaVolumeUp, FaVolumeMute, FaStar, FaRegStar, FaMicrophone, FaExpand, FaCompress, FaTachometerAlt, FaHeart, FaMusic } from 'react-icons/fa';
import { getSongById } from '../../data/musicData';
import { useMusicProgress } from '../../hooks/useMusicProgress';
import { useChildAccount } from '../../context/useChildAccount';
import { voiceGuide } from '../../services/VoiceGuideService';
import audioService from '../../services/AudioService';
import { GamificationService } from '../../services/GamificationService';
import { announceToScreenReader } from '../../utils/accessibility';
import RecordingStore from '../../services/RecordingStore';
import { setPwaUpdateBlocked } from '../../pwa/register';

const UPDATE_BLOCKER = 'song-player-recording';

const SongPlayer = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const { childName, childId } = useChildAccount();
  const { recordPlay, markCompleted, addTimeSpent, toggleFavorite, isFavorited, progress, saveRecording } = useMusicProgress();

  const [song, setSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [volume, setVolumeState] = useState(0.7); // Child-safe default volume
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeLyricIndex, setActiveLyricIndex] = useState(-1);
  const [showRecording, setShowRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [showVocabulary, setShowVocabulary] = useState(false);
  const [recordingError, setRecordingError] = useState('');
  const [playbackError, setPlaybackError] = useState('');
  const [audioFailed, setAudioFailed] = useState(false);

  const audioRef = useRef(null);
  const recordingIntervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const isPlayingRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingUrlRef = useRef(null);
  const recordingTimeRef = useRef(0);
  const mountedRef = useRef(false);
  const hasTrackedPlayRef = useRef(false);
  const playbackStartedAtRef = useRef(null);
  const lyricTimeoutsRef = useRef([]);

  const setPlaying = useCallback((value) => {
    isPlayingRef.current = value;
    setIsPlaying(value);
  }, []);

  const trackPlaybackStart = useCallback(() => {
    if (!hasTrackedPlayRef.current) {
      recordPlay(songId);
      hasTrackedPlayRef.current = true;
    }
    if (playbackStartedAtRef.current === null) {
      playbackStartedAtRef.current = Date.now();
    }
  }, [recordPlay, songId]);

  const trackPlaybackStop = useCallback(() => {
    if (playbackStartedAtRef.current === null) return;
    const elapsedSeconds = Math.round((Date.now() - playbackStartedAtRef.current) / 1000);
    if (elapsedSeconds > 0) addTimeSpent(songId, elapsedSeconds);
    playbackStartedAtRef.current = null;
  }, [addTimeSpent, songId]);

  const handleComplete = useCallback(() => {
    markCompleted(songId);
    announceToScreenReader(`Song completed! Great job singing ${song?.title}!`);
  }, [songId, song?.title, markCompleted]);

  useEffect(() => {
    hasTrackedPlayRef.current = false;
  }, [songId]);

  useEffect(() => {
    mountedRef.current = true;
    const found = getSongById(songId);
    if (found) {
      setSong(found);
      setDuration(found.duration || 30);
      setAudioFailed(false);
      setPlaybackError('');

      // Voice guidance
      if (childName) {
        voiceGuide.speak(`Hello ${childName}! Let's sing ${found.title} together!`);
      }
    } else {
      navigate('/music');
    }

    // Restore persisted recording from IndexedDB (child-scoped)
    let mounted = true;
    const loadRecording = async () => {
      if (!childId) {
        setHasRecorded(false);
        return;
      }
      try {
        const url = await RecordingStore.getUrl(childId, songId);
        if (mounted && url) {
          if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
          recordingUrlRef.current = url;
          setHasRecorded(true);
        } else if (mounted) {
          setHasRecorded(false);
        } else if (url) {
          URL.revokeObjectURL(url);
        }
      } catch (e) {
        if (mounted) {
          setHasRecorded(false);
          console.warn('Could not load the saved song recording:', e);
        }
      }
    };
    loadRecording();

    return () => {
      mountedRef.current = false;
      mounted = false;
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      lyricTimeoutsRef.current.forEach(clearTimeout);
      lyricTimeoutsRef.current = [];
      voiceGuide.cancel();
      trackPlaybackStop();
      if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
      mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
      if (recordingUrlRef.current) {
        URL.revokeObjectURL(recordingUrlRef.current);
        recordingUrlRef.current = null;
      }
    };
  }, [songId, navigate, childName, childId, trackPlaybackStop]);

  // Keep lyric highlighting in sync with either real audio or the spoken fallback.
  useEffect(() => {
    if (!isPlaying || !song?.lyrics) return;

    if (song.audioUrl && !audioFailed) {
      const audio = audioRef.current;
      if (!audio) return;

      const syncLyrics = () => {
        const seconds = audio.currentTime;
        setCurrentTime(seconds);
        const lyricIndex = song.lyrics.findIndex((line, i) => {
          const nextLine = song.lyrics[i + 1];
          return seconds >= line.timing && (!nextLine || seconds < nextLine.timing);
        });
        if (lyricIndex !== activeLyricIndex) setActiveLyricIndex(lyricIndex);
      };

      audio.addEventListener('timeupdate', syncLyrics);
      syncLyrics();
      return () => audio.removeEventListener('timeupdate', syncLyrics);
    }

    const interval = setInterval(() => {
      const time = Date.now() - (startTimeRef.current || Date.now());
      const seconds = time / 1000 * playbackSpeed;
      setCurrentTime(seconds);

      const lyricIndex = song.lyrics.findIndex((line, i) => {
        const nextLine = song.lyrics[i + 1];
        return seconds >= line.timing && (!nextLine || seconds < nextLine.timing);
      });

      if (lyricIndex !== activeLyricIndex) {
        setActiveLyricIndex(lyricIndex);
      }
      if (seconds >= duration) {
        lyricTimeoutsRef.current.forEach(clearTimeout);
        lyricTimeoutsRef.current = [];
        voiceGuide.cancel();
        trackPlaybackStop();
        setPlaying(false);
        handleComplete();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, song, audioFailed, activeLyricIndex, playbackSpeed, duration, setPlaying, trackPlaybackStop, handleComplete]);

  useEffect(() => {
    if (!song?.audioUrl || !audioRef.current) return;
    const audio = audioRef.current;

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onEnded = () => {
      trackPlaybackStop();
      setPlaying(false);
      handleComplete();
    };
    const onError = () => {
      trackPlaybackStop();
      setAudioFailed(true);
      setPlaybackError('The music track could not be loaded. Spoken lyrics are ready instead.');
      setPlaying(false);
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
    };
  }, [song?.audioUrl, song?.duration, handleComplete, setPlaying, trackPlaybackStop]);

  useEffect(() => {
    const updateVolume = () => {
      if (audioRef.current) {
        audioRef.current.volume = isMuted ? 0 : audioService.getEffectiveVolume(volume, 'music');
      }
    };
    updateVolume();
    return audioService.subscribeSettings(updateVolume);
  }, [isMuted, volume]);

  const handlePlayPause = useCallback(() => {
    if (song?.audioUrl && !audioFailed && audioRef.current) {
      const audio = audioRef.current;
      if (isPlaying) {
        audio.pause();
        trackPlaybackStop();
        setPlaying(false);
      } else {
        audio.playbackRate = playbackSpeed;
        audio.volume = isMuted ? 0 : audioService.getEffectiveVolume(volume, 'music');
        audio.play()
          .then(() => {
            trackPlaybackStart();
            setPlaying(true);
          })
          .catch(() => {
            setAudioFailed(true);
            setPlaybackError('The music track could not be played. Spoken lyrics are ready instead.');
            setPlaying(false);
          });
      }
      return;
    }

    if (song) {
      if (isPlaying) {
        lyricTimeoutsRef.current.forEach(clearTimeout);
        lyricTimeoutsRef.current = [];
        voiceGuide.cancel();
        trackPlaybackStop();
        setPlaying(false);
      } else {
        startTimeRef.current = Date.now() - currentTime * 1000 / playbackSpeed;
        trackPlaybackStart();
        setPlaying(true);
        voiceGuide.speak(song.title, { rate: playbackSpeed * 0.9 });
        song.lyrics?.filter(line => line.timing >= currentTime).forEach(line => {
          lyricTimeoutsRef.current.push(setTimeout(() => {
            if (isPlayingRef.current) voiceGuide.speak(line.words, { rate: playbackSpeed * 0.9 });
          }, Math.max(0, line.timing - currentTime) * 1000 / playbackSpeed));
        });
      }
    }
  }, [song, audioFailed, isPlaying, playbackSpeed, volume, isMuted, currentTime, setPlaying, trackPlaybackStart, trackPlaybackStop]);

  const handleReplay = useCallback(() => {
    if (song?.audioUrl && !audioFailed && audioRef.current) {
      const audio = audioRef.current;
      audio.pause();
      audio.currentTime = 0;
      audio.playbackRate = playbackSpeed;
      audio.volume = isMuted ? 0 : audioService.getEffectiveVolume(volume, 'music');
      trackPlaybackStop();
      audio.play().then(() => {
        trackPlaybackStart();
        setPlaying(true);
      }).catch(() => {
        setAudioFailed(true);
        setPlaybackError('The music track could not be played. Spoken lyrics are ready instead.');
        setPlaying(false);
      });
      setCurrentTime(0);
      setActiveLyricIndex(-1);
      return;
    }

    lyricTimeoutsRef.current.forEach(clearTimeout);
    lyricTimeoutsRef.current = [];
    voiceGuide.cancel();
    trackPlaybackStop();
    setPlaying(false);
    setCurrentTime(0);
    setActiveLyricIndex(-1);
    startTimeRef.current = Date.now();
    trackPlaybackStart();
    setPlaying(true);
    if (song) {
      voiceGuide.speak(song.title, { rate: playbackSpeed * 0.9 });
      song.lyrics?.forEach(line => {
        lyricTimeoutsRef.current.push(setTimeout(() => {
          if (isPlayingRef.current) voiceGuide.speak(line.words, { rate: playbackSpeed * 0.9 });
        }, line.timing * 1000 / playbackSpeed));
      });
    }
  }, [song, audioFailed, playbackSpeed, volume, isMuted, setPlaying, trackPlaybackStart, trackPlaybackStop]);

  const handleStop = useCallback(() => {
    if (song?.audioUrl && !audioFailed && audioRef.current) {
      const audio = audioRef.current;
      audio.pause();
      audio.currentTime = 0;
    }
    lyricTimeoutsRef.current.forEach(clearTimeout);
    lyricTimeoutsRef.current = [];
    voiceGuide.cancel();
    trackPlaybackStop();
    setPlaying(false);
    setCurrentTime(0);
    setActiveLyricIndex(-1);
  }, [song?.audioUrl, audioFailed, setPlaying, trackPlaybackStop]);

  const handleVolumeChange = (e) => {
    const newVolume = Math.max(0, Math.min(0.7, parseFloat(e.target.value))); // Max 0.7 for child safety
    setVolumeState(newVolume);
    setIsMuted(newVolume === 0);
    if (audioRef.current) {
      audioRef.current.muted = newVolume === 0;
      audioRef.current.volume = audioService.getEffectiveVolume(newVolume, 'music');
    }
  };

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) audioRef.current.playbackRate = speed;
  };

  const handleToggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    setVolumeState(newMuted ? 0 : 0.7);
    if (audioRef.current) {
      audioRef.current.muted = newMuted;
      audioRef.current.volume = audioService.getEffectiveVolume(newMuted ? 0 : 0.7, 'music');
    }
  };

  const startRecording = async () => {
    setRecordingError('');
    if (!childId) {
      setRecordingError('Choose a child profile before recording.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
      setRecordingError('Voice recording is not supported in this browser. Try a current browser on a secure connection.');
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const supportedTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mimeType = supportedTypes.find(type => window.MediaRecorder.isTypeSupported?.(type));
      mediaRecorderRef.current = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data?.size) audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const recorder = mediaRecorderRef.current;
        const blob = new Blob(audioChunksRef.current, { type: recorder?.mimeType || mimeType || 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        if (!blob.size) {
          if (mountedRef.current) setRecordingError('No audio was captured. Check the microphone and try again.');
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;
          setPwaUpdateBlocked(UPDATE_BLOCKER, false);
          return;
        }
        try {
          const recordingId = await RecordingStore.save({ childId, songId, blob, mimeType: blob.type, duration: recordingTimeRef.current });
          GamificationService.addXP(childId, 15, 'Recorded singing');
          if (!mountedRef.current) return;
          if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
          recordingUrlRef.current = URL.createObjectURL(blob);
          setHasRecorded(true);
          saveRecording(songId, recordingId);
        } catch (err) {
          console.error('Failed to save song recording:', err);
          if (mountedRef.current) setRecordingError(`Your recording could not be saved: ${err.message}`);
        } finally {
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;
          setPwaUpdateBlocked(UPDATE_BLOCKER, false);
          if (mountedRef.current) setShowRecording(false);
        }
        if (mountedRef.current) voiceGuide.speak('Great recording! You can listen to it again anytime.');
      };

      mediaRecorderRef.current.start();
      setPwaUpdateBlocked(UPDATE_BLOCKER, true);
      setShowRecording(true);
      setRecordingTime(0);
      recordingTimeRef.current = 0;

      recordingIntervalRef.current = setInterval(() => {
        recordingTimeRef.current += 1;
        setRecordingTime(recordingTimeRef.current);
      }, 1000);

      voiceGuide.speak('Recording started! Sing beautifully!');
    } catch (error) {
      setPwaUpdateBlocked(UPDATE_BLOCKER, false);
      stream?.getTracks().forEach(track => track.stop());
      setShowRecording(false);
      setRecordingError(`Microphone access is needed to record. ${error.message}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setShowRecording(false);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  };

  const speedOptions = [
    { value: 0.7, label: 'Slow' },
    { value: 1, label: 'Normal' },
    { value: 1.3, label: 'Fast' }
  ];

  if (!song) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🎵</div>
          <p className="text-gray-600 dark:text-gray-300">Loading song...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isFullScreen ? 'bg-gradient-to-br from-purple-100 to-blue-100' : 'bg-gray-50 dark:bg-gray-900'}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 shadow-soft">
        <div className="flex items-center gap-3">
          <Link
            to="/music"
            className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Back to Music Library"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <div>
            <h1 className="font-baloo text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
              {song.icon} {song.title}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {song.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(songId)}
            className={`p-2 rounded-full transition-colors ${
              isFavorited(songId)
                ? 'text-pink-500 bg-pink-100 dark:bg-pink-900/30'
                : 'text-gray-400 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            aria-label={isFavorited(songId) ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorited(songId) ? <FaHeart className="text-xl" /> : <FaRegStar className="text-xl" />}
          </button>

          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label={isFullScreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullScreen ? <FaCompress className="text-xl" /> : <FaExpand className="text-xl" />}
          </button>
        </div>
      </div>

      {song?.audioUrl && (
    <audio ref={audioRef} src={song.audioUrl} preload="none" className="hidden">
      <track kind="captions" />
    </audio>
  )}

  {/* Main Content */}
      <div className={`p-4 ${isFullScreen ? 'pb-20' : ''}`}>
    {playbackError && (
      <p role="status" className="mb-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
        {playbackError}
      </p>
    )}

        {/* Karaoke Lyrics Display */}
        <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 mb-4 ${isFullScreen ? 'min-h-[60vh]' : ''}`}>
          <div className="text-center mb-4">
            <h2 className="font-baloo text-lg font-semibold text-gray-800 dark:text-white mb-2">
              Lyrics
            </h2>
            <div className="h-12 flex items-center justify-center">
              <AnimatePresence>
                {activeLyricIndex >= 0 && song.lyrics && song.lyrics[activeLyricIndex] && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="text-2xl md:text-3xl font-bold text-primary"
                  >
                    {song.lyrics[activeLyricIndex].words}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bouncing Ball Animation */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{
                y: isPlaying ? [0, -50, 0] : 0,
                scale: isPlaying ? [1, 1.2, 1] : 1
              }}
              transition={{
                duration: 2,
                repeat: isPlaying ? Infinity : 0,
                ease: 'easeInOut'
              }}
              className="text-4xl"
            >
              🎵
            </motion.div>
          </div>

          {/* Full Lyrics List */}
          <div className="max-h-64 overflow-y-auto">
            {song.lyrics && song.lyrics.map((line, index) => (
              <div
                key={index}
                className={`py-2 px-4 rounded-lg mb-1 transition-all duration-300 ${
                  index === activeLyricIndex
                    ? 'bg-primary/20 text-primary font-bold scale-105'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                {line.words}
                {line.translation && (
                  <span className="text-xs text-gray-400 ml-2">
                    ({line.translation})
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        {!isFullScreen && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-4 mb-4">
            <div className="flex items-center justify-center gap-4 mb-4">
              {/* Play/Pause Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handlePlayPause}
                className="rounded-full bg-primary text-white p-4 hover:bg-primary-dark transition-colors"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <FaPause className="text-2xl" /> : <FaPlay className="text-2xl ml-1" />}
              </motion.button>

              {/* Replay Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleReplay}
                className="rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 p-3 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                aria-label="Replay"
              >
                <FaRedo className="text-xl" />
              </motion.button>

              {/* Stop Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleStop}
                className="rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 p-3 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                aria-label="Stop"
              >
                <FaStop className="text-xl" />
              </motion.button>
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-gray-500">{Math.floor(currentTime)}s</span>
              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
              <span className="text-xs text-gray-500">{duration}s</span>
            </div>

            {/* Speed Control */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <FaTachometerAlt className="text-gray-400" />
              <span className="text-sm text-gray-600 dark:text-gray-300 mr-2">Speed:</span>
              {speedOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => handleSpeedChange(option.value)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                    playbackSpeed === option.value
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Volume Control (Child-safe max: 70%) */}
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={handleToggleMute}
                className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
              </button>
              <input
                type="range"
                min="0"
                max="0.7"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-32"
                aria-label="Volume (max 70% for child safety)"
              />
              <span className="text-xs text-gray-500">Max 70%</span>
            </div>
          </div>
        )}

        {/* Recording Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-baloo text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
              <FaMicrophone /> Record Your Voice
            </h3>
            {hasRecorded && (
              <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-2 py-1 rounded-full">
                Recording saved!
              </span>
            )}
          </div>

          {recordingError && (
            <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">
              {recordingError}
            </p>
          )}

          {!showRecording ? (
            <button
              onClick={startRecording}
              className="w-full py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
            >
              <FaMicrophone /> Start Recording
            </button>
          ) : (
            <div className="space-y-3">
              <div className="text-center">
                <span className="text-3xl font-bold text-red-500">{recordingTime}s</span>
                <p className="text-sm text-gray-500">Recording...</p>
              </div>
              <button
                onClick={stopRecording}
                className="w-full py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <FaStop /> Stop Recording
              </button>
            </div>
          )}

          {hasRecorded && (
            <Link
              to={`/music/record/${songId}`}
              className="mt-3 w-full py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
            >
              <FaPlay /> Play my recording
            </Link>
          )}
        </div>

        {/* Vocabulary from Song */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-baloo text-lg font-semibold text-gray-800 dark:text-white">
              📚 Learn Words
            </h3>
            <button
              onClick={() => setShowVocabulary(!showVocabulary)}
              className="text-primary text-sm font-medium"
            >
              {showVocabulary ? 'Hide' : 'Show'}
            </button>
          </div>

          <AnimatePresence>
            {showVocabulary && song.vocabWords && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-2"
              >
                {song.vocabWords.map((word, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium"
                  >
                    {word}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Complete Button */}
        {!progress.completed.includes(songId) && (
          <button
            onClick={handleComplete}
            className="w-full py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
          >
            <FaStar /> Mark Song Learned
          </button>
        )}

        {/* Karaoke Mode Button */}
        <Link
          to={`/music/karaoke/${songId}`}
          className="mt-3 w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
        >
          <FaMusic /> Full Karaoke Mode
        </Link>
      </div>
    </div>
  );
};

export default SongPlayer;