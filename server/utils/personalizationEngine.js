import { executeQuery } from '../database/db.js';

/**
 * HABIX CENTRAL PERSONALIZATION LAYER
 * Aggregates user profile, 14-day learning signals, food/workout logs, chat memories, and preference confidence.
 */
export async function getPersonalizationProfile(userId) {
  const uid = Number(userId || 1);

  // 1. Fetch User Base Profile & Assessment
  const [users] = await executeQuery('SELECT id, name, email, created_at FROM users WHERE id = ?', [uid]).catch(() => [[]]);
  const [assessments] = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1', [uid]).catch(() => [[]]);
  const [goals] = await executeQuery('SELECT * FROM goals WHERE user_id = ? ORDER BY id DESC LIMIT 1', [uid]).catch(() => [[]]);

  const user = users[0] || { id: uid, name: 'User', created_at: new Date().toISOString() };
  const asm = assessments[0] || {};
  const g = goals[0] || {};

  // Calculate account age in days (14-day learning period check)
  const createdAtDate = new Date(user.created_at || Date.now());
  const daysSinceRegistration = Math.max(1, Math.floor((Date.now() - createdAtDate.getTime()) / (1000 * 60 * 60 * 24)));
  const isLearningPeriodActive = daysSinceRegistration <= 14;

  // 2. Fetch User Personal Memories & Ratings
  const memories = await executeQuery('SELECT category, memory_key, memory_value, confidence FROM user_personal_memories WHERE user_id = ?', [uid]).catch(() => []);
  const ratings = await executeQuery('SELECT food_name, rating FROM user_food_ratings WHERE user_id = ?', [uid]).catch(() => []);

  // 3. Extract Dislikes, Likes, Cooking Status, Budget
  const avoidFoods = new Set();
  const lovedFoods = new Set();
  let cookingAccess = asm.cooking_access || 'simple_meals';
  let budgetTier = asm.food_budget || 'moderate';
  let isTamilNaduStyle = asm.tamil_nadu_pref || false;
  let workoutSchedulePref = 'flexible';

  // Process ratings
  for (const r of ratings) {
    const fn = (r.food_name || '').toLowerCase();
    if (r.rating === 'never_suggest' || r.rating === 'dislike') {
      avoidFoods.add(fn);
    } else if (r.rating === 'love' || r.rating === 'like') {
      lovedFoods.add(fn);
    }
  }

  // Process memories
  for (const m of memories) {
    const key = (m.memory_key || '').toLowerCase();
    const val = (m.memory_value || '').toLowerCase();
    const cat = (m.category || '').toLowerCase();

    if (cat === 'food_dislikes' || val.includes('dislikes')) {
      const match = val.match(/dislikes\s+([a-z0-9\s]+)/i);
      if (match && match[1]) avoidFoods.add(match[1].trim());
    }
    if (cat === 'food_likes' || val.includes('loves')) {
      const match = val.match(/loves\s+([a-z0-9\s]+)/i);
      if (match && match[1]) lovedFoods.add(match[1].trim());
    }
    if (key.includes('cooking') || val.includes('hostel')) {
      if (val.includes('hostel')) cookingAccess = 'hostel';
    }
    if (key.includes('budget') || val.includes('low-cost')) {
      if (val.includes('low-cost') || val.includes('cheap')) budgetTier = 'low';
    }
    if (key.includes('cuisine') || val.includes('tamil nadu')) {
      isTamilNaduStyle = true;
    }
    if (key.includes('timing') || val.includes('evening')) {
      workoutSchedulePref = 'evening';
    }
  }

  // 4. Fetch Recent Logs for History & De-duplication
  const recentMeals = await executeQuery('SELECT food_name, meal_type, created_at FROM meal_logs WHERE user_id = ? ORDER BY id DESC LIMIT 20', [uid]).catch(() => []);
  const recentWorkoutHistory = await executeQuery('SELECT exercise_name, created_at FROM user_workout_history WHERE user_id = ? ORDER BY id DESC LIMIT 30', [uid]).catch(() => []);

  const recentMealNames = Array.from(new Set(recentMeals.map((m) => m.food_name)));
  const recentExerciseNames = Array.from(new Set(recentWorkoutHistory.map((w) => w.exercise_name)));

  // 5. Construct Structured Profile
  const profile = {
    userId: uid,
    accountAgeDays: daysSinceRegistration,
    isLearningPeriodActive,
    userType: asm.user_type || 'working_professional',
    age: asm.age || 28,
    gender: asm.gender || 'not provided',
    heightCm: asm.height_cm || 175,
    weightKg: asm.weight_kg || 70,
    primaryGoal: asm.primary_goal || g.goal_type || 'Build Sustainable Daily Energy',
    activityLevel: asm.activity_level || 'Moderate',
    fitnessLevel: asm.fitness_level || 'Intermediate',
    workoutLocation: asm.workout_location || 'Home',
    availableEquipment: asm.available_equipment || 'Dumbbells',
    workoutDaysPerWeek: asm.workout_days_per_week || 4,
    dietPreference: asm.diet_preference || 'No Restrictions',
    isVegetarian: (asm.diet_preference || '').toLowerCase().includes('veg'),
    isNoEggs: (asm.medical_notes || '').toLowerCase().includes('no eggs') || Array.from(avoidFoods).includes('eggs'),
    foodBudget: budgetTier,
    cookingAccess: cookingAccess,
    isTamilNaduStyle: isTamilNaduStyle,
    lovedFoods: Array.from(lovedFoods),
    avoidFoods: Array.from(avoidFoods),
    recentMealNames,
    recentExerciseNames,
    workoutSchedulePref,
    confidence: {
      foodPreferences: lovedFoods.size > 0 || avoidFoods.size > 0 ? 'high' : 'medium',
      cookingAccess: cookingAccess === 'hostel' ? 'high' : 'medium',
      fitnessLevel: asm.fitness_level ? 'high' : 'medium',
    },
    // 14-Day Learning Summary Output
    learningSummary: {
      daysInPeriod: Math.min(14, daysSinceRegistration),
      isLearningComplete: daysSinceRegistration > 14,
      loggedSignalCount: memories.length + ratings.length + recentMeals.length + recentWorkoutHistory.length,
      preferredFoods: Array.from(lovedFoods),
      dislikedFoods: Array.from(avoidFoods),
      preferredDifficulty: asm.fitness_level || 'Intermediate',
      cookingAbility: cookingAccess,
    },
  };

  return profile;
}

/**
 * FUTURE NOTIFICATION PERSONALIZATION CONTEXT
 * Provides data structures for morning motivation, reminders, and compliments.
 */
export async function getNotificationPersonalizationContext(userId) {
  const profile = await getPersonalizationProfile(userId);

  return {
    userId: profile.userId,
    morningMotivation: profile.isTamilNaduStyle
      ? `Vanakkam! Start your morning with hydration and a high-protein South Indian breakfast!`
      : `Good morning! Consistency is key today. Let's reach your ${profile.primaryGoal} targets!`,
    waterReminder: `Time for a 500ml water anchor! Stay hydrated to maximize energy.`,
    workoutReminder: profile.workoutSchedulePref === 'evening'
      ? `Evening workout time! Ready for your ${profile.fitnessLevel} ${profile.workoutLocation} session?`
      : `Workout time! Ready for your scheduled session?`,
    mealReminder: profile.cookingAccess === 'hostel'
      ? `Hostel Meal Alert: Grab your high-protein snack (Curd / Boiled Eggs / Sundal)!`
      : `Meal Time: Stick to your ${profile.dietPreference} target!`,
    missedWorkoutEncouragement: `Missed a session? No stress! Yesterday is done — let me know if you want a 15-minute active recovery routine today.`,
    completedGoalsCompliment: `Awesome effort! You've logged your daily habits and moved closer to your goals! 🔥`,
  };
}
