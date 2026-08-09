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

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

// Personalized Initial Habit Generator
export const generateUserPersonalizedHabits = async (userId) => {
  try {
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);

    const profile = getFirstRow(assessRows);
    const goalData = getFirstRow(goalRows);

    const goal = (profile.primary_goal || goalData.primary_goal || 'Weight Loss').toLowerCase();
    const userType = (profile.user_type || '').toLowerCase();
    const isHostel = userType.includes('hostel') || (profile.cooking_access || '').includes('simple');
    const fitnessLevel = (profile.fitness_level || 'Beginner').toLowerCase();

    const defaultHabits = [];

    // 1. Water Habit
    const waterTarget = safeNum(goalData.water_goal_ml, 2500);
    defaultHabits.push({
      name: '💧 Drink Water',
      description: 'Stay hydrated throughout the day',
      category: 'Hydration',
      frequency: 'daily',
      target: waterTarget,
      unit: 'ml',
      reminder_time: '14:00',
      linked_system: 'water',
    });

    // 2. Food Logging Habit
    defaultHabits.push({
      name: '🍽 Log Daily Meals',
      description: 'Keep an accurate food log of your calories & protein',
      category: 'Nutrition',
      frequency: 'daily',
      target: 3,
      unit: 'meals',
      reminder_time: '20:00',
      linked_system: 'food',
    });

    // 3. Workout Habit
    if (fitnessLevel.includes('beginner') || isHostel) {
      defaultHabits.push({
        name: '🚶 Daily Walk / Activity',
        description: 'Aim for a 20-30 minute active walk',
        category: 'Activity',
        frequency: 'daily',
        target: 6000,
        unit: 'steps',
        reminder_time: '18:00',
        linked_system: 'steps',
      });
      defaultHabits.push({
        name: '🏋️ Complete Scheduled Session',
        description: 'Complete your light home or bodyweight workout',
        category: 'Fitness',
        frequency: 'daily',
        target: 1,
        unit: 'session',
        reminder_time: '09:00',
        linked_system: 'workout',
      });
    } else {
      defaultHabits.push({
        name: '🏋️ Complete Gym / Strength Workout',
        description: 'Perform your scheduled strength training session',
        category: 'Fitness',
        frequency: 'daily',
        target: 1,
        unit: 'session',
        reminder_time: '17:30',
        linked_system: 'workout',
      });
      defaultHabits.push({
        name: '🥩 Hit Daily Protein Target',
        description: 'Ensure adequate high-protein food choices',
        category: 'Nutrition',
        frequency: 'daily',
        target: safeNum(goalData.protein_goal_g, 120),
        unit: 'g',
        reminder_time: '21:00',
        linked_system: 'food',
      });
    }

    for (const h of defaultHabits) {
      await executeQuery(
        `INSERT INTO habits (user_id, name, description, category, frequency, target, unit, reminder_time, is_active, is_paused, linked_system, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, NOW())`,
        [userId, h.name, h.description, h.category, h.frequency, h.target, h.unit, h.reminder_time, h.linked_system]
      ).catch(() => {});
    }

    return defaultHabits;
  } catch (err) {
    console.error('Error generating personalized habits:', err);
    return [];
  }
};

// 1. GET /api/habits/today
export const getUserHabits = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const todayStr = getTodayDateStr();

    // 1. Fetch user's active habits
    let habitsRaw = await executeQuery('SELECT * FROM habits WHERE user_id = ? AND is_active = 1', [userId]).catch(() => []);
    let habitList = Array.isArray(habitsRaw[0]) ? habitsRaw[0] : (Array.isArray(habitsRaw) ? habitsRaw : []);

    // If user has 0 habits, generate personalized initial set
    if (habitList.length === 0) {
      await generateUserPersonalizedHabits(userId);
      habitsRaw = await executeQuery('SELECT * FROM habits WHERE user_id = ? AND is_active = 1', [userId]).catch(() => []);
      habitList = Array.isArray(habitsRaw[0]) ? habitsRaw[0] : (Array.isArray(habitsRaw) ? habitsRaw : []);
    }

    // 2. Fetch today's actual system activity logs to perform auto-sync
    const todayWorkouts = await executeQuery('SELECT COUNT(*) as count FROM workout_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]).catch(() => []);
    const workoutCount = safeNum(getFirstRow(todayWorkouts)?.count, 0);

    const todayMeals = await executeQuery('SELECT COUNT(*) as count, SUM(calories) as total_cal FROM meal_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]).catch(() => []);
    const mealCount = safeNum(getFirstRow(todayMeals)?.count, 0);

    const todayWater = await executeQuery('SELECT SUM(amount_ml) as total_water FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]).catch(() => []);
    const waterMl = safeNum(getFirstRow(todayWater)?.total_water, 0);

    const todaySteps = await executeQuery('SELECT SUM(step_count) as total_steps FROM step_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]).catch(() => []);
    const stepsCount = safeNum(getFirstRow(todaySteps)?.total_steps, 0);

    // 3. Fetch today's manual habit logs
    const todayLogsRaw = await executeQuery('SELECT * FROM habit_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]).catch(() => []);
    const todayLogs = Array.isArray(todayLogsRaw[0]) ? todayLogsRaw[0] : (Array.isArray(todayLogsRaw) ? todayLogsRaw : []);
    const logMap = {};
    todayLogs.forEach((l) => {
      logMap[l.habit_id] = l;
    });

    // 4. Map habits with auto-synced progress & completion status
    let completedCount = 0;
    const processedHabits = habitList.map((h) => {
      let progress = 0;
      let isCompleted = false;

      const manualLog = logMap[h.id];
      if (manualLog) {
        progress = safeNum(manualLog.progress);
        isCompleted = Boolean(manualLog.completed);
      }

      // Auto-sync linked systems
      if (h.linked_system === 'workout') {
        progress = workoutCount;
        isCompleted = workoutCount >= safeNum(h.target, 1);
      } else if (h.linked_system === 'food') {
        progress = mealCount;
        isCompleted = mealCount >= 1;
      } else if (h.linked_system === 'water') {
        progress = Math.max(progress, waterMl);
        isCompleted = waterMl >= safeNum(h.target, 2000);
      } else if (h.linked_system === 'steps') {
        progress = Math.max(progress, stepsCount);
        isCompleted = stepsCount >= safeNum(h.target, 6000);
      }

      if (isCompleted) completedCount++;

      return {
        id: h.id,
        name: h.name,
        description: h.description || '',
        category: h.category || 'Custom',
        frequency: h.frequency || 'daily',
        target: safeNum(h.target, 1),
        unit: h.unit || '',
        reminderTime: h.reminder_time || '',
        isPaused: Boolean(h.is_paused),
        linkedSystem: h.linked_system || 'manual',
        currentProgress: progress,
        isCompleted,
      };
    });

    // 5. Calculate streak across past consecutive dates
    const pastDatesRaw = await executeQuery(
      'SELECT DISTINCT log_date FROM habit_logs WHERE user_id = ? AND completed = 1 ORDER BY log_date DESC LIMIT 30',
      [userId]
    ).catch(() => []);
    const pastDates = (Array.isArray(pastDatesRaw[0]) ? pastDatesRaw[0] : pastDatesRaw).map((r) => r.log_date);

    let streak = 0;
    if (completedCount > 0) streak = 1;
    let checkDate = new Date();
    checkDate.setDate(checkDate.getDate() - 1);

    for (let i = 0; i < 30; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (pastDates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    const consistencyPct = processedHabits.length > 0 ? Math.round((completedCount / processedHabits.length) * 100) : 0;

    return res.json({
      success: true,
      todayDate: todayStr,
      summary: {
        totalHabits: processedHabits.length,
        completedHabits: completedCount,
        consistencyPct,
        currentStreak: streak,
        supportiveMessage: completedCount > 0
          ? "Nice work — you're building a solid daily routine!"
          : "Yesterday didn't go as planned. No problem — let's continue today!",
      },
      habits: processedHabits,
    });
  } catch (error) {
    console.error('Error fetching habits:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch habits' });
  }
};

// 2. POST /api/habits (Create Custom Habit)
export const createHabit = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { name, description, category, frequency, target, unit, reminderTime } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Habit name is required' });
    }

    const numTarget = safeNum(target, 1);
    const cat = category || 'Custom';
    const freq = frequency || 'daily';

    const insertRes = await executeQuery(
      `INSERT INTO habits (user_id, name, description, category, frequency, target, unit, reminder_time, is_active, is_paused, linked_system, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 'manual', NOW())`,
      [userId, name.trim(), description || '', cat, freq, numTarget, unit || '', reminderTime || '20:00']
    );

    const row = getFirstRow(insertRes);
    const habitId = row.insertId || (Array.isArray(insertRes) && insertRes[0] ? insertRes[0].insertId : Date.now());

    return res.status(201).json({
      success: true,
      message: 'Custom habit created successfully',
      habitId,
    });
  } catch (error) {
    console.error('Error creating habit:', error);
    return res.status(500).json({ error: 'Failed to create habit' });
  }
};

// 3. PUT /api/habits/:id (Edit Habit)
export const updateHabit = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { name, description, target, reminderTime } = req.body;

    await executeQuery(
      'UPDATE habits SET name = ?, description = ?, target = ?, reminder_time = ? WHERE id = ? AND user_id = ?',
      [name, description, safeNum(target, 1), reminderTime, id, userId]
    );

    return res.json({ success: true, message: 'Habit updated successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update habit' });
  }
};

// 4. POST /api/habits/:id/pause (Toggle Pause Habit)
export const togglePauseHabit = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    const habitRows = await executeQuery('SELECT is_paused FROM habits WHERE id = ? AND user_id = ?', [id, userId]).catch(() => []);
    const hRec = getFirstRow(habitRows);
    const newPauseState = hRec.is_paused ? 0 : 1;

    await executeQuery('UPDATE habits SET is_paused = ? WHERE id = ? AND user_id = ?', [newPauseState, id, userId]);

    return res.json({ success: true, isPaused: Boolean(newPauseState) });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to pause habit' });
  }
};

// 5. DELETE /api/habits/:id (Delete Habit)
export const deleteHabit = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('UPDATE habits SET is_active = 0 WHERE id = ? AND user_id = ?', [id, userId]);

    return res.json({ success: true, message: 'Habit deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete habit' });
  }
};

// 6. POST /api/habits/:id/log (Log Progress / Mark Completed)
export const logHabitProgress = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { progress_increment, completed } = req.body;
    const todayStr = getTodayDateStr();

    const habitRows = await executeQuery('SELECT * FROM habits WHERE id = ? AND user_id = ?', [id, userId]).catch(() => []);
    const habit = getFirstRow(habitRows);

    if (!habit.id) {
      return res.status(404).json({ error: 'Habit not found' });
    }

    const targetVal = safeNum(habit.target, 1);
    const inc = safeNum(progress_increment, 1);

    // Fetch today's existing habit log
    const existingLogs = await executeQuery('SELECT * FROM habit_logs WHERE habit_id = ? AND user_id = ? AND log_date = ?', [id, userId, todayStr]).catch(() => []);
    const currentLog = getFirstRow(existingLogs);

    let newProgress = inc;
    if (currentLog && currentLog.id) {
      newProgress = safeNum(currentLog.progress) + inc;
    }

    let isCompleted = completed !== undefined ? Boolean(completed) : newProgress >= targetVal;

    if (currentLog && currentLog.id) {
      await executeQuery(
        'UPDATE habit_logs SET progress = ?, completed = ? WHERE id = ?',
        [newProgress, isCompleted ? 1 : 0, currentLog.id]
      );
    } else {
      await executeQuery(
        'INSERT INTO habit_logs (habit_id, user_id, log_date, progress, completed, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [id, userId, todayStr, newProgress, isCompleted ? 1 : 0]
      );
    }

    return res.json({
      success: true,
      habitId: Number(id),
      newProgress,
      isCompleted,
    });
  } catch (error) {
    console.error('Error logging habit progress:', error);
    return res.status(500).json({ error: 'Failed to log habit progress' });
  }
};
