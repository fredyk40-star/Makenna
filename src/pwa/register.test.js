import { afterEach, describe, expect, it } from 'vitest';
import { registerServiceWorker } from './register';

describe('registerServiceWorker', () => {
  const serviceWorkerDescriptor = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  afterEach(() => {
    document.getElementById('makenna-install-button')?.remove();
    delete window.__makennaApplyUpdate;
    if (serviceWorkerDescriptor) {
      Object.defineProperty(navigator, 'serviceWorker', serviceWorkerDescriptor);
    } else {
      delete navigator.serviceWorker;
    }
  });

  it('does not inject a duplicate install button', () => {
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {},
    });

    registerServiceWorker();
    window.dispatchEvent(new Event('beforeinstallprompt'));

    expect(document.getElementById('makenna-install-button')).toBeNull();
  });
});
