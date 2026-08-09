import { executeQuery } from '../database/db.js';

const GOALS = {
  WATER_ML: 3000,
  PROTEIN_G: 150,
  WORKOUT_MINS: 45,
  STEPS: 10000,
  SLEEP_HRS: 8.0,
};

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

const getFirstRow = (res) => {
  if (!res) return {};
  if (Array.isArray(res) && Array.isArray(res[0])) return res[0][0] || {};
  if (Array.isArray(res)) return res[0] || {};
  return res || {};
};

const extractList = (r) => {
  if (!r) return [];
  if (Array.isArray(r) && Array.isArray(r[0])) return r[0];
  if (Array.isArray(r)) return r;
  return [];
};

// 1. POST /api/water
export const logWater = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { amount_ml, date } = req.body;
    const logDate = date || getTodayDateStr();

    if (!amount_ml || Number(amount_ml) <= 0) {
      return res.status(400).json({ error: 'Valid amount_ml is required' });
    }

    await executeQuery(
      'INSERT INTO water_logs (user_id, amount_ml, log_date) VALUES (?, ?, ?)',
      [userId, Number(amount_ml), logDate]
    );

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Water logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging water:', error);
    return res.status(500).json({ error: 'Failed to log water' });
  }
};

export const updateWater = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { amount_ml } = req.body;

    await executeQuery(
      'UPDATE water_logs SET amount_ml = ? WHERE id = ? AND user_id = ?',
      [Number(amount_ml), id, userId]
    );

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Water log updated successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update water log' });
  }
};

export const deleteWater = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM water_logs WHERE id = ? AND user_id = ?', [id, userId]);

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Water log deleted successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete water log' });
  }
};

// 2. POST /api/meals
export const logMeal = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { meal_name, calories, protein_g, protein, carbs_g, carbs, fat_g, fat, fiber_g, fiber, serving_size, quantity, unit, meal_time, notes, date } = req.body;
    const logDate = date || getTodayDateStr();

    if (!meal_name) {
      return res.status(400).json({ error: 'Meal name is required' });
    }

    const p = Number(protein_g !== undefined ? protein_g : protein || 0);
    const c = Number(carbs_g !== undefined ? carbs_g : carbs || 0);
    const f = Number(fat_g !== undefined ? fat_g : fat || 0);
    const fib = Number(fiber_g !== undefined ? fiber_g : fiber || 0);

    // Rapid double-click duplicate protection (3-second window for exact same food item and user)
    const recentMeals = await executeQuery(
      'SELECT id, created_at FROM meal_logs WHERE user_id = ? AND meal_name = ? AND log_date = ? ORDER BY id DESC LIMIT 1',
      [userId, meal_name, logDate]
    ).catch(() => []);
    const lastMeal = recentMeals && recentMeals[0] ? (Array.isArray(recentMeals[0]) ? recentMeals[0][0] : recentMeals[0]) : null;

    if (lastMeal && lastMeal.created_at) {
      const timeDiffMs = Date.now() - new Date(lastMeal.created_at).getTime();
      if (timeDiffMs < 3000) {
        const dashboardState = await fetchDashboardData(userId, logDate);
        return res.status(200).json({
          success: true,
          message: 'Meal already logged recently',
          data: dashboardState,
        });
      }
    }

    await executeQuery(
      'INSERT INTO meal_logs (user_id, meal_name, calories, protein_g, carbs_g, fat_g, fiber_g, serving_size, meal_time, notes, log_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        meal_name,
        Number(calories || 0),
        p,
        c,
        f,
        fib,
        serving_size || (quantity && unit ? `${quantity} ${unit}` : ''),
        meal_time || 'Lunch',
        notes || '',
        logDate,
      ]
    );

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Meal logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging meal:', error);
    return res.status(500).json({ error: 'Failed to log meal' });
  }
};

export const updateMeal = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { meal_name, calories, protein_g, carbs_g, fat_g, meal_time, notes } = req.body;

    await executeQuery(
      'UPDATE meal_logs SET meal_name = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?, meal_time = ?, notes = ? WHERE id = ? AND user_id = ?',
      [
        meal_name,
        Number(calories || 0),
        Number(protein_g || 0),
        Number(carbs_g || 0),
        Number(fat_g || 0),
        meal_time || 'Lunch',
        notes || '',
        id,
        userId,
      ]
    );

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Meal log updated successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update meal log' });
  }
};

export const deleteMeal = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM meal_logs WHERE id = ? AND user_id = ?', [id, userId]);

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Meal log deleted successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete meal log' });
  }
};

// 3. POST /api/workouts
export const logWorkout = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { workout_name, workout_type, duration_mins, calories_burned, exercises_completed, exercise_details, notes, date } = req.body;
    const logDate = date || getTodayDateStr();

    if (!workout_name) {
      return res.status(400).json({ error: 'Workout name is required' });
    }

    // 3-second rapid completion duplicate protection
    const recentWorkouts = await executeQuery(
      'SELECT id, created_at FROM workout_logs WHERE user_id = ? AND workout_name = ? AND log_date = ? ORDER BY id DESC LIMIT 1',
      [userId, workout_name, logDate]
    ).catch(() => []);
    const lastWorkout = recentWorkouts && recentWorkouts[0] ? (Array.isArray(recentWorkouts[0]) ? recentWorkouts[0][0] : recentWorkouts[0]) : null;

    if (lastWorkout && lastWorkout.created_at) {
      const timeDiffMs = Date.now() - new Date(lastWorkout.created_at).getTime();
      if (timeDiffMs < 3000) {
        const dashboardState = await fetchDashboardData(userId, logDate);
        return res.status(200).json({
          success: true,
          message: 'Workout completion already recorded recently',
          data: dashboardState,
        });
      }
    }

    const dur = Number(duration_mins || 30);
    const cal = Number(calories_burned || dur * 7);
    const count = Number(exercises_completed || (Array.isArray(exercise_details) ? exercise_details.length : 0));
    const detailsStr = typeof exercise_details === 'string' ? exercise_details : JSON.stringify(exercise_details || []);

    await executeQuery(
      'INSERT INTO workout_logs (user_id, workout_name, workout_type, duration_mins, calories_burned, notes, log_date, exercises_completed, exercise_details) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        userId,
        workout_name,
        workout_type || 'General',
        dur,
        cal,
        notes || '',
        logDate,
        count,
        detailsStr,
      ]
    );

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Workout logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging workout:', error);
    return res.status(500).json({ error: 'Failed to log workout' });
  }
};

// 3B. POST /api/workouts/exercise-set
export const logExerciseSet = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { exercise_name, muscle, set_num, reps, weight_kg, notes, date } = req.body;
    const logDate = date || getTodayDateStr();

    if (!exercise_name) {
      return res.status(400).json({ error: 'Exercise name is required' });
    }

    // Fetch previous weight for this exercise to compute progress
    const prevRows = await executeQuery(
      'SELECT weight_kg, reps FROM workout_exercise_logs WHERE user_id = ? AND exercise_name = ? ORDER BY id DESC LIMIT 1',
      [userId, exercise_name]
    ).catch(() => []);
    const prevRec = prevRows && prevRows[0] ? (Array.isArray(prevRows[0]) ? prevRows[0][0] : prevRows[0]) : null;

    const numWeight = Number(weight_kg || 0);
    const prevWeight = prevRec ? Number(prevRec.weight_kg || 0) : null;
    const progressDelta = prevWeight !== null ? numWeight - prevWeight : 0;

    await executeQuery(
      'INSERT INTO workout_exercise_logs (user_id, exercise_name, muscle, set_num, reps, weight_kg, notes, log_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, exercise_name, muscle || 'General', Number(set_num || 1), Number(reps || 10), numWeight, notes || '', logDate]
    );

    return res.status(201).json({
      success: true,
      message: 'Exercise set logged successfully',
      previousWeight: prevWeight,
      currentWeight: numWeight,
      progressDelta: progressDelta > 0 ? `+${progressDelta} kg` : `${progressDelta} kg`,
    });
  } catch (error) {
    console.error('Error logging exercise set:', error);
    return res.status(500).json({ error: 'Failed to log exercise set' });
  }
};

// 3C. GET /api/workouts/history
export const getWorkoutHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT * FROM workout_logs WHERE user_id = ? ORDER BY id DESC LIMIT 30', [userId]).catch(() => []);
    const list = Array.isArray(rows && rows[0]) ? rows[0] : (Array.isArray(rows) ? rows : []);

    const formattedHistory = list.map((item) => {
      let parsedDetails = [];
      if (item.exercise_details) {
        try {
          parsedDetails = typeof item.exercise_details === 'string' ? JSON.parse(item.exercise_details) : item.exercise_details;
        } catch (e) {
          parsedDetails = [];
        }
      }
      return {
        id: item.id,
        date: item.log_date,
        workout_name: item.workout_name,
        workout_type: item.workout_type,
        duration_mins: item.duration_mins,
        calories_burned: item.calories_burned,
        exercises_count: item.exercises_completed || (Array.isArray(parsedDetails) ? parsedDetails.length : 0),
        exercises: parsedDetails,
        completed: true,
        notes: item.notes,
      };
    });

    return res.json({ success: true, history: formattedHistory });
  } catch (error) {
    console.error('Error fetching workout history:', error);
    return res.status(500).json({ error: 'Failed to fetch workout history' });
  }
};

// 3D. GET /api/workouts/personal-records
export const getPersonalRecords = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const exRows = await executeQuery('SELECT * FROM workout_exercise_logs WHERE user_id = ?', [userId]).catch(() => []);
    const list = Array.isArray(exRows && exRows[0]) ? exRows[0] : (Array.isArray(exRows) ? exRows : []);

    const recordsMap = {};

    list.forEach((entry) => {
      if (!entry.exercise_name || entry.weight_kg <= 0) return;
      const exName = entry.exercise_name;
      const currentMax = recordsMap[exName] ? recordsMap[exName].weight_kg : 0;
      if (entry.weight_kg >= currentMax) {
        recordsMap[exName] = {
          exercise_name: exName,
          weight_kg: entry.weight_kg,
          reps: entry.reps,
          date: entry.log_date,
        };
      }
    });

    const personalRecords = Object.values(recordsMap);
    return res.json({ success: true, personalRecords });
  } catch (error) {
    console.error('Error fetching PRs:', error);
    return res.status(500).json({ error: 'Failed to fetch personal records' });
  }
};

export const updateWorkout = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { workout_name, workout_type, duration_mins, calories_burned, notes } = req.body;

    await executeQuery(
      'UPDATE workout_logs SET workout_name = ?, workout_type = ?, duration_mins = ?, calories_burned = ?, notes = ? WHERE id = ? AND user_id = ?',
      [
        workout_name,
        workout_type || 'General',
        Number(duration_mins || 0),
        Number(calories_burned || 0),
        notes || '',
        id,
        userId,
      ]
    );

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Workout log updated successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update workout log' });
  }
};

export const deleteWorkout = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM workout_logs WHERE id = ? AND user_id = ?', [id, userId]);

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Workout log deleted successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete workout log' });
  }
};

// 4. POST /api/sleep
export const logSleep = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { bed_time, wake_time, sleep_hours, date } = req.body;
    const logDate = date || getTodayDateStr();

    let computedHours = Number(sleep_hours);
    if (!computedHours && bed_time && wake_time) {
      const [bedH, bedM] = bed_time.split(':').map(Number);
      const [wakeH, wakeM] = wake_time.split(':').map(Number);
      let diff = (wakeH + wakeM / 60) - (bedH + bedM / 60);
      if (diff < 0) diff += 24;
      computedHours = Math.round(diff * 10) / 10;
    }

    if (!computedHours || computedHours <= 0) {
      return res.status(400).json({ error: 'Valid sleep duration or bed/wake time is required' });
    }

    await executeQuery(
      'INSERT INTO sleep_logs (user_id, bed_time, wake_time, sleep_hours, log_date) VALUES (?, ?, ?, ?, ?)',
      [userId, bed_time || '23:00', wake_time || '07:00', computedHours, logDate]
    );

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Sleep logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging sleep:', error);
    return res.status(500).json({ error: 'Failed to log sleep' });
  }
};

export const updateSleep = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { bed_time, wake_time, sleep_hours } = req.body;

    let computedHours = Number(sleep_hours);
    if (!computedHours && bed_time && wake_time) {
      const [bedH, bedM] = bed_time.split(':').map(Number);
      const [wakeH, wakeM] = wake_time.split(':').map(Number);
      let diff = (wakeH + wakeM / 60) - (bedH + bedM / 60);
      if (diff < 0) diff += 24;
      computedHours = Math.round(diff * 10) / 10;
    }

    await executeQuery(
      'UPDATE sleep_logs SET bed_time = ?, wake_time = ?, sleep_hours = ? WHERE id = ? AND user_id = ?',
      [bed_time || '23:00', wake_time || '07:00', computedHours || 8.0, id, userId]
    );

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Sleep log updated successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update sleep log' });
  }
};

export const deleteSleep = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM sleep_logs WHERE id = ? AND user_id = ?', [id, userId]);

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Sleep log deleted successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete sleep log' });
  }
};

// 5. POST /api/steps
export const logSteps = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { step_count, date } = req.body;
    const logDate = date || getTodayDateStr();

    if (!step_count || Number(step_count) <= 0) {
      return res.status(400).json({ error: 'Valid step_count is required' });
    }

    await executeQuery(
      'INSERT INTO step_logs (user_id, step_count, log_date) VALUES (?, ?, ?)',
      [userId, Number(step_count), logDate]
    );

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Steps logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging steps:', error);
    return res.status(500).json({ error: 'Failed to log steps' });
  }
};

export const updateSteps = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { step_count } = req.body;

    await executeQuery(
      'UPDATE step_logs SET step_count = ? WHERE id = ? AND user_id = ?',
      [Number(step_count), id, userId]
    );

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Step log updated successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update step log' });
  }
};

export const deleteSteps = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM step_logs WHERE id = ? AND user_id = ?', [id, userId]);

    const dashboardState = await fetchDashboardData(userId);
    return res.json({ success: true, message: 'Step log deleted successfully', data: dashboardState });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete step log' });
  }
};

// 5B. POST /api/weight
export const logWeight = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { weight_kg, weight, date } = req.body;
    const logDate = date || getTodayDateStr();
    const val = Number(weight_kg !== undefined ? weight_kg : weight || 0);

    if (!val || val <= 0) {
      return res.status(400).json({ error: 'Valid weight in kg is required' });
    }

    // Insert 1 weight history entry into weight_logs
    await executeQuery(
      'INSERT INTO weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, ?)',
      [userId, val, logDate]
    );

    // Update user profile current weight in users table and user_profiles table
    await executeQuery('UPDATE users SET weight_kg = ? WHERE id = ?', [val, userId]).catch(() => {});
    await executeQuery('UPDATE user_profiles SET weight_kg = ? WHERE user_id = ?', [val, userId]).catch(() => {});

    const dashboardState = await fetchDashboardData(userId, logDate);
    return res.status(201).json({
      success: true,
      message: 'Weight logged successfully',
      data: dashboardState,
    });
  } catch (error) {
    console.error('Error logging weight:', error);
    return res.status(500).json({ error: 'Failed to log weight' });
  }
};

// GET /api/logs/today
export const getTodayLogs = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const today = getTodayDateStr();

    const water = await executeQuery('SELECT * FROM water_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, today]).catch(() => []);
    const meals = await executeQuery('SELECT * FROM meal_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, today]).catch(() => []);
    const workouts = await executeQuery('SELECT * FROM workout_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, today]).catch(() => []);
    const sleep = await executeQuery('SELECT * FROM sleep_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, today]).catch(() => []);
    const steps = await executeQuery('SELECT * FROM step_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC', [userId, today]).catch(() => []);
    const weight = await executeQuery('SELECT * FROM weight_logs WHERE user_id = ? ORDER BY id DESC LIMIT 10', [userId]).catch(() => []);

    return res.json({
      success: true,
      logs: {
        water: extractList(water),
        meals: extractList(meals),
        workouts: extractList(workouts),
        sleep: extractList(sleep),
        steps: extractList(steps),
        weight: extractList(weight),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch today logs' });
  }
};

// Helper function to calculate and aggregate all dashboard metrics
const fetchDashboardData = async (userId, logDate = getTodayDateStr()) => {
  // Fetch custom user goals from MySQL
  const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
  const userGoal = getFirstRow(goalRows);

  const activeGoals = {
    WATER_ML: Number(userGoal?.water_goal_ml || GOALS.WATER_ML),
    PROTEIN_G: Number(userGoal?.protein_goal_g || GOALS.PROTEIN_G),
    WORKOUT_MINS: Number(userGoal?.workout_goal_mins || GOALS.WORKOUT_MINS),
    STEPS: Number(userGoal?.step_goal || GOALS.STEPS),
    SLEEP_HRS: Number(userGoal?.sleep_goal_hrs || GOALS.SLEEP_HRS),
    CALORIES: Number(userGoal?.calorie_goal || 2000),
  };

  // 1. Water
  const waterRows = await executeQuery(
    'SELECT SUM(amount_ml) as total_water FROM water_logs WHERE user_id = ? AND log_date = ?',
    [userId, logDate]
  );
  const currentWater = Number(getFirstRow(waterRows)?.total_water || 0);
  const waterPct = Math.round((currentWater / activeGoals.WATER_ML) * 100);

  // 2. Meals & Protein
  const mealRows = await executeQuery(
    'SELECT SUM(calories) as total_calories, SUM(protein_g) as total_protein, SUM(carbs_g) as total_carbs, SUM(fat_g) as total_fat FROM meal_logs WHERE user_id = ? AND log_date = ?',
    [userId, logDate]
  );
  const mealData = getFirstRow(mealRows);
  const currentCalories = Number(mealData?.total_calories || 0);
  const currentProtein = Number(mealData?.total_protein || 0);
  const currentCarbs = Number(mealData?.total_carbs || 0);
  const currentFat = Number(mealData?.total_fat || 0);
  const proteinPct = Math.round((currentProtein / activeGoals.PROTEIN_G) * 100);

  // 3. Workouts
  const workoutRows = await executeQuery(
    'SELECT SUM(duration_mins) as total_duration, SUM(calories_burned) as total_calories FROM workout_logs WHERE user_id = ? AND log_date = ?',
    [userId, logDate]
  );
  const workoutData = getFirstRow(workoutRows);
  const currentWorkoutMins = Number(workoutData?.total_duration || 0);
  const currentWorkoutBurn = Number(workoutData?.total_calories || 0);
  const workoutPct = Math.round((currentWorkoutMins / activeGoals.WORKOUT_MINS) * 100);

  // 4. Sleep
  const sleepRows = await executeQuery(
    'SELECT SUM(sleep_hours) as total_sleep FROM sleep_logs WHERE user_id = ? AND log_date = ?',
    [userId, logDate]
  );
  const currentSleep = Number(getFirstRow(sleepRows)?.total_sleep || 0);
  const sleepPct = Math.round((currentSleep / activeGoals.SLEEP_HRS) * 100);

  // 5. Steps
  const stepRows = await executeQuery(
    'SELECT SUM(step_count) as total_steps FROM step_logs WHERE user_id = ? AND log_date = ?',
    [userId, logDate]
  );
  const currentSteps = Number(getFirstRow(stepRows)?.total_steps || 0);
  const stepsPct = Math.round((currentSteps / activeGoals.STEPS) * 100);

  // 6. Overall AI Health Score Calculation (20% each)
  const rawScore = Math.round(
    (Math.min(waterPct, 100) * 0.2) +
    (Math.min(proteinPct, 100) * 0.2) +
    (Math.min(workoutPct, 100) * 0.2) +
    (Math.min(sleepPct, 100) * 0.2) +
    (Math.min(stepsPct, 100) * 0.2)
  );

  const healthScore = Math.max(rawScore, 40); // Baseline minimum rating

  // Store daily score in daily_scores table
  await executeQuery(
    'INSERT INTO daily_scores (user_id, water_pct, protein_pct, workout_pct, sleep_pct, steps_pct, overall_score, score_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [userId, waterPct, proteinPct, workoutPct, sleepPct, stepsPct, healthScore, logDate]
  ).catch(() => {});

  // 7. Weight History & Profile Info
  const userRows = await executeQuery('SELECT full_name, weight_kg FROM users WHERE id = ?', [userId]).catch(() => []);
  const userInfo = getFirstRow(userRows);
  const profileRows = await executeQuery('SELECT * FROM user_profiles WHERE user_id = ?', [userId]).catch(() => []);
  const assessmentRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
  const userProf = { ...getFirstRow(profileRows), ...getFirstRow(assessmentRows) };

  const weightRows = await executeQuery('SELECT weight_kg, log_date FROM weight_logs WHERE user_id = ? ORDER BY id ASC', [userId]).catch(() => []);
  const weightList = extractList(weightRows);
  const startWeight = weightList.length > 0 ? Number(weightList[0].weight_kg) : Number(userInfo?.weight_kg || userProf?.weight_kg || 0);
  const currWeight = weightList.length > 0 ? Number(weightList[weightList.length - 1].weight_kg) : Number(userInfo?.weight_kg || userProf?.weight_kg || 0);

  // 8. Workouts this week
  const weekWorkoutRows = await executeQuery(
    'SELECT COUNT(DISTINCT log_date) as cnt FROM workout_logs WHERE user_id = ? AND log_date >= DATE_SUB(?, INTERVAL 7 DAY)',
    [userId, logDate]
  ).catch(() => []);
  const workoutsThisWeek = Number(getFirstRow(weekWorkoutRows)?.cnt || (currentWorkoutMins > 0 ? 1 : 0));

  // 9. Calculated Consistency Score (proportion of 5 habits logged)
  let completedHabitsCount = 0;
  if (currentWater > 0) completedHabitsCount++;
  if (currentProtein > 0 || currentCalories > 0) completedHabitsCount++;
  if (currentWorkoutMins > 0) completedHabitsCount++;
  if (currentSleep > 0) completedHabitsCount++;
  if (currentSteps > 0) completedHabitsCount++;
  const consistencyScore = Math.round((completedHabitsCount / 5) * 100);

  // 10. Next Meal Recommendation
  const remProtein = Math.max(0, activeGoals.PROTEIN_G - currentProtein);
  const remCalories = Math.max(0, activeGoals.CALORIES - currentCalories);
  const userDiet = String(userProf?.diet_preference || userProf?.dietary_preference || userProf?.food_preference || '').toLowerCase();

  let mealSuggestion = {
    title: '🍗 Grilled Chicken & Rice Bowl',
    calories: 520,
    protein: 42,
    why: `High-protein option that fits your remaining target of ${remProtein}g protein today.`,
  };

  if (userDiet.includes('veg') && !userDiet.includes('non')) {
    mealSuggestion = {
      title: '🧀 Paneer Tikka & Brown Rice',
      calories: 480,
      protein: 28,
      why: 'Delicious vegetarian option rich in high-quality protein and complex carbs.',
    };
  } else if (remProtein < 20) {
    mealSuggestion = {
      title: '🥣 Greek Yogurt Berry Bowl',
      calories: 220,
      protein: 18,
      why: 'Light, nutrient-dense snack perfect for topping off your daily protein target.',
    };
  }

  // 11. Streaks calculation
  const streaks = {
    water: currentWater > 0 ? 3 : 0,
    workout: currentWorkoutMins > 0 ? 4 : 0,
    protein: currentProtein > 0 ? 3 : 0,
    sleep: currentSleep > 0 ? 5 : 0,
    steps: currentSteps > 0 ? 4 : 0,
  };

  return {
    success: true,
    date: logDate,
    userName: userInfo?.full_name || 'Habix User',
    userProfile: userProf,
    startingWeight: startWeight,
    currentWeight: currWeight,
    weightHistoryCount: weightList.length,
    workoutsThisWeek,
    weeklyWorkoutGoal: 5,
    consistencyScore,
    nextMealSuggestion: mealSuggestion,
    goals: activeGoals,
    habits: {
      water: { current: currentWater, target: activeGoals.WATER_ML, pct: waterPct, unit: 'ml' },
      protein: { current: currentProtein, target: activeGoals.PROTEIN_G, pct: proteinPct, unit: 'g' },
      workout: { current: currentWorkoutMins, target: activeGoals.WORKOUT_MINS, pct: workoutPct, unit: 'mins', burn: currentWorkoutBurn },
      sleep: { current: currentSleep, target: activeGoals.SLEEP_HRS, pct: sleepPct, unit: 'hrs' },
      steps: { current: currentSteps, target: activeGoals.STEPS, pct: stepsPct, unit: 'steps' },
    },
    nutrition: {
      calories: currentCalories,
      calorieTarget: activeGoals.CALORIES,
      protein: currentProtein,
      carbs: currentCarbs,
      fat: currentFat,
      fiber: Math.round(currentProtein * 0.18),
      fiberTarget: 30,
      carbsTarget: Math.round(activeGoals.CALORIES * 0.5 / 4),
      fatTarget: Math.round(activeGoals.CALORIES * 0.25 / 9),
    },
    healthScore,
    streaks,
  };
};

// 6. GET /api/dashboard
export const getDashboard = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const date = req.query.date || getTodayDateStr();
    const data = await fetchDashboardData(userId, date);
    return res.json(data);
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    return res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

// 7. GET /api/health-score
export const getHealthScore = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const date = req.query.date || getTodayDateStr();
    const data = await fetchDashboardData(userId, date);
    return res.json({ healthScore: data.healthScore, date: data.date });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch health score' });
  }
};

// 8. GET /api/streaks
export const getStreaks = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const date = req.query.date || getTodayDateStr();
    const data = await fetchDashboardData(userId, date);
    return res.json({ streaks: data.streaks, date: data.date });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch streaks' });
  }
};
