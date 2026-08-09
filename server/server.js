import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import learningRoutes from './routes/learningRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', habitRoutes);
app.use('/api', aiRoutes);
app.use('/api', assessmentRoutes);
app.use('/api', progressRoutes);
app.use('/api', learningRoutes);

// Healthcheck Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', platform: 'Habix Backend Service', timestamp: new Date() });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 Habix API Server running on port ${PORT}`);
  console.log(`👉 Auth, Habit, AI & Assessment Endpoints: http://localhost:${PORT}/api`);
});
