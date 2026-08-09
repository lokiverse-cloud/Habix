import express from 'express';
import {
  getProgressAnalytics,
  logWeight,
  updateWeight,
  deleteWeight,
  getAchievements,
  getWeeklySummary,
} from '../controllers/progressController.js';

const router = express.Router();

router.get('/progress/analytics', getProgressAnalytics);
router.post('/weight/log', logWeight);
router.put('/weight/:id', updateWeight);
router.delete('/weight/:id', deleteWeight);
router.get('/achievements', getAchievements);
router.get('/progress/weekly-summary', getWeeklySummary);

export default router;
