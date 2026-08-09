import { executeQuery } from '../database/db.js';
import { generateWeeklyWorkoutPlan } from '../utils/workoutPlanEngine.js';
import { generateDailyMealPlan } from '../utils/mealPlanEngine.js';

function formatFitnessLevel(level) {
  if (!level || typeof level !== 'string' || !isNaN(Number(level))) {
    return 'Beginner';
  }
  const l = level.toLowerCase();
  if (l.includes('adv')) return 'Advanced';
  if (l.includes('inter') || l.includes('mod')) return 'Intermediate';
  return 'Beginner';
}

// GET /api/profile
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user?.id || 1;

    // Fetch user details
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);
    const rawUser = userRows && userRows[0] ? (Array.isArray(userRows[0]) ? userRows[0][0] : userRows[0]) : null;
    const user = rawUser || {};

    // Fetch assessment details
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const rawAssess = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] : assessRows[0]) : null;
    const assess = rawAssess || {};

    const profile = {
      userId,
      fullName: user.full_name || user.fullName || 'User',
      email: user.email || 'user@example.com',
      profilePhoto: user.profile_photo || user.avatar_url || '',
      height: parseInt(assess.height || user.height) || 170,
      weight: parseInt(assess.weight || user.weight) || 75,
      age: parseInt(assess.age || user.age) || 25,
      gender: assess.gender || user.gender || 'Male',
      fitnessLevel: formatFitnessLevel(assess.fitness_level || user.fitness_level),
      trainingEnvironment: assess.facility_preference || assess.available_equipment || 'Full Gym',
      primaryGoal: assess.primary_goal || 'Fat Loss',
      activityLevel: assess.activity_level || 'Moderately Active',
      dietaryPreference: assess.food_preference || assess.diet_preference || assess.dietary_preference || 'Non-Vegetarian',
    };

    return res.json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch user profile' });
  }
};

// PUT /api/profile
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const {
      fullName,
      email,
      profilePhoto,
      height,
      weight,
      age,
      gender,
      fitnessLevel,
      trainingEnvironment,
      primaryGoal,
      activityLevel,
      dietaryPreference,
    } = req.body;

    // 1. Validation
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
      }

      const existingEmail = await executeQuery('SELECT * FROM users WHERE email = ? AND id != ?', [email, userId]).catch(() => []);
      if (existingEmail && existingEmail[0] && (Array.isArray(existingEmail[0]) ? existingEmail[0].length > 0 : true)) {
        return res.status(400).json({ success: false, message: 'Another account is already using this email.' });
      }
    }

    const numHeight = parseInt(height);
    if (isNaN(numHeight) || numHeight < 50 || numHeight > 250) {
      return res.status(400).json({ success: false, message: 'Height must be a valid number between 50 and 250 cm.' });
    }

    const numWeight = parseInt(weight);
    if (isNaN(numWeight) || numWeight < 20 || numWeight > 300) {
      return res.status(400).json({ success: false, message: 'Weight must be a valid number between 20 and 300 kg.' });
    }

    const numAge = parseInt(age);
    if (isNaN(numAge) || numAge < 10 || numAge > 120) {
      return res.status(400).json({ success: false, message: 'Age must be a valid number between 10 and 120 years.' });
    }

    // Fetch previous user weight from user_assessments & users tables
    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const rawAssess = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] : assessRows[0]) : null;
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);
    const rawUser = userRows && userRows[0] ? (Array.isArray(userRows[0]) ? userRows[0][0] : userRows[0]) : null;

    const previousWeight = parseInt(rawAssess?.weight || rawUser?.weight) || null;

    // 2. Update users table
    const cleanedName = (fullName || '').trim() || 'User';
    const cleanedEmail = (email || '').trim() || 'user@example.com';

    await executeQuery(
      'UPDATE users SET full_name = ?, email = ?, profile_photo = ?, age = ?, gender = ?, height = ?, weight = ? WHERE id = ?',
      [cleanedName, cleanedEmail, profilePhoto || '', numAge, gender, `${numHeight}cm`, `${numWeight}kg`, userId]
    );

    // 3. Update user_assessments table
    const envValue = trainingEnvironment || req.body.workoutLocation || req.body.availableEquipment || rawAssess?.facility_preference || 'Full Gym';
    const goalValue = primaryGoal || 'Fat Loss';
    const dietValue = dietaryPreference || 'Non-Vegetarian';
    const levelValue = formatFitnessLevel(fitnessLevel);

    await executeQuery(
      `UPDATE user_assessments SET
        age = ?, gender = ?, height = ?, weight = ?, fitness_level = ?,
        facility_preference = ?, available_equipment = ?, primary_goal = ?,
        activity_level = ?, food_preference = ?, dietary_preference = ?
      WHERE user_id = ?`,
      [numAge, gender, numHeight, numWeight, levelValue, envValue, envValue, goalValue, activityLevel || 'Moderately Active', dietValue, dietValue, userId]
    );

    // 4. Weight history preservation: create entry in weight_logs ONLY IF the weight value was explicitly changed
    if (previousWeight !== null && previousWeight !== numWeight) {
      const todayStr = new Date().toISOString().split('T')[0];
      await executeQuery('INSERT INTO weight_logs (user_id, weight_kg, log_date) VALUES (?, ?, ?)', [userId, numWeight, todayStr]).catch(() => {});
    }

    // 5. Update calorie & protein goals based on new metrics
    let bmr = 10 * numWeight + 6.25 * numHeight - 5 * numAge;
    bmr += gender === 'Female' ? -161 : 5;

    const actStr = String(activityLevel || '');
    const goalStr = String(goalValue || '');

    let mult = 1.375;
    if (actStr.includes('Sedentary')) mult = 1.2;
    else if (actStr.includes('Very')) mult = 1.725;
    else if (actStr.includes('Light')) mult = 1.375;
    else if (actStr.includes('Moderate')) mult = 1.55;

    let tdee = Math.round(bmr * mult);
    if (goalStr.includes('Fat') || goalStr.includes('Weight Loss')) tdee -= 400;
    else if (goalStr.includes('Muscle') || goalStr.includes('Gain')) tdee += 350;

    const calorieGoal = Math.max(1200, tdee);
    const proteinGoal = Math.round(numWeight * (goalValue.includes('Muscle') ? 2.0 : 1.6));

    await executeQuery(
      'UPDATE goals SET calorie_goal = ?, protein_goal = ?, water_goal = ?, weight_goal = ? WHERE user_id = ?',
      [calorieGoal, proteinGoal, 3000, numWeight, userId]
    ).catch(() => {});

    // 6. Regenerate Workout Plan with new preferences
    try {
      const workoutPrefs = {
        fitnessGoal: goalValue,
        trainingEnvironment: envValue,
        workoutLocation: envValue,
        availableEquipment: envValue,
        fitnessLevel: levelValue,
        workoutDaysPerWeek: '5 Days',
        generationSeed: Date.now(),
      };
      const newWorkoutPlan = generateWeeklyWorkoutPlan(workoutPrefs);
      await executeQuery('UPDATE user_workout_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [JSON.stringify(newWorkoutPlan), userId]).catch(() => {});
    } catch (wErr) {
      console.warn('Failed auto-regenerating workout plan:', wErr);
    }

    // 7. Regenerate Meal Plan with new preferences
    try {
      const mealPrefs = {
        calorieTarget: calorieGoal,
        dietaryPreference: dietValue,
        foodPreference: dietValue,
        primaryGoal: goalValue,
        userWeight: numWeight,
        generationSeed: Date.now(),
      };
      const newMealPlan = generateDailyMealPlan(mealPrefs);
      await executeQuery('UPDATE user_meal_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [JSON.stringify(newMealPlan), userId]).catch(() => {});
    } catch (mErr) {
      console.warn('Failed auto-regenerating meal plan:', mErr);
    }

    const updatedProfile = {
      userId,
      fullName: cleanedName,
      email: cleanedEmail,
      profilePhoto: profilePhoto || '',
      height: numHeight,
      weight: numWeight,
      age: numAge,
      gender,
      fitnessLevel: levelValue,
      trainingEnvironment: envValue,
      primaryGoal: goalValue,
      activityLevel: activityLevel || 'Moderately Active',
      dietaryPreference: dietValue,
    };

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return res.status(500).json({ success: false, error: 'Failed to update user profile' });
  }
};
