import axios from 'axios';
import { tokenStorage } from '../utils/tokenStorage';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      const token = tokenStorage.getToken() || localStorage.getItem('habix_auth_token') || localStorage.getItem('habix_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {}
    return config;
  },
  (error) => Promise.reject(error)
);

// Assessment Persistence Endpoints
export const saveAssessmentApi = async (formData) => {
  try {
    const res = await api.post('/assessment/complete', formData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchAssessmentApi = async () => {
  try {
    const res = await api.get('/assessment');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveUserTypeApi = async (userType) => {
  try {
    const res = await api.post('/assessment/user-type', { userType });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const searchFoodsApi = async (query = '') => {
  try {
    const res = await api.get(`/foods/search?q=${encodeURIComponent(query)}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchMyFoodsApi = async () => {
  try {
    const res = await api.get('/foods/my-foods');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createMyFoodApi = async (foodData) => {
  try {
    const res = await api.post('/foods/my-foods', foodData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateMyFoodApi = async (id, foodData) => {
  try {
    const res = await api.put(`/foods/my-foods/${id}`, foodData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteMyFoodApi = async (id) => {
  try {
    const res = await api.delete(`/foods/my-foods/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveTamilNaduPrefApi = async (tamilNaduPref) => {
  try {
    const res = await api.post('/assessment/tamilnadu-pref', { tamilNaduPref });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchPersonalizationProfileApi = async () => {
  try {
    const res = await api.get('/personalization/profile');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveLifestyleProfileApi = async (profileData) => {
  try {
    const res = await api.post('/personalization/lifestyle', profileData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveFoodRatingApi = async (food_name, rating) => {
  try {
    const res = await api.post('/personalization/food-rating', { food_name, rating });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logMealAdherenceApi = async (adherenceData) => {
  try {
    const res = await api.post('/personalization/meal-adherence', adherenceData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logWorkoutAdherenceApi = async (adherenceData) => {
  try {
    const res = await api.post('/personalization/workout-adherence', adherenceData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logWeightApi = async (weight_kg, date) => {
  try {
    const res = await api.post('/weight', { weight_kg, date });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createRecipeApi = async (recipeData) => {
  try {
    const res = await api.post('/foods/recipe', recipeData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveFoodPreferenceApi = async (food_name, preference) => {
  try {
    const res = await api.post('/foods/preference', { food_name, preference });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchFoodPreferencesApi = async () => {
  try {
    const res = await api.get('/foods/preferences');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchWeeklyMealPlanApi = async () => {
  try {
    const res = await api.get('/meal-plan/weekly');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const generateWeeklyMealPlanApi = async () => {
  try {
    const res = await api.post('/meal-plan/weekly/generate');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const regenerateMealPlanDayApi = async (dayIndex) => {
  try {
    const res = await api.post('/meal-plan/weekly/regenerate-day', { dayIndex });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchMealSwapAlternativesApi = async (typeKey, calories) => {
  try {
    const res = await api.post('/meal-plan/weekly/swap-meal', { typeKey, calories });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchPersonalizationAnalysisApi = async () => {
  try {
    const res = await api.get('/personalization/analysis');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchNotificationsApi = async () => {
  try {
    const res = await api.get('/notifications');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchNotificationSettingsApi = async () => {
  try {
    const res = await api.get('/notifications/settings');
    return res.data;
  } catch (error) {
    return null;
  }
};

// Habit Tracking API Helpers
export const fetchTodayHabitsApi = async () => {
  try {
    const res = await api.get('/habits/today');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const createHabitApi = async (habitData) => {
  try {
    const res = await api.post('/habits', habitData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateHabitApi = async (id, habitData) => {
  try {
    const res = await api.put(`/habits/${id}`, habitData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const togglePauseHabitApi = async (id) => {
  try {
    const res = await api.post(`/habits/${id}/pause`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteHabitApi = async (id) => {
  try {
    const res = await api.delete(`/habits/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logHabitProgressApi = async (id, progressData) => {
  try {
    const res = await api.post(`/habits/${id}/log`, progressData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveNotificationSettingsApi = async (settings) => {
  try {
    const res = await api.post('/notifications/settings', settings);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const markNotificationReadApi = async (notification_id) => {
  try {
    const res = await api.post('/notifications/mark-read', { notification_id });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const markAllNotificationsReadApi = async () => {
  try {
    const res = await api.post('/notifications/mark-all-read');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchLearningDashboardApi = async () => {
  try {
    const res = await api.get('/learning/dashboard');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logBehaviorEventApi = async (eventData) => {
  try {
    const res = await api.post('/learning/behavior-event', eventData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveRecommendationFeedbackApi = async (feedbackData) => {
  try {
    const res = await api.post('/learning/feedback', feedbackData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchUserMemoriesApi = async () => {
  try {
    const res = await api.get('/memory');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteUserMemoryApi = async (id) => {
  try {
    const res = await api.delete(`/memory/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const clearUserMemoriesApi = async () => {
  try {
    const res = await api.delete('/memory/clear-all');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchChatHistoryApi = async () => {
  try {
    const res = await api.get('/chat/history');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const clearChatHistoryApi = async () => {
  try {
    const res = await api.delete('/chat/history');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveWorkoutAssessmentApi = async (workoutData) => {
  try {
    const res = await api.post('/assessment/workout', workoutData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchWorkoutAssessmentApi = async () => {
  try {
    const res = await api.get('/assessment/workout');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchWorkoutPlanApi = async () => {
  try {
    const res = await api.get('/workout-plan');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const generateWorkoutPlanApi = async () => {
  try {
    const res = await api.post('/workout-plan/generate');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchMealPlanApi = async () => {
  try {
    const res = await api.get('/meal-plan');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const generateMealPlanApi = async () => {
  try {
    const res = await api.post('/meal-plan/generate');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveMealPreferencesApi = async (preferencesData) => {
  try {
    const res = await api.post('/meal-plan/preferences', preferencesData);
    return res.data;
  } catch (error) {
    return null;
  }
};

// Habit API Handlers (POST, PUT, DELETE)
export const logWaterApi = async (amount_ml) => {
  try {
    const res = await api.post('/water', { amount_ml });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateWaterApi = async (id, amount_ml) => {
  try {
    const res = await api.put(`/water/${id}`, { amount_ml });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteWaterApi = async (id) => {
  try {
    const res = await api.delete(`/water/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logMealApi = async (mealData) => {
  try {
    const res = await api.post('/meals', mealData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateMealApi = async (id, mealData) => {
  try {
    const res = await api.put(`/meals/${id}`, mealData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteMealApi = async (id) => {
  try {
    const res = await api.delete(`/meals/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logWorkoutApi = async (workoutData) => {
  try {
    const res = await api.post('/workouts', workoutData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logExerciseSetApi = async (setData) => {
  try {
    const res = await api.post('/workouts/exercise-set', setData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchWorkoutHistoryApi = async () => {
  try {
    const res = await api.get('/workouts/history');
    return res.data;
  } catch (error) {
    return { success: false, history: [] };
  }
};

export const fetchPersonalRecordsApi = async () => {
  try {
    const res = await api.get('/workouts/personal-records');
    return res.data;
  } catch (error) {
    return { success: false, personalRecords: [] };
  }
};

export const updateWorkoutApi = async (id, workoutData) => {
  try {
    const res = await api.put(`/workouts/${id}`, workoutData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteWorkoutApi = async (id) => {
  try {
    const res = await api.delete(`/workouts/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logSleepApi = async (sleepData) => {
  try {
    const res = await api.post('/sleep', sleepData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateSleepApi = async (id, sleepData) => {
  try {
    const res = await api.put(`/sleep/${id}`, sleepData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteSleepApi = async (id) => {
  try {
    const res = await api.delete(`/sleep/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const logStepsApi = async (step_count) => {
  try {
    const res = await api.post('/steps', { step_count });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateStepsApi = async (id, step_count) => {
  try {
    const res = await api.put(`/steps/${id}`, { step_count });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteStepsApi = async (id) => {
  try {
    const res = await api.delete(`/steps/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateWeightApi = async (id, weight_kg) => {
  try {
    const res = await api.put(`/weight/${id}`, { weight_kg });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const deleteWeightApi = async (id) => {
  try {
    const res = await api.delete(`/weight/${id}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchTodayLogsApi = async () => {
  try {
    const res = await api.get('/logs/today');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchDashboardApi = async () => {
  try {
    const res = await api.get('/dashboard');
    return res.data;
  } catch (error) {
    return null;
  }
};

// Phase 5 AI Endpoints
export const fetchAiMealPlanApi = async (isRefresh = false) => {
  try {
    const res = await api.get(`/ai/meal-plan${isRefresh ? '?refresh=true' : ''}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchAiWorkoutPlanApi = async (isRefresh = false) => {
  try {
    const res = await api.get(`/ai/workout-plan${isRefresh ? '?refresh=true' : ''}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchAiRecommendationsApi = async () => {
  try {
    const res = await api.get('/ai/recommendations');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchAiReportApi = async () => {
  try {
    const res = await api.get('/ai/report');
    return res.data;
  } catch (error) {
    try {
      const directRes = await fetch('http://localhost:5000/api/ai/report');
      if (directRes.ok) return await directRes.json();
    } catch (e) {}
    return null;
  }
};

export const sendChatMessageApi = async (inputQuestion) => {
  const text = typeof inputQuestion === 'string' ? inputQuestion : inputQuestion?.message || inputQuestion?.question || '';
  console.log("COACH USER QUESTION:", text);

  try {
    const res = await api.post('/chat', { message: text, question: text });
    if (res.data) return res.data;
  } catch (error) {
    console.error("COACH VITE PROXY CHAT ERROR:", error);
  }

  // Fallback to direct Express backend port 5000
  try {
    const token = localStorage.getItem('habix_token');
    const directRes = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify({ message: text, question: text }),
    });

    if (directRes.ok) {
      const data = await directRes.json();
      return data;
    }
  } catch (e) {
    console.error("COACH DIRECT BACKEND FETCH ERROR:", e);
  }

  return { error: 'Unable to connect to AI Coach backend service.' };
};

export const updateGoalsApi = async (goalsData) => {
  try {
    const res = await api.post('/goals', goalsData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchProgressApi = async (range = 'weekly') => {
  try {
    const res = await api.get(`/progress?range=${range}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

// Phase 6 Progress & Analytics API Export Handlers
export const fetchProgressAnalyticsApi = async (range = '30d') => {
  try {
    const res = await api.get(`/progress/analytics?range=${range}`);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchAchievementsApi = async () => {
  try {
    const res = await api.get('/achievements');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchWeeklySummaryApi = async () => {
  try {
    const res = await api.get('/progress/weekly-summary');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const calculateNutritionApi = async (calcData) => {
  try {
    const res = await api.post('/nutrition/calculate', calcData);
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchDailyNutritionSummaryApi = async () => {
  try {
    const res = await api.get('/nutrition/today-summary');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const fetchUserProfileApi = async () => {
  try {
    const res = await api.get('/profile');
    return res.data;
  } catch (error) {
    return null;
  }
};

export const updateUserProfileApi = async (profileData) => {
  try {
    const res = await api.put('/profile', profileData);
    return res.data;
  } catch (error) {
    return error.response?.data || { success: false, message: 'Failed to update profile' };
  }
};

export const saveMealFeedbackApi = async (mealName, rating) => {
  try {
    const res = await api.post('/learning/feedback/meal', { meal_name: mealName, rating });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveWorkoutFeedbackApi = async (workoutName, rating) => {
  try {
    const res = await api.post('/learning/feedback/workout', { workout_name: workoutName, rating });
    return res.data;
  } catch (error) {
    return null;
  }
};

export const saveBehaviorEventApi = async (eventType, eventValue = '', context = {}) => {
  try {
    const res = await api.post('/learning/behavior-event', { event_type: eventType, event_value: eventValue, context });
    return res.data;
  } catch (error) {
    return null;
  }
};

export default api;
