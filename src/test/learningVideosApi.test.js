import { beforeEach, describe, expect, it, vi } from 'vitest';

const { store, storageFromBucket, supabase } = vi.hoisted(() => {
  const storageFromBucket = {
    createSignedUploadUrl: vi.fn(async path => ({ data: { signedUrl: `https://upload.example/${path}` }, error: null })),
    getPublicUrl: vi.fn(path => ({ data: { publicUrl: `https://cdn.example/${path}` } })),
  };
  return {
    store: {
      listLearningVideos: vi.fn(),
      upsertLearningVideo: vi.fn(),
      findLearningVideo: vi.fn(),
      deleteLearningVideo: vi.fn(),
    },
    storageFromBucket,
    supabase: {
      storage: {
        getBucket: vi.fn(async () => ({ data: { public: true }, error: null })),
        createBucket: vi.fn(async () => ({ error: null })),
        updateBucket: vi.fn(async () => ({ error: null })),
        from: vi.fn(() => storageFromBucket),
      },
    },
  };
});

vi.mock('../../api/_lib/store.js', () => ({
  requireStore: () => store,
}));

vi.mock('../../api/_lib/developer-auth.js', () => ({
  verifySessionToken: vi.fn(() => true),
}));

vi.mock('../../api/_lib/supabase-server.js', () => ({
  getServerClient: vi.fn(() => null),
}));

const { verifySessionToken } = await import('../../api/_lib/developer-auth.js');
const { getServerClient } = await import('../../api/_lib/supabase-server.js');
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
  verifySessionToken.mockReturnValue(true);
  getServerClient.mockReturnValue(null);
  supabase.storage.getBucket.mockResolvedValue({ data: { public: true }, error: null });
  supabase.storage.createBucket.mockResolvedValue({ error: null });
  supabase.storage.updateBucket.mockResolvedValue({ error: null });
  storageFromBucket.createSignedUploadUrl.mockImplementation(async path => ({
    data: { signedUrl: `https://upload.example/${path}` },
    error: null,
  }));
  storageFromBucket.getPublicUrl.mockImplementation(path => ({
    data: { publicUrl: `https://cdn.example/${path}` },
  }));
});

describe('learning videos API', () => {
  it('only exposes published videos to child clients', async () => {
    store.listLearningVideos.mockResolvedValue([
      { id: 'public', title: 'Public', published: true, source_type: 'url', video_url: 'https://youtu.be/abcdefghijk' },
      { id: 'draft', title: 'Draft', published: false, source_type: 'url', video_url: 'https://youtu.be/lmnopqrstuv' },
    ]);
    const res = makeResponse();

    await handler(request('GET'), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.videos.map(video => video.id)).toEqual(['public']);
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
      },
    }), res);

    expect(res.statusCode).toBe(201);
    expect(store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Letter sounds',
      category: 'Alphabet',
      source_type: 'url',
      captions_url: 'https://cdn.example/letter-captions.vtt',
      published: true,
    }));
    expect(res.body.video.videoUrl).toBe('https://cdn.example/letter.mp4');
    expect(res.body.video.captionsUrl).toBe('https://cdn.example/letter-captions.vtt');
  });

  it('creates a short-lived signed upload path for a bounded MP4 upload', async () => {
    getServerClient.mockReturnValue(supabase);
    const res = makeResponse();

    await handler(request('POST', {
      action: 'request_upload',
      developerToken: 'valid',
      contentType: 'video/mp4',
      fileSize: 1024 * 1024,
    }), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.storagePath).toMatch(/^videos\/[0-9a-f-]{36}\.mp4$/i);
    expect(res.body.uploadUrl).toContain(res.body.storagePath);
    expect(supabase.storage.from).toHaveBeenCalledWith('learning-videos');
  });

  it('rejects oversized uploads before requesting storage credentials', async () => {
    getServerClient.mockReturnValue(supabase);
    const res = makeResponse();

    await handler(request('POST', {
      action: 'request_upload',
      developerToken: 'valid',
      contentType: 'video/mp4',
      fileSize: 20 * 1024 * 1024 + 1,
    }), res);

    expect(res.statusCode).toBe(413);
    expect(getServerClient).not.toHaveBeenCalled();
  });
});
