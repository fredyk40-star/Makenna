import { ChildAccountService } from './ChildAccountService';

const DEFAULT_PREFERENCES = {
  videos: true,
  milestones: true,
  updates: true,
  reminders: false,
};
const SERVICE_WORKER_READY_TIMEOUT_MS = 15_000;

const decodeVapidKey = (key) => {
  const padding = '='.repeat((4 - key.length % 4) % 4);
  const base64 = `${key}${padding}`.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(base64), character => character.charCodeAt(0));
};

const readApiResponse = async (response) => {
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The notification service returned an invalid response.');
  }
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'The notification request could not be completed.');
  }
  return data;
};

const post = async (childId, action, values = {}) => {
  const token = ChildAccountService.getChildToken(childId);
  if (!token) throw new Error('Please sign in again before changing notification settings.');
  let response;
  try {
    response = await fetch('/api/push-subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, childId, token, ...values }),
    });
  } catch {
    throw new Error('Cannot reach the notification service. Check your connection and try again.');
  }
  return readApiResponse(response);
};

const getActiveServiceWorkerRegistration = async () => {
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
  }

  let timeoutId;
  let readyRegistration;
  try {
    readyRegistration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => {
        timeoutId = window.setTimeout(
          () => reject(new Error('The app service worker is still starting. Close and reopen the app, then try again.')),
          SERVICE_WORKER_READY_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!readyRegistration?.active) {
    throw new Error('The app service worker is not active yet. Close and reopen the app, then try again.');
  }
  return readyRegistration;
};

export class PushNotificationService {
  static getDefaultPreferences() {
    return { ...DEFAULT_PREFERENCES };
  }

  static isSupported() {
    return typeof window !== 'undefined'
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && 'Notification' in window;
  }

  static isInstalled() {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
  }

  static async getSubscription() {
    if (!this.isSupported()) return null;
    const registration = await navigator.serviceWorker.getRegistration();
    return registration?.pushManager?.getSubscription() || null;
  }

  static async getStatus(childId) {
    const subscription = await this.getSubscription();
    const result = await post(childId, 'status', { endpoint: subscription?.endpoint || null });
    return {
      supported: this.isSupported(),
      installed: this.isInstalled(),
      permission: typeof Notification === 'undefined' ? 'unsupported' : Notification.permission,
      subscribed: !!subscription && result.subscribed,
      preferences: result.preferences || { ...DEFAULT_PREFERENCES },
    };
  }

  static async enable(childId, preferences = DEFAULT_PREFERENCES) {
    if (!this.isSupported()) {
      throw new Error('This browser does not support background push notifications.');
    }
    if (!childId) throw new Error('Sign in to a child account before enabling notifications.');

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error(permission === 'denied'
        ? 'Notifications are blocked in this browser. Allow them in device settings to continue.'
        : 'Notification permission was not granted.');
    }

    let response;
    try {
      response = await fetch('/api/push-subscriptions');
    } catch {
      throw new Error('Cannot reach the notification service. Check your connection and try again.');
    }
    const { publicKey } = await readApiResponse(response);
    const registration = await getActiveServiceWorkerRegistration();
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidKey(publicKey),
    });

    try {
      await post(childId, 'subscribe', {
        subscription: subscription.toJSON(),
        preferences,
      });
    } catch (error) {
      await subscription.unsubscribe();
      throw error;
    }
    return subscription;
  }

  static async updatePreferences(childId, preferences) {
    const subscription = await this.getSubscription();
    if (!subscription) throw new Error('Enable notifications on this device first.');
    await post(childId, 'preferences', {
      endpoint: subscription.endpoint,
      preferences,
    });
  }

  static async notifyMilestone(childId, code) {
    return post(childId, 'milestone', { code });
  }

  static async disable(childId) {
    const subscription = await this.getSubscription();
    if (!subscription) return;
    await post(childId, 'unsubscribe', { endpoint: subscription.endpoint });
    const removed = await subscription.unsubscribe();
    if (!removed) throw new Error('The browser could not remove this device subscription.');
  }
}

export default PushNotificationService;
