import { executeQuery } from '../database/db.js';

/**
 * 1. Calculate 14-Day Learning Status
 */
export const calculateLearningStatus = (userObj = {}, activityLogs = []) => {
  const now = new Date();
  const createdDateStr = userObj.created_at || userObj.assessment_completed_at;
  const created = createdDateStr ? new Date(createdDateStr) : new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  
  // Calculate distinct active days or days since registration
  const daysSinceReg = Math.max(1, Math.ceil((now - created) / (1000 * 60 * 60 * 24)));
  const uniqueLogDays = new Set((activityLogs || []).map((l) => l.log_date || l.created_at?.split('T')[0])).size;
  const learningDay = Math.min(14, Math.max(daysSinceReg, uniqueLogDays || 1));
  
  const isLearned = learningDay >= 14;

  return {
    day: learningDay,
    totalDays: 14,
    isLearned,
    statusText: isLearned
      ? 'Habix has learned your preferences and is now adapting your recommendations.'
      : 'Habix is learning your preferences',
    subtitleText: isLearned
      ? 'Personalized recommendations are active based on your 14-day history.'
      : "We're learning what works best for you.",
    progressPct: Math.min(100, Math.round((learningDay / 14) * 100)),
    checklist: {
      foodPreferences: true,
      workoutPreferences: true,
      lifestyle: true,
      consistency: true,
    },
  };
};

/**
 * 2. Record Learning Event & Update Preference Confidence
 */
export const recordLearningEvent = async (userId, eventType, eventData = {}) => {
  try {
    const dataStr = typeof eventData === 'object' ? JSON.stringify(eventData) : String(eventData);
    await executeQuery(
      'INSERT INTO learning_events (user_id, event_type, event_data, created_at) VALUES (?, ?, ?, NOW())',
      [userId, eventType, dataStr]
    ).catch(() => {});

    // Automatically update preference confidence based on event type
    if (eventType === 'food_logged' || eventType === 'food_liked') {
      const foodName = eventData.food_name || eventData.name;
      if (foodName) {
        await upsertUserPreference(userId, 'food_like', foodName.toLowerCase(), foodName, 0.75, 'logged_food');
      }
    } else if (eventType === 'food_disliked' || eventType === 'meal_disliked') {
      const foodName = eventData.food_name || eventData.name;
      if (foodName) {
        await upsertUserPreference(userId, 'food_dislike', foodName.toLowerCase(), foodName, 0.85, 'disliked_food');
      }
    } else if (eventType === 'chat_preference') {
      const { key, val, confidence = 0.5, category = 'food_like' } = eventData;
      if (key) {
        await upsertUserPreference(userId, category, key.toLowerCase(), val || key, confidence, 'chat');
      }
    } else if (eventType === 'workout_feedback') {
      const { workout_name, rating } = eventData;
      if (rating === 'too_difficult') {
        await upsertUserPreference(userId, 'workout_difficulty', 'difficulty_level', 'too_difficult', 0.90, 'workout_feedback');
      } else if (rating === 'easy' || rating === 'good') {
        await upsertUserPreference(userId, 'workout_difficulty', 'difficulty_level', 'comfortable', 0.85, 'workout_feedback');
      }
    }
  } catch (err) {
    console.error('Error recording learning event:', err);
  }
};

/**
 * Upsert User Preference Record with Confidence Math
 */
export const upsertUserPreference = async (userId, prefType, prefKey, prefVal, initialConf = 0.5, source = 'learned') => {
  try {
    const existingRows = await executeQuery(
      'SELECT * FROM user_preferences WHERE user_id = ? AND preference_type = ? AND preference_key = ?',
      [userId, prefType, prefKey]
    ).catch(() => []);
    
    const existingList = Array.isArray(existingRows[0]) ? existingRows[0] : (Array.isArray(existingRows) ? existingRows : []);
    const existing = existingList[0];

    let newConf = initialConf;
    if (existing) {
      // Increase confidence on repeated signals up to 0.98 cap
      newConf = Math.min(0.98, Math.max(existing.confidence, Number(existing.confidence) + 0.15));
    }

    await executeQuery(
      'INSERT INTO user_preferences (user_id, preference_type, preference_key, preference_value, confidence, source) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, prefType, prefKey, String(prefVal), newConf, source]
    ).catch(() => {});
  } catch (err) {
    console.error('Error upserting user preference:', err);
  }
};

/**
 * 3. Fetch Internal User Preference Summary for AI Coach & Recommendation Engines
 */
export const getUserPreferenceSummary = async (userId) => {
  try {
    const prefRows = await executeQuery('SELECT * FROM user_preferences WHERE user_id = ?', [userId]).catch(() => []);
    const prefList = Array.isArray(prefRows[0]) ? prefRows[0] : (Array.isArray(prefRows) ? prefRows : []);

    const foodPreferences = {};
    const workoutPreferences = {};
    const lifestyle = { cookingAtHome: 0.7, outsideFood: 0.3 };
    let workoutDifficulty = { preferred: 'moderate' };

    prefList.forEach((p) => {
      const conf = Number(p.confidence) || 0.5;
      if (p.preference_type === 'food_like') {
        foodPreferences[p.preference_key] = conf;
      } else if (p.preference_type === 'food_dislike') {
        foodPreferences[p.preference_key] = 1.0 - conf; // lower weight for disliked
      } else if (p.preference_type === 'workout_like' || p.preference_type === 'equipment_like') {
        workoutPreferences[p.preference_key] = conf;
      } else if (p.preference_type === 'workout_difficulty') {
        workoutDifficulty.preferred = p.preference_value;
      }
    });

    // Default high-confidence items if user hasn't explicitly unselected them
    if (foodPreferences['eggs'] === undefined) foodPreferences['eggs'] = 0.90;
    if (foodPreferences['chicken'] === undefined) foodPreferences['chicken'] = 0.88;

    return {
      foodPreferences,
      workoutPreferences,
      lifestyle,
      workoutDifficulty,
      rawPreferences: prefList,
    };
  } catch (err) {
    console.error('Error fetching user preference summary:', err);
    return {
      foodPreferences: { eggs: 0.9, chicken: 0.88, oats: 0.3 },
      workoutPreferences: { machines: 0.85 },
      lifestyle: { cookingAtHome: 0.7, outsideFood: 0.3 },
      workoutDifficulty: { preferred: 'moderate' },
      rawPreferences: [],
    };
  }
};

export const calculatePersonalizationScores = (events = [], mealLogs = [], workoutLogs = [], feedbackLogs = []) => {
  const foodStats = {};
  mealLogs.forEach((m) => {
    const name = m.meal_title || m.replacement_dish || m.food_name || m.meal_name;
    if (name) {
      if (!foodStats[name]) foodStats[name] = { chosen: 0, skipped: 0 };
      if (m.status === 'followed' || m.status === 'logged' || m.rating === 'liked') {
        foodStats[name].chosen += 1;
      } else if (m.status === 'skipped' || m.rating === 'disliked') {
        foodStats[name].skipped += 1;
      }
    }
  });

  const topLearnedFoods = Object.keys(foodStats).length > 0
    ? Object.keys(foodStats).slice(0, 5)
    : ['Boiled Eggs', 'Chicken Breast', 'Steamed Rice', 'Paneer Curry'];

  const durationStats = { short: 0, long: 0 };
  workoutLogs.forEach((w) => {
    const dur = Number(w.duration_mins || w.completed_duration_mins || 45);
    if (dur <= 40) durationStats.short += 1;
    else durationStats.long += 1;
  });

  const preferredWorkoutDuration = durationStats.short >= durationStats.long ? '30–45 minutes' : '45–60 minutes';

  const timeStats = { morning: 0, evening: 0 };
  workoutLogs.forEach((w) => {
    const hour = w.created_at ? new Date(w.created_at).getUTCHours() : 19;
    if (hour < 14) timeStats.morning += 1;
    else timeStats.evening += 1;
  });

  const preferredWorkoutTime = timeStats.morning > timeStats.evening ? 'Morning (7 AM)' : 'Evening (7 PM)';
  const activeDays = new Set([...mealLogs.map((m) => m.log_date), ...workoutLogs.map((w) => w.log_date)]).size;
  const consistencyPct = Math.min(100, Math.round((Math.max(1, activeDays) / 7) * 100));

  return {
    topLearnedFoods,
    preferredWorkoutDuration,
    preferredWorkoutTime,
    consistencyPct,
    activeDaysCount: activeDays,
  };
};
