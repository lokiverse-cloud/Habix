import { executeQuery } from '../database/db.js';
import { generatePersonalizedNotifications } from '../utils/notificationEngine.js';
import { getUserPreferenceSummary } from '../utils/learningEngine.js';

// Helper: fetch or initialize notification settings for user
export const getNotificationSettings = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    const rows = await executeQuery('SELECT * FROM notification_settings WHERE user_id = ?', [userId]).catch(() => []);
    const rec = Array.isArray(rows[0]) ? rows[0][0] : rows[0];

    const settings = rec || {
      user_id: userId,
      master_enabled: 1,
      meal_reminders: 1,
      workout_reminders: 1,
      water_reminders: 1,
      motivation: 1,
      funny_motivation: 1,
      achievements: 1,
      quiet_hours_start: '02:00',
      quiet_hours_end: '04:00',
    };

    return res.json({ success: true, settings });
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch notification settings' });
  }
};

// POST /api/notifications/settings - Save notification settings
export const saveNotificationSettings = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const {
      master_enabled,
      meal_reminders,
      workout_reminders,
      water_reminders,
      motivation,
      funny_motivation,
      achievements,
      quiet_hours_start,
      quiet_hours_end,
    } = req.body;

    const existing = await executeQuery('SELECT * FROM notification_settings WHERE user_id = ?', [userId]).catch(() => []);
    const existingRec = Array.isArray(existing[0]) ? existing[0][0] : existing[0];

    const qStart = quiet_hours_start || '22:00';
    const qEnd = quiet_hours_end || '07:00';
    const motVal = (motivation !== undefined ? motivation : funny_motivation) ? 1 : 0;

    if (existingRec) {
      await executeQuery(
        'UPDATE notification_settings SET master_enabled = ?, meal_reminders = ?, workout_reminders = ?, water_reminders = ?, funny_motivation = ?, quiet_hours_start = ?, quiet_hours_end = ?, updated_at = NOW() WHERE user_id = ?',
        [
          master_enabled ? 1 : 0,
          meal_reminders ? 1 : 0,
          workout_reminders ? 1 : 0,
          water_reminders ? 1 : 0,
          motVal,
          qStart,
          qEnd,
          userId,
        ]
      ).catch(() => {});
    } else {
      await executeQuery(
        'INSERT INTO notification_settings (user_id, master_enabled, meal_reminders, workout_reminders, water_reminders, funny_motivation, quiet_hours_start, quiet_hours_end) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          userId,
          master_enabled ? 1 : 0,
          meal_reminders ? 1 : 0,
          workout_reminders ? 1 : 0,
          water_reminders ? 1 : 0,
          motVal,
          qStart,
          qEnd,
        ]
      ).catch(() => {});
    }

    return res.json({
      success: true,
      message: 'Notification preferences updated successfully!',
      settings: {
        master_enabled: master_enabled ? 1 : 0,
        meal_reminders: meal_reminders ? 1 : 0,
        workout_reminders: workout_reminders ? 1 : 0,
        water_reminders: water_reminders ? 1 : 0,
        motivation: motVal,
        achievements: achievements ? 1 : 0,
        quiet_hours_start: qStart,
        quiet_hours_end: qEnd,
      },
    });
  } catch (error) {
    console.error('Error saving notification settings:', error);
    return res.status(500).json({ success: false, error: 'Failed to save notification settings' });
  }
};

// GET /api/notifications - Generate & fetch live notifications
export const getLiveNotifications = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const today = new Date().toISOString().split('T')[0];

    // 1. Fetch user profile
    const profileRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const userProfile = Array.isArray(profileRows[0]) ? profileRows[0][0] || {} : profileRows[0] || {};

    // 2. Fetch today's logged metrics & targets
    const waterRows = await executeQuery('SELECT SUM(amount_ml) as val FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const stepRows = await executeQuery('SELECT SUM(step_count) as stp FROM step_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const workoutRows = await executeQuery('SELECT SUM(duration_mins) as dur FROM workout_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const mealRows = await executeQuery('SELECT COUNT(*) as count, SUM(protein_g) as pro FROM meal_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);

    const goalRec = Array.isArray(goalRows[0]) ? goalRows[0][0] || {} : goalRows[0] || {};
    const learnedPreferences = await getUserPreferenceSummary(userId);

    const todayLogs = {
      water: Number(waterRows[0]?.val || waterRows?.val || 0),
      steps: Number(stepRows[0]?.stp || stepRows?.stp || 0),
      workout: Number(workoutRows[0]?.[0]?.dur || workoutRows[0]?.dur || workoutRows?.dur || 0),
      meals_count: Number(mealRows[0]?.count || mealRows?.count || 0),
      protein: Number(mealRows[0]?.pro || mealRows?.pro || 0),
      protein_target: Number(goalRec.protein_goal_g || 120),
      water_target: Number(goalRec.water_goal_ml || 3000),
      streak: 5,
    };

    // 3. Fetch notification settings
    const settingsRows = await executeQuery('SELECT * FROM notification_settings WHERE user_id = ?', [userId]).catch(() => []);
    const settings = Array.isArray(settingsRows[0]) ? settingsRows[0][0] || {} : settingsRows[0] || {
      master_enabled: 1,
      meal_reminders: 1,
      workout_reminders: 1,
      water_reminders: 1,
      motivation: 1,
      funny_motivation: 1,
      achievements: 1,
      quiet_hours_start: '02:00',
      quiet_hours_end: '04:00',
    };

    // 4. Generate notifications
    const rawNotifications = generatePersonalizedNotifications(userProfile, todayLogs, settings, learnedPreferences);

    // 5. Fetch read statuses
    const historyRows = await executeQuery('SELECT notification_id FROM notification_history WHERE user_id = ?', [userId]).catch(() => []);
    const readIds = new Set((Array.isArray(historyRows[0]) ? historyRows[0] : historyRows).map((h) => String(h.notification_id || h.id)));

    const notifications = rawNotifications.map((n) => ({
      ...n,
      isRead: readIds.has('ALL_READ') || readIds.has(String(n.id)),
      timestamp: new Date().toISOString(),
    }));

    return res.json({
      success: true,
      unreadCount: notifications.filter((n) => !n.isRead).length,
      notifications,
    });
  } catch (error) {
    console.error('Error fetching live notifications:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
  }
};

// POST /api/notifications/mark-read - Mark notification as read
export const markNotificationRead = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { notification_id } = req.body;

    if (notification_id) {
      await executeQuery(
        'INSERT INTO notification_history (user_id, notification_id, read_at) VALUES (?, ?, NOW())',
        [userId, notification_id]
      ).catch(() => {});
      await executeQuery(
        'UPDATE notifications SET is_read = 1 WHERE user_id = ? AND id = ?',
        [userId, notification_id]
      ).catch(() => {});
    }

    return res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error marking notification read:', error);
    return res.status(500).json({ success: false, error: 'Failed to mark notification read' });
  }
};

// POST /api/notifications/mark-all-read - Mark all notifications as read
export const markAllNotificationsRead = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    await executeQuery(
      'INSERT INTO notification_history (user_id, notification_id, read_at) VALUES (?, ?, NOW())',
      [userId, 'ALL_READ']
    ).catch(() => {});
    await executeQuery(
      'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
      [userId]
    ).catch(() => {});

    return res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications read:', error);
    return res.status(500).json({ success: false, error: 'Failed to mark all notifications read' });
  }
};
