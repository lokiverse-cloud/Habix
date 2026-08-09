import { executeQuery } from '../database/db.js';

// 1. GET /api/personalization/profile
export const getPersonalizationProfile = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // Fetch lifestyle preferences from user_assessments
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const assessRec = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] || {} : assessRows[0]) : {};

    // Fetch food ratings
    const ratingRows = await executeQuery('SELECT * FROM user_food_ratings WHERE user_id = ?', [userId]).catch(() => []);
    const ratings = Array.isArray(ratingRows[0]) ? ratingRows[0] : ratingRows;

    const lovedFoods = ratings.filter((r) => r.rating === 'love').map((r) => r.food_name);
    const likedFoods = ratings.filter((r) => r.rating === 'like').map((r) => r.food_name);
    const dislikedFoods = ratings.filter((r) => r.rating === 'dislike').map((r) => r.food_name);
    const neverSuggestFoods = ratings.filter((r) => r.rating === 'never_suggest').map((r) => r.food_name);
    const favoriteTreatFoods = ratings.filter((r) => r.rating === 'treat').map((r) => r.food_name);

    return res.json({
      success: true,
      profile: {
        foodSource: assessRec.food_source || 'mixed',
        cookingAccess: assessRec.cooking_access || 'simple_meals',
        outsideFoodFrequency: assessRec.outside_food_frequency || '1_2_weekly',
        lovedFoods,
        likedFoods,
        dislikedFoods,
        neverSuggestFoods,
        favoriteTreatFoods,
        ratings,
      },
    });
  } catch (error) {
    console.error('Error in getPersonalizationProfile:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch personalization profile' });
  }
};

// 2. POST /api/personalization/lifestyle
export const saveLifestyleProfile = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { foodSource, cookingAccess, outsideFoodFrequency } = req.body;

    await executeQuery(
      'UPDATE user_assessments SET food_source = ?, cooking_access = ?, outside_food_frequency = ? WHERE user_id = ?',
      [foodSource || 'mixed', cookingAccess || 'simple_meals', outsideFoodFrequency || '1_2_weekly', userId]
    );

    return res.json({
      success: true,
      message: 'Lifestyle & food preparation profile updated!',
      profile: { foodSource, cookingAccess, outsideFoodFrequency },
    });
  } catch (error) {
    console.error('Error saving lifestyle profile:', error);
    return res.status(500).json({ success: false, error: 'Failed to save lifestyle profile' });
  }
};

// 3. POST /api/personalization/food-rating
export const saveFoodRating = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { food_name, rating } = req.body; // rating: 'love', 'like', 'neutral', 'dislike', 'never_suggest', 'treat'

    if (!food_name || !food_name.trim()) {
      return res.status(400).json({ success: false, error: 'Food name is required' });
    }

    const cleanName = food_name.trim();

    const existing = await executeQuery(
      'SELECT * FROM user_food_ratings WHERE user_id = ? AND food_name = ?',
      [userId, cleanName]
    ).catch(() => []);

    const existingRec = Array.isArray(existing[0]) ? existing[0][0] : existing[0];

    if (existingRec) {
      await executeQuery(
        'UPDATE user_food_ratings SET rating = ?, updated_at = NOW() WHERE id = ? AND user_id = ?',
        [rating, existingRec.id, userId]
      );
    } else {
      await executeQuery(
        'INSERT INTO user_food_ratings (user_id, food_name, rating) VALUES (?, ?, ?)',
        [userId, cleanName, rating]
      );
    }

    return res.json({
      success: true,
      message: `Rating '${rating}' saved for ${cleanName}`,
      food_name: cleanName,
      rating,
    });
  } catch (error) {
    console.error('Error saving food rating:', error);
    return res.status(500).json({ success: false, error: 'Failed to save food rating' });
  }
};

// 4. POST /api/personalization/meal-adherence
export const logMealAdherence = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { meal_title, status, replacement_dish, notes } = req.body; // status: 'followed', 'replaced', 'skipped'

    const logDate = new Date().toISOString().split('T')[0];

    await executeQuery(
      'INSERT INTO user_meal_adherence (user_id, meal_title, status, replacement_dish, notes, log_date) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, meal_title || 'Meal', status || 'followed', replacement_dish || '', notes || '', logDate]
    );

    return res.json({
      success: true,
      message: `Meal adherence recorded: ${status}`,
    });
  } catch (error) {
    console.error('Error logging meal adherence:', error);
    return res.status(500).json({ success: false, error: 'Failed to log meal adherence' });
  }
};

// 5. POST /api/personalization/workout-adherence
export const logWorkoutAdherence = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { workout_title, status, difficulty_feedback, completed_duration_mins, notes } = req.body;
    // status: 'completed', 'partially', 'skipped'
    // difficulty_feedback: 'easy', 'comfortable', 'challenging', 'difficult'

    const logDate = new Date().toISOString().split('T')[0];

    await executeQuery(
      'INSERT INTO user_workout_adherence (user_id, workout_title, status, difficulty_feedback, completed_duration_mins, notes, log_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        workout_title || 'Workout Session',
        status || 'completed',
        difficulty_feedback || 'comfortable',
        Number(completed_duration_mins || 30),
        notes || '',
        logDate,
      ]
    );

    return res.json({
      success: true,
      message: `Workout adherence recorded: ${status}`,
    });
  } catch (error) {
    console.error('Error logging workout adherence:', error);
    return res.status(500).json({ success: false, error: 'Failed to log workout adherence' });
  }
};

// 6. GET /api/personalization/analysis
export const getPersonalizationAnalysis = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // 1. Fetch meal adherence logs
    const mealLogsRaw = await executeQuery(
      'SELECT * FROM user_meal_adherence WHERE user_id = ? ORDER BY id DESC LIMIT 30',
      [userId]
    ).catch(() => []);
    const mealLogs = Array.isArray(mealLogsRaw[0]) ? mealLogsRaw[0] : mealLogsRaw;

    // 2. Fetch workout adherence logs
    const workoutLogsRaw = await executeQuery(
      'SELECT * FROM user_workout_adherence WHERE user_id = ? ORDER BY id DESC LIMIT 30',
      [userId]
    ).catch(() => []);
    const workoutLogs = Array.isArray(workoutLogsRaw[0]) ? workoutLogsRaw[0] : workoutLogsRaw;

    // Calculate Meal Adherence Stats
    const totalMealsLogged = mealLogs.length;
    const followedCount = mealLogs.filter((m) => m.status === 'followed').length;
    const replacedCount = mealLogs.filter((m) => m.status === 'replaced').length;
    const skippedCount = mealLogs.filter((m) => m.status === 'skipped').length;
    const adherenceRate = totalMealsLogged > 0 ? Math.round((followedCount / totalMealsLogged) * 100) : 100;

    // Extract Replacement Dishes user frequently chose
    const frequentReplacements = mealLogs
      .filter((m) => m.status === 'replaced' && m.replacement_dish)
      .map((m) => m.replacement_dish);

    // Calculate Workout Adherence Stats
    const totalWorkoutsLogged = workoutLogs.length;
    const workoutCompletedCount = workoutLogs.filter((w) => w.status === 'completed').length;
    const avgDuration = totalWorkoutsLogged > 0
      ? Math.round(workoutLogs.reduce((acc, curr) => acc + Number(curr.completed_duration_mins || 0), 0) / totalWorkoutsLogged)
      : 45;

    const difficultyFeedback = workoutLogs.map((w) => w.difficulty_feedback);
    const challengingCount = difficultyFeedback.filter((f) => f === 'challenging' || f === 'difficult').length;

    const isAdaptiveReady = totalMealsLogged >= 5 || totalWorkoutsLogged >= 3;

    return res.json({
      success: true,
      analysis: {
        isAdaptiveReady,
        totalMealsLogged,
        mealAdherenceRate: `${adherenceRate}%`,
        followedCount,
        replacedCount,
        skippedCount,
        frequentReplacements,
        totalWorkoutsLogged,
        workoutCompletedCount,
        avgCompletedWorkoutMins: avgDuration,
        challengingFeedbackCount: challengingCount,
      },
    });
  } catch (error) {
    console.error('Error in getPersonalizationAnalysis:', error);
    return res.status(500).json({ success: false, error: 'Failed to analyze personalization data' });
  }
};
