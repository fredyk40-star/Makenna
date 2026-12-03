import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBell, FaCheck, FaTrash } from 'react-icons/fa';
import { NotificationBellService } from '../../services/NotificationBellService';
import { NotificationService } from '../../services/NotificationService';
import { useChildAccount } from '../../context/useChildAccount';
import { StorageService } from '../../services/StorageService';

const NotificationBell = () => {
  const { activeChild } = useChildAccount();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const userId = activeChild?.childId || StorageService.get('makenna_current_user_id', 'default');

  const loadNotifications = useCallback(() => {
    const userNotifications = NotificationBellService.getNotifications(userId);
    setNotifications(userNotifications);
    setUnreadCount(userNotifications.filter(notification => !notification.read).length);
  }, [userId]);

  useEffect(() => {
    if (activeChild?.childId) StorageService.set('makenna_current_user_id', activeChild.childId);
    loadNotifications();
    const notificationKey = `makenna_notifications_${userId}`;
    const handleNotificationChange = event => {
      const shouldReload = event.type === 'storage'
        ? !event.key || event.key === notificationKey
        : event.detail?.userId === userId;
      if (shouldReload) {
        loadNotifications();
      }
    };
    window.addEventListener('storage', handleNotificationChange);
    window.addEventListener('makenna:notifications-updated', handleNotificationChange);
    return () => {
      window.removeEventListener('storage', handleNotificationChange);
      window.removeEventListener('makenna:notifications-updated', handleNotificationChange);
    };
  }, [activeChild?.childId, loadNotifications, userId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    if (isOpen) {
      document.addEventListener('pointerdown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    document.body.dataset.notificationOpen = String(isOpen);
    return () => {
      delete document.body.dataset.notificationOpen;
    };
  }, [isOpen]);

  // Initialize NotificationService with default parent ID for demo
  useEffect(() => {
    // Sync NotificationService notifications into the active child's bell.
    const parentId = 'demo_parent';
    const parentNotifications = NotificationService.getNotifications(parentId);
    if (parentNotifications.length > 0) {
      const allNotifications = NotificationBellService.getNotifications(userId);
      // Merge parent notifications that don't already exist
      parentNotifications.forEach(pn => {
        const exists = allNotifications.some(n => n.id === pn.id);
        if (!exists) {
          NotificationBellService.addNotification(userId, {
            id: pn.id,
            type: pn.type,
            title: pn.title,
            message: pn.message,
            timestamp: pn.timestamp,
            read: pn.read,
            icon: pn.type === 'badge_earned' ? '🏆' : pn.type === 'weekly_report' ? '📊' : '📚'
          });
          allNotifications.push({ id: pn.id });
        }
      });
      loadNotifications();
    }
  }, [activeChild?.childId, loadNotifications, userId]);

  const markAsRead = (id) => {
    NotificationBellService.markAsReadInternal(userId, id);
    loadNotifications();
  };

  const markAllAsRead = () => {
    const userNotifications = NotificationBellService.getNotifications(userId);
    if (userNotifications.some(notification => !notification.read)) {
      NotificationBellService.saveNotifications(userId, userNotifications.map(notification => ({ ...notification, read: true })));
    }
    loadNotifications();
  };

  const clearNotification = (id) => {
    NotificationBellService.removeNotificationInternal(userId, id);
    loadNotifications();
  };

  const clearAll = () => {
    if (window.confirm('Clear all notifications?')) {
      NotificationBellService.clearAllInternal(userId);
      loadNotifications();
    }
  };

  const visibleNotifications = filter === 'unread'
    ? notifications.filter(notification => !notification.read)
    : notifications;

  return (
    <div className="relative" ref={dropdownRef}>
      <motion.button
        ref={triggerRef}
        onClick={() => setIsOpen(open => !open)}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-gray-100 p-2 text-gray-700 backdrop-blur-sm transition-colors hover:bg-gray-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
        whileTap={{ scale: 0.9 }}
      >
        <FaBell className="text-xl" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="notification-dropdown fixed left-4 right-4 top-36 z-[95] mx-auto w-auto max-w-sm bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 max-h-[calc(100vh-14rem)] overflow-y-auto sm:left-auto sm:right-4 sm:top-20 sm:mx-0 sm:w-80 sm:max-h-96"
          >
            <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
              <div className="flex flex-wrap justify-end gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="min-h-[44px] rounded-lg px-2 text-xs text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30"
                  >
                    Mark all read
                  </button>
                )}
                {notifications.length > 0 && (
                  <button
                    onClick={clearAll}
                    className="min-h-[44px] rounded-lg px-2 text-xs text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {notifications.length > 0 && (
              <div className="flex gap-2 border-b border-gray-100 px-3 py-2 dark:border-gray-700" role="group" aria-label="Filter notifications">
                {[
                  { id: 'all', label: `All (${notifications.length})` },
                  { id: 'unread', label: `Unread (${unreadCount})` },
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    aria-pressed={filter === item.id}
                    className={`min-h-[44px] rounded-full px-3 text-xs font-semibold ${
                      filter === item.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {visibleNotifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                {filter === 'unread' && notifications.length ? 'You’re all caught up!' : 'No notifications yet'}
              </div>
            ) : (
              <div>
                {visibleNotifications.map(notification => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`p-3 border-b border-gray-100 dark:border-gray-700 last:border-0 ${
                      !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-lg">{notification.icon}</span>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800 dark:text-white text-sm">
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                          {notification.message}
                        </p>
                        {Number.isFinite(Date.parse(notification.timestamp)) && (
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notification.timestamp).toLocaleString()}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-green-500 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-900/30"
                            title="Mark as read"
                            aria-label={`Mark ${notification.title} as read`}
                          >
                            <FaCheck />
                          </button>
                        )}
                        <button
                          onClick={() => clearNotification(notification.id)}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30"
                          title="Delete"
                          aria-label={`Delete ${notification.title}`}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;