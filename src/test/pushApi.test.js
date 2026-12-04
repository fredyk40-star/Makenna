import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  store: {
    findPushSubscription: vi.fn(),
    listPushSubscriptions: vi.fn(),
    upsertPushSubscription: vi.fn(),
    updatePushSubscription: vi.fn(),
    deletePushSubscription: vi.fn(),
  },
  requireActiveChild: vi.fn(),
  isWebPushConfigured: vi.fn(),
  requireWebPushConfiguration: vi.fn(),
  validatePushEndpoint: vi.fn(value => value),
  hashPushEndpoint: vi.fn(value => `hash:${value}`),
  normalizePushPreferences: vi.fn(preferences => ({
    videos: preferences?.videos ?? true,
    milestones: preferences?.milestones ?? true,
    updates: preferences?.updates ?? true,
    reminders: preferences?.reminders ?? false,
  })),
  sendPushToChild: vi.fn(),
}));

vi.mock('../../api/_lib/store.js', () => ({
  requireStore: () => state.store,
}));

vi.mock('../../api/_lib/child-auth.js', () => ({
  requireActiveChild: (...args) => state.requireActiveChild(...args),
}));

vi.mock('../../api/_lib/web-push.js', () => ({
  DEFAULT_PUSH_PREFERENCES: { videos: true, milestones: true, updates: true, reminders: false },
  isWebPushConfigured: () => state.isWebPushConfigured(),
  requireWebPushConfiguration: () => state.requireWebPushConfiguration(),
  validatePushEndpoint: value => state.validatePushEndpoint(value),
  hashPushEndpoint: value => state.hashPushEndpoint(value),
  normalizePushPreferences: value => state.normalizePushPreferences(value),
  sendPushToChild: (...args) => state.sendPushToChild(...args),
}));

const handler = (await import('../../api/push-subscriptions.js')).default;

const response = () => {
  const res = { statusCode: 200, body: null };
  res.status = code => {
    res.statusCode = code;
    return res;
  };
  res.json = body => {
    res.body = body;
    return res;
  };
  return res;
};

const request = (method, body = {}) => ({ method, body, headers: {} });

beforeEach(() => {
  vi.clearAllMocks();
  state.isWebPushConfigured.mockReturnValue(true);
  state.requireActiveChild.mockResolvedValue({ childId: 'kid12345678' });
  state.store.findPushSubscription.mockResolvedValue(null);
  state.store.listPushSubscriptions.mockResolvedValue([]);
  state.sendPushToChild.mockResolvedValue({ sent: 1, failed: 0 });
});

describe('push subscriptions API', () => {
  it('only exposes the public key when server-side Web Push is configured', async () => {
    state.isWebPushConfigured.mockReturnValue(false);
    const res = response();

    await handler(request('GET'), res);

    expect(res.statusCode).toBe(503);
    expect(res.body.success).toBe(false);
  });

  it('stores a subscription only for the child authorized by its token', async () => {
    const endpoint = 'https://fcm.googleapis.com/fcm/send/subscription';
    const res = response();

    await handler(request('POST', {
      action: 'subscribe',
      childId: 'kid12345678',
      token: 'signed-child-token',
      subscription: { endpoint, keys: { p256dh: 'publicKey', auth: 'authKey' } },
      preferences: { videos: false, reminders: true },
    }), res);

    expect(state.requireActiveChild).toHaveBeenCalledWith(
      state.store,
      'signed-child-token',
      'kid12345678',
    );
    expect(state.store.upsertPushSubscription).toHaveBeenCalledWith(expect.objectContaining({
      endpoint_hash: `hash:${endpoint}`,
      child_id: 'kid12345678',
      endpoint,
      p256dh: 'publicKey',
      auth: 'authKey',
      preferences: { videos: false, milestones: true, updates: true, reminders: true },
    }));
    expect(res.statusCode).toBe(200);
  });

  it('does not transfer a device subscription between child accounts', async () => {
    state.requireActiveChild.mockResolvedValue({ childId: 'kid87654321' });
    state.store.findPushSubscription.mockResolvedValue({ child_id: 'kid12345678' });
    const res = response();

    await handler(request('POST', {
      action: 'subscribe',
      childId: 'kid87654321',
      token: 'another-signed-token',
      subscription: {
        endpoint: 'https://fcm.googleapis.com/fcm/send/subscription',
        keys: { p256dh: 'publicKey', auth: 'authKey' },
      },
    }), res);

    expect(res.statusCode).toBe(409);
    expect(state.store.upsertPushSubscription).not.toHaveBeenCalled();
  });

  it('limits the number of registered devices for one child', async () => {
    state.store.listPushSubscriptions.mockResolvedValue(Array.from({ length: 10 }, () => ({})));
    const res = response();

    await handler(request('POST', {
      action: 'subscribe',
      childId: 'kid12345678',
      token: 'signed-child-token',
      subscription: {
        endpoint: 'https://fcm.googleapis.com/fcm/send/new-device',
        keys: { p256dh: 'publicKey', auth: 'authKey' },
      },
    }), res);

    expect(res.statusCode).toBe(429);
    expect(state.store.upsertPushSubscription).not.toHaveBeenCalled();
  });

  it('uses a fixed allow-list for milestone messages', async () => {
    const res = response();

    await handler(request('POST', {
      action: 'milestone',
      childId: 'kid12345678',
      token: 'signed-child-token',
      code: 'five_lessons',
    }), res);

    expect(state.sendPushToChild).toHaveBeenCalledWith(
      state.store,
      'kid12345678',
      'milestones',
      expect.objectContaining({ id: 'milestone_kid12345678_five_lessons' }),
    );
    expect(res.statusCode).toBe(200);

    const invalid = response();
    await handler(request('POST', {
      action: 'milestone',
      childId: 'kid12345678',
      token: 'signed-child-token',
      code: 'arbitrary-message',
    }), invalid);
    expect(invalid.statusCode).toBe(400);
    expect(state.sendPushToChild).toHaveBeenCalledOnce();
  });
});
