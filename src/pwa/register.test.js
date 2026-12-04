import { afterEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import {
  registerServiceWorker,
  setPwaUpdateBlocked,
} from './register';

describe('registerServiceWorker', () => {
  const serviceWorkerDescriptor = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
  let disposeRegistration;

  afterEach(() => {
    disposeRegistration?.();
    disposeRegistration = undefined;
    setPwaUpdateBlocked('test-recording', false);
    if (serviceWorkerDescriptor) {
      Object.defineProperty(navigator, 'serviceWorker', serviceWorkerDescriptor);
    } else {
      delete navigator.serviceWorker;
    }
  });

  const configureServiceWorker = (registration) => {
    const serviceWorker = {
      controller: {},
      register: vi.fn().mockResolvedValue(registration),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    });
    return serviceWorker;
  };

  const createRegistration = (overrides = {}) => ({
    waiting: null,
    installing: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    update: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  });

  it('does not inject a duplicate install button', () => {
    configureServiceWorker(createRegistration());
    disposeRegistration = registerServiceWorker();

    expect(document.getElementById('makenna-install-button')).toBeNull();
  });

  it('activates a waiting update at a safe moment', async () => {
    const waitingWorker = { postMessage: vi.fn() };
    const registration = createRegistration({ waiting: waitingWorker });
    const serviceWorker = configureServiceWorker(registration);
    disposeRegistration = registerServiceWorker();

    await waitFor(() => {
      expect(serviceWorker.register).toHaveBeenCalledWith('/sw.js', { updateViaCache: 'none' });
      expect(registration.update).toHaveBeenCalledOnce();
    });
    expect(waitingWorker.postMessage).not.toHaveBeenCalled();

    window.dispatchEvent(new Event('makenna:pwa-safe-update'));
    await waitFor(() => {
      expect(waitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    });
  });

  it('checks for an update immediately when connectivity returns', async () => {
    const registration = createRegistration();
    const serviceWorker = configureServiceWorker(registration);
    disposeRegistration = registerServiceWorker();

    await waitFor(() => expect(registration.update).toHaveBeenCalledOnce());
    window.dispatchEvent(new Event('online'));

    await waitFor(() => expect(registration.update).toHaveBeenCalledTimes(2));
    expect(serviceWorker.register).toHaveBeenCalledOnce();
  });

  it('queues a reconnect update check if the startup check is still running', async () => {
    let finishInitialCheck;
    const registration = createRegistration();
    registration.update = vi.fn()
      .mockImplementationOnce(() => new Promise((resolve) => {
        finishInitialCheck = resolve;
      }))
      .mockResolvedValue(undefined);
    configureServiceWorker(registration);
    disposeRegistration = registerServiceWorker();

    await waitFor(() => expect(registration.update).toHaveBeenCalledOnce());
    window.dispatchEvent(new Event('online'));
    finishInitialCheck();

    await waitFor(() => expect(registration.update).toHaveBeenCalledTimes(2));
  });

  it('does not activate an update while a recording is being saved', async () => {
    const waitingWorker = { postMessage: vi.fn() };
    const registration = createRegistration({ waiting: waitingWorker });
    configureServiceWorker(registration);
    setPwaUpdateBlocked('test-recording', true);
    disposeRegistration = registerServiceWorker();

    await waitFor(() => expect(registration.update).toHaveBeenCalledOnce());
    window.dispatchEvent(new Event('makenna:pwa-safe-update'));
    expect(waitingWorker.postMessage).not.toHaveBeenCalled();

    setPwaUpdateBlocked('test-recording', false);
    await waitFor(() => {
      expect(waitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    });
  });
});
