import express from 'express';
import {
  getLearningDashboard,
  logBehaviorEvent,
  saveMealFeedback,
  saveWorkoutFeedback,
  saveRecommendationFeedback,
} from '../controllers/learningController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

import {
  getNotificationSettings,
  saveNotificationSettings,
  getLiveNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/learning/dashboard', authMiddleware, getLearningDashboard);
router.post('/learning/behavior-event', authMiddleware, logBehaviorEvent);
router.post('/learning/event', authMiddleware, logBehaviorEvent);
router.post('/learning/feedback/meal', authMiddleware, saveMealFeedback);
router.post('/learning/feedback/workout', authMiddleware, saveWorkoutFeedback);
router.post('/learning/feedback', authMiddleware, saveRecommendationFeedback);

// Notification APIs
router.get('/notifications', authMiddleware, getLiveNotifications);
router.get('/notifications/settings', authMiddleware, getNotificationSettings);
router.post('/notifications/settings', authMiddleware, saveNotificationSettings);
router.post('/notifications/mark-read', authMiddleware, markNotificationRead);
router.post('/notifications/mark-all-read', authMiddleware, markAllNotificationsRead);

export default router;
