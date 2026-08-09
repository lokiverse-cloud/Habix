import { executeQuery } from '../database/db.js';

function safeNum(val, fallback = 0) {
  const num = Number(val);
  return isNaN(num) ? fallback : num;
}

function getTodayDateStr() {
  return new Date().toISOString().split('T')[0];
}

/**
 * 1. getUserProfile(userId)
 * Fetches user identity, physical traits, goals, and experience levels from MySQL tables.
 */
export async function getUserProfile(userId) {
  try {
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);
    const u = userRows[0] || {};
    const assessmentRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const a = assessmentRows[0] || {};
    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
    const g = goalRows[0] || {};

    return {
      userId,
      name: u.full_name || 'User',
      email: u.email || '',
      age: safeNum(a.age || u.age, 25),
      gender: a.gender || u.gender || 'not provided',
      height_cm: safeNum(a.height_cm || a.height || parseInt(u.height), 170),
      weight_kg: safeNum(a.weight_kg || a.weight || parseInt(u.weight), 75),
      target_weight_kg: safeNum(g.weight_goal_kg || a.target_weight, 70),
      primary_goal: a.primary_goal || 'Fat Loss',
      fitness_level: a.fitness_level || 'Beginner',
      dietary_preference: a.dietary_preference || a.diet_preference || 'No Restrictions',
      facility_preference: a.facility_preference || a.available_equipment || 'Gym Machines',
      activity_level: a.activity_level || 'Moderate',
      health_score: safeNum(a.health_score, 84),
      calorie_target: safeNum(g.calorie_goal, 2200),
      protein_target: safeNum(g.protein_goal_g, 120),
      water_target_ml: safeNum(g.water_goal_ml, 3000),
      step_target: safeNum(g.step_goal, 10000),
      workout_mins_target: safeNum(g.workout_goal_mins, 45),
    };
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    return {
      userId,
      name: 'User',
      age: 25,
      weight_kg: 75,
      target_weight_kg: 70,
      fitness_level: 'Beginner',
      primary_goal: 'Fat Loss',
      dietary_preference: 'No Restrictions',
      facility_preference: 'Gym Machines',
      calorie_target: 2200,
      protein_target: 120,
    };
  }
}

/**
 * 2. getTodayFoodLog(userId, dateStr)
 * Fetches all meal items logged for the target date.
 */
export async function getTodayFoodLog(userId, dateStr) {
  const targetDate = dateStr || getTodayDateStr();
  try {
    const mealLogs = await executeQuery('SELECT * FROM meal_logs WHERE user_id = ? AND log_date = ? ORDER BY id ASC', [userId, targetDate]).catch(() => []);
    return Array.isArray(mealLogs[0]) ? mealLogs[0] : (Array.isArray(mealLogs) ? mealLogs : []);
  } catch (error) {
    console.error('Error in getTodayFoodLog:', error);
    return [];
  }
}

/**
 * 3. getTodayNutrition(userId, dateStr)
 * Calculates sum of consumed calories, protein, carbs, fat, fiber for the target date.
 */
export async function getTodayNutrition(userId, dateStr) {
  const foodLogs = await getTodayFoodLog(userId, dateStr);
  const consumedCalories = foodLogs.reduce((sum, m) => sum + (Number(m.calories || m.cal) || 0), 0);
  const consumedProtein = foodLogs.reduce((sum, m) => sum + (Number(m.protein_g || m.pro) || 0), 0);
  const consumedCarbs = foodLogs.reduce((sum, m) => sum + (Number(m.carbs_g || m.carbs) || 0), 0);
  const consumedFat = foodLogs.reduce((sum, m) => sum + (Number(m.fat_g || m.fat) || 0), 0);
  const consumedFiber = foodLogs.reduce((sum, m) => sum + (Number(m.fiber_g || m.fiber) || 0), 0);

  return {
    consumedCalories,
    consumedProtein: Math.round(consumedProtein * 10) / 10,
    consumedCarbs: Math.round(consumedCarbs * 10) / 10,
    consumedFat: Math.round(consumedFat * 10) / 10,
    consumedFiber: Math.round(consumedFiber * 10) / 10,
    foodCount: foodLogs.length,
    items: foodLogs,
  };
}

/**
 * 4. getWorkoutData(userId, dateStr)
 * Fetches today's completed workouts and saved weekly workout plan.
 */
export async function getWorkoutData(userId, dateStr) {
  const targetDate = dateStr || getTodayDateStr();
  try {
    const workoutLogs = await executeQuery('SELECT * FROM workout_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, targetDate]).catch(() => []);
    const logsList = Array.isArray(workoutLogs[0]) ? workoutLogs[0] : (Array.isArray(workoutLogs) ? workoutLogs : []);
    const totalWorkoutMins = logsList.reduce((sum, w) => sum + (Number(w.duration_mins || w.dur) || 0), 0);
    const totalCaloriesBurned = logsList.reduce((sum, w) => sum + (Number(w.calories_burned || w.cal) || 0), 0);

    const planRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planRec = planRows[0] || null;

    return {
      completedWorkouts: logsList,
      completedCount: logsList.length,
      totalWorkoutMins,
      totalCaloriesBurned,
      workoutPlan: planRec ? (typeof planRec.plan_data === 'string' ? JSON.parse(planRec.plan_data) : planRec.plan_data) : null,
    };
  } catch (error) {
    console.error('Error in getWorkoutData:', error);
    return {
      completedWorkouts: [],
      completedCount: 0,
      totalWorkoutMins: 0,
      totalCaloriesBurned: 0,
      workoutPlan: null,
    };
  }
}

/**
 * 5. getProgressData(userId, dateStr)
 * Aggregates live daily metrics: hydration, sleep, steps, health score, and weight logs.
 */
export async function getProgressData(userId, dateStr) {
  const targetDate = dateStr || getTodayDateStr();
  try {
    const waterLogs = await executeQuery('SELECT * FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, targetDate]).catch(() => []);
    const sleepLogs = await executeQuery('SELECT * FROM sleep_logs WHERE user_id = ? AND log_date = ?', [userId, targetDate]).catch(() => []);
    const stepLogs = await executeQuery('SELECT * FROM step_logs WHERE user_id = ? AND log_date = ?', [userId, targetDate]).catch(() => []);
    const weightLogs = await executeQuery('SELECT * FROM weight_logs WHERE user_id = ? ORDER BY id DESC LIMIT 5', [userId]).catch(() => []);

    const waterList = Array.isArray(waterLogs[0]) ? waterLogs[0] : (Array.isArray(waterLogs) ? waterLogs : []);
    const sleepList = Array.isArray(sleepLogs[0]) ? sleepLogs[0] : (Array.isArray(sleepLogs) ? sleepLogs : []);
    const stepList = Array.isArray(stepLogs[0]) ? stepLogs[0] : (Array.isArray(stepLogs) ? stepLogs : []);
    const weightList = Array.isArray(weightLogs[0]) ? weightLogs[0] : (Array.isArray(weightLogs) ? weightLogs : []);

    const waterMl = waterList.reduce((sum, w) => sum + (Number(w.amount_ml || w.val) || 0), 0);
    const sleepHrs = sleepList.reduce((sum, s) => sum + (Number(s.sleep_hours || s.hrs) || 0), 0);
    const steps = stepList.reduce((sum, s) => sum + (Number(s.step_count || s.stp) || 0), 0);

    return {
      waterMl,
      sleepHrs,
      steps,
      recentWeightLogs: weightList,
      latestWeightKg: weightList[0]?.weight_kg || null,
    };
  } catch (error) {
    console.error('Error in getProgressData:', error);
    return { waterMl: 0, sleepHrs: 0, steps: 0, recentWeightLogs: [], latestWeightKg: null };
  }
}

/**
 * Master Context Aggregator
 */
export async function buildFullAiUserContext(userId, dateStr) {
  const [profile, nutrition, workouts, progress] = await Promise.all([
    getUserProfile(userId),
    getTodayNutrition(userId, dateStr),
    getWorkoutData(userId, dateStr),
    getProgressData(userId, dateStr),
  ]);

  const remCalories = Math.max(0, profile.calorie_target - nutrition.consumedCalories);
  const remProtein = Math.max(0, profile.protein_target - nutrition.consumedProtein);

  return {
    profile,
    nutrition,
    workouts,
    progress,
    remCalories,
    remProtein,
  };
}
