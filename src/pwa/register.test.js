import { afterEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { registerServiceWorker } from './register';

describe('registerServiceWorker', () => {
  const serviceWorkerDescriptor = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  afterEach(() => {
    document.getElementById('makenna-install-button')?.remove();
    document.getElementById('makenna-update-notification')?.remove();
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

  it('activates waiting updates without showing a recurring update banner', async () => {
    const waitingWorker = { postMessage: vi.fn() };
    const registration = {
      waiting: waitingWorker,
      addEventListener: vi.fn(),
      update: vi.fn().mockResolvedValue(undefined),
    };
    const serviceWorker = {
      controller: {},
      register: vi.fn().mockResolvedValue(registration),
      addEventListener: vi.fn(),
      getRegistration: vi.fn().mockResolvedValue(registration),
    };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    });

    registerServiceWorker();
    window.dispatchEvent(new Event('load'));

    await waitFor(() => {
      expect(serviceWorker.register).toHaveBeenCalledWith('/sw.js', { updateViaCache: 'none' });
    });

    expect(waitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    expect(document.getElementById('makenna-update-notification')).toBeNull();
  });
});
