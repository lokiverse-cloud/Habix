import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Settings, CheckCheck, X, Sparkles, Flame, Dumbbell, Droplets, Footprints, Utensils } from 'lucide-react';
import { fetchNotificationsApi, markNotificationReadApi } from '../../services/api';
import { NotificationSettingsModal } from './NotificationSettingsModal';

export const NotificationCenter = ({ showToast }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    setLoading(true);
    const res = await fetchNotificationsApi();
    if (res && res.success) {
      setNotifications(res.notifications || []);
      setUnreadCount(res.unreadCount || 0);

      // Trigger Web Browser Notification if permission granted and unread items exist
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        const unreadItem = (res.notifications || []).find((n) => !n.isRead);
        if (unreadItem && !window.__lastNotifiedId) {
          window.__lastNotifiedId = unreadItem.id;
          new Notification(unreadItem.title, { body: unreadItem.message, icon: '/favicon.ico' });
        }
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // Polling every 30s
    return () => clearInterval(interval);
  }, []);

  const handleMarkRead = async (notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    await markNotificationReadApi(notificationId);
  };

  const handleMarkAllRead = async () => {
    notifications.forEach((n) => {
      if (!n.isRead) handleMarkRead(n.id);
    });
    setUnreadCount(0);
  };

  return (
    <div className="relative">
      <NotificationSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => {
          setIsSettingsOpen(false);
          loadNotifications();
        }}
        showToast={showToast}
      />

      {/* Header Notification Bell Icon */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-full bg-white dark:bg-[#1C1C1E] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-all shadow-sm cursor-pointer"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-extrabold text-[10px] flex items-center justify-center border-2 border-white dark:border-[#1C1C1E] shadow-sm animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] shadow-2xl p-4 z-50 text-zinc-900 dark:text-white space-y-3"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold tracking-tight">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="p-1.5 rounded-lg text-xs font-bold text-emerald-500 hover:bg-emerald-500/10 transition-all flex items-center gap-1 cursor-pointer"
                    title="Mark all as read"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                  title="Notification Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1 text-xs">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-zinc-400 space-y-1">
                  <Sparkles className="w-6 h-6 mx-auto opacity-50 text-indigo-400" />
                  <p className="font-bold text-xs">All quiet for now!</p>
                  <p className="text-[10px]">Your personalized Habix reminders will appear here.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && handleMarkRead(n.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3 ${
                      !n.isRead
                        ? 'bg-indigo-500/5 border-indigo-500/30'
                        : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] opacity-75'
                    }`}
                  >
                    <span className="text-xl flex-shrink-0">{n.icon || '🔔'}</span>

                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <p className="font-extrabold text-zinc-900 dark:text-white leading-snug">{n.title}</p>
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                      </div>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-normal">{n.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
