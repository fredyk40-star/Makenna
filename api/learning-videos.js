import { randomUUID } from 'node:crypto';
import { requireTiDBVideoStore } from './_lib/video-store.js';
import { requireStore } from './_lib/store.js';
import { verifySessionToken } from './_lib/developer-auth.js';
import { HttpError, json, readBody, requirePost, withErrors } from './_lib/http.js';
import { isWebPushConfigured, sendPushToAudience } from './_lib/web-push.js';
import { serveLearningVideoMedia, serveLearningVideoThumbnail } from './_lib/learning-video-assets.js';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MAX_THUMBNAIL_BYTES = 128 * 1024;
const CHUNK_BYTES = 1024 * 1024;
const MIME_TYPES = new Set(['video/mp4', 'video/webm']);
const CATEGORIES = new Set([
  'Alphabet', 'Reading', 'Numbers', 'Maths', 'Shapes', 'Colours', 'Science', 'Ghana', 'General',
]);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const requireDeveloper = (body) => {
  if (!verifySessionToken(body.developerToken)) {
    throw new HttpError(401, 'Developer session is invalid. Please sign in again.');
  }
};

const textField = (value, label, maxLength, required = false) => {
  if (typeof value !== 'string') {
    if (required) throw new HttpError(400, `${label} is required.`);
    return '';
  }
  const text = value.trim();
  if (required && !text) throw new HttpError(400, `${label} is required.`);
  if (text.length > maxLength) throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`);
  return text;
};

const validateVideoUrl = (value) => {
  const rawUrl = textField(value, 'Video URL', 2048, true);
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new HttpError(400, 'Enter a valid HTTPS video URL.');
  }

  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new HttpError(400, 'Video URLs must use HTTPS and cannot include credentials.');
  }

  const host = url.hostname.toLowerCase();
  const isYouTube = host === 'youtube.com'
    || host.endsWith('.youtube.com')
    || host === 'youtu.be'
    || host === 'youtube-nocookie.com'
    || host.endsWith('.youtube-nocookie.com');
  const isVimeo = host === 'vimeo.com'
    || host.endsWith('.vimeo.com');
  const isDirectVideo = /\.(mp4|webm|ogv|ogg)$/i.test(url.pathname);

  if (!isYouTube && !isVimeo && !isDirectVideo) {
    throw new HttpError(400, 'Use a YouTube/Vimeo link or a direct MP4, WebM, or OGG video URL.');
  }
  return url.toString();
};

const validateThumbnailUrl = (value) => {
  if (value === undefined || value === null) return '';
  const rawUrl = textField(value, 'Thumbnail URL', 2048);
  if (!rawUrl) return '';
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new HttpError(400, 'Enter a valid HTTPS thumbnail URL.');
  }
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new HttpError(400, 'Thumbnail URLs must use HTTPS and cannot include credentials.');
  }
  return url.toString();
};

const decodeThumbnail = (value) => {
  const encoded = textField(value, 'Generated thumbnail', Math.ceil(MAX_THUMBNAIL_BYTES * 4 / 3), true);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw new HttpError(400, 'The generated thumbnail is invalid.');
  }
  const image = Buffer.from(encoded, 'base64');
  if (image.length < 4 || image.length > MAX_THUMBNAIL_BYTES
    || image.toString('base64') !== encoded
    || image[0] !== 0xff || image[1] !== 0xd8 || image[2] !== 0xff
    || image[image.length - 2] !== 0xff || image[image.length - 1] !== 0xd9) {
    throw new HttpError(400, 'The generated thumbnail must be a small JPEG image.');
  }
  return image;
};

const isGeneratedThumbnail = (row) => row.thumbnail_generated === true || row.thumbnail_generated === 1;

const toPublicVideo = (row) => {
  const thumbnailGenerated = isGeneratedThumbnail(row);
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    category: row.category || 'General',
    sourceType: row.source_type,
    videoUrl: row.video_url,
    captionsUrl: row.captions_url || '',
    thumbnailUrl: row.thumbnail_url || (thumbnailGenerated ? `/api/learning-video-thumbnail?id=${row.id}` : ''),
    thumbnailGenerated,
    createdAt: row.created_at,
  };
};

const handler = async (req, res) => {
  const requestUrl = new URL(req.url || '/', 'https://makenna.local');
  const asset = typeof req.query?.asset === 'string'
    ? req.query.asset
    : requestUrl.searchParams.get('asset');
  if (asset === 'thumbnail') return serveLearningVideoThumbnail(req, res);
  if (asset === 'media') return serveLearningVideoMedia(req, res);

  if (req.method === 'GET') {
    const store = requireTiDBVideoStore();
    const rows = await store.listLearningVideos();
    const videos = rows.filter(video => video.published === true || video.published === 1).map(toPublicVideo);
    return json(res, 200, { success: true, videos });
  }

  requirePost(req, res);
  const body = readBody(req);
  requireDeveloper(body);

  if (body.action === 'list') {
    const store = requireTiDBVideoStore();
    const rows = await store.listLearningVideos();
    return json(res, 200, { success: true, videos: rows.map(toPublicVideo) });
  }

  if (body.action === 'request_upload') {
    const contentType = body.contentType;
    const fileSize = Number(body.fileSize);
    if (!MIME_TYPES.has(contentType)) {
      throw new HttpError(400, 'Choose an MP4 or WebM video file.');
    }
    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_UPLOAD_BYTES) {
      throw new HttpError(413, 'Video files must be 20 MB or smaller.');
    }

    const store = requireTiDBVideoStore();
    const id = randomUUID();
    const totalChunks = Math.ceil(fileSize / CHUNK_BYTES);
    const now = new Date();
    await store.deleteExpiredLearningVideoUploads(now.toISOString());
    await store.createLearningVideoUpload({
      id,
      content_type: contentType,
      file_size: fileSize,
      total_chunks: totalChunks,
      created_at: now.toISOString(),
      expires_at: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
    });
    return json(res, 200, {
      success: true,
      id,
      chunkBytes: CHUNK_BYTES,
      totalChunks,
    });
  }

  if (body.action === 'upload_chunk') {
    const id = textField(body.id, 'Upload ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid upload identifier.');
    const store = requireTiDBVideoStore();
    const upload = await store.findLearningVideoUpload(id);
    if (!upload) throw new HttpError(404, 'The upload session expired. Start the upload again.');
    if (Date.parse(upload.expires_at) <= Date.now()) {
      await store.deleteLearningVideoUpload(id);
      throw new HttpError(410, 'The upload session expired. Start the upload again.');
    }

    const chunkIndex = Number(body.chunkIndex);
    if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || chunkIndex >= Number(upload.total_chunks)) {
      throw new HttpError(400, 'Invalid video upload chunk.');
    }
    const encoded = textField(body.chunkBase64, 'Video chunk', 1_400_000, true);
    const chunkData = Buffer.from(encoded, 'base64');
    if (chunkData.toString('base64') !== encoded) throw new HttpError(400, 'The video upload chunk is invalid.');
    const expectedSize = Math.min(CHUNK_BYTES, Number(upload.file_size) - chunkIndex * CHUNK_BYTES);
    if (chunkData.length !== expectedSize) throw new HttpError(400, 'The video upload chunk has an unexpected size.');

    const saved = await store.saveLearningVideoChunk(id, chunkIndex, chunkData, new Date().toISOString());
    if (!saved) throw new HttpError(410, 'The upload session expired or the chunk is invalid.');
    return json(res, 200, { success: true, chunkIndex });
  }

  if (body.action === 'cancel_upload') {
    const id = textField(body.id, 'Upload ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid upload identifier.');
    await requireTiDBVideoStore().deleteLearningVideoUpload(id);
    return json(res, 200, { success: true });
  }

  if (body.action === 'generate_thumbnail') {
    const id = textField(body.id, 'Video ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    const thumbnailData = decodeThumbnail(body.thumbnailBase64);
    const store = requireTiDBVideoStore();
    const current = await store.findLearningVideo(id);
    if (!current || current.source_type !== 'upload') {
      throw new HttpError(404, 'Uploaded video not found.');
    }
    if (current.thumbnail_url) {
      return json(res, 200, { success: true, video: toPublicVideo(current) });
    }

    const saved = await store.saveLearningVideoThumbnail(id, thumbnailData, new Date().toISOString());
    const video = await store.findLearningVideo(id);
    if (!saved && !isGeneratedThumbnail(video || {})) {
      throw new HttpError(409, 'The thumbnail could not be saved. Refresh the video list and try again.');
    }
    return json(res, 200, { success: true, video: toPublicVideo(video) });
  }

  if (body.action === 'save') {
    const video = body.video || {};
    const sourceType = video.sourceType;
    let id;
    if (sourceType === 'upload') {
      id = textField(video.id, 'Video ID', 36, true);
      if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    } else if (sourceType === 'url') {
      id = video.id ? textField(video.id, 'Video ID', 36, true) : randomUUID();
      if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    } else {
      throw new HttpError(400, 'Choose a video upload or a hosted video URL.');
    }
    const store = requireTiDBVideoStore();
    const isNewVideo = !(await store.findLearningVideo(id));
    const title = textField(video.title, 'Title', 120, true);
    const description = textField(video.description, 'Description', 500);
    const category = CATEGORIES.has(video.category) ? video.category : 'General';
    const captionsUrl = video.captionsUrl ? textField(video.captionsUrl, 'Captions URL', 2048) : '';
    const thumbnailUrl = validateThumbnailUrl(video.thumbnailUrl);
    const hasThumbnailBase64 = video.thumbnailBase64 !== undefined && video.thumbnailBase64 !== '';
    if (hasThumbnailBase64 && (sourceType !== 'upload' || thumbnailUrl)) {
      throw new HttpError(400, 'Generated thumbnails are only accepted for uploads without a custom thumbnail.');
    }
    const thumbnailData = hasThumbnailBase64 ? decodeThumbnail(video.thumbnailBase64) : null;
    if (captionsUrl) {
      let captions;
      try {
        captions = new URL(captionsUrl);
      } catch {
        throw new HttpError(400, 'Enter a valid HTTPS WebVTT captions URL.');
      }
      if (captions.protocol !== 'https:' || captions.username || captions.password || !/\.vtt$/i.test(captions.pathname)) {
        throw new HttpError(400, 'Captions must use an HTTPS WebVTT (.vtt) URL.');
      }
    }
    let videoUrl;
    let storagePath = null;
    let contentType = null;
    let fileSize = null;

    if (sourceType === 'url') {
      videoUrl = validateVideoUrl(video.videoUrl);
    } else if (sourceType === 'upload') {
      const upload = await store.findLearningVideoUpload(id);
      if (!upload || Date.parse(upload.expires_at) <= Date.now()) {
        throw new HttpError(400, 'The video upload could not be found. Please upload it again.');
      }
      contentType = upload.content_type;
      fileSize = Number(upload.file_size);
      videoUrl = `/api/learning-video-media?id=${id}`;
    }

    if (captionsUrl && sourceType === 'url' && !/\.(mp4|webm|ogv|ogg)$/i.test(new URL(videoUrl).pathname)) {
      throw new HttpError(400, 'WebVTT captions can only be added to uploaded or direct video files.');
    }

    const now = new Date().toISOString();
    const row = {
      id,
      title,
      description,
      category,
      source_type: sourceType,
      video_url: videoUrl,
      storage_path: storagePath,
      captions_url: captionsUrl || null,
      thumbnail_url: thumbnailUrl || null,
      thumbnail_generated: thumbnailData ? 1 : 0,
      content_type: contentType,
      file_size: fileSize,
      published: true,
      created_at: now,
      updated_at: now,
    };
    if (sourceType === 'upload') {
      const completed = await store.completeLearningVideoUpload(id, row, thumbnailData);
      if (!completed) throw new HttpError(400, 'The video upload is incomplete. Please try again.');
    } else {
      await store.upsertLearningVideo(row);
    }
    if (isNewVideo && isWebPushConfigured()) {
      try {
        await sendPushToAudience(requireStore(), 'videos', {
          id: `new_video_${id}`,
          title: 'A new learning video!',
          body: `${title} is ready to watch.`,
          url: '/videos',
          tag: `new_video_${id}`,
        });
      } catch (error) {
        console.warn('Video was published, but push notifications could not be delivered:', error.message);
      }
    }
    return json(res, 201, { success: true, video: toPublicVideo(row) });
  }

  if (body.action === 'update') {
    const id = textField(body.id, 'Video ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    const store = requireTiDBVideoStore();
    const current = await store.findLearningVideo(id);
    if (!current) throw new HttpError(404, 'Video not found.');

    const video = body.video || {};
    const title = textField(video.title, 'Title', 120, true);
    const description = textField(video.description, 'Description', 500);
    if (!CATEGORIES.has(video.category)) throw new HttpError(400, 'Choose a supported video subject.');
    const captionsUrl = video.captionsUrl ? textField(video.captionsUrl, 'Captions URL', 2048) : '';
    const thumbnailUrl = Object.prototype.hasOwnProperty.call(video, 'thumbnailUrl')
      ? validateThumbnailUrl(video.thumbnailUrl)
      : current.thumbnail_url || '';
    const thumbnailGenerated = isGeneratedThumbnail(current) && !thumbnailUrl;
    if (captionsUrl) {
      let captions;
      try {
        captions = new URL(captionsUrl);
      } catch {
        throw new HttpError(400, 'Enter a valid HTTPS WebVTT captions URL.');
      }
      if (captions.protocol !== 'https:' || captions.username || captions.password || !/\.vtt$/i.test(captions.pathname)) {
        throw new HttpError(400, 'Captions must use an HTTPS WebVTT (.vtt) URL.');
      }
      if (current.source_type !== 'upload' && !/\.(mp4|webm|ogv|ogg)$/i.test(new URL(current.video_url).pathname)) {
        throw new HttpError(400, 'WebVTT captions can only be added to uploaded or direct video files.');
      }
    }

    const row = {
      ...current,
      title,
      description,
      category: video.category,
      captions_url: captionsUrl || null,
      thumbnail_url: thumbnailUrl || null,
      thumbnail_generated: thumbnailGenerated ? 1 : 0,
      updated_at: new Date().toISOString(),
    };
    await store.upsertLearningVideo(row);
    if (!thumbnailGenerated) await store.deleteLearningVideoThumbnail(id);
    return json(res, 200, { success: true, video: toPublicVideo(row) });
  }

  if (body.action === 'delete') {
    const id = textField(body.id, 'Video ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    const store = requireTiDBVideoStore();
    const video = await store.findLearningVideo(id);
    if (!video) throw new HttpError(404, 'Video not found.');
    await store.deleteLearningVideoThumbnail(id);
    await store.deleteLearningVideoChunks(id);
    await store.deleteLearningVideo(id);
    return json(res, 200, { success: true });
  }

  throw new HttpError(400, 'Unknown video action.');
};

export default withErrors(handler);
