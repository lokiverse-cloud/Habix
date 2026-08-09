import { executeQuery } from '../database/db.js';
import { generateWeeklyWorkoutPlan } from '../utils/workoutPlanEngine.js';

const computeHealthScore = (data) => {
  let score = 55;
  if (data.workoutFrequency === '6+ days/week') score += 15;
  else if (data.workoutFrequency === '4–5 days/week') score += 12;
  else if (data.workoutFrequency === '2–3 days/week') score += 8;
  else score += 4;

  if (data.sleepDuration === '7–8 hours' || data.sleepDuration === '8+ hours') score += 12;
  else if (data.sleepDuration === '6–7 hours') score += 6;

  if (data.stressLevel === 'Low') score += 10;
  else if (data.stressLevel === 'Moderate') score += 6;

  if (data.hydration === '2–3 Liters' || data.hydration === '3+ Liters') score += 8;
  else if (data.hydration === '1–2 Liters') score += 4;

  return Math.min(Math.max(score, 40), 98);
};

// POST /api/assessment/complete & POST /api/assessment
export const saveAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const {
      primaryGoal,
      timeline,
      fitnessLevel,
      workoutFrequency,
      activityType,
      nutritionLevel,
      dietPreference,
      nutritionChallenge,
      sleepDuration,
      stressLevel,
      hydration,
      budgetCategory,
      facilityPreference,
      medicalNotes,
      hasDoctorClearance,
      age,
      gender,
      height,
      weight,
    } = req.body;

    const healthScore = computeHealthScore(req.body);

    const userAge = Number(age) || 28;
    const userGender = gender || 'Male';
    const userHeight = Number(height) || 175;
    const userWeight = Number(weight) || 70;

    // Calculate BMR using Mifflin-St Jeor Equation
    let bmr = 10 * userWeight + 6.25 * userHeight - 5 * userAge;
    if (userGender.toLowerCase() === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    // Activity Multiplier
    let actMultiplier = 1.375;
    const actStr = (activityType || '').toLowerCase();
    if (actStr.includes('sedentary')) actMultiplier = 1.2;
    else if (actStr.includes('light')) actMultiplier = 1.375;
    else if (actStr.includes('moderate') || actStr.includes('functional')) actMultiplier = 1.55;
    else if (actStr.includes('very') || actStr.includes('high')) actMultiplier = 1.725;

    const tdee = bmr * actMultiplier;

    // Calorie & Protein Goal Adjustments
    let calorieGoal = Math.round(tdee);
    let proteinGoalG = Math.round(userWeight * 1.8);

    const goalLower = (primaryGoal || '').toLowerCase();
    if (goalLower.includes('loss') || goalLower.includes('lose')) {
      calorieGoal = Math.round(tdee - 400);
      proteinGoalG = Math.round(userWeight * 1.8);
    } else if (goalLower.includes('gain') || goalLower.includes('build')) {
      calorieGoal = Math.round(tdee + 400);
      proteinGoalG = Math.round(userWeight * 2.0);
    }

    // Ensure safe minimums
    calorieGoal = Math.max(1200, calorieGoal);
    proteinGoalG = Math.max(80, proteinGoalG);

    // Save or update in user_assessments table
    await executeQuery(
      `REPLACE INTO user_assessments (
        user_id, primary_goal, timeline, fitness_level, workout_frequency, activity_type,
        nutrition_level, diet_preference, nutrition_challenge, sleep_duration, stress_level,
        hydration, budget_category, facility_preference, medical_notes, has_doctor_clearance, health_score,
        age, gender, height_cm, weight_kg
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        primaryGoal || 'weight_loss',
        timeline || '6 Months',
        fitnessLevel || 'Intermediate',
        workoutFrequency || '4-5 days/week',
        activityType || 'Moderately Active',
        nutritionLevel || 'Mindful Eater',
        dietPreference || 'No Restrictions',
        nutritionChallenge || 'Meal Prep Time',
        sleepDuration || '7-8 hours',
        stressLevel || 'Moderate',
        hydration || '2-3 Liters',
        budgetCategory || 'Balanced',
        facilityPreference || 'Gym',
        medicalNotes || '',
        hasDoctorClearance ? 1 : 0,
        healthScore,
        userAge,
        userGender,
        userHeight,
        userWeight,
      ]
    );

    // Update user record: assessment_completed = TRUE
    await executeQuery(
      'UPDATE users SET assessment_completed = 1, assessment_completed_at = NOW() WHERE id = ?',
      [userId]
    );

    // Custom goal values from assessment inputs
    const waterGoalMl = hydration === '3+ Liters' ? 3500 : hydration === '2–3 Liters' ? 3000 : 2500;
    const workoutMins = fitnessLevel === 'Advanced' ? 60 : 45;
    const sleepHrs = sleepDuration === '8+ hours' ? 8.5 : 8.0;
    const steps = fitnessLevel === 'Advanced' ? 12000 : 10000;

    // Save or update in goals table
    const existingGoals = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]);
    if (existingGoals && existingGoals.length > 0) {
      await executeQuery(
        'UPDATE goals SET water_goal_ml = ?, protein_goal_g = ?, workout_goal_mins = ?, sleep_goal_hrs = ?, step_goal = ?, calorie_goal = ?, weight_goal_kg = ? WHERE user_id = ?',
        [waterGoalMl, proteinGoalG, workoutMins, sleepHrs, steps, calorieGoal, userWeight, userId]
      );
    } else {
      await executeQuery(
        'INSERT INTO goals (user_id, water_goal_ml, protein_goal_g, workout_goal_mins, sleep_goal_hrs, step_goal, calorie_goal, weight_goal_kg) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [userId, waterGoalMl, proteinGoalG, workoutMins, sleepHrs, steps, calorieGoal, userWeight]
      );
    }

    return res.status(200).json({
      success: true,
      message: 'AI Health Profile & Calorie Target generated successfully',
      assessmentCompleted: true,
      healthScore,
      goals: { waterGoalMl, proteinGoalG, workoutMins, sleepHrs, steps, calorieGoal, userWeight },
    });
  } catch (error) {
    console.error('Error completing assessment:', error);
    return res.status(500).json({ success: false, error: 'Failed to save assessment profile' });
  }
};

// GET /api/assessment
export const getAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]);
    const goals = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]);

    return res.json({
      assessment: rows[0] || null,
      goals: goals[0] || null,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch assessment profile' });
  }
};

// POST /api/assessment/workout
export const saveWorkoutAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const {
      fitnessGoal,
      workoutLocation,
      workoutDaysPerWeek,
      fitnessLevel,
      availableEquipment,
      workoutDuration,
      exercisesToAvoid,
    } = req.body;

    const existing = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const rec = existing && existing[0] ? (Array.isArray(existing[0]) ? existing[0][0] || {} : existing[0]) : {};

    const updatedGoal = fitnessGoal || rec.primary_goal || 'Weight Loss';
    const updatedLocation = workoutLocation || rec.facility_preference || 'Gym';
    const updatedDays = workoutDaysPerWeek || rec.workout_frequency || '5 Days';
    const updatedLevel = fitnessLevel || rec.fitness_level || 'Beginner';
    const updatedEquipment = availableEquipment || rec.available_equipment || 'Dumbbells + Resistance Bands';
    const updatedDuration = workoutDuration || rec.workout_duration || '45–60 minutes';
    const updatedAvoid = exercisesToAvoid !== undefined ? exercisesToAvoid : (rec.exercises_to_avoid || '');

    const hasRecord = rec && rec.user_id;

    if (hasRecord) {
      await executeQuery(
        `UPDATE user_assessments SET
          primary_goal = ?,
          facility_preference = ?,
          workout_frequency = ?,
          fitness_level = ?,
          available_equipment = ?,
          workout_duration = ?,
          exercises_to_avoid = ?
        WHERE user_id = ?`,
        [
          updatedGoal,
          updatedLocation,
          updatedDays,
          updatedLevel,
          updatedEquipment,
          updatedDuration,
          updatedAvoid,
          userId,
        ]
      );
    } else {
      await executeQuery(
        `INSERT INTO user_assessments (
          user_id, primary_goal, facility_preference, workout_frequency, fitness_level,
          available_equipment, workout_duration, exercises_to_avoid
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          updatedGoal,
          updatedLocation,
          updatedDays,
          updatedLevel,
          updatedEquipment,
          updatedDuration,
          updatedAvoid,
        ]
      );
    }

    // Auto-regenerate workout plan for user with updated preferences
    try {
      const generatedPlan = generateWeeklyWorkoutPlan({
        fitnessGoal: updatedGoal,
        workoutLocation: updatedLocation,
        workoutDaysPerWeek: updatedDays,
        fitnessLevel: updatedLevel,
        availableEquipment: updatedEquipment,
        workoutDuration: updatedDuration,
        exercisesToAvoid: updatedAvoid,
      });

      const planJsonStr = JSON.stringify(generatedPlan);
      const existingPlanRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
      const existingPlan = existingPlanRows && existingPlanRows[0] ? (Array.isArray(existingPlanRows[0]) ? existingPlanRows[0][0] : existingPlanRows[0]) : null;

      if (existingPlan) {
        await executeQuery('UPDATE user_workout_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
      } else {
        await executeQuery('INSERT INTO user_workout_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
      }
    } catch (planErr) {
      console.warn('Could not auto-update workout plan:', planErr);
    }

    return res.status(200).json({
      success: true,
      message: 'Your workout preferences are saved!',
      workoutPreferences: {
        fitnessGoal: updatedGoal,
        workoutLocation: updatedLocation,
        workoutDaysPerWeek: updatedDays,
        fitnessLevel: updatedLevel,
        availableEquipment: updatedEquipment,
        workoutDuration: updatedDuration,
        exercisesToAvoid: updatedAvoid,
      },
    });
  } catch (error) {
    console.error('Error saving workout assessment:', error);
    return res.status(500).json({ success: false, error: 'Failed to save workout preferences' });
  }
};

// POST /api/assessment/user-type
export const saveUserType = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { userType } = req.body;
    const validTypes = ['school_student', 'college_student', 'working_professional', 'parent_homemaker', 'older_adult', 'other'];

    const chosenType = validTypes.includes(userType) ? userType : 'working_professional';

    const existing = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const rec = existing && existing[0] ? (Array.isArray(existing[0]) ? existing[0][0] : existing[0]) : null;

    if (rec) {
      await executeQuery('UPDATE user_assessments SET user_type = ? WHERE user_id = ?', [chosenType, userId]);
    } else {
      await executeQuery(
        'INSERT INTO user_assessments (user_id, user_type, primary_goal, fitness_level) VALUES (?, ?, ?, ?)',
        [userId, chosenType, 'General Fitness', 'Beginner']
      ).catch(() => {});
    }

    return res.json({
      success: true,
      message: 'Life stage saved successfully',
      userType: chosenType,
    });
  } catch (error) {
    console.error('Error saving user type:', error);
    return res.status(500).json({ success: false, error: 'Failed to save user type' });
  }
};

// GET /api/assessment/workout
export const getWorkoutAssessment = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]);
    const rec = rows && rows[0] ? (Array.isArray(rows[0]) ? rows[0][0] || {} : rows[0]) : {};

    return res.json({
      success: true,
      userType: rec.user_type || 'working_professional',
      workoutPreferences: {
        userType: rec.user_type || 'working_professional',
        fitnessGoal: rec.primary_goal || 'Weight Loss',
        workoutLocation: rec.facility_preference || 'Gym',
        workoutDaysPerWeek: rec.workout_frequency || '5 Days',
        fitnessLevel: rec.fitness_level || 'Beginner',
        availableEquipment: rec.available_equipment || 'Dumbbells + Resistance Bands',
        workoutDuration: rec.workout_duration || '45–60 minutes',
        exercisesToAvoid: rec.exercises_to_avoid || '',
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch workout preferences' });
  }
};
