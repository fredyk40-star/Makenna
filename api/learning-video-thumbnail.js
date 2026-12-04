import { requireTiDBVideoStore } from './_lib/video-store.js';
import { HttpError, withErrors } from './_lib/http.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isPublished = (value) => value === true || value === 1;

const handler = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    throw new HttpError(405, 'Method not allowed.');
  }

  const requestUrl = new URL(req.url || '/', 'https://makenna.local');
  const id = typeof req.query?.id === 'string' ? req.query.id : requestUrl.searchParams.get('id');
  if (!id || !UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');

  const store = requireTiDBVideoStore();
  const video = await store.findLearningVideo(id);
  if (!video || !isPublished(video.published) || !isPublished(video.thumbnail_generated)) {
    throw new HttpError(404, 'Video thumbnail not found.');
  }

  const thumbnail = await store.findLearningVideoThumbnail(id);
  const image = thumbnail?.thumbnail_data;
  if (!Buffer.isBuffer(image) || !image.length) throw new HttpError(404, 'Video thumbnail not found.');

  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Content-Length', String(image.length));
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'HEAD') return res.end();
  return res.end(image);
};

export default withErrors(handler);
