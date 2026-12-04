import { requireStore } from './_lib/store.js';
import { requireActiveChild } from './_lib/child-auth.js';
import {
  DEFAULT_PUSH_PREFERENCES,
  hashPushEndpoint,
  isWebPushConfigured,
  normalizePushPreferences,
  requireWebPushConfiguration,
  sendPushToChild,
  validatePushEndpoint,
} from './_lib/web-push.js';
import { HttpError, json, readBody, requirePost, withErrors } from './_lib/http.js';

const requiredText = (value, label, maxLength) => {
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw new HttpError(400, `${label} is invalid.`);
  }
  return value.trim();
};

const validateKeys = (keys) => {
  const p256dh = requiredText(keys?.p256dh, 'Subscription key', 256);
  const auth = requiredText(keys?.auth, 'Subscription key', 256);
  if (!/^[A-Za-z0-9_-]+$/.test(p256dh) || !/^[A-Za-z0-9_-]+$/.test(auth)) {
    throw new HttpError(400, 'The push subscription keys are invalid.');
  }
  return { p256dh, auth };
};

const MILESTONES = {
  first_lesson: {
    title: 'First lesson complete!',
    body: 'Great start! Keep learning and try another lesson.',
    url: '/',
  },
  five_lessons: {
    title: 'Five lessons completed!',
    body: 'You are building a wonderful learning habit.',
    url: '/',
  },
  ten_lessons: {
    title: 'Ten lessons completed!',
    body: 'Amazing progress. Keep exploring and learning.',
    url: '/',
  },
  first_badge: {
    title: 'A new badge earned!',
    body: 'Your hard work earned a special badge.',
    url: '/rewards',
  },
  first_mission: {
    title: 'Daily mission complete!',
    body: 'You finished your learning mission. Well done!',
    url: '/mission',
  },
};
const MAX_CHILD_SUBSCRIPTIONS = 10;

const handler = async (req, res) => {
  if (req.method === 'GET') {
    if (!isWebPushConfigured()) {
      return json(res, 503, { success: false, error: 'Push notifications are not configured on the server yet.' });
    }
    requireWebPushConfiguration();
    return json(res, 200, { success: true, publicKey: process.env.VAPID_PUBLIC_KEY });
  }

  requirePost(req, res);
  const body = readBody(req);
  const store = requireStore();
  const { childId } = await requireActiveChild(store, body.token, body.childId);

  if (body.action === 'status') {
    if (!body.endpoint) return json(res, 200, { success: true, subscribed: false });
    const endpoint = validatePushEndpoint(body.endpoint);
    const subscription = await store.findPushSubscription(hashPushEndpoint(endpoint));
    if (!subscription || subscription.child_id !== childId) {
      return json(res, 200, { success: true, subscribed: false });
    }
    return json(res, 200, {
      success: true,
      subscribed: true,
      preferences: normalizePushPreferences(subscription.preferences),
    });
  }

  if (body.action === 'subscribe') {
    if (!isWebPushConfigured()) {
      throw new HttpError(503, 'Push notifications are not configured on the server yet.');
    }
    requireWebPushConfiguration();
    const subscription = body.subscription;
    const endpoint = validatePushEndpoint(subscription?.endpoint);
    const keys = validateKeys(subscription?.keys);
    const endpointHash = hashPushEndpoint(endpoint);
    const existing = await store.findPushSubscription(endpointHash);
    if (existing && existing.child_id !== childId) {
      throw new HttpError(409, 'This device notification subscription belongs to another child account.');
    }
    if (!existing && (await store.listPushSubscriptions(childId)).length >= MAX_CHILD_SUBSCRIPTIONS) {
      throw new HttpError(429, 'This child already has the maximum number of notification devices.');
    }
    const now = new Date().toISOString();
    await store.upsertPushSubscription({
      endpoint_hash: endpointHash,
      child_id: childId,
      endpoint,
      ...keys,
      preferences: normalizePushPreferences(body.preferences || DEFAULT_PUSH_PREFERENCES),
      last_reminder_at: existing?.last_reminder_at || null,
      created_at: existing?.created_at || now,
      updated_at: now,
    });
    return json(res, 200, { success: true, endpointHash });
  }

  if (body.action === 'unsubscribe' || body.action === 'preferences') {
    const endpoint = validatePushEndpoint(body.endpoint);
    const endpointHash = hashPushEndpoint(endpoint);
    const subscription = await store.findPushSubscription(endpointHash);
    if (!subscription || subscription.child_id !== childId) {
      if (body.action === 'unsubscribe') return json(res, 200, { success: true });
      throw new HttpError(404, 'The notification subscription was not found.');
    }
    if (body.action === 'unsubscribe') {
      await store.deletePushSubscription(endpointHash, childId);
      return json(res, 200, { success: true });
    }
    await store.updatePushSubscription(endpointHash, childId, {
      preferences: normalizePushPreferences(body.preferences),
      updated_at: new Date().toISOString(),
    });
    return json(res, 200, { success: true });
  }

  if (body.action === 'milestone') {
    if (!isWebPushConfigured()) {
      throw new HttpError(503, 'Push notifications are not configured on the server yet.');
    }
    requireWebPushConfiguration();
    const code = requiredText(body.code, 'Milestone', 32);
    const milestone = MILESTONES[code];
    if (!milestone) throw new HttpError(400, 'This learning milestone is not supported.');
    const event = {
      id: `milestone_${childId}_${code}`,
      ...milestone,
      tag: `milestone_${code}`,
    };
    const result = await sendPushToChild(store, childId, 'milestones', event);
    return json(res, 200, { success: true, delivery: result });
  }

  throw new HttpError(400, 'Unknown push subscription action.');
};

export default withErrors(handler);
