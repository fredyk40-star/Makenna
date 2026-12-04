import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  findLearningVideo: vi.fn(),
  findLearningVideoThumbnail: vi.fn(),
}));

vi.mock('../../api/_lib/video-store.js', () => ({
  requireTiDBVideoStore: () => store,
}));

const handler = (await import('../../api/learning-videos.js')).default;

const makeResponse = () => {
  const res = { statusCode: 200, headers: {}, body: null };
  res.status = code => {
    res.statusCode = code;
    return res;
  };
  res.json = body => {
    res.body = body;
    return res;
  };
  res.setHeader = (key, value) => {
    res.headers[key.toLowerCase()] = value;
  };
  res.end = body => {
    res.body = body;
    return res;
  };
  return res;
};

const request = (method = 'GET') => ({
  method,
  url: '/api/learning-videos?asset=thumbnail&id=123e4567-e89b-42d3-a456-426614174000',
  query: { asset: 'thumbnail', id: '123e4567-e89b-42d3-a456-426614174000' },
  headers: {},
});

describe('learning video thumbnail API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      published: true,
      thumbnail_generated: 1,
    });
    store.findLearningVideoThumbnail.mockResolvedValue({
      thumbnail_data: Buffer.from([0xff, 0xd8, 0xff, 0x00, 0xff, 0xd9]),
    });
  });

  it('serves the generated JPEG for published videos', async () => {
    const res = makeResponse();

    await handler(request(), res);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('image/jpeg');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body).toEqual(Buffer.from([0xff, 0xd8, 0xff, 0x00, 0xff, 0xd9]));
  });

  it('does not expose generated thumbnails for unpublished videos', async () => {
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      published: false,
      thumbnail_generated: 1,
    });
    const res = makeResponse();

    await handler(request(), res);

    expect(res.statusCode).toBe(404);
    expect(store.findLearningVideoThumbnail).not.toHaveBeenCalled();
  });

  it('supports HEAD without returning image bytes', async () => {
    const res = makeResponse();

    await handler(request('HEAD'), res);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-length']).toBe('6');
    expect(res.body).toBeUndefined();
  });
});
