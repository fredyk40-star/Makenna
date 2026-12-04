const SAFE_UPDATE_EVENT = 'makenna:pwa-safe-update';
const UPDATE_BLOCKER_EVENT = 'makenna:pwa-update-blocker-change';
const UPDATE_CHECK_INTERVAL_MS = 60_000;

const updateBlockers = new Set();

export const setPwaUpdateBlocked = (blocker, blocked) => {
  if (blocked) updateBlockers.add(blocker);
  else updateBlockers.delete(blocker);

  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.pwaUpdateBlocked = String(updateBlockers.size > 0);
  }

  if (!blocked && typeof window !== 'undefined') {
    window.dispatchEvent(new Event(UPDATE_BLOCKER_EVENT));
  }
};

export const dispatchPwaSafeUpdateMoment = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SAFE_UPDATE_EVENT));
  }
};

const canSafelyApplyUpdate = () => {
  if (document.visibilityState === 'hidden' || updateBlockers.size > 0) return false;

  const activeElement = document.activeElement;
  if (
    activeElement
    && (activeElement.matches?.('input, textarea, select, [contenteditable="true"]')
      || activeElement.isContentEditable)
  ) {
    return false;
  }

  return !Array.from(document.querySelectorAll('audio, video'))
    .some((media) => !media.paused && !media.ended);
};

export const registerServiceWorker = () => {
  if (!('serviceWorker' in navigator)) return undefined;

  let registration;
  let disposed = false;
  let hasBeenControlled = Boolean(navigator.serviceWorker.controller);
  let safeMomentAvailable = false;
  let updateActivationRequested = false;
  let controllerChangePending = false;
  let updateCheckInFlight = false;
  let forceUpdateCheckPending = false;
  let lastUpdateCheckAt = 0;
  let reloadingForUpdate = false;

  const reloadForUpdate = () => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    window.location.reload();
  };

  const applyWaitingUpdate = () => {
    if (
      disposed
      || !registration?.waiting
      || !safeMomentAvailable
      || updateActivationRequested
      || !canSafelyApplyUpdate()
    ) {
      return;
    }

    try {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      updateActivationRequested = true;
    } catch (error) {
      console.warn('The downloaded app update could not be activated yet:', error);
    }
  };

  const handleSafeUpdateMoment = () => {
    safeMomentAvailable = true;
    applyWaitingUpdate();
    if (controllerChangePending && canSafelyApplyUpdate()) {
      controllerChangePending = false;
      reloadForUpdate();
    }
  };

  const checkForUpdate = async (force = false) => {
    if (disposed || !registration || !navigator.onLine) return;
    if (updateCheckInFlight) {
      if (force) forceUpdateCheckPending = true;
      return;
    }
    if (force) forceUpdateCheckPending = false;

    const now = Date.now();
    if (!force && now - lastUpdateCheckAt < UPDATE_CHECK_INTERVAL_MS) return;

    lastUpdateCheckAt = now;
    updateCheckInFlight = true;
    try {
      await registration.update();
    } catch (error) {
      console.warn('PWA update check failed; it will retry when connectivity returns:', error);
    } finally {
      updateCheckInFlight = false;
      applyWaitingUpdate();
      if (forceUpdateCheckPending && navigator.onLine) {
        forceUpdateCheckPending = false;
        void checkForUpdate(true);
      }
    }
  };

  const handleUpdateFound = () => {
    const worker = registration?.installing;
    if (!worker) return;

    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) {
        safeMomentAvailable = false;
        updateActivationRequested = false;
        applyWaitingUpdate();
      }
    });
  };

  const handleControllerChange = () => {
    if (!navigator.serviceWorker.controller) return;
    if (!hasBeenControlled) {
      hasBeenControlled = true;
      return;
    }
    if (updateActivationRequested && safeMomentAvailable && canSafelyApplyUpdate()) {
      reloadForUpdate();
      return;
    }
    controllerChangePending = true;
    safeMomentAvailable = false;
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      handleSafeUpdateMoment();
      void checkForUpdate();
    }
  };

  const handleOnline = () => {
    void checkForUpdate(true);
  };

  const handleFocus = () => {
    void checkForUpdate();
  };

  const handleFocusOut = handleSafeUpdateMoment;
  const handleMediaEnded = handleSafeUpdateMoment;

  window.addEventListener(SAFE_UPDATE_EVENT, handleSafeUpdateMoment);
  window.addEventListener(UPDATE_BLOCKER_EVENT, handleSafeUpdateMoment);
  window.addEventListener('online', handleOnline);
  window.addEventListener('focus', handleFocus);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('focusout', handleFocusOut);
  document.addEventListener('ended', handleMediaEnded, true);

  const initialize = async () => {
    try {
      registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
      if (disposed) return;

      console.info('ServiceWorker registered successfully');
      registration.addEventListener('updatefound', handleUpdateFound);
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

      if (registration.waiting && navigator.serviceWorker.controller) {
        updateActivationRequested = false;
      }

      void checkForUpdate(true);
    } catch (error) {
      console.warn('ServiceWorker registration failed (app will still work):', error);
    }
  };

  if (document.readyState === 'complete') {
    void initialize();
  } else {
    window.addEventListener('load', initialize, { once: true });
  }

  return () => {
    disposed = true;
    window.removeEventListener(SAFE_UPDATE_EVENT, handleSafeUpdateMoment);
    window.removeEventListener(UPDATE_BLOCKER_EVENT, handleSafeUpdateMoment);
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('focus', handleFocus);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    document.removeEventListener('focusout', handleFocusOut);
    document.removeEventListener('ended', handleMediaEnded, true);
    window.removeEventListener('load', initialize);
    registration?.removeEventListener('updatefound', handleUpdateFound);
    navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
  };
};

export const checkOfflineStatus = () => {
  return !navigator.onLine;
};

export const getAppVersion = () => {
  return '1.0.0';
};
