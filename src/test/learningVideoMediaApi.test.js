import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = vi.hoisted(() => ({
  findLearningVideo: vi.fn(),
  getLearningVideoChunks: vi.fn(),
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
  res.setHeader = (key, value) => {
    res.headers[key.toLowerCase()] = value;
  };
  res.end = body => {
    res.body = body;
    return res;
  };
  return res;
};

const request = ({ method = 'GET', range } = {}) => ({
  method,
  url: '/api/learning-videos?asset=media&id=123e4567-e89b-42d3-a456-426614174000',
  query: { asset: 'media', id: '123e4567-e89b-42d3-a456-426614174000' },
  headers: range ? { range } : {},
});

describe('learning video media API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    store.findLearningVideo.mockResolvedValue({
      id: '123e4567-e89b-42d3-a456-426614174000',
      source_type: 'upload',
      content_type: 'video/mp4',
      file_size: 6,
      published: true,
    });
    store.getLearningVideoChunks.mockResolvedValue([{
      chunk_index: 0,
      chunk_data: Buffer.from('abcdef'),
    }]);
  });

  it('serves a bounded byte range for browser video seeking', async () => {
    const res = makeResponse();

    await handler(request({ range: 'bytes=1-4' }), res);

    expect(res.statusCode).toBe(206);
    expect(res.headers['content-range']).toBe('bytes 1-4/6');
    expect(res.headers['accept-ranges']).toBe('bytes');
    expect(res.body.toString()).toBe('bcde');
    expect(store.getLearningVideoChunks).toHaveBeenCalledWith(
      '123e4567-e89b-42d3-a456-426614174000',
      0,
      0,
    );
  });

  it('serves the complete small file when the browser sends no Range header', async () => {
    const res = makeResponse();

    await handler(request(), res);

    expect(res.statusCode).toBe(200);
    expect(res.body.toString()).toBe('abcdef');
    expect(res.headers['content-length']).toBe('6');
  });

  it('answers HEAD requests without loading video chunks', async () => {
    const res = makeResponse();

    await handler(request({ method: 'HEAD', range: 'bytes=2-4' }), res);

    expect(res.statusCode).toBe(206);
    expect(res.headers['content-length']).toBe('3');
    expect(res.body).toBeUndefined();
    expect(store.getLearningVideoChunks).not.toHaveBeenCalled();
  });

  it('streams a full upload in bounded TiDB chunks', async () => {
    const chunkBytes = 1024 * 1024;
    store.findLearningVideo.mockResolvedValueOnce({
      id: '123e4567-e89b-42d3-a456-426614174000',
      source_type: 'upload',
      content_type: 'video/mp4',
      file_size: chunkBytes + 2,
      published: true,
    });
    store.getLearningVideoChunks.mockResolvedValueOnce([
      { chunk_index: 0, chunk_data: Buffer.alloc(chunkBytes, 97) },
      { chunk_index: 1, chunk_data: Buffer.from('bc') },
    ]);
    const res = makeResponse();
    const writes = [];
    res.write = part => {
      writes.push(part);
      return true;
    };

    await handler(request(), res);

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-length']).toBe(String(chunkBytes + 2));
    expect(writes.map(part => part.length)).toEqual([chunkBytes, 2]);
    expect(Buffer.concat(writes).subarray(-2).toString()).toBe('bc');
  });

  it('rejects unsatisfiable ranges with a proper Content-Range response', async () => {
    const res = makeResponse();

    await handler(request({ range: 'bytes=8-9' }), res);

    expect(res.statusCode).toBe(416);
    expect(res.headers['content-range']).toBe('bytes */6');
    expect(res.body).toBeUndefined();
  });
});
