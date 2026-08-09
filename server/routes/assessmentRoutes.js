import express from 'express';
import {
  saveAssessment,
  getAssessment,
  saveWorkoutAssessment,
  getWorkoutAssessment,
  saveUserType,
} from '../controllers/assessmentController.js';

const router = express.Router();

router.post('/assessment', saveAssessment);
router.post('/assessment/complete', saveAssessment);
router.get('/assessment', getAssessment);

router.post('/assessment/user-type', saveUserType);
router.post('/assessment/workout', saveWorkoutAssessment);
router.get('/assessment/workout', getWorkoutAssessment);

export default router;
