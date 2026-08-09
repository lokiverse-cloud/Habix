import express from 'express';
import {
  logWater,
  updateWater,
  deleteWater,
  logMeal,
  updateMeal,
  deleteMeal,
  logWorkout,
  updateWorkout,
  deleteWorkout,
  logExerciseSet,
  getWorkoutHistory,
  getPersonalRecords,
  logSleep,
  updateSleep,
  deleteSleep,
  logSteps,
  updateSteps,
  deleteSteps,
  logWeight,
  getTodayLogs,
  getDashboard,
  getHealthScore,
  getStreaks,
} from '../controllers/habitController.js';

import { getWorkoutPlan, generateWorkoutPlan } from '../controllers/workoutPlanController.js';
import {
  getMealPlan,
  generateMealPlan,
  saveMealPreferences,
  getWeeklyMealPlan,
  generateWeeklyMealPlanHandler,
  regenerateDayHandler,
  getMealSwapAlternativesHandler,
} from '../controllers/mealPlanController.js';
import {
  searchFoods,
  getMyFoods,
  createMyFood,
  updateMyFood,
  deleteMyFood,
  createRecipeFood,
  saveFoodPreference,
  getFoodPreferences,
  saveTamilNaduPref,
  calculateNutritionHandler,
  getDailyNutritionSummaryHandler,
} from '../controllers/foodController.js';
import {
  getPersonalizationProfile,
  saveLifestyleProfile,
  saveFoodRating,
  logMealAdherence,
  logWorkoutAdherence,
  getPersonalizationAnalysis,
} from '../controllers/personalizationController.js';
import {
  getLiveNotifications,
  getNotificationSettings,
  saveNotificationSettings,
  markNotificationRead,
} from '../controllers/notificationController.js';
import {
  getLearningDashboard,
  logBehaviorEvent,
  saveRecommendationFeedback,
} from '../controllers/learningController.js';
import {
  getUserMemories,
  deleteUserMemory,
  clearUserMemories,
  getChatHistory,
  clearChatHistory,
} from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(authMiddleware);

// Memory & Chat History APIs
router.get('/memory', getUserMemories);
router.delete('/memory/clear-all', clearUserMemories);
router.delete('/memory/:id', deleteUserMemory);
router.get('/chat/history', getChatHistory);
router.delete('/chat/history', clearChatHistory);

// Learning & Adaptive Engine APIs
router.get('/learning/dashboard', getLearningDashboard);
router.post('/learning/behavior-event', logBehaviorEvent);
router.post('/learning/feedback', saveRecommendationFeedback);

// Notification APIs
router.get('/notifications', getLiveNotifications);
router.get('/notifications/settings', getNotificationSettings);
router.post('/notifications/settings', saveNotificationSettings);
router.post('/notifications/mark-read', markNotificationRead);

// Workout Plan APIs
router.get('/workout-plan', getWorkoutPlan);
router.post('/workout-plan/generate', generateWorkoutPlan);

// Meal Plan APIs
router.get('/meal-plan', getMealPlan);
router.post('/meal-plan/generate', generateMealPlan);
router.post('/meal-plan/preferences', saveMealPreferences);

// 7-Day Weekly Meal Plan APIs
router.get('/meal-plan/weekly', getWeeklyMealPlan);
router.post('/meal-plan/weekly/generate', generateWeeklyMealPlanHandler);
router.post('/meal-plan/weekly/regenerate-day', regenerateDayHandler);
router.post('/meal-plan/weekly/swap-meal', getMealSwapAlternativesHandler);

// Food Library, Nutrition Calculator, Recipe Builder & Food Preferences APIs
router.get('/foods/search', searchFoods);
router.get('/foods/my-foods', getMyFoods);
router.post('/foods/my-foods', createMyFood);
router.put('/foods/my-foods/:id', updateMyFood);
router.delete('/foods/my-foods/:id', deleteMyFood);
router.post('/foods/recipe', createRecipeFood);
router.post('/foods/preference', saveFoodPreference);
router.get('/foods/preferences', getFoodPreferences);
router.post('/assessment/tamilnadu-pref', saveTamilNaduPref);
router.post('/nutrition/calculate', calculateNutritionHandler);
router.get('/nutrition/today-summary', getDailyNutritionSummaryHandler);

// Personalization APIs
router.get('/personalization/profile', getPersonalizationProfile);
router.post('/personalization/lifestyle', saveLifestyleProfile);
router.post('/personalization/food-rating', saveFoodRating);
router.post('/personalization/meal-adherence', logMealAdherence);
router.post('/personalization/workout-adherence', logWorkoutAdherence);
router.get('/personalization/analysis', getPersonalizationAnalysis);

// Habit Logging APIs (POST, PUT, DELETE)
router.post('/water', logWater);
router.put('/water/:id', updateWater);
router.delete('/water/:id', deleteWater);

router.post('/meals', logMeal);
router.put('/meals/:id', updateMeal);
router.delete('/meals/:id', deleteMeal);

router.post('/workouts', logWorkout);
router.post('/workouts/exercise-set', logExerciseSet);
router.get('/workouts/history', getWorkoutHistory);
router.get('/workouts/personal-records', getPersonalRecords);
router.put('/workouts/:id', updateWorkout);
router.delete('/workouts/:id', deleteWorkout);

router.post('/sleep', logSleep);
router.put('/sleep/:id', updateSleep);
router.delete('/sleep/:id', deleteSleep);

router.post('/steps', logSteps);
router.put('/steps/:id', updateSteps);
router.delete('/steps/:id', deleteSteps);

router.post('/weight', logWeight);

router.get('/dashboard', getDashboard);
router.get('/health-score', getHealthScore);
router.get('/streaks', getStreaks);

router.get('/logs/today', getTodayLogs);

import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import {
  getUserHabits,
  createHabit,
  updateHabit,
  togglePauseHabit,
  deleteHabit,
  logHabitProgress,
} from '../controllers/habitTrackerController.js';

// Profile APIs
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);

// Habit Tracker System APIs
router.get('/habits/today', getUserHabits);
router.post('/habits', createHabit);
router.put('/habits/:id', updateHabit);
router.post('/habits/:id/pause', togglePauseHabit);
router.delete('/habits/:id', deleteHabit);
router.post('/habits/:id/log', logHabitProgress);

export default router;
