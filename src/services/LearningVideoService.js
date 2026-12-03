import { postApi } from './ChildAccountService';
import { DeveloperService } from './DeveloperService';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const SUPPORTED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);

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

  static async uploadVideo({ file, title, description, category, captionsUrl }) {
    if (!file || typeof file.size !== 'number' || typeof file.type !== 'string') {
      throw new Error('Choose a video file to upload.');
    }
    if (!SUPPORTED_VIDEO_TYPES.has(file.type)) throw new Error('Choose an MP4 or WebM video file.');
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      throw new Error('Video files must be 20 MB or smaller.');
    }

    const upload = await postVideoAction('request_upload', {
      contentType: file.type,
      fileSize: file.size,
    });

    try {
      const uploadResponse = await fetch(upload.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!uploadResponse.ok) {
        throw new Error('The video could not be uploaded. Check your connection and try again.');
      }
    } catch (error) {
      try {
        await postVideoAction('cancel_upload', { storagePath: upload.storagePath });
      } catch (cleanupError) {
        console.error('Could not clean up an unfinished video upload:', cleanupError.message);
      }
      throw error;
    }

    try {
      const result = await postVideoAction('save', {
        video: {
          id: upload.id,
          title,
          description,
          category,
          captionsUrl,
          sourceType: 'upload',
          storagePath: upload.storagePath,
        },
      });
      return result.video;
    } catch (error) {
      if (error.status && error.status < 500) {
        try {
          await postVideoAction('cancel_upload', { storagePath: upload.storagePath });
        } catch (cleanupError) {
          console.error('Could not clean up an unfinished video upload:', cleanupError.message);
        }
      }
      throw error;
    }
  }

  static async deleteVideo(id) {
    await postVideoAction('delete', { id });
  }
}

export default LearningVideoService;
