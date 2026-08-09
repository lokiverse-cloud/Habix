import express from 'express';
import {
  getAiDashboardSummary,
  getAiMealPlan,
  getAiWorkoutPlan,
  getAiRecommendations,
  getAiReport,
  handleChat,
  updateGoals,
  getProgress,
} from '../controllers/aiController.js';

const router = express.Router();

// AI Intelligence Endpoints
router.get('/ai/dashboard-summary', getAiDashboardSummary);
router.get('/ai/meal-plan', getAiMealPlan);
router.get('/ai/workout-plan', getAiWorkoutPlan);
router.get('/ai/recommendations', getAiRecommendations);
router.get('/ai/report', getAiReport);
router.post('/ai/report', getAiReport);

// Interactive Chatbot Endpoint
router.post('/chat', handleChat);

// Goal Management Endpoint
router.post('/goals', updateGoals);

// Health Analytics Endpoint
router.get('/progress', getProgress);

export default router;
