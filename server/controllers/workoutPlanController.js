import { executeQuery } from '../database/db.js';
import { generateWeeklyWorkoutPlan } from '../utils/workoutPlanEngine.js';
import { getUserPreferenceSummary } from '../utils/learningEngine.js';

function sanitizeTrainingEnvironment(env) {
  if (!env || typeof env !== 'string' || !isNaN(Number(env))) {
    return 'Full Gym';
  }
  const e = env.trim();
  if (e.toLowerCase().includes('no equipment') || e.toLowerCase().includes('bodyweight')) return 'Home — No Equipment';
  if (e.toLowerCase().includes('dumbbell')) return 'Home — Dumbbells';
  if (e.toLowerCase().includes('gym')) return 'Full Gym';
  return e;
}

function sanitizeFitnessLevel(level) {
  if (!level || typeof level !== 'string' || !isNaN(Number(level))) {
    return 'Beginner';
  }
  const l = level.trim().toLowerCase();
  if (l.includes('adv')) return 'Advanced';
  if (l.includes('inter') || l.includes('mod')) return 'Intermediate';
  return 'Beginner';
}

// GET /api/workout-plan
export const getWorkoutPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // 1. Fetch user's Phase 1 workout preferences
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]);
    const rec = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] || {} : assessRows[0]) : {};

    const rawEnv =
      typeof rec.facility_preference === 'string' && isNaN(Number(rec.facility_preference))
        ? rec.facility_preference
        : typeof rec.available_equipment === 'string' && isNaN(Number(rec.available_equipment))
        ? rec.available_equipment
        : 'Full Gym';

    const envVal = sanitizeTrainingEnvironment(rawEnv);
    const learnedPreferences = await getUserPreferenceSummary(userId);

    const preferences = {
      userType: typeof rec.user_type === 'string' ? rec.user_type : 'working_professional',
      fitnessGoal: typeof rec.primary_goal === 'string' ? rec.primary_goal : 'Fat Loss',
      workoutLocation: envVal,
      trainingEnvironment: envVal,
      workoutDaysPerWeek: typeof rec.workout_frequency === 'string' ? rec.workout_frequency : '5 Days',
      fitnessLevel: sanitizeFitnessLevel(rec.fitness_level),
      availableEquipment: typeof rec.available_equipment === 'string' && isNaN(Number(rec.available_equipment)) ? rec.available_equipment : 'Full Gym',
      workoutDuration: typeof rec.workout_duration === 'string' ? rec.workout_duration : '30–45 minutes',
      exercisesToAvoid: typeof rec.exercises_to_avoid === 'string' ? rec.exercises_to_avoid : '',
      learnedPreferences,
    };

    // 2. Check if a plan already exists in user_workout_plans table
    const existingPlanRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
    const existingRec = existingPlanRows && existingPlanRows[0] ? (Array.isArray(existingPlanRows[0]) ? existingPlanRows[0][0] : existingPlanRows[0]) : null;

    if (existingRec && existingRec.plan_json) {
      try {
        const parsed = JSON.parse(existingRec.plan_json);
        // Ensure meta trainingEnvironment / workoutLocation are sanitized in cached plan
        if (parsed.meta) {
          parsed.meta.workoutLocation = sanitizeTrainingEnvironment(parsed.meta.workoutLocation || parsed.meta.trainingEnvironment);
          parsed.meta.trainingEnvironment = parsed.meta.workoutLocation;
          parsed.meta.fitnessLevel = sanitizeFitnessLevel(parsed.meta.fitnessLevel);
        }
        return res.json({
          success: true,
          workoutPlan: parsed,
          preferences,
        });
      } catch (err) {
        console.warn('Failed parsing plan_json, regenerating...');
      }
    }

    // 3. If no plan exists or parse failed, generate a fresh plan
    const generated = generateWeeklyWorkoutPlan(preferences);

    // Save to user_workout_plans
    const planJsonStr = JSON.stringify(generated);
    if (existingRec) {
      await executeQuery('UPDATE user_workout_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_workout_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      workoutPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error fetching workout plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve personalized workout plan' });
  }
};

// POST /api/workout-plan/generate
export const generateWorkoutPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // Fetch latest preferences
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]);
    const rec = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] || {} : assessRows[0]) : {};

    const rawEnv =
      typeof rec.facility_preference === 'string' && isNaN(Number(rec.facility_preference))
        ? rec.facility_preference
        : typeof rec.available_equipment === 'string' && isNaN(Number(rec.available_equipment))
        ? rec.available_equipment
        : 'Full Gym';

    const envVal = sanitizeTrainingEnvironment(rawEnv);

    const preferences = {
      userType: typeof rec.user_type === 'string' ? rec.user_type : 'working_professional',
      fitnessGoal: typeof rec.primary_goal === 'string' ? rec.primary_goal : 'Fat Loss',
      workoutLocation: envVal,
      trainingEnvironment: envVal,
      workoutDaysPerWeek: typeof rec.workout_frequency === 'string' ? rec.workout_frequency : '5 Days',
      fitnessLevel: sanitizeFitnessLevel(rec.fitness_level),
      availableEquipment: typeof rec.available_equipment === 'string' && isNaN(Number(rec.available_equipment)) ? rec.available_equipment : 'Full Gym',
      workoutDuration: typeof rec.workout_duration === 'string' ? rec.workout_duration : '30–45 minutes',
      exercisesToAvoid: typeof rec.exercises_to_avoid === 'string' ? rec.exercises_to_avoid : '',
      generationSeed: Date.now() + Math.floor(Math.random() * 1000000),
    };

    const generated = generateWeeklyWorkoutPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    const existingPlanRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
    const existingRec = existingPlanRows && existingPlanRows[0] ? (Array.isArray(existingPlanRows[0]) ? existingPlanRows[0][0] : existingPlanRows[0]) : null;

    if (existingRec) {
      await executeQuery('UPDATE user_workout_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_workout_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      message: 'Personalized Workout Plan updated successfully!',
      workoutPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error generating workout plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate workout plan' });
  }
};
