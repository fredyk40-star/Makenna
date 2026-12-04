import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVideoThumbnail, createVideoThumbnailFromUrl } from './videoThumbnail';

describe('createVideoThumbnail', () => {
  let originalCreateObjectURL;
  let originalRevokeObjectURL;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalCreateObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: originalCreateObjectURL });
    } else {
      delete URL.createObjectURL;
    }
    if (originalRevokeObjectURL) {
      Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: originalRevokeObjectURL });
    } else {
      delete URL.revokeObjectURL;
    }
  });

  it('captures and downsizes a frame from the uploaded video', async () => {
    const listeners = {};
    const video = {
      duration: 10,
      readyState: 1,
      videoWidth: 640,
      videoHeight: 480,
      addEventListener: vi.fn((name, listener) => { listeners[name] = listener; }),
      removeEventListener: vi.fn((name) => { delete listeners[name]; }),
      load: vi.fn(),
      pause: vi.fn(),
      removeAttribute: vi.fn(),
      set src(value) {
        this.source = value;
        queueMicrotask(() => listeners.loadedmetadata?.());
      },
      set currentTime(value) {
        this.time = value;
        this.readyState = 2;
        queueMicrotask(() => listeners.seeked?.());
      },
    };
    const drawImage = vi.fn();
    const canvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({ drawImage })),
      toDataURL: vi.fn(() => 'data:image/jpeg;base64,ZmFrZS1qcGVn'),
    };
    const createObjectURL = vi.fn(() => 'blob:video');
    const revokeObjectURL = vi.fn();
    originalCreateObjectURL = URL.createObjectURL;
    originalRevokeObjectURL = URL.revokeObjectURL;
    const createElement = document.createElement.bind(document);
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
    vi.spyOn(document, 'createElement').mockImplementation((tagName) => {
      if (tagName === 'video') return video;
      if (tagName === 'canvas') return canvas;
      return createElement(tagName);
    });

    await expect(createVideoThumbnail({ name: 'lesson.mp4' })).resolves.toBe('ZmFrZS1qcGVn');

    expect(video.time).toBe(1);
    expect(canvas.width).toBe(320);
    expect(canvas.height).toBe(180);
    expect(drawImage).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:video');
  });

  it('allows backfilling only for a valid first-party uploaded-video URL', () => {
    expect(() => createVideoThumbnailFromUrl('https://outside.example/video.mp4')).toThrow(
      'Only uploaded videos can have a thumbnail generated this way.',
    );
    expect(() => createVideoThumbnailFromUrl('/api/learning-video-media?id=invalid')).toThrow(
      'Only uploaded videos can have a thumbnail generated this way.',
    );
  });
});
