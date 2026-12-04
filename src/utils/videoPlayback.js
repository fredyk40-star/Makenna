const getYoutubeId = (url) => {
  const host = url.hostname.toLowerCase();
  if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
  if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') return url.searchParams.get('v') || '';
    const match = url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/);
    return match?.[1] || '';
  }
  return '';
};

const getSafeHttpsUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.toString() : '';
  } catch {
    return '';
  }
};

export const getVideoThumbnail = (videoUrl, thumbnailUrl = '') => {
  if (typeof thumbnailUrl === 'string' && thumbnailUrl.startsWith('/')) {
    try {
      const localUrl = new URL(thumbnailUrl, 'https://makenna.local');
      const id = localUrl.searchParams.get('id');
      if (localUrl.origin === 'https://makenna.local'
        && localUrl.pathname === '/api/learning-video-thumbnail'
        && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id || '')
        && [...localUrl.searchParams.keys()].length === 1) {
        return `${localUrl.pathname}?id=${id}`;
      }
    } catch {
      return null;
    }
  }

  const suppliedUrl = getSafeHttpsUrl(thumbnailUrl);
  if (suppliedUrl) return suppliedUrl;

  const safeVideoUrl = getSafeHttpsUrl(videoUrl);
  if (!safeVideoUrl) return null;
  const url = new URL(safeVideoUrl);

  const youtubeId = getYoutubeId(url);
  return /^[A-Za-z0-9_-]{11}$/.test(youtubeId)
    ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
    : null;
};

export const getVideoPlayback = (value) => {
  if (typeof value === 'string' && value.startsWith('/')) {
    let localUrl;
    try {
      localUrl = new URL(value, 'https://makenna.local');
    } catch {
      return null;
    }
    const id = localUrl.searchParams.get('id');
    if (localUrl.origin === 'https://makenna.local'
      && localUrl.pathname === '/api/learning-video-media'
      && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id || '')
      && [...localUrl.searchParams.keys()].length === 1) {
      return { type: 'file', src: `${localUrl.pathname}?id=${id}` };
    }
    return null;
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return null;

  const youtubeId = getYoutubeId(url);
  if (/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
    return {
      type: 'embed',
      src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
    };
  }

  const host = url.hostname.toLowerCase();
  if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) {
    const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/|$)/);
    if (match) {
      return {
        type: 'embed',
        src: `https://player.vimeo.com/video/${match[1]}?dnt=1`,
      };
    }
  }

  if (/\.(mp4|webm|ogv|ogg)$/i.test(url.pathname)) {
    return { type: 'file', src: url.toString() };
  }
  return null;
};
