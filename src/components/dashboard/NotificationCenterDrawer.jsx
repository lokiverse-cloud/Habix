import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCheck, X, Sparkles, Dumbbell, Utensils, Droplet, Flame, Trophy } from 'lucide-react';
import { markNotificationReadApi, markAllNotificationsReadApi } from '../../services/api';

export const NotificationCenterDrawer = ({ isOpen, onClose, notifications = [], onRefresh, showToast }) => {
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  if (!isOpen) return null;

  const unreadList = notifications.filter((n) => !n.isRead);
  const displayedList = filter === 'unread' ? unreadList : notifications;

  const handleMarkRead = async (id) => {
    await markNotificationReadApi(id);
    if (onRefresh) onRefresh();
    if (showToast) showToast('Marked notification as read', 'info');
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsReadApi();
    if (onRefresh) onRefresh();
    if (showToast) showToast('All notifications marked as read', 'success');
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'WORKOUT_REMINDER':
      case 'WORKOUT_COMPLETION':
        return <Dumbbell className="w-4 h-4 text-emerald-500" />;
      case 'MEAL_REMINDER':
      case 'FOOD_ENCOURAGEMENT':
        return <Utensils className="w-4 h-4 text-orange-500" />;
      case 'WATER_REMINDER':
        return <Droplet className="w-4 h-4 text-cyan-500" />;
      case 'STREAK':
        return <Flame className="w-4 h-4 text-amber-500" />;
      case 'ACHIEVEMENT':
        return <Trophy className="w-4 h-4 text-yellow-500" />;
      case 'MOTIVATION':
      case 'PERSONALIZED_TIP':
        return <Sparkles className="w-4 h-4 text-indigo-500" />;
      default:
        return <Bell className="w-4 h-4 text-zinc-500" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md bg-white dark:bg-[#121214] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col h-full overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
                    Notifications
                  </h2>
                  {unreadList.length > 0 && (
                    <span className="px-2 py-0.5 text-xs font-black rounded-full bg-emerald-500 text-white">
                      {unreadList.length}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Personalized coach updates & reminders</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Filter & Action Toolbar */}
          <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2 bg-zinc-100/50 dark:bg-zinc-900/30">
            <div className="flex gap-1">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                }`}
              >
                All ({notifications.length})
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  filter === 'unread'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                }`}
              >
                Unread ({unreadList.length})
              </button>
            </div>

            {unreadList.length > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {displayedList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-400">
                <Bell className="w-10 h-10 mb-2 opacity-30 text-emerald-500" />
                <p className="text-sm font-extrabold text-zinc-700 dark:text-zinc-300">All caught up!</p>
                <p className="text-xs text-zinc-500 mt-1">No {filter === 'unread' ? 'unread ' : ''}notifications at the moment.</p>
              </div>
            ) : (
              displayedList.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    !item.isRead
                      ? 'bg-emerald-500/5 border-emerald-500/30 dark:bg-emerald-500/10'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex-shrink-0 mt-0.5">
                      {getNotificationIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                          {(item.type || 'NOTIFICATION').replace('_', ' ')}
                        </span>
                        {!item.isRead && (
                          <button
                            onClick={() => handleMarkRead(item.id)}
                            className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Read</span>
                          </button>
                        )}
                      </div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white mt-0.5">
                        {item.title}
                      </h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
