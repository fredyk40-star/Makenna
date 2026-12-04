import { HttpError } from './http.js';
import { requireTiDBVideoStore } from './video-store.js';

const CHUNK_BYTES = 1024 * 1024;
const MAX_RANGE_BYTES = CHUNK_BYTES;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isPublished = (value) => value === true || value === 1;

const parseRange = (header, size) => {
  if (!header) return { start: 0, end: size - 1, partial: false };
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;

  let start;
  let end;
  if (!match[1]) {
    const suffixLength = Number(match[2]);
    if (!Number.isInteger(suffixLength) || suffixLength <= 0) return null;
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
  }
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= size || end < start) return null;
  return { start, end: Math.min(end, start + MAX_RANGE_BYTES - 1, size - 1), partial: true };
};

const getVideoId = (req) => {
  const requestUrl = new URL(req.url || '/', 'https://makenna.local');
  return typeof req.query?.id === 'string' ? req.query.id : requestUrl.searchParams.get('id');
};

const requireVideoId = (id) => {
  if (!id || !UUID_PATTERN.test(id)) throw new HttpError(400, 'Invalid video identifier.');
  return id;
};

export const serveLearningVideoThumbnail = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    throw new HttpError(405, 'Method not allowed.');
  }

  const id = requireVideoId(getVideoId(req));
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

export const serveLearningVideoMedia = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    throw new HttpError(405, 'Method not allowed.');
  }

  const id = requireVideoId(getVideoId(req));
  const store = requireTiDBVideoStore();
  const video = await store.findLearningVideo(id);
  const size = Number(video?.file_size);
  if (!video || !isPublished(video.published)
    || video.source_type !== 'upload' || !Number.isSafeInteger(size) || size <= 0) {
    throw new HttpError(404, 'Video not found.');
  }

  const range = parseRange(req.headers?.range, size);
  if (!range) {
    res.status(416);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Range', `bytes */${size}`);
    return res.end();
  }

  const firstChunk = Math.floor(range.start / CHUNK_BYTES);
  const lastChunk = Math.floor(range.end / CHUNK_BYTES);
  const contentLength = range.end - range.start + 1;
  if (req.method === 'HEAD') {
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', video.content_type || 'application/octet-stream');
    res.setHeader('Content-Length', String(contentLength));
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (range.partial) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
    } else {
      res.status(200);
    }
    return res.end();
  }

  const chunks = await store.getLearningVideoChunks(id, firstChunk, lastChunk);
  if (chunks.length !== lastChunk - firstChunk + 1
    || chunks.some((chunk, index) => Number(chunk.chunk_index) !== firstChunk + index)) {
    throw new HttpError(503, 'Video data is incomplete in TiDB.');
  }
  const parts = chunks.map((chunk) => {
    const chunkStart = Number(chunk.chunk_index) * CHUNK_BYTES;
    const start = Math.max(0, range.start - chunkStart);
    const end = Math.min(chunk.chunk_data.length, range.end - chunkStart + 1);
    return chunk.chunk_data.subarray(start, end);
  });
  if (parts.reduce((total, part) => total + part.length, 0) !== contentLength) {
    throw new HttpError(503, 'Video data is incomplete in TiDB.');
  }

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Type', video.content_type || 'application/octet-stream');
  res.setHeader('Content-Length', String(contentLength));
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (range.partial) {
    res.status(206);
    res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
  } else {
    res.status(200);
  }
  if (typeof res.write === 'function') {
    for (const part of parts) res.write(part);
    return res.end();
  }
  return res.end(Buffer.concat(parts));
};
