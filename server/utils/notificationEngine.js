// notificationEngine.js - Habix Personalized Smart Notification & Motivation Engine

/**
 * Checks if current time is within user quiet hours (e.g. 22:00 to 07:00)
 */
export const isQuietHours = (startStr = '22:00', endStr = '07:00', now = new Date()) => {
  if (!startStr || !endStr) return false;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [startH, startM] = startStr.split(':').map(Number);
  const [endH, endM] = endStr.split(':').map(Number);

  const startMinutes = (startH || 22) * 60 + (startM || 0);
  const endMinutes = (endH || 7) * 60 + (endM || 0);

  if (startMinutes > endMinutes) {
    // Spans midnight (e.g. 22:00 to 07:00)
    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  }
  return currentMinutes >= startMinutes && currentMinutes < endMinutes;
};

/**
 * Generates personalized, state-aware notifications
 */
export const generatePersonalizedNotifications = (
  userProfile = {},
  todayLogs = {},
  settings = {},
  learnedPreferences = {}
) => {
  const notifications = [];
  const now = new Date();

  // Extract settings (defaulting to enabled: 1)
  const workoutEnabled = settings.workout_reminders !== 0;
  const mealEnabled = settings.meal_reminders !== 0;
  const waterEnabled = settings.water_reminders !== 0;
  const motivationEnabled = settings.motivation !== 0 && settings.funny_motivation !== 0;
  const achievementsEnabled = settings.achievements !== 0;

  const quietHoursActive = isQuietHours(
    settings.quiet_hours_start || '02:00',
    settings.quiet_hours_end || '04:00',
    now
  );

  // Extract metric totals
  const workoutDoneMins = Number(todayLogs.workout || 0);
  const mealsCount = Number(todayLogs.meals_count || 0);
  const waterMl = Number(todayLogs.water || 0);
  const waterTargetMl = Number(todayLogs.water_target || 3000);
  const proteinCurrent = Number(todayLogs.protein || 0);
  const proteinTarget = Number(todayLogs.protein_target || 120);
  const streakDays = Number(todayLogs.streak || 1);

  // Learned & Profile traits
  const foodPrefs = learnedPreferences.foodPreferences || {};
  const likesEggs = (foodPrefs['boiled eggs'] || 0) > 0.6 || (foodPrefs['eggs'] || 0) > 0.6;
  const prefersMachines = (userProfile.facility_preference || '').toLowerCase().includes('machine');
  const staysHostel = (userProfile.cooking_access || '').toLowerCase().includes('hostel');

  // =========================================================================
  // 1. WORKOUT NOTIFICATIONS (WORKOUT_REMINDER & WORKOUT_COMPLETION)
  // =========================================================================
  if (workoutEnabled) {
    if (workoutDoneMins > 0) {
      notifications.push({
        id: 'notif_workout_complete',
        type: 'WORKOUT_COMPLETION',
        title: '🔥 Workout complete!',
        message: 'Another session in the books. Muscles know who is boss! 💪',
        icon: '🔥',
        timestamp: now.toISOString(),
      });
    } else if (!quietHoursActive) {
      // User has NOT completed today's workout
      if (prefersMachines) {
        notifications.push({
          id: 'notif_workout_machine_rem',
          type: 'WORKOUT_REMINDER',
          title: '🏋️ Machine day is calling!',
          message: 'Your custom gym machine workout is waiting for you 💪 Even 20 minutes counts.',
          icon: '🏋️',
          timestamp: now.toISOString(),
        });
      } else {
        notifications.push({
          id: 'notif_workout_rem',
          type: 'WORKOUT_REMINDER',
          title: '🏋️ 6 PM is usually your workout time',
          message: 'Ready to get moving? Your workout is waiting for you 💪',
          icon: '🏋️',
          timestamp: now.toISOString(),
        });
      }

      // Non-shaming missed activity reminder
      if (now.getHours() >= 18) {
        notifications.push({
          id: 'notif_workout_evening_tip',
          type: 'PERSONALIZED_TIP',
          title: 'Small workout. Big win. 💪',
          message: "Didn't get time earlier? No problem. A quick 15-minute bodyweight session still builds your streak!",
          icon: '⏰',
          timestamp: now.toISOString(),
        });
      }
    }
  }

  // =========================================================================
  // 2. MEAL NOTIFICATIONS (MEAL_REMINDER & FOOD_ENCOURAGEMENT)
  // =========================================================================
  if (mealEnabled && !quietHoursActive) {
    if (mealsCount === 0) {
      if (likesEggs) {
        notifications.push({
          id: 'notif_meal_eggs',
          type: 'FOOD_ENCOURAGEMENT',
          title: '🥚 Eggs are making another appearance?',
          message: 'Your breakfast MVP is waiting! What are we putting on today’s plate? 🍳',
          icon: '🍳',
          timestamp: now.toISOString(),
        });
      } else if (staysHostel) {
        notifications.push({
          id: 'notif_meal_hostel',
          type: 'MEAL_REMINDER',
          title: '🏠 Hostel day check!',
          message: 'Let’s find a quick, simple meal that fits your plan. What’s cooking today? 🥗',
          icon: '🥗',
          timestamp: now.toISOString(),
        });
      } else {
        notifications.push({
          id: 'notif_meal_rem',
          type: 'MEAL_REMINDER',
          title: '🍳 Breakfast check!',
          message: 'What are we putting on today’s plate? Let’s keep your nutrition on target.',
          icon: '🍳',
          timestamp: now.toISOString(),
        });
      }
    } else {
      notifications.push({
        id: 'notif_meal_logged',
        type: 'FOOD_ENCOURAGEMENT',
        title: '🍽️ Logged!',
        message: 'Your nutrition journey is built one wholesome meal at a time. Keep it up!',
        icon: '🥗',
        timestamp: now.toISOString(),
      });
    }
  }

  // =========================================================================
  // 3. WATER NOTIFICATIONS (WATER_REMINDER)
  // =========================================================================
  if (waterEnabled && !quietHoursActive) {
    if (waterMl === 0) {
      notifications.push({
        id: 'notif_water_start',
        type: 'WATER_REMINDER',
        title: '💧 Start your hydration day',
        message: 'Hydration clears metabolic waste and keeps energy high. Log your first 250ml glass!',
        icon: '💧',
        timestamp: now.toISOString(),
      });
    } else if (waterMl < waterTargetMl) {
      const remainingL = ((waterTargetMl - waterMl) / 1000).toFixed(1);
      notifications.push({
        id: 'notif_water_progress',
        type: 'WATER_REMINDER',
        title: `💧 Logged ${(waterMl / 1000).toFixed(1)}L today`,
        message: `You're at ${(waterMl / 1000).toFixed(1)}L today. Keep sipping to hit your ${(waterTargetMl / 1000).toFixed(1)}L goal! (${remainingL}L remaining)`,
        icon: '💧',
        timestamp: now.toISOString(),
      });
    }
  }

  // =========================================================================
  // 4. ACHIEVEMENTS & PROTEIN GOAL (ACHIEVEMENT)
  // =========================================================================
  if (achievementsEnabled) {
    if (proteinTarget > 0 && proteinCurrent >= proteinTarget) {
      notifications.push({
        id: 'notif_protein_achieve',
        type: 'ACHIEVEMENT',
        title: '💪 Protein goal reached today!',
        message: `Hit ${Math.round(proteinCurrent)}g protein today! Your muscles are thanking you.`,
        icon: '🏆',
        timestamp: now.toISOString(),
      });
    }
  }

  // =========================================================================
  // 5. STREAKS & MOTIVATION (STREAK & MOTIVATION)
  // =========================================================================
  if (motivationEnabled && !quietHoursActive) {
    if (streakDays >= 3) {
      notifications.push({
        id: 'notif_streak_active',
        type: 'STREAK',
        title: `🔥 ${streakDays}-day activity streak!`,
        message: 'You showed up again. That’s how real consistency is built. 🎯',
        icon: '🔥',
        timestamp: now.toISOString(),
      });
    } else {
      notifications.push({
        id: 'notif_streak_support',
        type: 'STREAK',
        title: 'Fresh start today 💪',
        message: "Yesterday didn't go as planned? No problem. Let's make the next good choice today.",
        icon: '🌱',
        timestamp: now.toISOString(),
      });
    }

    // Supportive human motivation quote
    const quotes = [
      'Your future self is definitely watching this workout. 😏',
      "You don't need a perfect day. Just make the next good choice.",
      'Small workout. Big win. 💪',
      "Don't negotiate with the snooze button today. 😂",
      "🔥 You showed up again. That's how consistency is built.",
    ];

    const pickQuote = quotes[now.getDate() % quotes.length];
    notifications.push({
      id: 'notif_mot_daily',
      type: 'MOTIVATION',
      title: 'Daily Coach Insight 💡',
      message: pickQuote,
      icon: '✨',
      timestamp: now.toISOString(),
    });
  }

  return notifications;
};
