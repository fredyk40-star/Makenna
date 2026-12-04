import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  postApi: vi.fn(),
  getSessionToken: vi.fn(() => 'developer-session'),
  createVideoThumbnail: vi.fn(async () => 'generated-jpeg-base64'),
}));

vi.mock('./ChildAccountService', () => ({ postApi: mocks.postApi }));
vi.mock('./DeveloperService', () => ({
  DeveloperService: { getSessionToken: mocks.getSessionToken },
}));
vi.mock('../utils/videoThumbnail', () => ({
  createVideoThumbnail: mocks.createVideoThumbnail,
}));

const { LearningVideoService } = await import('./LearningVideoService');
const uploadId = '123e4567-e89b-42d3-a456-426614174000';

const videoFile = (size) => ({
  size,
  type: 'video/mp4',
  slice: (start, end) => {
    const length = Math.max(0, Math.min(end, size) - Math.min(start, size));
    return { arrayBuffer: async () => new Uint8Array(length).fill(65).buffer };
  },
});

describe('LearningVideoService uploads', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends bounded chunks before publishing a TiDB-backed video', async () => {
    mocks.postApi.mockImplementation(async (_endpoint, body) => {
      if (body.action === 'request_upload') {
        return { success: true, id: uploadId, chunkBytes: 1024 * 1024, totalChunks: 2 };
      }
      if (body.action === 'save') return { success: true, video: { id: uploadId } };
      return { success: true };
    });

    await LearningVideoService.uploadVideo({
      file: videoFile(1024 * 1024 + 2),
      title: 'First sounds',
      description: '',
      category: 'Alphabet',
      captionsUrl: '',
      thumbnailUrl: 'https://cdn.example.test/first-sounds.jpg',
    });

    const calls = mocks.postApi.mock.calls.map(([, body]) => body);
    expect(calls.map(body => body.action)).toEqual([
      'request_upload',
      'upload_chunk',
      'upload_chunk',
      'save',
    ]);
    expect(calls[1].chunkIndex).toBe(0);
    expect(calls[2]).toMatchObject({ chunkIndex: 1, chunkBase64: 'QUE=' });
    expect(calls[3].video).toMatchObject({
      id: uploadId,
      sourceType: 'upload',
      thumbnailUrl: 'https://cdn.example.test/first-sounds.jpg',
    });
    expect(calls.every(body => body.developerToken === 'developer-session')).toBe(true);
    expect(mocks.createVideoThumbnail).not.toHaveBeenCalled();
  });

  it('creates a thumbnail before uploading when no custom thumbnail was supplied', async () => {
    mocks.postApi.mockImplementation(async (_endpoint, body) => {
      if (body.action === 'request_upload') {
        return { success: true, id: uploadId, chunkBytes: 1024 * 1024, totalChunks: 1 };
      }
      if (body.action === 'save') return { success: true, video: { id: uploadId } };
      return { success: true };
    });
    const file = videoFile(2);

    await LearningVideoService.uploadVideo({
      file,
      title: 'First sounds',
      description: '',
      category: 'Alphabet',
      captionsUrl: '',
    });

    expect(mocks.createVideoThumbnail).toHaveBeenCalledWith(file);
    const saveRequest = mocks.postApi.mock.calls.find(([, body]) => body.action === 'save');
    expect(saveRequest[1].video.thumbnailBase64).toBe('generated-jpeg-base64');
  });

  it('cancels the TiDB upload session if sending a chunk fails', async () => {
    mocks.postApi.mockImplementation(async (_endpoint, body) => {
      if (body.action === 'request_upload') {
        return { success: true, id: uploadId, chunkBytes: 1024 * 1024, totalChunks: 1 };
      }
      if (body.action === 'upload_chunk') throw new Error('chunk failed');
      return { success: true };
    });

    await expect(LearningVideoService.uploadVideo({
      file: videoFile(2),
      title: 'First sounds',
      description: '',
      category: 'Alphabet',
      captionsUrl: '',
    })).rejects.toThrow('chunk failed');

    expect(mocks.postApi.mock.calls.map(([, body]) => body.action)).toEqual([
      'request_upload',
      'upload_chunk',
      'cancel_upload',
    ]);
  });

  it('updates video metadata without resending the uploaded media source', async () => {
    mocks.postApi.mockResolvedValue({
      success: true,
      video: { id: uploadId, title: 'Updated lesson', sourceType: 'upload' },
    });

    await expect(LearningVideoService.updateVideo(uploadId, {
      title: 'Updated lesson',
      description: 'A new description',
      category: 'Alphabet',
      captionsUrl: 'https://cdn.example.test/captions.vtt',
      thumbnailUrl: 'https://cdn.example.test/updated-thumbnail.jpg',
    })).resolves.toMatchObject({
      id: uploadId,
      title: 'Updated lesson',
      sourceType: 'upload',
    });

    expect(mocks.postApi).toHaveBeenCalledWith('learning-videos', {
      action: 'update',
      id: uploadId,
      video: {
        title: 'Updated lesson',
        description: 'A new description',
        category: 'Alphabet',
        captionsUrl: 'https://cdn.example.test/captions.vtt',
        thumbnailUrl: 'https://cdn.example.test/updated-thumbnail.jpg',
      },
      developerToken: 'developer-session',
    });
  });
});
