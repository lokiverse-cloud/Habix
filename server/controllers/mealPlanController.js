import { executeQuery } from '../database/db.js';
import { generateDailyMealPlan } from '../utils/mealPlanEngine.js';
import { getPersonalizationProfile } from '../utils/personalizationEngine.js';
import { getUserPreferenceSummary } from '../utils/learningEngine.js';

// Helper to fetch complete user meal preferences
export const getUserMealPreferences = async (userId) => {
  const personalization = await getPersonalizationProfile(userId);
  const preferenceSummary = await getUserPreferenceSummary(userId);
  const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
  const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
  const customFoodRows = await executeQuery('SELECT * FROM user_foods WHERE user_id = ?', [userId]).catch(() => []);
  const prefRows = await executeQuery('SELECT food_name, preference FROM user_food_preferences WHERE user_id = ?', [userId]).catch(() => []);

  const assessList = Array.isArray(assessRows[0]) ? assessRows[0] : (Array.isArray(assessRows) ? assessRows : []);
  const goalList = Array.isArray(goalRows[0]) ? goalRows[0] : (Array.isArray(goalRows) ? goalRows : []);
  const customFoodList = Array.isArray(customFoodRows[0]) ? customFoodRows[0] : (Array.isArray(customFoodRows) ? customFoodRows : []);
  const prefList = Array.isArray(prefRows[0]) ? prefRows[0] : (Array.isArray(prefRows) ? prefRows : []);

  const assessRec = assessList[0] || {};
  const goalRec = goalList[0] || {};

  const explicitLikes = prefList.filter((p) => p.preference === 'like').map((p) => p.food_name);
  const explicitDislikes = prefList.filter((p) => p.preference === 'dislike').map((p) => p.food_name);

  return {
    userType: assessRec.user_type || personalization.userType || 'working_professional',
    calorieTarget: Number(goalRec.calorie_goal) || 1800,
    proteinTarget: Number(goalRec.protein_goal_g) || 120,
    dietPreference: assessRec.diet_preference || (personalization.isVegetarian ? 'Vegetarian' : 'No Restrictions'),
    foodBudget: assessRec.budget_category || personalization.foodBudget || 'low',
    fitnessGoal: assessRec.primary_goal || personalization.primaryGoal || 'Weight Loss',
    tamilNaduPref: (personalization.isTamilNaduStyle || assessRec.tamil_nadu_pref === 'yes') ? 'yes' : 'no',
    foodSource: assessRec.food_source || 'mixed',
    cookingAccess: personalization.cookingAccess || assessRec.cooking_access || 'kitchen_cooking',
    outsideFoodFrequency: assessRec.outside_food_frequency || '1_2_weekly',
    neverSuggestFoods: [...(personalization.avoidFoods || []), ...explicitDislikes],
    lovedFoods: [...(personalization.lovedFoods || []), ...explicitLikes],
    explicitLikes,
    explicitDislikes,
    foodPreferences: preferenceSummary.foodPreferences,
    customFoods: customFoodList,
    personalization,
  };
};

// GET /api/meal-plan
export const getMealPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const preferences = await getUserMealPreferences(userId);

    // Check existing plan in user_meal_plans
    const planRows = await executeQuery('SELECT * FROM user_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    if (existingRec && existingRec.plan_json) {
      try {
        const parsed = typeof existingRec.plan_json === 'string' ? JSON.parse(existingRec.plan_json) : existingRec.plan_json;
        if (parsed && Array.isArray(parsed.meals) && parsed.meals.length > 0) {
          return res.json({
            success: true,
            mealPlan: parsed,
            preferences,
          });
        }
      } catch (err) {
        console.warn('Failed parsing stored meal_plan_json, regenerating...');
      }
    }

    // Generate fresh plan if none exists or invalid
    const generated = generateDailyMealPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    if (existingRec) {
      await executeQuery('UPDATE user_meal_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_meal_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      mealPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error fetching meal plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch meal plan' });
  }
};

// POST /api/meal-plan/generate
export const generateMealPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const preferences = await getUserMealPreferences(userId);
    preferences.generationSeed = Date.now() + Math.floor(Math.random() * 1000000);

    const generated = generateDailyMealPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    const planRows = await executeQuery('SELECT * FROM user_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    if (existingRec) {
      await executeQuery('UPDATE user_meal_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_meal_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      message: 'Meal Plan updated successfully!',
      mealPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error generating meal plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate meal plan' });
  }
};

// POST /api/meal-plan/preferences
export const saveMealPreferences = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { dietPreference, foodBudget, calorieTarget, proteinTarget } = req.body;

    const newCal = Number(calorieTarget) || 1800;
    const newPro = Number(proteinTarget) || 120;
    const newDiet = dietPreference || 'Vegetarian';
    const newBudget = foodBudget || 'low';

    // 1. Update goals table
    const existingGoals = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
    const goalList = Array.isArray(existingGoals[0]) ? existingGoals[0] : (Array.isArray(existingGoals) ? existingGoals : []);

    if (goalList.length > 0) {
      await executeQuery('UPDATE goals SET calorie_goal = ?, protein_goal_g = ? WHERE user_id = ?', [newCal, newPro, userId]);
    } else {
      await executeQuery('INSERT INTO goals (user_id, calorie_goal, protein_goal_g) VALUES (?, ?, ?)', [userId, newCal, newPro]);
    }

    // 2. Update user_assessments table
    const existingAssess = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const assessList = Array.isArray(existingAssess[0]) ? existingAssess[0] : (Array.isArray(existingAssess) ? existingAssess : []);

    if (assessList.length > 0) {
      await executeQuery('UPDATE user_assessments SET diet_preference = ?, budget_category = ? WHERE user_id = ?', [newDiet, newBudget, userId]);
    } else {
      await executeQuery('INSERT INTO user_assessments (user_id, diet_preference, budget_category) VALUES (?, ?, ?)', [userId, newDiet, newBudget]);
    }

    // 3. Regenerate Meal Plan with new preferences
    const preferences = await getUserMealPreferences(userId);
    preferences.calorieTarget = newCal;
    preferences.proteinTarget = newPro;
    preferences.dietPreference = newDiet;
    preferences.foodBudget = newBudget;

    const generated = generateDailyMealPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    const planRows = await executeQuery('SELECT * FROM user_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    if (existingRec) {
      await executeQuery('UPDATE user_meal_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_meal_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: 'Meal preferences saved and meal plan updated!',
      mealPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error saving meal preferences:', error);
    return res.status(500).json({ success: false, error: 'Failed to save meal preferences' });
  }
};

// ==========================================
// 7-DAY WEEKLY MEAL PLAN CONTROLLERS
// ==========================================
import { generateWeeklyMealPlan, getMealAlternatives } from '../utils/weeklyMealPlanEngine.js';

// GET /api/meal-plan/weekly
export const getWeeklyMealPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const preferences = await getUserMealPreferences(userId);

    const planRows = await executeQuery('SELECT * FROM user_weekly_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    if (existingRec && existingRec.weekly_json) {
      try {
        const parsed = typeof existingRec.weekly_json === 'string' ? JSON.parse(existingRec.weekly_json) : existingRec.weekly_json;
        if (parsed && Array.isArray(parsed.days) && parsed.days.length === 7) {
          return res.json({
            success: true,
            weeklyPlan: parsed,
            preferences,
          });
        }
      } catch (err) {
        console.warn('Failed parsing stored weekly_json, regenerating...');
      }
    }

    const generated = generateWeeklyMealPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    if (existingRec) {
      await executeQuery('UPDATE user_weekly_meal_plans SET weekly_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_weekly_meal_plans (user_id, weekly_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      weeklyPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error fetching weekly meal plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch weekly meal plan' });
  }
};

// POST /api/meal-plan/weekly/generate
export const generateWeeklyMealPlanHandler = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const preferences = await getUserMealPreferences(userId);

    const generated = generateWeeklyMealPlan(preferences);
    const planJsonStr = JSON.stringify(generated);

    const planRows = await executeQuery('SELECT * FROM user_weekly_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    if (existingRec) {
      await executeQuery('UPDATE user_weekly_meal_plans SET weekly_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
    } else {
      await executeQuery('INSERT INTO user_weekly_meal_plans (user_id, weekly_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
    }

    return res.json({
      success: true,
      message: 'Generated new 7-day weekly meal plan!',
      weeklyPlan: generated,
      preferences,
    });
  } catch (error) {
    console.error('Error generating weekly meal plan:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate weekly meal plan' });
  }
};

// POST /api/meal-plan/weekly/regenerate-day
export const regenerateDayHandler = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { dayIndex } = req.body; // 0 to 6
    const preferences = await getUserMealPreferences(userId);

    const planRows = await executeQuery('SELECT * FROM user_weekly_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
    const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
    const existingRec = planList[0] || null;

    let currentWeekly = existingRec && existingRec.weekly_json ? (typeof existingRec.weekly_json === 'string' ? JSON.parse(existingRec.weekly_json) : existingRec.weekly_json) : generateWeeklyMealPlan(preferences);

    const freshWeek = generateWeeklyMealPlan({ ...preferences, generationSeed: Date.now() });
    const targetIdx = Number(dayIndex) || 0;

    if (currentWeekly.days && currentWeekly.days[targetIdx] && freshWeek.days[targetIdx]) {
      currentWeekly.days[targetIdx] = freshWeek.days[targetIdx];
    }

    const planJsonStr = JSON.stringify(currentWeekly);
    await executeQuery('UPDATE user_weekly_meal_plans SET weekly_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]).catch(() => {});

    return res.json({
      success: true,
      message: `Regenerated day ${targetIdx + 1}!`,
      weeklyPlan: currentWeekly,
    });
  } catch (error) {
    console.error('Error regenerating single day:', error);
    return res.status(500).json({ success: false, error: 'Failed to regenerate day' });
  }
};

// POST /api/meal-plan/weekly/swap-meal
export const getMealSwapAlternativesHandler = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { typeKey, calories } = req.body;
    const preferences = await getUserMealPreferences(userId);

    const alternatives = getMealAlternatives(preferences, typeKey || 'lunch', Number(calories) || 500);

    return res.json({
      success: true,
      alternatives,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch meal alternatives' });
  }
};
