let reloadingForUpdate = false;
let pendingUpdateWorker = null;

const reloadOnce = (hadController) => {
  if (reloadingForUpdate || !hadController) return;
  reloadingForUpdate = true;
  console.info('A newer app version is available. Reloading...');
  window.location.reload();
};

export const applyPendingUpdate = () => {
  if (pendingUpdateWorker) {
    pendingUpdateWorker.postMessage({ type: 'SKIP_WAITING' });
  }
  window.location.reload();
};

export const registerServiceWorker = () => {
  if (!('serviceWorker' in navigator)) return undefined;

  window.__makennaApplyUpdate = applyPendingUpdate;

  window.addEventListener('load', () => {
    // Only reload clients that were already running an older app. A first-time
    // install should not interrupt the current session.
    const hadController = Boolean(navigator.serviceWorker.controller);

    const watchWorker = (worker) => {
      if (!worker) return;

      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') {
          pendingUpdateWorker = worker;
          // Let the user choose when to switch; the button posts SKIP_WAITING.
          showUpdateNotification();
        } else if (worker.state === 'activated') {
          reloadOnce(hadController);
        }
      });

      if (worker.state === 'installed') {
        pendingUpdateWorker = worker;
        showUpdateNotification();
      }
    };

    const checkForUpdate = async (registration) => {
      try {
        watchWorker(registration.waiting);
        await registration.update();
      } catch {
        // The app still works offline; updates retry on the next visit/focus.
      }
    };

    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        console.log('ServiceWorker registered successfully');

        registration.addEventListener('updatefound', () => {
          watchWorker(registration.installing);
        });

        checkForUpdate(registration);
      })
      .catch((error) => {
        console.warn('ServiceWorker registration failed (app will still work):', error);
      });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      reloadOnce(hadController);
    });

    window.addEventListener('focus', () => {
      navigator.serviceWorker.getRegistration()
        .then((registration) => {
          if (registration) checkForUpdate(registration);
        })
        .catch(() => {
          // Ignore transient registration lookup failures.
        });
    });
  });

  return undefined;
};

export const showUpdateNotification = () => {
  if (document.getElementById('makenna-update-notification')) return;

  const updateDiv = document.createElement('div');
  updateDiv.id = 'makenna-update-notification';
  updateDiv.className = 'fixed bottom-24 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50';
  updateDiv.setAttribute('role', 'alert');
  updateDiv.setAttribute('aria-live', 'polite');

  const card = document.createElement('div');
  card.className = 'glassmorphism rounded-2xl p-4 shadow-soft border border-white/20';

  const row = document.createElement('div');
  row.className = 'flex items-center justify-between gap-3';

  const textWrap = document.createElement('div');
  const title = document.createElement('h4');
  title.className = 'font-bold text-gray-800 dark:text-white';
  title.textContent = 'Update Available! ✨';
  const body = document.createElement('p');
  body.className = 'text-sm text-gray-600 dark:text-gray-300';
  body.textContent = 'New features are ready';
  textWrap.append(title, body);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn-primary text-sm py-2 px-4 rounded-xl';
  button.setAttribute('aria-label', 'Update app now');
  button.textContent = 'Update Now';
  button.addEventListener('click', applyPendingUpdate);

  row.append(textWrap, button);
  card.appendChild(row);
  updateDiv.appendChild(card);
  document.body.appendChild(updateDiv);
};

export const checkOfflineStatus = () => {
  return !navigator.onLine;
};

export const getAppVersion = () => {
  return '1.0.0';
};