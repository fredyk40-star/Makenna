import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationBellService } from './NotificationBellService';

describe('NotificationBellService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('keeps stable IDs and original timestamps when syncing the same notice more than once', () => {
    const timestamp = '2026-12-01T10:00:00.000Z';
    const input = {
      id: 'release-video-1',
      title: 'New video',
      timestamp,
      read: true,
    };

    NotificationBellService.addNotification('kid-1', input);
    NotificationBellService.addNotification('kid-1', input);

    expect(NotificationBellService.getNotifications('kid-1')).toEqual([
      expect.objectContaining({ id: input.id, timestamp, read: true }),
    ]);
  });

  it('notifies the current tab when a notification list changes', () => {
    const listener = vi.fn();
    window.addEventListener('makenna:notifications-updated', listener);

    NotificationBellService.addNotification('kid-1', { title: 'Welcome' });

    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.calls[0][0].detail).toEqual({ userId: 'kid-1' });
    window.removeEventListener('makenna:notifications-updated', listener);
  });

  it('marks notices read and keeps each child account separate', () => {
    NotificationBellService.addNotification('kid-1', { id: 'one', title: 'Welcome' });
    NotificationBellService.addNotification('kid-2', { id: 'two', title: 'Welcome' });

    NotificationBellService.markAsReadInternal('kid-1', 'one');

    expect(NotificationBellService.getUnreadCount('kid-1')).toBe(0);
    expect(NotificationBellService.getUnreadCount('kid-2')).toBe(1);
  });
});
