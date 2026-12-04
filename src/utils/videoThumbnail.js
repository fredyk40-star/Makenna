const FRAME_WIDTH = 320;
const FRAME_HEIGHT = 180;
const MEDIA_EVENT_TIMEOUT_MS = 15_000;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const waitForVideoEvent = (video, eventName) => new Promise((resolve, reject) => {
  const finish = (error) => {
    clearTimeout(timeoutId);
    video.removeEventListener(eventName, onReady);
    video.removeEventListener('error', onError);
    if (error) reject(error);
    else resolve();
  };
  const onReady = () => finish();
  const onError = () => finish(new Error('The selected video could not be decoded.'));
  const timeoutId = setTimeout(
    () => finish(new Error('The selected video took too long to decode.')),
    MEDIA_EVENT_TIMEOUT_MS,
  );
  video.addEventListener(eventName, onReady, { once: true });
  video.addEventListener('error', onError, { once: true });
});

const captureVideoThumbnail = async (source, cleanup = () => {}) => {
  let video;
  try {
    video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const metadataReady = waitForVideoEvent(video, 'loadedmetadata');
    video.src = source;
    video.load();
    await metadataReady;

    if (Number.isFinite(video.duration) && video.duration > 0) {
      const frameTime = Math.min(video.duration * 0.1, 1);
      if (frameTime > 0) {
        const frameReady = waitForVideoEvent(video, 'seeked');
        video.currentTime = frameTime;
        await frameReady;
      }
    }
    if (video.readyState < 2) await waitForVideoEvent(video, 'loadeddata');
    if (!video.videoWidth || !video.videoHeight) {
      throw new Error('The selected video has no readable frame.');
    }

    const canvas = document.createElement('canvas');
    canvas.width = FRAME_WIDTH;
    canvas.height = FRAME_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('A thumbnail image could not be created.');

    const scale = Math.max(FRAME_WIDTH / video.videoWidth, FRAME_HEIGHT / video.videoHeight);
    const sourceWidth = FRAME_WIDTH / scale;
    const sourceHeight = FRAME_HEIGHT / scale;
    context.drawImage(
      video,
      (video.videoWidth - sourceWidth) / 2,
      (video.videoHeight - sourceHeight) / 2,
      sourceWidth,
      sourceHeight,
      0,
      0,
      FRAME_WIDTH,
      FRAME_HEIGHT,
    );

    const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    const prefix = 'data:image/jpeg;base64,';
    if (!dataUrl.startsWith(prefix) || !dataUrl.slice(prefix.length)) {
      throw new Error('A thumbnail image could not be created.');
    }
    return dataUrl.slice(prefix.length);
  } finally {
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    cleanup();
  }
};

export const createVideoThumbnail = (file) => {
  if (!file || typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('Automatic thumbnails are not available in this browser.');
  }

  const objectUrl = URL.createObjectURL(file);
  return captureVideoThumbnail(objectUrl, () => URL.revokeObjectURL(objectUrl));
};

export const createVideoThumbnailFromUrl = (value) => {
  if (typeof value !== 'string' || typeof window === 'undefined') {
    throw new Error('The uploaded video preview is unavailable.');
  }
  let url;
  try {
    url = new URL(value, window.location.origin);
  } catch {
    throw new Error('The uploaded video URL is invalid.');
  }
  const id = url.searchParams.get('id');
  if (url.origin !== window.location.origin
    || url.username
    || url.password
    || url.pathname !== '/api/learning-video-media'
    || !UUID_PATTERN.test(id || '')
    || [...url.searchParams.keys()].length !== 1) {
    throw new Error('Only uploaded videos can have a thumbnail generated this way.');
  }
  return captureVideoThumbnail(url.toString());
};

export default createVideoThumbnail;
