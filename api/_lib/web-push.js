import { createHash } from 'node:crypto';
import * as webPush from 'web-push';
import { HttpError } from './http.js';

const CATEGORIES = new Set(['videos', 'milestones', 'updates', 'reminders']);
const ENDPOINT_HOSTS = [
  'fcm.googleapis.com',
  'push.services.mozilla.com',
  'push.apple.com',
  'notify.windows.com',
];

export const DEFAULT_PUSH_PREFERENCES = Object.freeze({
  videos: true,
  milestones: true,
  updates: true,
  reminders: false,
});

export const normalizePushPreferences = (preferences = {}) => {
  const values = preferences && typeof preferences === 'object' && !Array.isArray(preferences)
    ? preferences
    : {};
  return Object.fromEntries([...CATEGORIES].map(category => [
    category,
    typeof values[category] === 'boolean'
      ? values[category]
      : DEFAULT_PUSH_PREFERENCES[category],
  ]))
};

export const hashPushEndpoint = (endpoint) => createHash('sha256')
  .update(endpoint)
  .digest('hex');

export const validatePushEndpoint = (value) => {
  if (typeof value !== 'string' || value.length > 2048) {
    throw new HttpError(400, 'The push subscription endpoint is invalid.');
  }
  let endpoint;
  try {
    endpoint = new URL(value);
  } catch {
    throw new HttpError(400, 'The push subscription endpoint is invalid.');
  }
  const hostname = endpoint.hostname.toLowerCase();
  const allowed = ENDPOINT_HOSTS.some(host => hostname === host || hostname.endsWith(`.${host}`));
  if (
    endpoint.protocol !== 'https:'
    || endpoint.username
    || endpoint.password
    || endpoint.port
    || !allowed
  ) {
    throw new HttpError(400, 'This browser push service is not supported.');
  }
  return endpoint.toString();
};

export const isWebPushConfigured = () => Boolean(
  process.env.VAPID_PUBLIC_KEY
  && process.env.VAPID_PRIVATE_KEY
  && process.env.VAPID_SUBJECT,
);

export const requireWebPushConfiguration = () => {
  if (!isWebPushConfigured()) {
    throw new HttpError(503, 'Push notifications are not configured on the server yet.');
  }
  const subject = process.env.VAPID_SUBJECT;
  if (!/^mailto:[^\s@]+@[^\s@]+$/.test(subject) && !/^https:\/\/[^/\s]+/.test(subject)) {
    throw new HttpError(503, 'The Web Push contact subject is invalid.');
  }
  try {
    webPush.setVapidDetails(
      subject,
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY,
    );
  } catch {
    throw new HttpError(503, 'The Web Push server keys are invalid.');
  }
};

const safePath = (path) => (
  typeof path === 'string' && path.startsWith('/') && !path.startsWith('//')
    ? path.slice(0, 512)
    : '/'
);

const deliverOne = async (store, subscription, eventId, payload) => {
  const claimed = await store.claimPushDelivery(
    eventId,
    subscription.endpoint_hash,
    subscription.child_id,
    new Date().toISOString(),
  );
  if (!claimed) return 'duplicate';

  try {
    await webPush.sendNotification({
      endpoint: validatePushEndpoint(subscription.endpoint),
      keys: { p256dh: subscription.p256dh, auth: subscription.auth },
    }, JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: safePath(payload.url),
      tag: payload.tag || eventId,
      icon: '/icon-192x192.png',
      badge: '/icon-96x96.png',
    }));
    return 'sent';
  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 410) {
      await store.deletePushSubscription(subscription.endpoint_hash, subscription.child_id);
      return 'expired';
    }
    await store.releasePushDelivery(eventId, subscription.endpoint_hash);
    console.warn('Web Push delivery failed:', {
      endpointHash: subscription.endpoint_hash,
      statusCode: error.statusCode || null,
      message: error.message,
    });
    return 'failed';
  }
};

export const sendPushToSubscriptions = async (store, subscriptions, category, event) => {
  if (!CATEGORIES.has(category)) throw new Error(`Unsupported push category: ${category}`);
  if (!isWebPushConfigured()) return { sent: 0, failed: 0, expired: 0, duplicate: 0, unavailable: true };

  requireWebPushConfiguration();
  const eligible = subscriptions.filter(subscription => (
    normalizePushPreferences(subscription.preferences)[category]
  ));
  const counts = { sent: 0, failed: 0, expired: 0, duplicate: 0, unavailable: false };

  for (const subscription of eligible) {
    const outcome = await deliverOne(store, subscription, event.id, event);
    counts[outcome] += 1;
  }
  return counts;
};

export const sendPushToChild = async (store, childId, category, event) => {
  if (!isWebPushConfigured()) {
    return { sent: 0, failed: 0, expired: 0, duplicate: 0, unavailable: true };
  }
  return sendPushToSubscriptions(store, await store.listPushSubscriptions(childId), category, event);
};

export const sendPushToAudience = async (store, category, event, childIds = null) => {
  if (!isWebPushConfigured()) {
    return { sent: 0, failed: 0, expired: 0, duplicate: 0, unavailable: true };
  }
  const [accounts, subscriptions] = await Promise.all([
    store.listActiveAccounts(),
    store.listPushSubscriptions(),
  ]);
  const activeIds = new Set((accounts || []).map(account => account.child_id));
  const requestedIds = childIds ? new Set(childIds) : activeIds;
  const audience = new Set([...requestedIds].filter(childId => activeIds.has(childId)));
  return sendPushToSubscriptions(
    store,
    subscriptions.filter(subscription => audience.has(subscription.child_id)),
    category,
    event,
  );
};
