import { postApi } from './ChildAccountService';
import { DeveloperService } from './DeveloperService';
import { createVideoThumbnail } from '../utils/videoThumbnail';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const CHUNK_BYTES = 1024 * 1024;
const SUPPORTED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);

const toBase64 = (bytes) => {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
};

const readResponse = async (response) => {
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The video library returned an invalid response.');
  }
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'The video library could not complete this request.');
  }
  return data;
};

const postVideoAction = (action, data = {}) => postApi('learning-videos', {
  ...data,
  action,
  developerToken: DeveloperService.getSessionToken(),
});

export class LearningVideoService {
  static async getPublishedVideos() {
    const response = await fetch('/api/learning-videos');
    const data = await readResponse(response);
    return Array.isArray(data.videos) ? data.videos : [];
  }

  static async getDeveloperVideos() {
    const data = await postVideoAction('list');
    return Array.isArray(data.videos) ? data.videos : [];
  }

  static async addHostedVideo(video) {
    const data = await postVideoAction('save', {
      video: { ...video, sourceType: 'url' },
    });
    return data.video;
  }

  static async uploadVideo({ file, title, description, category, captionsUrl, thumbnailUrl }) {
    if (!file || typeof file.size !== 'number' || typeof file.type !== 'string') {
      throw new Error('Choose a video file to upload.');
    }
    if (!SUPPORTED_VIDEO_TYPES.has(file.type)) throw new Error('Choose an MP4 or WebM video file.');
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      throw new Error('Video files must be 20 MB or smaller.');
    }
    let thumbnailBase64 = '';
    if (!thumbnailUrl) {
      try {
        thumbnailBase64 = await createVideoThumbnail(file);
      } catch (thumbnailError) {
        throw new Error(`Could not create a thumbnail from this video. Add an HTTPS thumbnail URL or choose another video. ${thumbnailError.message}`);
      }
    }

    const upload = await postVideoAction('request_upload', {
      contentType: file.type,
      fileSize: file.size,
    });

    try {
      const totalChunks = Math.ceil(file.size / CHUNK_BYTES);
      if (upload.chunkBytes !== CHUNK_BYTES || upload.totalChunks !== totalChunks) {
        throw new Error('The server returned an invalid upload configuration.');
      }
      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex += 1) {
        const start = chunkIndex * CHUNK_BYTES;
        const bytes = new Uint8Array(await file.slice(start, start + CHUNK_BYTES).arrayBuffer());
        await postVideoAction('upload_chunk', {
          id: upload.id,
          chunkIndex,
          chunkBase64: toBase64(bytes),
        });
      }
      const result = await postVideoAction('save', {
        video: {
          id: upload.id,
          title,
          description,
          category,
          captionsUrl,
          thumbnailUrl,
          thumbnailBase64,
          sourceType: 'upload',
        },
      });
      return result.video;
    } catch (error) {
      try {
        await postVideoAction('cancel_upload', { id: upload.id });
      } catch (cleanupError) {
        console.error('Could not clean up an unfinished TiDB video upload:', cleanupError.message);
      }
      throw error;
    }
  }

  static async updateVideo(id, { title, description, category, captionsUrl, thumbnailUrl }) {
    const data = await postVideoAction('update', {
      id,
      video: { title, description, category, captionsUrl, thumbnailUrl },
    });
    return data.video;
  }

  static async generateVideoThumbnail(id, thumbnailBase64) {
    const data = await postVideoAction('generate_thumbnail', { id, thumbnailBase64 });
    return data.video;
  }

  static async deleteVideo(id) {
    await postVideoAction('delete', { id });
  }
}

export default LearningVideoService;
