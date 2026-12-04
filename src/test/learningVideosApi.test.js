import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  listLearningVideos: vi.fn(),
  upsertLearningVideo: vi.fn(),
  findLearningVideo: vi.fn(),
  deleteLearningVideo: vi.fn(),
  createLearningVideoUpload: vi.fn(),
  findLearningVideoUpload: vi.fn(),
  deleteExpiredLearningVideoUploads: vi.fn(),
  saveLearningVideoChunk: vi.fn(),
  getLearningVideoChunkSizes: vi.fn(),
  completeLearningVideoUpload: vi.fn(),
  findLearningVideoThumbnail: vi.fn(),
  deleteLearningVideoThumbnail: vi.fn(),
  saveLearningVideoThumbnail: vi.fn(),
  deleteLearningVideoUpload: vi.fn(),
  deleteLearningVideoChunks: vi.fn(),
}));
const push = vi.hoisted(() => ({
  configured: false,
  sendToAudience: vi.fn(),
  notificationStore: { marker: 'notification-store' },
}));

vi.mock('../../api/_lib/video-store.js', () => ({
  requireTiDBVideoStore: () => store,
}));

vi.mock('../../api/_lib/developer-auth.js', () => ({
  verifySessionToken: vi.fn(() => true),
}));
vi.mock('../../api/_lib/store.js', () => ({
  requireStore: () => push.notificationStore,
}));
vi.mock('../../api/_lib/web-push.js', () => ({
  isWebPushConfigured: () => push.configured,
  sendPushToAudience: (...args) => push.sendToAudience(...args),
}));

const { verifySessionToken } = await import('../../api/_lib/developer-auth.js');
const handler = (await import('../../api/learning-videos.js')).default;

const makeResponse = () => {
  const res = { statusCode: 200, body: null };
  res.status = code => {
    res.statusCode = code;
    return res;
  };
  res.json = body => {
    res.body = body;
    return res;
  };
  return res;
};

const request = (method, body = {}) => ({ method, body, headers: {} });

beforeEach(() => {
  vi.clearAllMocks();
  push.configured = false;
  verifySessionToken.mockReturnValue(true);
  store.findLearningVideoUpload.mockResolvedValue({
    id: '123e4567-e89b-42d3-a456-426614174000',
    content_type: 'video/mp4',
    file_size: 3,
    total_chunks: 1,
    expires_at: new Date(Date.now() + 60_000).toISOString(),
  });
  store.saveLearningVideoChunk.mockResolvedValue(true);
  store.getLearningVideoChunkSizes.mockResolvedValue([{ chunk_index: 0, byte_size: 3 }]);
  store.completeLearningVideoUpload.mockResolvedValue(true);
});

describe('learning videos API', () => {
  it('sends a push event after a new hosted video is published', async () => {
    push.configured = true;
    store.findLearningVideo.mockResolvedValue(null);
    const res = makeResponse();

    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        title: 'Letter sounds',
        category: 'Alphabet',
        sourceType: 'url',
        videoUrl: 'https://youtu.be/abcdefghijk',
      },
    }), res);

    expect(res.statusCode).toBe(201);
    expect(push.sendToAudience).toHaveBeenCalledWith(
      push.notificationStore,
      'videos',
      expect.objectContaining({ title: 'A new learning video!', url: '/videos' }),
    );
  });

  it('only exposes published videos to child clients', async () => {
    store.listLearningVideos.mockResolvedValue([
      {
        id: 'public',
        title: 'Public',
        published: true,
        source_type: 'url',
        video_url: 'https://youtu.be/abcdefghijk',
        thumbnail_url: 'https://cdn.example.test/public.jpg',
      },
      { id: 'draft', title: 'Draft', published: false, source_type: 'url', video_url: 'https://youtu.be/lmnopqrstuv' },
    ]);
    const res = makeResponse();

    await handler(request('GET'), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.videos.map(video => video.id)).toEqual(['public']);
    expect(res.body.videos[0].thumbnailUrl).toBe('https://cdn.example.test/public.jpg');
  });

  it('requires a developer session and rejects unsafe hosted URLs', async () => {
    verifySessionToken.mockReturnValue(false);
    const unauthorized = makeResponse();
    await handler(request('POST', { action: 'list' }), unauthorized);
    expect(unauthorized.statusCode).toBe(401);

    verifySessionToken.mockReturnValue(true);
    const invalidUrl = makeResponse();
    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        id: '123e4567-e89b-42d3-a456-426614174000',
        title: 'Unsafe',
        sourceType: 'url',
        videoUrl: 'javascript:alert(1)',
      },
    }), invalidUrl);

    expect(invalidUrl.statusCode).toBe(400);
    expect(store.upsertLearningVideo).not.toHaveBeenCalled();

    const invalidCaptions = makeResponse();
    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        id: '123e4567-e89b-42d3-a456-426614174000',
        title: 'Video with invalid captions',
        sourceType: 'url',
        videoUrl: 'https://youtu.be/abcdefghijk',
        captionsUrl: 'http://example.com/captions.vtt',
      },
    }), invalidCaptions);

    expect(invalidCaptions.statusCode).toBe(400);
    expect(store.upsertLearningVideo).not.toHaveBeenCalled();

    const invalidThumbnail = makeResponse();
    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        title: 'Video with invalid thumbnail',
        sourceType: 'url',
        videoUrl: 'https://youtu.be/abcdefghijk',
        thumbnailUrl: 'http://example.com/thumbnail.jpg',
      },
    }), invalidThumbnail);

    expect(invalidThumbnail.statusCode).toBe(400);
    expect(store.upsertLearningVideo).not.toHaveBeenCalled();
  });

  it('stores a valid developer-published video in the shared catalog', async () => {
    const res = makeResponse();
    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        id: '123e4567-e89b-42d3-a456-426614174000',
        title: 'Letter sounds',
        description: 'Listen and learn.',
        category: 'Alphabet',
        sourceType: 'url',
        videoUrl: 'https://cdn.example/letter.mp4',
        captionsUrl: 'https://cdn.example/letter-captions.vtt',
        thumbnailUrl: 'https://cdn.example/letter.jpg',
      },
    }), res);

    expect(res.statusCode).toBe(201);
    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Letter sounds',
      category: 'Alphabet',
      source_type: 'url',
      captions_url: 'https://cdn.example/letter-captions.vtt',
      thumbnail_url: 'https://cdn.example/letter.jpg',
      content_type: null,
      file_size: null,
      published: true,
    }));
    expect(res.body.video.videoUrl).toBe('https://cdn.example/letter.mp4');
    expect(res.body.video.captionsUrl).toBe('https://cdn.example/letter-captions.vtt');
    expect(res.body.video.thumbnailUrl).toBe('https://cdn.example/letter.jpg');
  });

  it('updates and returns a safe thumbnail URL without changing the existing media source', async () => {
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      source_type: 'url',
      video_url: 'https://youtu.be/abcdefghijk',
    });
    const res = makeResponse();

    await handler(request('POST', {
      action: 'update',
      developerToken: 'valid',
      id: '123e4567-e89b-42d3-a456-426614174000',
      video: {
        title: 'Updated lesson',
        description: '',
        category: 'Alphabet',
        thumbnailUrl: 'https://cdn.example/updated.jpg',
      },
    }), res);

    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      video_url: 'https://youtu.be/abcdefghijk',
      thumbnail_url: 'https://cdn.example/updated.jpg',
    }));
    expect(res.body.video.thumbnailUrl).toBe('https://cdn.example/updated.jpg');
  });

  it('saves a generated thumbnail for an older uploaded video', async () => {
    const id = '123e4567-e89b-42d3-a456-426614174000';
    const thumbnail = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0xff, 0xd9]);
    store.findLearningVideo
      .mockResolvedValueOnce({ id, source_type: 'upload', thumbnail_url: null, thumbnail_generated: 0 })
      .mockResolvedValueOnce({ id, source_type: 'upload', thumbnail_url: null, thumbnail_generated: 1 });
    store.saveLearningVideoThumbnail.mockResolvedValue(true);
    const res = makeResponse();

    await handler(request('POST', {
      action: 'generate_thumbnail',
      developerToken: 'valid',
      id,
      thumbnailBase64: thumbnail.toString('base64'),
    }), res);

    expect(store.saveLearningVideoThumbnail).toHaveBeenCalledWith(
      id,
      thumbnail,
      expect.any(String),
    );
    expect(res.body.video.thumbnailUrl).toBe(`/api/learning-video-thumbnail?id=${id}`);
    expect(res.body.video.thumbnailGenerated).toBe(true);
  });

  it('preserves an existing generated thumbnail when older clients omit the optional field', async () => {
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      source_type: 'url',
      video_url: 'https://youtu.be/abcdefghijk',
      thumbnail_url: null,
      thumbnail_generated: 1,
    });
    const res = makeResponse();

    await handler(request('POST', {
      action: 'update',
      developerToken: 'valid',
      id: '123e4567-e89b-42d3-a456-426614174000',
      video: {
        title: 'Updated lesson',
        description: '',
        category: 'Alphabet',
      },
    }), res);

    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      thumbnail_url: null,
      thumbnail_generated: 1,
    }));
    expect(store.deleteLearningVideoThumbnail).not.toHaveBeenCalled();
  });

  it('replaces a generated poster with a custom thumbnail URL', async () => {
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      source_type: 'upload',
      video_url: '/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000',
      thumbnail_generated: 1,
    });
    const res = makeResponse();

    await handler(request('POST', {
      action: 'update',
      developerToken: 'valid',
      id: '123e4567-e89b-42d3-a456-426614174000',
      video: {
        title: 'Updated lesson',
        description: '',
        category: 'Alphabet',
        thumbnailUrl: 'https://cdn.example/custom.jpg',
      },
    }), res);

    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      thumbnail_url: 'https://cdn.example/custom.jpg',
      thumbnail_generated: 0,
    }));
    expect(store.deleteLearningVideoThumbnail).toHaveBeenCalledWith('123e4567-e89b-42d3-a456-426614174000');
  });

  it('creates an ID for hosted videos when the developer form does not provide one', async () => {
    const res = makeResponse();

    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        title: 'First numbers',
        sourceType: 'url',
        videoUrl: 'https://cdn.example/numbers.mp4',
      },
    }), res);

    expect(res.statusCode).toBe(201);
    expect(res.body.video.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      id: res.body.video.id,
      source_type: 'url',
    }));
  });

  it('creates a TiDB-backed chunk upload session for a bounded MP4 upload', async () => {
    const res = makeResponse();

    await handler(request('POST', {
      action: 'request_upload',
      developerToken: 'valid',
      contentType: 'video/mp4',
      fileSize: 1024 * 1024,
    }), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(res.body.chunkBytes).toBe(1024 * 1024);
    expect(res.body.totalChunks).toBe(1);
    expect(store.createLearningVideoUpload).toHaveBeenCalledWith(expect.objectContaining({
      content_type: 'video/mp4',
      file_size: 1024 * 1024,
      total_chunks: 1,
    }));
  });

  it('stores a size-checked upload chunk in TiDB', async () => {
    const res = makeResponse();

    await handler(request('POST', {
      action: 'upload_chunk',
      developerToken: 'valid',
      id: '123e4567-e89b-42d3-a456-426614174000',
      chunkIndex: 0,
      chunkBase64: Buffer.from('abc').toString('base64'),
    }), res);

    expect(res.statusCode).toBe(200);
    expect(store.saveLearningVideoChunk).toHaveBeenCalledWith(
      '123e4567-e89b-42d3-a456-426614174000',
      0,
      Buffer.from('abc'),
      expect.any(String),
    );
  });

  it('rejects generated thumbnail data that is not a valid bounded JPEG', async () => {
    const res = makeResponse();

    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        id: '123e4567-e89b-42d3-a456-426614174000',
        title: 'Bad generated thumbnail',
        sourceType: 'upload',
        thumbnailBase64: Buffer.from('not a jpeg').toString('base64'),
      },
    }), res);

    expect(res.statusCode).toBe(400);
    expect(store.completeLearningVideoUpload).not.toHaveBeenCalled();
  });

  it('rejects invalid chunk sizes and oversized uploads', async () => {
    const invalidChunk = makeResponse();
    await handler(request('POST', {
      action: 'upload_chunk',
      developerToken: 'valid',
      id: '123e4567-e89b-42d3-a456-426614174000',
      chunkIndex: 0,
      chunkBase64: Buffer.from('too long').toString('base64'),
    }), invalidChunk);
    expect(invalidChunk.statusCode).toBe(400);

    const res = makeResponse();

    await handler(request('POST', {
      action: 'request_upload',
      developerToken: 'valid',
      contentType: 'video/mp4',
      fileSize: 20 * 1024 * 1024 + 1,
    }), res);

    expect(res.statusCode).toBe(413);
    expect(store.createLearningVideoUpload).not.toHaveBeenCalled();
  });

  it('finalizes a complete TiDB chunk upload as a first-party media URL', async () => {
    const res = makeResponse();
    const thumbnail = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0xff, 0xd9]);
    await handler(request('POST', {
      action: 'save',
      developerToken: 'valid',
      video: {
        id: '123e4567-e89b-42d3-a456-426614174000',
        title: 'Uploaded lesson',
        sourceType: 'upload',
        thumbnailBase64: thumbnail.toString('base64'),
      },
    }), res);

    expect(res.statusCode).toBe(201);
    expect(store.completeLearningVideoUpload).toHaveBeenCalledWith(
      '123e4567-e89b-42d3-a456-426614174000',
      expect.objectContaining({
        video_url: '/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000',
        content_type: 'video/mp4',
        file_size: 3,
        thumbnail_generated: 1,
      }),
      thumbnail,
    );
    expect(res.body.video.videoUrl).toBe('/api/learning-video-media?id=123e4567-e89b-42d3-a456-426614174000');
    expect(res.body.video.thumbnailUrl).toBe('/api/learning-video-thumbnail?id=123e4567-e89b-42d3-a456-426614174000');
    expect(res.body.video.thumbnailGenerated).toBe(true);
  });
});
