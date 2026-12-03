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

export const getVideoPlayback = (value) => {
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
