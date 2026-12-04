import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  setVapidDetails: vi.fn(),
  sendNotification: vi.fn(),
}));

vi.mock('web-push', () => ({
  setVapidDetails: (...args) => state.setVapidDetails(...args),
  sendNotification: (...args) => state.sendNotification(...args),
}));

const {
  normalizePushPreferences,
  sendPushToSubscriptions,
  validatePushEndpoint,
} = await import('../../api/_lib/web-push.js');

const makeStore = () => ({
  claimPushDelivery: vi.fn().mockResolvedValue(true),
  releasePushDelivery: vi.fn().mockResolvedValue(undefined),
  deletePushSubscription: vi.fn().mockResolvedValue(undefined),
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('VAPID_PUBLIC_KEY', 'public');
  vi.stubEnv('VAPID_PRIVATE_KEY', 'private');
  vi.stubEnv('VAPID_SUBJECT', 'mailto:admin@example.test');
  state.sendNotification.mockResolvedValue(undefined);
});

describe('Web Push delivery', () => {
  it('uses safe defaults for missing subscription preferences', () => {
    expect(normalizePushPreferences(null)).toEqual({
      videos: true,
      milestones: true,
      updates: true,
      reminders: false,
    });
  });

  it('allows supported push providers and rejects non-HTTPS or untrusted hosts', () => {
    expect(validatePushEndpoint('https://fcm.googleapis.com/fcm/send/abc'))
      .toBe('https://fcm.googleapis.com/fcm/send/abc');
    expect(() => validatePushEndpoint('http://fcm.googleapis.com/fcm/send/abc')).toThrow();
    expect(() => validatePushEndpoint('https://127.0.0.1/private')).toThrow();
    expect(() => validatePushEndpoint('https://attacker.example/push')).toThrow();
  });

  it('sends only to subscriptions opted into the event and claims delivery once', async () => {
    const store = makeStore();
    const subscriptions = [
      {
        endpoint_hash: 'hash-one',
        child_id: 'kid12345678',
        endpoint: 'https://fcm.googleapis.com/fcm/send/one',
        p256dh: 'public-key',
        auth: 'auth-key',
        preferences: { videos: true },
      },
      {
        endpoint_hash: 'hash-two',
        child_id: 'kid12345678',
        endpoint: 'https://fcm.googleapis.com/fcm/send/two',
        p256dh: 'public-key',
        auth: 'auth-key',
        preferences: { videos: false },
      },
    ];

    const result = await sendPushToSubscriptions(store, subscriptions, 'videos', {
      id: 'new_video_1',
      title: 'A new learning video!',
      body: 'Ready to watch.',
      url: '/videos',
    });

    expect(result).toEqual({ sent: 1, failed: 0, expired: 0, duplicate: 0, unavailable: false });
    expect(store.claimPushDelivery).toHaveBeenCalledOnce();
    expect(state.sendNotification).toHaveBeenCalledOnce();
    expect(state.sendNotification.mock.calls[0][0].endpoint).toBe(subscriptions[0].endpoint);
  });

  it('removes push endpoints that the service reports as expired', async () => {
    const store = makeStore();
    state.sendNotification.mockRejectedValue({ statusCode: 410, message: 'Expired' });
    const subscription = {
      endpoint_hash: 'hash-one',
      child_id: 'kid12345678',
      endpoint: 'https://fcm.googleapis.com/fcm/send/one',
      p256dh: 'public-key',
      auth: 'auth-key',
      preferences: { videos: true },
    };

    const result = await sendPushToSubscriptions(store, [subscription], 'videos', {
      id: 'new_video_1',
      title: 'Video',
      body: 'Ready.',
      url: '/videos',
    });

    expect(result.expired).toBe(1);
    expect(store.deletePushSubscription).toHaveBeenCalledWith('hash-one', 'kid12345678');
  });

  it('does not send an event that was already claimed for a device', async () => {
    const store = makeStore();
    store.claimPushDelivery.mockResolvedValue(false);
    const subscription = {
      endpoint_hash: 'hash-one',
      child_id: 'kid12345678',
      endpoint: 'https://fcm.googleapis.com/fcm/send/one',
      p256dh: 'public-key',
      auth: 'auth-key',
      preferences: { videos: true },
    };

    const result = await sendPushToSubscriptions(store, [subscription], 'videos', {
      id: 'new_video_1',
      title: 'Video',
      body: 'Ready.',
      url: '/videos',
    });

    expect(result.duplicate).toBe(1);
    expect(state.sendNotification).not.toHaveBeenCalled();
  });
});
