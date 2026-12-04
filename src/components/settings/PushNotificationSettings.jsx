import { useEffect, useState } from 'react';
import { FaBell } from 'react-icons/fa';
import { useChildAccount } from '../../context/useChildAccount';
import { PushNotificationService } from '../../services/PushNotificationService';

const PREFERENCE_LABELS = [
  { key: 'videos', label: 'New learning videos' },
  { key: 'milestones', label: 'Learning milestones' },
  { key: 'updates', label: 'Important app updates' },
  { key: 'reminders', label: 'Daily mission reminders' },
];

const PushNotificationSettings = () => {
  const { activeChild } = useChildAccount();
  const [supported, setSupported] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [permission, setPermission] = useState('default');
  const [subscribed, setSubscribed] = useState(false);
  const [preferences, setPreferences] = useState(PushNotificationService.getDefaultPreferences());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    setSupported(PushNotificationService.isSupported());
    setInstalled(PushNotificationService.isInstalled());
    if (!activeChild?.childId || !PushNotificationService.isSupported()) {
      setSubscribed(false);
      return () => { active = false; };
    }

    PushNotificationService.getStatus(activeChild.childId)
      .then(status => {
        if (!active) return;
        setInstalled(status.installed);
        setPermission(status.permission);
        setSubscribed(status.subscribed);
        setPreferences(status.preferences);
      })
      .catch(statusError => {
        if (active) setError(statusError.message);
      });

    return () => { active = false; };
  }, [activeChild?.childId]);

  const enable = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await PushNotificationService.enable(activeChild?.childId, preferences);
      setSubscribed(true);
      setPermission(Notification.permission);
      setMessage('Notifications are enabled on this device.');
    } catch (enableError) {
      setError(enableError.message);
      if (typeof Notification !== 'undefined') setPermission(Notification.permission);
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await PushNotificationService.disable(activeChild?.childId);
      setSubscribed(false);
      setMessage('Notifications are turned off on this device.');
    } catch (disableError) {
      setError(disableError.message);
    } finally {
      setBusy(false);
    }
  };

  const updatePreference = async (key, enabled) => {
    const previous = preferences;
    const next = { ...previous, [key]: enabled };
    setPreferences(next);
    setError('');
    try {
      await PushNotificationService.updatePreferences(activeChild?.childId, next);
    } catch (preferenceError) {
      setPreferences(previous);
      setError(preferenceError.message);
    }
  };

  return (
    <section className="min-w-0 rounded-2xl bg-white p-3 shadow-soft dark:bg-gray-800 sm:p-6">
      <div className="mb-3 flex items-center gap-3">
        <FaBell className="text-2xl text-indigo-500" aria-hidden="true" />
        <div>
          <h3 className="font-baloo text-xl font-bold text-gray-800 dark:text-white">
            Push notifications
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Get helpful updates when Makenna is not open.
          </p>
        </div>
      </div>

      {!supported ? (
        <p className="text-sm text-amber-700 dark:text-amber-300">
          This browser does not support background push. In-app notifications will still work.
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">
            {installed
              ? 'Installed app detected on this device.'
              : 'For the most reliable phone alerts, install Makenna from your browser menu first.'}
            {' '}Background notifications depend on your browser and operating system.
          </p>
          {permission === 'denied' && (
            <p className="mb-3 text-sm text-amber-700 dark:text-amber-300">
              Notifications are blocked by this device. Allow them in browser or system settings.
            </p>
          )}
          {!subscribed ? (
            <button
              type="button"
              onClick={enable}
              disabled={busy || !activeChild?.childId}
              className="min-h-[44px] rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Enabling…' : 'Enable notifications'}
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                Notifications are enabled for this device.
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {PREFERENCE_LABELS.map(({ key, label }) => (
                  <label key={key} className="flex min-h-[44px] items-center gap-3 rounded-lg bg-gray-50 px-3 dark:bg-gray-700">
                    <input
                      type="checkbox"
                      checked={preferences[key]}
                      onChange={event => updatePreference(key, event.target.checked)}
                      className="h-4 w-4 accent-indigo-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-200">{label}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={disable}
                disabled={busy}
                className="min-h-[44px] rounded-xl border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                {busy ? 'Updating…' : 'Turn off on this device'}
              </button>
            </div>
          )}
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm text-green-700 dark:text-green-300">{message}</p>}
    </section>
  );
};

export default PushNotificationSettings;
