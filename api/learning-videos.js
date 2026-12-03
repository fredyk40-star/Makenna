import { randomUUID } from 'node:crypto';
import { requireStore } from './_lib/store.js';
import { getServerClient } from './_lib/supabase-server.js';
import { verifySessionToken } from './_lib/developer-auth.js';
import { HttpError, json, readBody, requirePost, withErrors } from './_lib/http.js';

const BUCKET = process.env.LEARNING_VIDEO_BUCKET || 'learning-videos';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MIME_TYPES = new Map([
  ['video/mp4', 'mp4'],
  ['video/webm', 'webm'],
]);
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

const toPublicVideo = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description || '',
  category: row.category || 'General',
  sourceType: row.source_type,
  videoUrl: row.video_url,
  captionsUrl: row.captions_url || '',
  createdAt: row.created_at,
});

const ensureVideoBucket = async (supabase) => {
  const storage = supabase.storage;
  const { data: bucket, error: getError } = await storage.getBucket(BUCKET);
  if (getError) {
    const { error: createError } = await storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: MAX_UPLOAD_BYTES,
      allowedMimeTypes: [...MIME_TYPES.keys()],
    });
    if (createError && !/already exists/i.test(createError.message || '')) {
      throw new HttpError(503, 'Could not prepare shared video storage. Check the Supabase Storage configuration.');
    }
    const { data: createdBucket, error: verifyError } = await storage.getBucket(BUCKET);
    if (verifyError || !createdBucket?.public) {
      throw new HttpError(503, 'The learning-videos storage bucket must be public for child playback.');
    }
    return;
  }
  if (!bucket?.public) {
    throw new HttpError(503, 'The learning-videos storage bucket must be public for child playback.');
  }

  const { error: updateError } = await storage.updateBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_UPLOAD_BYTES,
    allowedMimeTypes: [...MIME_TYPES.keys()],
  });
  if (updateError) {
    throw new HttpError(503, 'Could not enforce the learning-video size and file-type limits.');
  }
};

const handler = async (req, res) => {
  if (req.method === 'GET') {
    const store = requireStore();
    const rows = await store.listLearningVideos();
    const videos = rows.filter(video => video.published === true || video.published === 1).map(toPublicVideo);
    return json(res, 200, { success: true, videos });
  }

  requirePost(req, res);
  const body = readBody(req);
  requireDeveloper(body);

  if (body.action === 'list') {
    const store = requireStore();
    const rows = await store.listLearningVideos();
    return json(res, 200, { success: true, videos: rows.map(toPublicVideo) });
  }

  if (body.action === 'request_upload') {
    const extension = MIME_TYPES.get(body.contentType);
    const fileSize = Number(body.fileSize);
    if (!extension) {
      throw new HttpError(400, 'Choose an MP4 or WebM video file.');
    }
    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > MAX_UPLOAD_BYTES) {
      throw new HttpError(413, 'Video files must be 20 MB or smaller.');
    }

    const supabase = getServerClient();
    if (!supabase) {
      throw new HttpError(503, 'Shared uploads require the server-side Supabase Storage configuration.');
    }
    await ensureVideoBucket(supabase);

    const id = randomUUID();
    const storagePath = `videos/${id}.${extension}`;
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(storagePath);
    if (error || !data?.signedUrl) {
      throw new HttpError(503, 'Could not prepare the secure video upload. Please try again.');
    }
    const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    return json(res, 200, {
      success: true,
      id,
      storagePath,
      uploadUrl: data.signedUrl,
      videoUrl: publicData.publicUrl,
    });
  }

  if (body.action === 'cancel_upload') {
    const storagePath = textField(body.storagePath, 'Storage path', 512, true);
    if (!/^videos\/[0-9a-f-]{36}\.(mp4|webm)$/i.test(storagePath)) {
      throw new HttpError(400, 'Invalid upload path.');
    }
    const supabase = getServerClient();
    if (!supabase) throw new HttpError(503, 'Shared video storage is not configured.');
    const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);
    if (error) throw new HttpError(503, 'Could not remove the unfinished upload.');
    return json(res, 200, { success: true });
  }

  if (body.action === 'save') {
    const video = body.video || {};
    const id = textField(video.id, 'Video ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    const title = textField(video.title, 'Title', 120, true);
    const description = textField(video.description, 'Description', 500);
    const category = CATEGORIES.has(video.category) ? video.category : 'General';
    const sourceType = video.sourceType;
    const captionsUrl = video.captionsUrl ? textField(video.captionsUrl, 'Captions URL', 2048) : '';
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

    if (sourceType === 'url') {
      videoUrl = validateVideoUrl(video.videoUrl);
    } else if (sourceType === 'upload') {
      storagePath = textField(video.storagePath, 'Storage path', 512, true);
      if (!storagePath.startsWith(`videos/${id}.`) || !/^videos\/[0-9a-f-]{36}\.(mp4|webm)$/i.test(storagePath)) {
        throw new HttpError(400, 'Invalid uploaded video path.');
      }
      const supabase = getServerClient();
      if (!supabase) throw new HttpError(503, 'Shared video storage is not configured.');
      const { data: exists, error } = await supabase.storage.from(BUCKET).exists(storagePath);
      if (error || !exists) throw new HttpError(400, 'The video upload could not be found. Please upload it again.');
      videoUrl = supabase.storage.from(BUCKET).getPublicUrl(storagePath).data.publicUrl;
    } else {
      throw new HttpError(400, 'Choose a video upload or a hosted video URL.');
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
      published: true,
      created_at: now,
      updated_at: now,
    };
    const store = requireStore();
    await store.upsertLearningVideo(row);
    return json(res, 201, { success: true, video: toPublicVideo(row) });
  }

  if (body.action === 'delete') {
    const id = textField(body.id, 'Video ID', 36, true);
    if (!UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
    const store = requireStore();
    const video = await store.findLearningVideo(id);
    if (!video) throw new HttpError(404, 'Video not found.');
    if (video.storage_path) {
      const supabase = getServerClient();
      if (!supabase) throw new HttpError(503, 'Shared video storage is not configured.');
      const { error } = await supabase.storage.from(BUCKET).remove([video.storage_path]);
      if (error) throw new HttpError(503, 'Could not remove the video file. The library entry was kept.');
    }
    await store.deleteLearningVideo(id);
    return json(res, 200, { success: true });
  }

  throw new HttpError(400, 'Unknown video action.');
};

export default withErrors(handler);
