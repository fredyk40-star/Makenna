const RELOAD_KEY = 'makenna-chunk-reload-at';
const RELOAD_WINDOW_MS = 15_000;

export const isChunkLoadError = (error) => {
  const message = String(error?.message || error || '');
  return /chunk|dynamically imported|importing a module script failed|module script failed/i.test(message);
};

export const reloadOnceForChunkLoad = () => {
  try {
    const lastReload = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    const elapsed = Date.now() - lastReload;
    if (lastReload && elapsed >= 0 && elapsed < RELOAD_WINDOW_MS) return false;

    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
};
