import { executeQuery } from '../database/db.js';
import {
  calculateLearningStatus,
  calculatePersonalizationScores,
  recordLearningEvent,
  getUserPreferenceSummary,
  upsertUserPreference,
} from '../utils/learningEngine.js';

// GET /api/learning/dashboard
export const getLearningDashboard = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // 1. Fetch user profile
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);
    const userRec = userRows[0] || {};
    const profileRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const profileRec = profileRows[0] || {};

    // 2. Fetch logs for learning calculation
    const mealLogs = await executeQuery('SELECT * FROM meal_logs WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]).catch(() => []);
    const workoutLogs = await executeQuery('SELECT * FROM workout_logs WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]).catch(() => []);
    const mealFeedback = await executeQuery('SELECT * FROM meal_feedback WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]).catch(() => []);
    const workoutFeedback = await executeQuery('SELECT * FROM workout_feedback WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]).catch(() => []);
    const events = await executeQuery('SELECT * FROM learning_events WHERE user_id = ? ORDER BY id DESC LIMIT 50', [userId]).catch(() => []);

    const mList = Array.isArray(mealLogs[0]) ? mealLogs[0] : (Array.isArray(mealLogs) ? mealLogs : []);
    const wList = Array.isArray(workoutLogs[0]) ? workoutLogs[0] : (Array.isArray(workoutLogs) ? workoutLogs : []);
    const mfList = Array.isArray(mealFeedback[0]) ? mealFeedback[0] : (Array.isArray(mealFeedback) ? mealFeedback : []);
    const wfList = Array.isArray(workoutFeedback[0]) ? workoutFeedback[0] : (Array.isArray(workoutFeedback) ? workoutFeedback : []);
    const eList = Array.isArray(events[0]) ? events[0] : (Array.isArray(events) ? events : []);

    const allLogs = [...mList, ...wList];

    // 3. Calculate status and preference summary
    const status = calculateLearningStatus(userRec.created_at ? userRec : profileRec, allLogs);
    const scores = calculatePersonalizationScores(eList, mList, wList, mfList);
    const preferenceSummary = await getUserPreferenceSummary(userId);

    return res.json({
      success: true,
      learning: {
        status,
        scores,
        preferenceSummary,
        profile: {
          userType: profileRec.user_type || 'working_professional',
          foodSource: profileRec.food_source || 'mixed',
          cookingAccess: profileRec.cooking_access || 'simple_meals',
          outsideFoodFrequency: profileRec.outside_food_frequency || '1_2_weekly',
          budgetTier: profileRec.budget_category || 'moderate',
        },
      },
    });
  } catch (error) {
    console.error('Error fetching learning dashboard:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch learning dashboard' });
  }
};

// POST /api/learning/event
export const logBehaviorEvent = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { event_type, event_value, context } = req.body;

    await recordLearningEvent(userId, event_type || 'meal_choice', { event_value, context });

    return res.json({ success: true, message: 'Learning event recorded successfully!' });
  } catch (error) {
    console.error('Error logging behavior event:', error);
    return res.status(500).json({ success: false, error: 'Failed to log behavior event' });
  }
};

// POST /api/learning/feedback/meal
export const saveMealFeedback = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { meal_name, item_title, rating, feedback } = req.body;
    const finalName = meal_name || item_title || 'Meal Item';
    const finalRating = rating || feedback || 'liked';

    await executeQuery(
      'INSERT INTO meal_feedback (user_id, meal_name, rating, created_at) VALUES (?, ?, ?, NOW())',
      [userId, finalName, finalRating]
    ).catch(() => {});

    // Record learning event & adjust confidence
    const eventType = finalRating === 'disliked' ? 'food_disliked' : 'food_liked';
    await recordLearningEvent(userId, eventType, { food_name: finalName, rating: finalRating });

    return res.json({ success: true, message: `Meal feedback '${finalRating}' saved for ${finalName}!` });
  } catch (error) {
    console.error('Error saving meal feedback:', error);
    return res.status(500).json({ success: false, error: 'Failed to save meal feedback' });
  }
};

// POST /api/learning/feedback/workout
export const saveWorkoutFeedback = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { workout_name, item_title, rating, feedback } = req.body;
    const finalName = workout_name || item_title || 'Workout Session';
    const finalRating = rating || feedback || 'good';

    await executeQuery(
      'INSERT INTO workout_feedback (user_id, workout_name, rating, created_at) VALUES (?, ?, ?, NOW())',
      [userId, finalName, finalRating]
    ).catch(() => {});

    await recordLearningEvent(userId, 'workout_feedback', { workout_name: finalName, rating: finalRating });

    return res.json({ success: true, message: `Workout feedback '${finalRating}' saved for ${finalName}!` });
  } catch (error) {
    console.error('Error saving workout feedback:', error);
    return res.status(500).json({ success: false, error: 'Failed to save workout feedback' });
  }
};

// Legacy compatibility handler for saveRecommendationFeedback
export const saveRecommendationFeedback = async (req, res) => {
  const { category } = req.body;
  if (category === 'workout') {
    return saveWorkoutFeedback(req, res);
  }
  return saveMealFeedback(req, res);
};
