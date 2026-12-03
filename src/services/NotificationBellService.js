/**
 * Notification Bell Service - Visual notification indicator
 * Shows unread count, manages notification display
 */
import { StorageService } from './StorageService';

const NOTIFICATION_KEY = 'makenna_notifications';
const NOTIFICATION_LIMIT = 100;
const NOTIFICATION_CHANGE_EVENT = 'makenna:notifications-updated';

const notifyChanged = (userId) => {
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NOTIFICATION_CHANGE_EVENT, { detail: { userId } }));
  }
};

export class NotificationBellService {
  /**
   * Get notifications for a user
   */
  static getNotifications(userId) {
    const notifications = StorageService.get(`${NOTIFICATION_KEY}_${userId}`, []);
    return Array.isArray(notifications) ? notifications : [];
  }

  static saveNotifications(userId, notifications) {
    const saved = StorageService.set(`${NOTIFICATION_KEY}_${userId}`, notifications.slice(0, NOTIFICATION_LIMIT));
    if (saved) notifyChanged(userId);
    return saved;
  }

  /**
   * Add notification
   */
  static addNotification(userId, notification) {
    if (!userId || !notification || typeof notification !== 'object') return [];
    const notifications = this.getNotifications(userId);
    const id = notification.id || `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    if (notifications.some(item => item.id === id)) return notifications;
    const nextNotifications = [{
      ...notification,
      id,
      timestamp: notification.timestamp || new Date().toISOString(),
      read: notification.read ?? false,
    }, ...notifications].slice(0, NOTIFICATION_LIMIT);
    this.saveNotifications(userId, nextNotifications);
    return nextNotifications;
  }

  /**
   * Mark notification as read (with userId - for internal use)
   */
  static markAsReadInternal(userId, notificationId) {
    const notifications = this.getNotifications(userId);
    const next = notifications.map(item => item.id === notificationId ? { ...item, read: true } : item);
    if (next.some((item, index) => item.read !== notifications[index]?.read)) this.saveNotifications(userId, next);
  }

  /**
   * Get unread count
   */
  static getUnreadCount(userId) {
    const notifications = this.getNotifications(userId);
    return notifications.filter(n => !n.read).length;
  }

  /**
   * Clear all notifications for a user (with userId - for internal use)
   */
  static clearAllInternal(userId) {
    this.saveNotifications(userId, []);
  }

  /**
   * Remove specific notification (with userId - for internal use)
   */
  static removeNotificationInternal(userId, notificationId) {
    const notifications = this.getNotifications(userId);
    const filtered = notifications.filter(n => n.id !== notificationId);
    if (filtered.length !== notifications.length) this.saveNotifications(userId, filtered);
  }

  /**
   * Get notification types
   */
  static getNotificationTypes() {
    return ['achievement', 'progress', 'reminder', 'update', 'social'];
  }

  /**
   * Create achievement notification
   */
  static createAchievementNotification(userId, achievement) {
    return this.addNotification(userId, {
      type: 'achievement',
      title: 'Achievement Unlocked!',
      message: `You earned the ${achievement.name} badge!`,
      icon: achievement.icon
    });
  }

  /**
   * Create progress notification
   */
  static createProgressNotification(userId, progress) {
    return this.addNotification(userId, {
      type: 'progress',
      title: 'Progress Update',
      message: `You've mastered ${progress.count} ${progress.subject} items!`,
      icon: '📈'
    });
  }

  /**
   * Create reminder notification
   */
  static createReminderNotification(userId, reminder) {
    return this.addNotification(userId, {
      type: 'reminder',
      title: 'Learning Reminder',
      message: reminder.message,
      icon: '⏰'
    });
  }

  /**
   * Get all notifications for current user (without userId filter)
   * Used by NotificationBell component
   */
  static getAllNotifications() {
    const userId = StorageService.get('makenna_current_user_id', 'default');
    return this.getNotifications(userId);
  }

  /**
   * Mark notification as read (single param version for component)
   * @param {string} notificationId - The notification ID to mark as read
   */
  static markAsRead(notificationId) {
    const userId = StorageService.get('makenna_current_user_id', 'default');
    this.markAsReadInternal(userId, notificationId);
  }

  /**
   * Mark all notifications as read
   */
  static markAllAsRead() {
    const userId = StorageService.get('makenna_current_user_id', 'default');
    const notifications = this.getNotifications(userId);
    if (notifications.some(notification => !notification.read)) {
      this.saveNotifications(userId, notifications.map(notification => ({ ...notification, read: true })));
    }
  }

  /**
   * Clear a specific notification (single param version for component)
   */
  static clearNotification(notificationId) {
    const userId = StorageService.get('makenna_current_user_id', 'default');
    this.removeNotificationInternal(userId, notificationId);
  }

  /**
   * Clear all notifications (single param version for component)
   */
  static clearAllNotifications() {
    const userId = StorageService.get('makenna_current_user_id', 'default');
    if (this.getNotifications(userId).length) this.clearAllInternal(userId);
  }
}