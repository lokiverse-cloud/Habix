import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { X, Bell, Moon, Clock } from 'lucide-react';
import { fetchNotificationSettingsApi, saveNotificationSettingsApi } from '../../services/api';

export const NotificationSettingsModal = ({ isOpen, onClose, showToast }) => {
  if (!isOpen) return null;

  const [settings, setSettings] = useState({
    master_enabled: true,
    meal_reminders: true,
    workout_reminders: true,
    water_reminders: true,
    motivation: true,
    achievements: true,
    quiet_hours_start: '22:00',
    quiet_hours_end: '07:00',
  });

  const [browserPermission, setBrowserPermission] = useState('default');
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(Notification.permission);
    }

    const res = await fetchNotificationSettingsApi();
    if (res && res.success && res.settings) {
      setSettings({
        master_enabled: res.settings.master_enabled !== 0,
        meal_reminders: res.settings.meal_reminders !== 0,
        workout_reminders: res.settings.workout_reminders !== 0,
        water_reminders: res.settings.water_reminders !== 0,
        motivation: res.settings.motivation !== 0 && res.settings.funny_motivation !== 0,
        achievements: res.settings.achievements !== 0,
        quiet_hours_start: res.settings.quiet_hours_start || '22:00',
        quiet_hours_end: res.settings.quiet_hours_end || '07:00',
      });
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleToggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRequestBrowserPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setBrowserPermission(perm);
      if (perm === 'granted') {
        if (showToast) showToast('Web browser push notifications enabled!', 'success');
      } else {
        if (showToast) showToast('Browser notification permission denied.', 'error');
      }
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveNotificationSettingsApi(settings);
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Notification preferences saved!', 'success');
      onClose();
    } else {
      if (showToast) showToast('Failed to save notification settings.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-md bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 shadow-2xl relative text-zinc-900 dark:text-white space-y-6 max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Notification Preferences
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Personalized reminders for meals, workouts, water & motivation
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Master Toggle */}
            <div className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between">
              <div>
                <p className="font-extrabold text-zinc-900 dark:text-white">All Notifications</p>
                <p className="text-[10px] text-zinc-400">Master ON/OFF switch</p>
              </div>

              <button
                type="button"
                onClick={() => handleToggle('master_enabled')}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                  settings.master_enabled ? 'bg-[#34C759]' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                    settings.master_enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Individual Category Toggles */}
            <div className="space-y-2 pt-1">
              {[
                { key: 'workout_reminders', label: '🏋️ Workout Reminders', desc: 'Encouragement for today’s workout' },
                { key: 'meal_reminders', label: '🍳 Meal Reminders', desc: 'Timely reminders tailored to your diet & preferences' },
                { key: 'water_reminders', label: '💧 Water Reminders', desc: 'Hydration checkpoints & intake progress' },
                { key: 'motivation', label: '✨ Motivation & Tips', desc: 'Positive, non-shaming streak motivation' },
                { key: 'achievements', label: '🏆 Achievements & Milestones', desc: 'Alerts when real goals & protein targets are hit' },
              ].map((item) => (
                <div
                  key={item.key}
                  className="p-3 bg-white dark:bg-[#202023] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">{item.label}</p>
                    <p className="text-[10px] text-zinc-400">{item.desc}</p>
                  </div>

                  <button
                    type="button"
                    disabled={!settings.master_enabled}
                    onClick={() => handleToggle(item.key)}
                    className={`w-10 h-5.5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
                      settings[item.key] && settings.master_enabled ? 'bg-[#34C759]' : 'bg-zinc-300 dark:bg-zinc-700 opacity-50'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform ${
                        settings[item.key] && settings.master_enabled ? 'translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            {/* Quiet Hours Picker */}
            <div className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-2">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-indigo-500" />
                <div>
                  <p className="font-extrabold text-zinc-900 dark:text-white">Quiet Hours</p>
                  <p className="text-[10px] text-zinc-400">Suppress non-essential alerts during sleep time</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={settings.quiet_hours_start}
                    onChange={(e) => setSettings({ ...settings, quiet_hours_start: e.target.value })}
                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-2 text-xs font-bold text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">End Time</label>
                  <input
                    type="time"
                    value={settings.quiet_hours_end}
                    onChange={(e) => setSettings({ ...settings, quiet_hours_end: e.target.value })}
                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-2 text-xs font-bold text-zinc-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Web Browser Permission Card */}
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between gap-2">
              <div>
                <p className="font-bold text-indigo-400">Browser Push Notifications</p>
                <p className="text-[10px] text-zinc-400">
                  Status: <strong>{browserPermission.toUpperCase()}</strong>
                </p>
              </div>

              {browserPermission !== 'granted' && (
                <Button variant="outline" size="sm" onClick={handleRequestBrowserPermission} className="text-xs font-bold text-indigo-400 border-indigo-500/30">
                  Enable 🔔
                </Button>
              )}
            </div>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={handleSave} disabled={saving} className="font-bold shadow-lg shadow-[#34C759]/25 cursor-pointer">
            {saving ? 'Saving Preferences...' : 'Save Settings'}
          </Button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
