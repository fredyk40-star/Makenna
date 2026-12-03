import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaPlay, FaPause, FaRedo, FaStar } from 'react-icons/fa';
import { getSongById } from '../../data/musicData';
import { useMusicProgress } from '../../hooks/useMusicProgress';
import { useChildAccount } from '../../context/useChildAccount';
import { voiceGuide } from '../../services/VoiceGuideService';

const KaraokePlayer = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const { childName } = useChildAccount();
  const { recordPlay, addTimeSpent, markCompleted, isCompleted } = useMusicProgress();

  const [song, setSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeLyricIndex, setActiveLyricIndex] = useState(-1);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);

  const startTimeRef = useRef(null);
  const hasTrackedPlayRef = useRef(false);
  const playbackStartedAtRef = useRef(null);

  const trackPlaybackStart = useCallback(() => {
    if (!hasTrackedPlayRef.current) {
      recordPlay(songId);
      hasTrackedPlayRef.current = true;
    }
    playbackStartedAtRef.current = Date.now();
  }, [recordPlay, songId]);

  const trackPlaybackStop = useCallback(() => {
    if (playbackStartedAtRef.current === null) return;
    const elapsedSeconds = Math.round((Date.now() - playbackStartedAtRef.current) / 1000);
    if (elapsedSeconds > 0) addTimeSpent(songId, elapsedSeconds);
    playbackStartedAtRef.current = null;
  }, [addTimeSpent, songId]);

  useEffect(() => {
    const found = getSongById(songId);
    if (found) {
      setSong(found);
      setDuration(found.duration || Math.max(30, (found.lyrics?.at(-1)?.timing || 0) + 4));

      if (childName) {
        voiceGuide.speak(`Hello ${childName}! Let's sing ${found.title} in karaoke mode!`);
      }
    } else {
      navigate('/music');
    }

    return () => {
      trackPlaybackStop();
      voiceGuide.cancel();
    };
  }, [songId, navigate, childName, trackPlaybackStop]);

  useEffect(() => {
    if (!isPlaying || !song?.lyrics) return undefined;
    const interval = setInterval(() => {
      const elapsed = Math.min(duration, ((Date.now() - startTimeRef.current) / 1000) * playbackSpeed);
      setCurrentTime(elapsed);

      const lyricIndex = song.lyrics.findIndex((line, index) => {
        const nextLine = song.lyrics[index + 1];
        return elapsed >= line.timing && (!nextLine || elapsed < nextLine.timing);
      });

      if (lyricIndex !== activeLyricIndex) {
        setActiveLyricIndex(lyricIndex);
        if (lyricIndex >= 0) {
          voiceGuide.speak(song.lyrics[lyricIndex].words, { rate: playbackSpeed * 0.8 });
        }
      }

      if (elapsed >= duration) {
        trackPlaybackStop();
        setIsPlaying(false);
        setHasReachedEnd(true);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [activeLyricIndex, duration, isPlaying, playbackSpeed, song, trackPlaybackStop]);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      voiceGuide.cancel();
      trackPlaybackStop();
      setIsPlaying(false);
    } else {
      const startAt = currentTime >= duration ? 0 : currentTime;
      setCurrentTime(startAt);
      setActiveLyricIndex(-1);
      setHasReachedEnd(false);
      startTimeRef.current = Date.now() - (startAt * 1000 / playbackSpeed);
      trackPlaybackStart();
      setIsPlaying(true);
    }
  }, [currentTime, duration, isPlaying, playbackSpeed, trackPlaybackStart, trackPlaybackStop]);

  const handleReplay = useCallback(() => {
    voiceGuide.cancel();
    setCurrentTime(0);
    setActiveLyricIndex(-1);
    setHasReachedEnd(false);
    startTimeRef.current = Date.now();
    trackPlaybackStop();
    trackPlaybackStart();
    setIsPlaying(true);
  }, [trackPlaybackStart, trackPlaybackStop]);

  const handleSongComplete = () => {
    if (!hasReachedEnd) return;
    markCompleted(songId);
    voiceGuide.speak(`Amazing! You completed ${song?.title}!`);
  };

  const handleSpeedChange = (speed) => {
    if (isPlaying) {
      trackPlaybackStop();
      trackPlaybackStart();
      startTimeRef.current = Date.now() - currentTime * 1000 / speed;
    }
    setPlaybackSpeed(speed);
  };

  const speedOptions = [0.7, 1, 1.3];

  if (!song) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600">
        <div className="text-white text-2xl">Loading karaoke...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/20 backdrop-blur-sm">
        <Link
          to={`/music/${songId}`}
          className="text-white hover:text-yellow-300 transition-colors p-2 rounded-xl"
          aria-label="Back to song"
        >
          <FaArrowLeft className="text-2xl" />
        </Link>
        <h1 className="font-baloo text-xl sm:text-2xl md:text-3xl font-bold text-white text-center flex-1 min-w-0 break-words">
          🎤 {song.title} - Karaoke Mode
        </h1>
        <div className="w-10"></div>
      </div>

      {/* Karaoke Display */}
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-4 pb-80 sm:pb-96">
        {/* Progress */}
        <div className="w-full max-w-2xl mb-6">
          <div className="flex justify-between text-white text-sm mb-2">
            <span>{Math.floor(currentTime)}s</span>
            <span>{duration}s</span>
          </div>
          <div className="h-2 bg-white/30 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-yellow-400"
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {/* Current Lyrics (Large, Centered) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLyricIndex}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.2, y: -20 }}
            className="text-center mb-8"
          >
            <div className="text-4xl md:text-6xl lg:text-8xl font-bold text-white drop-shadow-lg">
              {song.lyrics && song.lyrics[activeLyricIndex]?.words || '🎵'}
            </div>
            {song.lyrics && song.lyrics[activeLyricIndex]?.translation && (
              <div className="text-xl md:text-2xl text-yellow-200 mt-2">
                {song.lyrics[activeLyricIndex].translation}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Animated Musical Notes */}
        {isPlaying && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: '100%', x: `${Math.random() * 100}%`, opacity: 0 }}
                animate={{
                  y: '-100%',
                  opacity: [0, 1, 0],
                  rotate: [0, 360, 0]
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2
                }}
                className="absolute text-4xl text-yellow-300/50"
              >
                🎵
              </motion.div>
            ))}
          </div>
        )}

        {/* Bouncing Ball */}
        <div className="relative w-full max-w-2xl h-20 mb-8">
          <motion.div
            animate={{
              x: isPlaying ? ['0%', '100%', '0%'] : '50%',
              y: isPlaying ? [0, -80, 0] : 0
            }}
            transition={{
              duration: 2,
              repeat: isPlaying ? Infinity : 0,
              ease: 'easeInOut'
            }}
            className="absolute top-0 left-0 text-5xl"
          >
            🎤
          </motion.div>
        </div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-black/40 backdrop-blur-sm p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
        <div className="flex flex-col items-center gap-4">
          {/* Main Controls */}
          <div className="flex items-center gap-6">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePlayPause}
              className="rounded-full bg-white text-purple-600 p-6 shadow-lg"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <FaPause className="text-4xl" />
              ) : (
                <FaPlay className="text-4xl ml-2" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleReplay}
              className="rounded-full bg-white/20 text-white p-3 shadow-lg"
              aria-label="Replay"
            >
              <FaRedo className="text-2xl" />
            </motion.button>
          </div>

          {/* Speed Control */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-white text-sm">Speed:</span>
            {speedOptions.map(speed => (
              <button
                key={speed}
                onClick={() => handleSpeedChange(speed)}
                className={`px-4 py-2 rounded-lg font-medium ${
                  playbackSpeed === speed
                    ? 'bg-yellow-400 text-purple-800'
                    : 'bg-white/20 text-white'
                }`}
              >
                {speed === 0.7 ? 'Slow' : speed === 1 ? 'Normal' : 'Fast'}
              </button>
            ))}
          </div>

          <Link
            to={`/music/record/${songId}`}
            className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold shadow-lg"
          >
            Record My Voice
          </Link>

          {/* Complete Button */}
          {hasReachedEnd && !isCompleted(songId) && (
            <button
              onClick={handleSongComplete}
              className="px-6 py-3 bg-green-500 text-white rounded-xl font-bold shadow-lg flex items-center gap-2"
            >
              <FaStar /> I Finished Singing!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default KaraokePlayer;