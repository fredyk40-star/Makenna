import { timingSafeEqual } from 'node:crypto';
import { requireStore } from './_lib/store.js';
import { isWebPushConfigured, sendPushToSubscriptions } from './_lib/web-push.js';
import { HttpError, json, withErrors } from './_lib/http.js';

const constantTimeEqual = (first, second) => {
  const a = Buffer.from(first || '');
  const b = Buffer.from(second || '');
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
};

const handler = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    throw new HttpError(405, 'Method not allowed');
  }
  const secret = process.env.PUSH_CRON_SECRET;
  if (!secret) throw new HttpError(503, 'The push reminder schedule is not configured.');
  if (!constantTimeEqual(req.headers?.authorization, `Bearer ${secret}`)) {
    throw new HttpError(401, 'Not authorised.');
  }
  if (!isWebPushConfigured()) {
    throw new HttpError(503, 'Push notifications are not configured on the server yet.');
  }

  const store = requireStore();
  const now = Date.now();
  await store.deleteOldPushDeliveryEvents(
    new Date(now - 120 * 24 * 60 * 60 * 1000).toISOString(),
  );
  const [accounts, subscriptions] = await Promise.all([
    store.listActiveAccounts(),
    store.listPushSubscriptions(),
  ]);
  const earliestInactivity = 20 * 60 * 60 * 1000;
  const latestInactivity = 40 * 60 * 60 * 1000;
  const reminderCooldown = 23 * 60 * 60 * 1000;
  const activeById = new Map((accounts || []).map(account => [account.child_id, account]));
  const eligibleByChild = new Map();

  for (const subscription of subscriptions || []) {
    if (!subscription.preferences?.reminders) continue;
    const account = activeById.get(subscription.child_id);
    const activityTimes = [account?.last_login, account?.updated_at]
      .map(value => Date.parse(value || ''))
      .filter(Number.isFinite);
    const lastActivity = activityTimes.length ? Math.max(...activityTimes) : 0;
    const inactivity = now - lastActivity;
    const lastReminder = Date.parse(subscription.last_reminder_at || '');
    if (
      !lastActivity
      || inactivity < earliestInactivity
      || inactivity > latestInactivity
      || (Number.isFinite(lastReminder) && now - lastReminder < reminderCooldown)
    ) continue;

    const items = eligibleByChild.get(subscription.child_id) || [];
    items.push(subscription);
    eligibleByChild.set(subscription.child_id, items);
  }

  const date = new Date(now).toISOString().slice(0, 10);
  const totals = { sent: 0, failed: 0, expired: 0, duplicate: 0, children: 0 };
  for (const [childId, childSubscriptions] of eligibleByChild) {
    const reminderAt = new Date(now).toISOString();
    for (const subscription of childSubscriptions) {
      await store.updatePushSubscription(subscription.endpoint_hash, childId, {
        last_reminder_at: reminderAt,
        updated_at: reminderAt,
      });
    }
    const result = await sendPushToSubscriptions(store, childSubscriptions, 'reminders', {
      id: `mission_reminder_${childId}_${date}`,
      title: 'Your daily mission is waiting!',
      body: 'Come back for a little learning adventure today.',
      url: '/mission',
      tag: `mission_reminder_${date}`,
    });
    totals.children += 1;
    totals.sent += result.sent;
    totals.failed += result.failed;
    totals.expired += result.expired;
    totals.duplicate += result.duplicate;
  }

  return json(res, 200, { success: true, ...totals });
};

export default withErrors(handler);
