import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getChildToken: vi.fn(() => 'child-token'),
}));

vi.mock('./ChildAccountService', () => ({
  ChildAccountService: { getChildToken: mocks.getChildToken },
}));

const { PushNotificationService } = await import('./PushNotificationService');

describe('PushNotificationService', () => {
  const serviceWorkerDescriptor = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
  const pushManagerDescriptor = Object.getOwnPropertyDescriptor(window, 'PushManager');

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    if (serviceWorkerDescriptor) {
      Object.defineProperty(navigator, 'serviceWorker', serviceWorkerDescriptor);
    } else {
      delete navigator.serviceWorker;
    }
    if (pushManagerDescriptor) {
      Object.defineProperty(window, 'PushManager', pushManagerDescriptor);
    } else {
      delete window.PushManager;
    }
  });

  it('waits for the active service worker before creating a push subscription', async () => {
    const subscription = {
      endpoint: 'https://push.example.test/subscription',
      toJSON: () => ({ endpoint: 'https://push.example.test/subscription', keys: { p256dh: 'key', auth: 'auth' } }),
    };
    const pendingRegistration = {
      active: null,
      pushManager: { subscribe: vi.fn() },
    };
    const activeRegistration = {
      active: { state: 'activated' },
      pushManager: { subscribe: vi.fn().mockResolvedValue(subscription) },
    };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistration: vi.fn().mockResolvedValue(pendingRegistration),
        register: vi.fn(),
        ready: Promise.resolve(activeRegistration),
      },
    });
    Object.defineProperty(window, 'PushManager', { configurable: true, value: function PushManager() {} });
    vi.stubGlobal('Notification', {
      permission: 'granted',
      requestPermission: vi.fn().mockResolvedValue('granted'),
    });
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, publicKey: 'AQID' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      }));

    await PushNotificationService.enable('child-1');

    expect(pendingRegistration.pushManager.subscribe).not.toHaveBeenCalled();
    expect(activeRegistration.pushManager.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: new Uint8Array([1, 2, 3]),
    });
  });
});
