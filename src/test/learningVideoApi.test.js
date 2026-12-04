import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  store: {
    findLearningVideo: vi.fn(),
    upsertLearningVideo: vi.fn(),
    deleteLearningVideoThumbnail: vi.fn(),
    saveLearningVideoThumbnail: vi.fn(),
  },
}));

vi.mock('../../api/_lib/video-store.js', () => ({
  requireTiDBVideoStore: () => mocks.store,
}));
vi.mock('../../api/_lib/developer-auth.js', () => ({
  verifySessionToken: token => token === 'valid-session',
}));

const { default: handler } = await import('../../api/learning-videos.js');

const makeResponse = () => {
  const res = {
    statusCode: 0,
    body: null,
    status: vi.fn(function setStatus(statusCode) {
      this.statusCode = statusCode;
      return this;
    }),
    json: vi.fn(function setBody(body) {
      this.body = body;
      return this;
    }),
  };
  return res;
};

const id = '123e4567-e89b-42d3-a456-426614174000';

describe('learning video metadata API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('updates metadata while preserving the original uploaded media', async () => {
    mocks.store.findLearningVideo.mockResolvedValue({
      id,
      title: 'Before',
      description: '',
      category: 'General',
      source_type: 'upload',
      video_url: `/api/learning-video-media?id=${id}`,
      storage_path: 'private-storage-path',
      content_type: 'video/mp4',
      file_size: 1234,
      captions_url: null,
      published: true,
      created_at: '2026-01-01T00:00:00.000Z',
    });
    const res = makeResponse();

    await handler({
      method: 'POST',
      headers: {},
      body: {
        action: 'update',
        id,
        developerToken: 'valid-session',
        video: {
          title: 'After',
          description: 'Edited details',
          category: 'Alphabet',
          captionsUrl: 'https://cdn.example.test/captions.vtt',
        },
      },
    }, res);

    expect(res.statusCode).toBe(200);
    expect(mocks.store.upsertLearningVideo).toHaveBeenCalledWith(expect.objectContaining({
      id,
      title: 'After',
      source_type: 'upload',
      video_url: `/api/learning-video-media?id=${id}`,
      storage_path: 'private-storage-path',
      content_type: 'video/mp4',
      file_size: 1234,
    }));
  });

  it('rejects captions metadata for a hosted player that cannot expose WebVTT tracks', async () => {
    mocks.store.findLearningVideo.mockResolvedValue({
      id,
      title: 'Before',
      source_type: 'url',
      video_url: 'https://www.youtube.com/watch?v=example',
    });
    const res = makeResponse();

    await handler({
      method: 'POST',
      headers: {},
      body: {
        action: 'update',
        id,
        developerToken: 'valid-session',
        video: {
          title: 'After',
          description: '',
          category: 'Alphabet',
          captionsUrl: 'https://cdn.example.test/captions.vtt',
        },
      },
    }, res);

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('WebVTT captions can only be added');
    expect(mocks.store.upsertLearningVideo).not.toHaveBeenCalled();
  });
});
