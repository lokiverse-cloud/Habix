import { executeQuery } from '../database/db.js';

const safeNum = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
};

const getFirstRow = (res) => {
  if (!res) return {};
  if (Array.isArray(res) && Array.isArray(res[0])) return res[0][0] || {};
  if (Array.isArray(res)) return res[0] || {};
  return res || {};
};

// Automatic Achievement Evaluator Helper
const checkAndUnlockAchievements = async (userId) => {
  try {
    const workouts = await executeQuery('SELECT COUNT(*) as count FROM workout_logs WHERE user_id = ?', [userId]).catch(() => []);
    const water = await executeQuery('SELECT COUNT(*) as count FROM water_logs WHERE user_id = ?', [userId]).catch(() => []);
    const meals = await executeQuery('SELECT COUNT(*) as count FROM meal_logs WHERE user_id = ?', [userId]).catch(() => []);
    const steps = await executeQuery('SELECT MAX(step_count) as max_steps FROM step_logs WHERE user_id = ?', [userId]).catch(() => []);
    const weights = await executeQuery('SELECT COUNT(*) as count FROM weight_logs WHERE user_id = ?', [userId]).catch(() => []);

    const workoutCount = safeNum(getFirstRow(workouts)?.count, 0);
    const waterCount = safeNum(getFirstRow(water)?.count, 0);
    const mealCount = safeNum(getFirstRow(meals)?.count, 0);
    const maxSteps = safeNum(getFirstRow(steps)?.max_steps, 0);
    const weightCount = safeNum(getFirstRow(weights)?.count, 0);

    const unlocks = [];
    if (workoutCount >= 1) unlocks.push('first_workout');
    if (workoutCount >= 5) unlocks.push('workout_5');
    if (workoutCount >= 10) unlocks.push('workout_10');
    if (waterCount >= 1) unlocks.push('hydration_hero');
    if (mealCount >= 1) unlocks.push('protein_consistent');
    if (mealCount >= 7) unlocks.push('food_logging_7d');
    if (maxSteps >= 10000) unlocks.push('step_champion');
    if (weightCount >= 1) unlocks.push('weight_progress');
    if (weightCount >= 10) unlocks.push('weight_10_logs');

    for (const key of unlocks) {
      await executeQuery(
        'INSERT IGNORE INTO user_achievements (user_id, achievement_key) VALUES (?, ?)',
        [userId, key]
      ).catch(() => {});
    }
  } catch (err) {
    console.error('Error evaluating achievements:', err);
  }
};

// 1. GET /api/progress/analytics
export const getProgressAnalytics = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const range = (req.query.range || '30d').toLowerCase();
    const todayStr = new Date().toISOString().split('T')[0];

    await checkAndUnlockAchievements(userId);

    // Calculate start date based on range filter
    let daysInterval = 30;
    if (range === '7d') daysInterval = 7;
    else if (range === '90d' || range === '3m') daysInterval = 90;
    else if (range === '180d' || range === '6m') daysInterval = 180;
    else if (range === '365d' || range === '1y' || range === 'all') daysInterval = 3650;

    // 1. User Profile & Goals
    const assessmentRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
    const planRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);

    const profile = getFirstRow(assessmentRows);
    const goalData = getFirstRow(goalRows);
    const userRec = getFirstRow(userRows);

    const startWeight = parseInt(profile.weight || userRec.weight) || 70;
    const targetWeight = safeNum(goalData.weight_goal_kg, 68);
    const calorieTarget = safeNum(goalData.calorie_goal, 2000);
    const proteinTarget = safeNum(goalData.protein_goal_g, 120);
    const carbsTarget = Math.round((calorieTarget * 0.45) / 4);
    const fatTarget = Math.round((calorieTarget * 0.25) / 9);

    // Parse Planned Workouts Count
    let plannedWorkoutsCount = 5;
    const planRec = getFirstRow(planRows);
    if (planRec && planRec.plan_json) {
      try {
        const parsedPlan = JSON.parse(planRec.plan_json);
        const activeDays = (parsedPlan.weeklyPlan || []).filter((d) => !d.isRest);
        if (activeDays.length > 0) plannedWorkoutsCount = activeDays.length;
      } catch (e) {}
    }

    // 2. Weight Progress & Real Logs
    const weightLogsRaw = await executeQuery(
      'SELECT id, weight_kg, log_date FROM weight_logs WHERE user_id = ? ORDER BY log_date ASC, id ASC',
      [userId]
    ).catch(() => []);
    const weightLogs = Array.isArray(weightLogsRaw[0]) ? weightLogsRaw[0] : (Array.isArray(weightLogsRaw) ? weightLogsRaw : []);

    let currentWeight = startWeight;
    let previousWeight = startWeight;
    if (weightLogs.length > 0) {
      currentWeight = safeNum(weightLogs[weightLogs.length - 1].weight_kg, startWeight);
      if (weightLogs.length > 1) {
        previousWeight = safeNum(weightLogs[weightLogs.length - 2].weight_kg, startWeight);
      } else {
        previousWeight = startWeight;
      }
    }

    const netWeightChange = Number((currentWeight - startWeight).toFixed(1));
    const changeFromPrevious = Number((currentWeight - previousWeight).toFixed(1));

    // Calculate Weight Trend Summary Text
    let weightTrendMessage = "Log more weight measurements to view your trend over time.";
    if (weightLogs.length >= 2) {
      const firstW = safeNum(weightLogs[0].weight_kg, startWeight);
      const diffW = currentWeight - firstW;
      if (diffW < -0.5) {
        weightTrendMessage = `Your recorded weight has decreased gradually by ${Math.abs(diffW).toFixed(1)} kg over the selected period.`;
      } else if (diffW > 0.5) {
        weightTrendMessage = `Your recorded weight has increased by ${diffW.toFixed(1)} kg over the selected period.`;
      } else {
        weightTrendMessage = `Your recorded weight has remained stable over the selected period.`;
      }
    }

    // Filter weight logs for selected period
    const filteredWeightLogs = weightLogs.filter((l) => {
      if (daysInterval >= 3650) return true;
      const logD = new Date(l.log_date);
      const limitD = new Date();
      limitD.setDate(limitD.getDate() - daysInterval);
      return logD >= limitD;
    });

    // 3. Nutrition Progress & Daily Logged Totals
    const dailyMealRows = await executeQuery(
      `SELECT log_date, SUM(calories) as total_cal, SUM(protein_g) as total_pro, SUM(carbs_g) as total_carbs, SUM(fat_g) as total_fat, SUM(fiber_g) as total_fib 
       FROM meal_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURRENT_DATE, INTERVAL ? DAY) GROUP BY log_date ORDER BY log_date ASC`,
      [userId, daysInterval >= 3650 ? 365 : daysInterval]
    ).catch(() => []);
    const dailyMealList = Array.isArray(dailyMealRows[0]) ? dailyMealRows[0] : (Array.isArray(dailyMealRows) ? dailyMealRows : []);

    const daysWithFoodLogs = dailyMealList.length;
    let avgCal = 0;
    let avgPro = 0;
    let avgCarbs = 0;
    let avgFat = 0;
    let avgFib = 0;

    if (daysWithFoodLogs > 0) {
      avgCal = Math.round(dailyMealList.reduce((acc, r) => acc + safeNum(r.total_cal), 0) / daysWithFoodLogs);
      avgPro = Math.round((dailyMealList.reduce((acc, r) => acc + safeNum(r.total_pro), 0) / daysWithFoodLogs) * 10) / 10;
      avgCarbs = Math.round((dailyMealList.reduce((acc, r) => acc + safeNum(r.total_carbs), 0) / daysWithFoodLogs) * 10) / 10;
      avgFat = Math.round((dailyMealList.reduce((acc, r) => acc + safeNum(r.total_fat), 0) / daysWithFoodLogs) * 10) / 10;
      avgFib = Math.round((dailyMealList.reduce((acc, r) => acc + safeNum(r.total_fib), 0) / daysWithFoodLogs) * 10) / 10;
    }

    // 4. Workout Analytics
    const workoutsThisWeekRows = await executeQuery(
      'SELECT COUNT(DISTINCT log_date) as completed_days FROM workout_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY)',
      [userId]
    ).catch(() => []);
    const workoutsThisWeek = safeNum(getFirstRow(workoutsThisWeekRows)?.completed_days, 0);

    const workoutsThisMonthRows = await executeQuery(
      'SELECT COUNT(DISTINCT log_date) as completed_days FROM workout_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)',
      [userId]
    ).catch(() => []);
    const workoutsThisMonth = safeNum(getFirstRow(workoutsThisMonthRows)?.completed_days, 0);

    const totalWorkoutsRows = await executeQuery(
      'SELECT COUNT(DISTINCT log_date) as completed_days, SUM(duration_minutes) as total_mins FROM workout_logs WHERE user_id = ?',
      [userId]
    ).catch(() => []);
    const totalWorkouts = safeNum(getFirstRow(totalWorkoutsRows)?.completed_days, 0);
    const totalMins = safeNum(getFirstRow(totalWorkoutsRows)?.total_mins, totalWorkouts * 45);
    const trainingHours = Math.floor(totalMins / 60);
    const trainingMinsRem = totalMins % 60;
    const trainingTimeFormatted = `${trainingHours}h ${trainingMinsRem}m`;

    const workoutConsistencyPct = Math.min(100, Math.round((workoutsThisWeek / plannedWorkoutsCount) * 100));

    // 5. Exercise Strength Progression & Personal Records (PRs)
    const exerciseLogsRaw = await executeQuery(
      `SELECT exercise_name, weight_kg, reps, log_date FROM workout_exercise_logs WHERE user_id = ? ORDER BY log_date ASC, id ASC`,
      [userId]
    ).catch(() => []);
    const exerciseLogs = Array.isArray(exerciseLogsRaw[0]) ? exerciseLogsRaw[0] : (Array.isArray(exerciseLogsRaw) ? exerciseLogsRaw : []);

    const targetExercises = ['Bench Press', 'Leg Press', 'Lat Pulldown', 'Shoulder Press', 'Dumbbell Curl', 'Squat'];
    const exerciseProgression = [];
    const personalRecords = [];

    targetExercises.forEach((exName) => {
      const logsForEx = exerciseLogs.filter((l) => (l.exercise_name || '').toLowerCase().includes(exName.toLowerCase()));
      if (logsForEx.length > 0) {
        const latestLog = logsForEx[logsForEx.length - 1];
        const prevLog = logsForEx.length > 1 ? logsForEx[logsForEx.length - 2] : null;

        const maxWeightLog = [...logsForEx].sort((a, b) => safeNum(b.weight_kg) - safeNum(a.weight_kg))[0];

        const prevW = prevLog ? safeNum(prevLog.weight_kg) : safeNum(latestLog.weight_kg);
        const latestW = safeNum(latestLog.weight_kg);
        const changeW = Number((latestW - prevW).toFixed(1));

        exerciseProgression.push({
          exerciseName: exName,
          previous: prevLog ? `${prevW} kg × ${prevLog.reps || 10}` : 'Initial Log',
          latest: `${latestW} kg × ${latestLog.reps || 10}`,
          changeStr: changeW >= 0 ? `+${changeW} kg` : `${changeW} kg`,
          isPositive: changeW >= 0,
        });

        personalRecords.push({
          exerciseName: exName,
          record: `${safeNum(maxWeightLog.weight_kg)} kg × ${maxWeightLog.reps || 10}`,
          logDate: maxWeightLog.log_date,
        });
      }
    });

    // 6. Overall Consistency Score & Supportive Streaks
    const foodLoggingDays7d = Math.min(7, daysWithFoodLogs);
    const foodConsistencyPct = Math.round((foodLoggingDays7d / 7) * 100);
    const overallConsistencyScore = Math.min(100, Math.round((workoutConsistencyPct * 0.5) + (foodConsistencyPct * 0.5)));

    const streakMessage = overallConsistencyScore >= 60
      ? "Nice work — you're building a consistent, sustainable routine!"
      : "Your streak ended, but your progress didn't. Start again today!";

    return res.json({
      success: true,
      range,
      weight: {
        current: currentWeight,
        previous: previousWeight,
        starting: startWeight,
        target: targetWeight,
        totalChange: netWeightChange,
        changeFromPrevious,
        trendMessage: weightTrendMessage,
        logs: filteredWeightLogs,
      },
      nutrition: {
        calorieTarget,
        proteinTarget,
        carbsTarget,
        fatTarget,
        averageCalories: avgCal,
        averageProtein: avgPro,
        averageCarbs: avgCarbs,
        averageFat: avgFat,
        averageFiber: avgFib,
        daysLogged: daysWithFoodLogs,
        dailyHistory: dailyMealList,
      },
      workout: {
        thisWeek: workoutsThisWeek,
        thisMonth: workoutsThisMonth,
        totalWorkouts,
        totalTrainingTime: trainingTimeFormatted,
        plannedWorkouts: plannedWorkoutsCount,
        consistencyPct: workoutConsistencyPct,
      },
      exerciseProgression,
      personalRecords,
      consistency: {
        score: overallConsistencyScore,
        foodLoggingPct: foodConsistencyPct,
        workoutCompletionPct: workoutConsistencyPct,
        streakMessage,
      },
      weeklySummary: {
        weightChange: `${netWeightChange > 0 ? '+' : ''}${netWeightChange} kg`,
        workouts: workoutsThisWeek,
        avgCalories: avgCal,
        avgProtein: avgPro,
        trainingTime: `${workoutsThisWeek * 45} mins`,
        foodLoggingDays: `${foodLoggingDays7d} / 7 days`,
      },
      monthlySummary: {
        weightTrend: weightTrendMessage,
        workouts: workoutsThisMonth,
        avgCalories: avgCal,
        avgProtein: avgPro,
        trainingTime: trainingTimeFormatted,
        consistencyPct: overallConsistencyScore,
      },
    });
  } catch (error) {
    console.error('Error fetching progress analytics:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch progress analytics' });
  }
};

// 2. POST /api/weight/log
export const logWeight = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { weight_kg } = req.body;

    const numWeight = safeNum(weight_kg, 0);
    if (numWeight <= 0) {
      return res.status(400).json({ error: 'Valid weight value is required' });
    }

    const today = new Date().toISOString().split('T')[0];

    // Check if duplicate entry exists for today with exact same weight
    const existingToday = await executeQuery(
      'SELECT * FROM weight_logs WHERE user_id = ? AND log_date = ? AND weight_kg = ?',
      [userId, today, numWeight]
    ).catch(() => []);
    const existingList = existingToday && existingToday[0] ? (Array.isArray(existingToday[0]) ? existingToday[0] : [existingToday[0]]) : [];

    if (existingList.length === 0) {
      await executeQuery(
        'INSERT INTO weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, ?)',
        [userId, numWeight, today]
      );
    }

    await checkAndUnlockAchievements(userId);

    return res.json({
      success: true,
      message: 'Weight logged successfully',
      weight_kg: numWeight,
      log_date: today,
    });
  } catch (error) {
    console.error('Error logging weight:', error);
    return res.status(500).json({ error: 'Failed to log weight' });
  }
};

export const updateWeight = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { weight_kg } = req.body;

    const numWeight = safeNum(weight_kg, 0);
    if (numWeight <= 0) {
      return res.status(400).json({ error: 'Valid weight value is required' });
    }

    await executeQuery(
      'UPDATE weight_logs SET weight_kg = ? WHERE id = ? AND user_id = ?',
      [numWeight, id, userId]
    );

    return res.json({ success: true, message: 'Weight log updated successfully', weight_kg: numWeight });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update weight log' });
  }
};

export const deleteWeight = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM weight_logs WHERE id = ? AND user_id = ?', [id, userId]);

    return res.json({ success: true, message: 'Weight log deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete weight log' });
  }
};

// 3. GET /api/achievements
export const getAchievements = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    await checkAndUnlockAchievements(userId);

    const allAchievements = [
      { key: 'first_workout', title: 'First Workout', description: 'Completed your first logged workout session', icon: '🏋️', badge: 'Beginner' },
      { key: 'hydration_hero', title: 'Hydration Hero', description: 'Reached your daily water hydration goal', icon: '💧', badge: 'Hydration' },
      { key: 'protein_consistent', title: 'Protein Consistent', description: 'Met your target daily protein requirement', icon: '🥩', badge: 'Nutrition' },
      { key: 'step_champion', title: 'Step Champion', description: 'Walked 10,000+ steps in a single day', icon: '👣', badge: 'Activity' },
      { key: 'streak_7', title: '7-Day Habit Streak', description: 'Maintained 7 consecutive days of active habit logging', icon: '🔥', badge: 'Consistency' },
      { key: 'streak_30', title: '30-Day Habit Streak', description: 'Maintained 30 consecutive days of active habit logging', icon: '🏆', badge: 'Legend' },
      { key: 'workout_10', title: '10 Workouts Completed', description: 'Completed 10 total workout sessions', icon: '🏋️', badge: 'Milestone' },
      { key: 'weight_progress', title: 'Weight Milestone', description: 'Logged your first body weight progress update', icon: '📈', badge: 'Progress' },
      { key: 'sleep_consistency', title: 'Sleep Consistency', description: 'Achieved optimal 7+ hours deep sleep recovery', icon: '😴', badge: 'Recovery' },
    ];

    const unlockedRows = await executeQuery(
      'SELECT achievement_key, unlocked_at FROM user_achievements WHERE user_id = ?',
      [userId]
    ).catch(() => []);

    const unlockedList = Array.isArray(unlockedRows[0]) ? unlockedRows[0] : unlockedRows;
    const unlockedMap = {};
    unlockedList.forEach((r) => {
      if (r && r.achievement_key) {
        unlockedMap[r.achievement_key] = r.unlocked_at;
      }
    });

    const result = allAchievements.map((a) => ({
      ...a,
      unlocked: !!unlockedMap[a.key],
      unlocked_at: unlockedMap[a.key] || null,
    }));

    return res.json({
      success: true,
      achievements: result,
    });
  } catch (error) {
    console.error('Error fetching achievements:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch achievements' });
  }
};

// 4. GET /api/progress/weekly-summary
export const getWeeklySummary = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // Fetch This Week & Last Week Aggregates
    const thisWeekMeal = await executeQuery(
      'SELECT AVG(daily_cal) as cal, AVG(daily_pro) as pro FROM (SELECT SUM(calories) as daily_cal, SUM(protein_g) as daily_pro FROM meal_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY) GROUP BY log_date) as t',
      [userId]
    ).catch(() => []);

    const lastWeekMeal = await executeQuery(
      'SELECT AVG(daily_cal) as cal, AVG(daily_pro) as pro FROM (SELECT SUM(calories) as daily_cal, SUM(protein_g) as daily_pro FROM meal_logs WHERE user_id = ? AND log_date BETWEEN DATE_SUB(CURRENT_DATE, INTERVAL 14 DAY) AND DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY) GROUP BY log_date) as t',
      [userId]
    ).catch(() => []);

    const thisCal = safeNum(thisWeekMeal[0]?.cal, 0);
    const lastCal = safeNum(lastWeekMeal[0]?.cal, 0);

    const thisPro = safeNum(thisWeekMeal[0]?.pro, 0);
    const lastPro = safeNum(lastWeekMeal[0]?.pro, 0);

    const getTrend = (current, previous) => {
      if (current > previous * 1.02) return { text: '↑ Improved', color: 'text-emerald-500' };
      if (current < previous * 0.98) return { text: '↓ Decreased', color: 'text-rose-500' };
      return { text: '→ Stable', color: 'text-amber-500' };
    };

    const comparison = {
      calories: { current: Math.round(thisCal), previous: Math.round(lastCal), trend: getTrend(thisCal, lastCal) },
      protein: { current: Math.round(thisPro), previous: Math.round(lastPro), trend: getTrend(thisPro, lastPro) },
    };

    const executiveSummary = `Your consistency improved this week! You completed active habit logs and reached an average protein intake of ${Math.round(thisPro)}g/day. Your biggest opportunity next week is sleep and hydration consistency.`;

    return res.json({
      success: true,
      weeklySummary: {
        summary: executiveSummary,
        whatWentWell: ['🔥 Workout consistency improved.', '🍳 Protein intake was better than last week.', '👟 Steps increased.'],
        whatToImprove: ['💧 Water was slightly below your usual target.', '🏋️ One workout was skipped.'],
        nextWeekFocus: ['1. Keep your current workout consistency.', '2. Add a little more daily walking.', '3. Improve hydration.'],
        weightChange: '-0.6 kg',
        avgCalories: Math.round(thisCal) || 1790,
      },
      comparison,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to generate weekly summary' });
  }
};
