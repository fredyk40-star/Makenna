import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaPlay, FaSearch, FaTimes, FaVideo } from 'react-icons/fa';
import { LearningVideoService } from '../../services/LearningVideoService';
import { NotificationBellService } from '../../services/NotificationBellService';
import { StorageService } from '../../services/StorageService';
import { useChildAccount } from '../../context/useChildAccount';
import { getVideoPlayback, getVideoThumbnail } from '../../utils/videoPlayback';

const CATEGORIES = ['All', 'Alphabet', 'Reading', 'Numbers', 'Maths', 'Shapes', 'Colours', 'Science', 'Ghana', 'General'];
const LAST_VIDEO_CHECK_PREFIX = 'makenna_video_notification_check_v1_';

const VideoCard = ({ video, isNew, onClick }) => {
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const thumbnailUrl = getVideoThumbnail(video.videoUrl, video.thumbnailUrl);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      disabled={!getVideoPlayback(video.videoUrl)}
      className="group overflow-hidden rounded-2xl bg-white text-left shadow-soft transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed dark:bg-gray-800"
      aria-label={`Watch ${video.title}${isNew ? ', new video' : ''}`}
    >
      <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-400 text-white">
        {!thumbnailFailed && thumbnailUrl && (
          <img
            src={thumbnailUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            onError={() => setThumbnailFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {(!thumbnailUrl || thumbnailFailed) && (
          <FaVideo className="absolute left-4 top-4 text-2xl opacity-60" aria-hidden="true" />
        )}
        <span className="z-10 flex h-14 w-14 items-center justify-center rounded-full bg-black/40 text-2xl text-white shadow transition-transform group-hover:scale-110" aria-hidden="true">
          <FaPlay />
        </span>
        {isNew && <span className="absolute right-3 top-3 z-10 rounded-full bg-yellow-300 px-3 py-1 text-xs font-bold text-indigo-950">NEW</span>}
      </div>
      <div className="p-4">
        <span className="text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-300">{video.category}</span>
        <h2 className="mt-1 font-baloo text-lg font-bold text-gray-800 dark:text-white">{video.title}</h2>
        {video.description && <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{video.description}</p>}
      </div>
    </motion.button>
  );
};

const VideoLibrary = () => {
  const { activeChild } = useChildAccount();
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const closeButtonRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadVideos = async () => {
      setLoading(true);
      setError('');
      try {
        const publishedVideos = await LearningVideoService.getPublishedVideos();
        if (!active) return;
        setVideos(publishedVideos);

        const childId = activeChild?.childId;
        if (childId) {
          const lastCheckKey = `${LAST_VIDEO_CHECK_PREFIX}${childId}`;
          const lastCheck = StorageService.get(lastCheckKey);
          if (lastCheck) {
            const lastCheckTime = Date.parse(lastCheck);
            publishedVideos
              .filter(video => Number.isFinite(Date.parse(video.createdAt)) && Date.parse(video.createdAt) > lastCheckTime)
              .forEach(video => NotificationBellService.addNotification(childId, {
                id: `new_video_${video.id}`,
                type: 'video',
                title: 'A new learning video!',
                message: `${video.title} is ready to watch.`,
                icon: '🎬',
              }));
          }
          StorageService.set(lastCheckKey, new Date().toISOString());
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Videos could not be loaded. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadVideos();
    return () => { active = false; };
  }, [activeChild?.childId]);

  useEffect(() => {
    if (!selectedVideo) return undefined;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = event => {
      if (event.key === 'Escape') setSelectedVideo(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [selectedVideo]);

  const filteredVideos = useMemo(() => {
    const search = query.trim().toLowerCase();
    return videos.filter(video => {
      const matchesCategory = category === 'All' || video.category === category;
      const matchesSearch = !search
        || video.title.toLowerCase().includes(search)
        || video.description.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query, videos]);

  const openVideo = video => {
    if (getVideoPlayback(video.videoUrl)) setSelectedVideo(video);
  };

  const playback = selectedVideo ? getVideoPlayback(selectedVideo.videoUrl) : null;

  return (
    <section className="space-y-6 pb-8" aria-labelledby="video-library-title">
      <header className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-500 p-5 text-white shadow-soft sm:p-7">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl" aria-hidden="true">
            <FaVideo />
          </span>
          <div>
            <h1 id="video-library-title" className="font-baloo text-2xl font-bold sm:text-3xl">Watch &amp; Learn</h1>
            <p className="mt-1 text-white/90">Choose a video to learn together. Ask your grown-up to help you pick one.</p>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search videos</span>
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search videos..."
            className="min-h-[44px] w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
        </label>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide" role="group" aria-label="Filter videos by subject">
        {CATEGORIES.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`min-h-[44px] shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              category === item
                ? 'bg-primary text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <p className="py-8 text-center text-gray-500" role="status">Finding videos for you…</p>}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-200" role="alert">
          {error}
        </div>
      )}
      {!loading && !error && filteredVideos.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center shadow-soft dark:bg-gray-800">
          <FaVideo className="mx-auto mb-3 text-3xl text-violet-400" aria-hidden="true" />
          <p className="font-semibold text-gray-800 dark:text-white">
            {videos.length ? 'No videos match that search yet.' : 'New videos are on their way!'}
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {videos.length ? 'Try another word or subject.' : 'Check back soon for something fun to learn.'}
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredVideos.map(video => {
          const isNew = Date.now() - Date.parse(video.createdAt) < 7 * 24 * 60 * 60 * 1000;
          return (
            <VideoCard
              key={video.id}
              video={video}
              isNew={isNew}
              onClick={() => openVideo(video)}
            />
          );
        })}
      </div>

      <AnimatePresence>
        {selectedVideo && playback && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={event => {
              if (event.target === event.currentTarget) setSelectedVideo(null);
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="video-modal-title"
              className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
            >
              <div className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-violet-600 dark:text-violet-300">{selectedVideo.category}</p>
                  <h2 id="video-modal-title" className="truncate font-baloo text-xl font-bold text-gray-800 dark:text-white">{selectedVideo.title}</h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
                  aria-label="Close video"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                {playback.type === 'file' ? (
                  /* eslint-disable-next-line jsx-a11y/media-has-caption -- Only real supplied captions are rendered; empty tracks are not fabricated. */
                  <video key={playback.src} className="h-full w-full" src={playback.src} controls playsInline preload="metadata">
                    {selectedVideo.captionsUrl && (
                      <track kind="captions" src={selectedVideo.captionsUrl} srcLang="en" label="English captions" default />
                    )}
                    Your browser does not support video playback.
                  </video>
                ) : (
                  <iframe
                    key={playback.src}
                    className="h-full w-full"
                    src={playback.src}
                    title={selectedVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                )}
              </div>
              {playback.type === 'file' && !selectedVideo.captionsUrl && (
                <p className="px-4 pt-3 text-xs text-gray-500 dark:text-gray-400">Captions are not available for this video.</p>
              )}
              {selectedVideo.description && (
                <p className="max-h-24 overflow-y-auto p-4 text-sm text-gray-600 dark:text-gray-300">{selectedVideo.description}</p>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default VideoLibrary;
