import { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

import { FaArrowLeft, FaPlay, FaPause, FaStop, FaMicrophone, FaTrash } from 'react-icons/fa';
import { getSongById } from '../../data/musicData';
import { useMusicProgress } from '../../hooks/useMusicProgress';
import { voiceGuide } from '../../services/VoiceGuideService';
import { useChildAccount } from '../../context/useChildAccount';
import RecordingStore from '../../services/RecordingStore';
import { setPwaUpdateBlocked } from '../../pwa/register';

const UPDATE_BLOCKER = 'record-voice-recording';

const RecordVoice = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const { childId } = useChildAccount();
  const { saveRecording, clearRecording } = useMusicProgress();

  const [song, setSong] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const recordingRef = useRef(null);
  const audioRef = useRef(null);
  const recordingIntervalRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimeRef = useRef(0);
  const mountedRef = useRef(false);

  useEffect(() => {
    const found = getSongById(songId);
    if (!found) {
      navigate('/music', { replace: true });
      return undefined;
    }
    setSong(found);

    let active = true;
    mountedRef.current = true;
    const loadRecording = async () => {
      try {
        const url = await RecordingStore.getUrl(childId, songId);
        if (active && url) {
          recordingRef.current = url;
          setHasRecording(true);
        } else if (url) {
          URL.revokeObjectURL(url);
        } else if (active) {
          setHasRecording(false);
          clearRecording(songId);
        }
      } catch (error) {
        if (active) setErrorMessage(`Your saved recording could not be loaded: ${error.message}`);
      }
    };
    loadRecording();

    return () => {
      active = false;
      mountedRef.current = false;
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
      mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
      if (recordingRef.current) {
        URL.revokeObjectURL(recordingRef.current);
        recordingRef.current = null;
      }
      voiceGuide.cancel();
    };
  }, [songId, childId, navigate, clearRecording]);

  const startRecording = async () => {
    setErrorMessage('');
    if (!childId) {
      setErrorMessage('Choose a child profile before saving a voice recording.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder !== 'function') {
      setErrorMessage('Voice recording is not supported in this browser. Try a current browser on a secure connection.');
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
      const recorder = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data?.size) audioChunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (mountedRef.current) setErrorMessage('The microphone stopped unexpectedly. Please try recording again.');
      };
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || mimeType || 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        if (!audioBlob.size) {
          if (mountedRef.current) {
            setIsSaving(false);
            setErrorMessage('No audio was captured. Check the microphone and try again.');
          }
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;
          setPwaUpdateBlocked(UPDATE_BLOCKER, false);
          return;
        }
        try {
          const recordingId = await RecordingStore.save({ childId, songId, blob: audioBlob, mimeType: audioBlob.type, duration: recordingTimeRef.current });
          if (mountedRef.current) {
            if (recordingRef.current) URL.revokeObjectURL(recordingRef.current);
            recordingRef.current = URL.createObjectURL(audioBlob);
            setHasRecording(true);
            setIsSaving(false);
            saveRecording(songId, recordingId);
            voiceGuide.speak('Your recording is saved. You can listen to it anytime!');
          }
        } catch (saveError) {
          if (mountedRef.current) {
            setIsSaving(false);
            setErrorMessage(`Your recording could not be saved: ${saveError.message}`);
          }
        } finally {
          audioChunksRef.current = [];
          mediaRecorderRef.current = null;
          setPwaUpdateBlocked(UPDATE_BLOCKER, false);
        }
      };

      recorder.start();
      setPwaUpdateBlocked(UPDATE_BLOCKER, true);
      setIsRecording(true);
      setRecordingTime(0);
      recordingTimeRef.current = 0;
      audioRef.current?.pause();
      setIsPlaying(false);

      recordingIntervalRef.current = setInterval(() => {
        recordingTimeRef.current += 1;
        setRecordingTime(recordingTimeRef.current);
      }, 1000);

      voiceGuide.speak('Recording started! Sing beautifully!');
    } catch (error) {
      setPwaUpdateBlocked(UPDATE_BLOCKER, false);
      stream?.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setErrorMessage(`Microphone access is needed to record. ${error.message}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsSaving(true);
    }
    setIsRecording(false);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
      recordingIntervalRef.current = null;
    }
  };

  const playRecording = () => {
    if (recordingRef.current) {
      const audio = new Audio(recordingRef.current);
      audioRef.current?.pause();
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      audio.onerror = () => {
        setIsPlaying(false);
        setErrorMessage('The saved recording could not be played on this device.');
      };
      audio.play()
        .then(() => setIsPlaying(true))
        .catch(playError => {
          setIsPlaying(false);
          setErrorMessage(`Playback could not start: ${playError.message}`);
        });
    }
  };

  const stopPlayback = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const deleteRecording = async () => {
    try {
      await RecordingStore.delete(childId, songId);
      stopPlayback();
      if (recordingRef.current) URL.revokeObjectURL(recordingRef.current);
      recordingRef.current = null;
      setHasRecording(false);
      clearRecording(songId);
      setErrorMessage('');
      voiceGuide.speak('Recording deleted');
    } catch (deleteError) {
      setErrorMessage(`The recording could not be deleted: ${deleteError.message}`);
    }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 shadow-soft">
        <Link
          to={`/music/${songId}`}
          className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors p-2 rounded-xl"
          aria-label="Back to song"
        >
          <FaArrowLeft className="text-xl" />
        </Link>
        <div>
          <h1 className="font-baloo text-xl md:text-2xl font-bold text-gray-800 dark:text-white">
            {song.icon} {song.title} - My Recording
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Compare your voice with the song!
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6">
        {/* Original Song Lyrics Reference */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-soft">
          <h3 className="font-baloo text-lg font-bold text-gray-800 dark:text-white mb-3">
            Original Lyrics
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {song.lyrics && song.lyrics.map((line, index) => (
              <div key={index} className="text-gray-600 dark:text-gray-300">
                {line.words}
                {line.translation && (
                  <span className="text-xs text-gray-400 ml-2">({line.translation})</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recording Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">
              <FaMicrophone className={isRecording ? 'text-red-500 animate-pulse' : 'text-purple-500'} />
            </div>

            <h3 className="font-baloo text-xl font-bold text-gray-800 dark:text-white mb-2">
              {isRecording ? 'Recording...' : hasRecording ? 'Your Recording' : 'No Recording Yet'}
            </h3>

            {isRecording && (
              <div className="text-3xl font-bold text-red-500 mb-4">
                {recordingTime}s
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isSaving}
              className={`min-h-[48px] px-6 py-3 rounded-xl font-bold text-white flex items-center gap-3 disabled:opacity-60 ${
                isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'
              }`}
            >
              {isRecording ? <FaStop /> : <FaMicrophone />}
              {isRecording ? 'Stop Recording' : hasRecording ? 'Record Again' : 'Record Song'}
            </button>
            {hasRecording && (
              <>
                <button
                  onClick={isPlaying ? stopPlayback : playRecording}
                  className="min-h-[48px] px-6 py-3 rounded-xl font-bold bg-green-600 text-white hover:bg-green-700 flex items-center gap-2"
                >
                  {isPlaying ? <FaPause /> : <FaPlay />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={deleteRecording}
                  className="min-h-[48px] px-6 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
                >
                  <FaTrash /> Delete
                </button>
              </>
            )}
          </div>
          {isSaving && <p className="mt-4 text-sm text-gray-600 dark:text-gray-300" role="status">Saving your recording…</p>}
          {errorMessage && <p className="mt-4 text-sm text-red-700 dark:text-red-200" role="alert">{errorMessage}</p>}

          {/* Instructions */}
          {!hasRecording && !isRecording && (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              Tap the button and sing along with the lyrics above!
            </p>
          )}
        </div>

        {/* Tips for Better Recording */}
        <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl p-4 shadow-soft">
          <h4 className="font-semibold text-gray-800 dark:text-white mb-2">
            🎤 Singing Tips
          </h4>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
            <li>• Sing loudly and clearly</li>
            <li>• Try to match the rhythm</li>
            <li>• Practice makes perfect!</li>
            <li>• Have fun and be creative!</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RecordVoice;