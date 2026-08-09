import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ThemeToggle } from '../common/ThemeToggle';
import { Toast } from '../common/Toast';
import { HabitTracker } from './HabitTracker';
import { WeeklyChart } from './WeeklyChart';
import { BottomNav } from './BottomNav';
import { HabitModal } from './HabitModal';
import { AICoachView } from './AICoachView';
import { AnalyticsView } from './AnalyticsView';
import { AchievementsDrawer } from './AchievementsDrawer';
import { GoalModal } from './GoalModal';
import { LogHistorySection } from './LogHistorySection';
import { WorkoutPreferenceCard } from '../assessment/WorkoutPreferenceCard';
import { PersonalizedWorkoutPlanView } from './PersonalizedWorkoutPlanView';
import { PersonalizedMealPlanView } from './PersonalizedMealPlanView';
import { ProfileView } from './ProfileView';
import { NotificationCenter } from './NotificationCenter';
import { LearningDashboardCard } from './LearningDashboardCard';
import { PersonalizedDailyDashboard } from './PersonalizedDailyDashboard';
import {
  fetchDashboardApi,
  logWaterApi,
  updateWaterApi,
  logMealApi,
  updateMealApi,
  logWorkoutApi,
  updateWorkoutApi,
  logSleepApi,
  updateSleepApi,
  logStepsApi,
  updateStepsApi,
  logWeightApi,
  updateWeightApi,
  updateGoalsApi,
} from '../../services/api';
import {
  Sparkles,
  Zap,
  Activity,
  Flame,
  Utensils,
  Dumbbell,
  Moon,
  Footprints,
  Droplet,
  Bot,
  Plus,
  Calendar,
  Target,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

import { ProgressView } from '../progress/ProgressView';
import { MyHabitsSection } from './MyHabitsSection';

export const Dashboard = ({ onNavigateAssessment, onNavigateProgress }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('home');

  // Real Database State
  const [dbData, setDbData] = useState({
    date: new Date().toISOString().split('T')[0],
    goals: {
      water_goal_ml: 3000,
      protein_goal_g: 150,
      workout_goal_mins: 45,
      sleep_goal_hrs: 8.0,
      step_goal: 10000,
      weight_goal_kg: 70.0,
    },
    habits: {
      water: { current: 2400, target: 3000, pct: 80, unit: 'ml' },
      protein: { current: 125, target: 150, pct: 83, unit: 'g' },
      workout: { current: 45, target: 45, pct: 100, unit: 'mins', burn: 320 },
      sleep: { current: 7.5, target: 8.0, pct: 94, unit: 'hrs' },
      steps: { current: 8420, target: 10000, pct: 84, unit: 'steps' },
    },
    nutrition: {
      calories: 1950,
      calorieTarget: 2200,
      protein: 125,
      carbs: 180,
      fat: 55,
    },
    healthScore: 84,
    streaks: {
      water: 3,
      workout: 4,
      protein: 3,
      sleep: 5,
      steps: 4,
    },
  });

  // Modals & Toast State
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: null });
  const [editingItem, setEditingItem] = useState(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [toastConfig, setToastConfig] = useState({ isVisible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToastConfig({ isVisible: true, message, type });
    setTimeout(() => {
      setToastConfig((prev) => ({ ...prev, isVisible: false }));
    }, 3000);
  };

  const loadDashboard = async () => {
    const data = await fetchDashboardApi();
    if (data && data.habits) {
      setDbData(data);
    }
  };

  // Initial Load from Express API / MySQL
  useEffect(() => {
    loadDashboard();
  }, []);

  const handleOpenEditModal = (type, item) => {
    setEditingItem(item);
    setModalConfig({ isOpen: true, type });
  };

  // Universal Habit Log Handler (Create or Edit)
  const handleLogHabit = async (type, payload, editId) => {
    let result = null;

    if (editId) {
      if (type === 'water') result = await updateWaterApi(editId, payload.amount_ml);
      else if (type === 'meal') result = await updateMealApi(editId, payload);
      else if (type === 'workout') result = await updateWorkoutApi(editId, payload);
      else if (type === 'sleep') result = await updateSleepApi(editId, payload);
      else if (type === 'steps') result = await updateStepsApi(editId, payload.step_count);
      else if (type === 'weight') result = await updateWeightApi(editId, payload.weight_kg);
    } else {
      if (type === 'water') result = await logWaterApi(payload.amount_ml);
      else if (type === 'meal') result = await logMealApi(payload);
      else if (type === 'workout') result = await logWorkoutApi(payload);
      else if (type === 'sleep') result = await logSleepApi(payload);
      else if (type === 'steps') result = await logStepsApi(payload.step_count);
      else if (type === 'weight') result = await logWeightApi(payload.weight_kg);
    }

    // Verify real backend database persistence before displaying success toast or updating state
    if (result && (result.data || result.message || result.success)) {
      if (result.data) {
        setDbData(result.data);
      } else {
        await loadDashboard();
      }

      setHistoryKey((prev) => prev + 1);

      if (editId) {
        showToast('Updated successfully', 'success');
      } else {
        if (type === 'water') showToast(`Logged +${payload.amount_ml}ml Water!`, 'success');
        else if (type === 'meal') showToast(`Logged Meal: ${payload.meal_name}`, 'success');
        else if (type === 'workout') showToast(`Logged Workout: ${payload.workout_name}`, 'success');
        else if (type === 'sleep') showToast(`Logged Sleep!`, 'success');
        else if (type === 'steps') showToast(`Updated Daily Steps`, 'success');
        else if (type === 'weight') showToast(`Logged Weight`, 'success');
      }
    } else {
      showToast('Unable to save habit log. Please try again.', 'error');
    }
  };

  // Goal Save Handler
  const handleSaveGoals = async (newGoals) => {
    await updateGoalsApi(newGoals);
    setDbData((prev) => ({
      ...prev,
      goals: newGoals,
      habits: {
        ...prev.habits,
        water: { ...prev.habits.water, target: newGoals.water_goal_ml, pct: Math.round((prev.habits.water.current / newGoals.water_goal_ml) * 100) },
        protein: { ...prev.habits.protein, target: newGoals.protein_goal_g, pct: Math.round((prev.habits.protein.current / newGoals.protein_goal_g) * 100) },
        workout: { ...prev.habits.workout, target: newGoals.workout_goal_mins, pct: Math.round((prev.habits.workout.current / newGoals.workout_goal_mins) * 100) },
        sleep: { ...prev.habits.sleep, target: newGoals.sleep_goal_hrs, pct: Math.round((prev.habits.sleep.current / newGoals.sleep_goal_hrs) * 100) },
        steps: { ...prev.habits.steps, target: newGoals.step_goal, pct: Math.round((prev.habits.steps.current / newGoals.step_goal) * 100) },
      },
    }));
    showToast('Daily Goals Updated & Recalculated!');
  };

  const openModal = (type) => {
    setEditingItem(null);
    setModalConfig({ isOpen: true, type });
  };
  const closeModal = () => {
    setEditingItem(null);
    setModalConfig({ isOpen: false, type: null });
  };

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="w-full max-w-6xl mx-auto pb-24 px-2 sm:px-4 space-y-8">
      {/* Toast Notification */}
      <Toast
        message={toastConfig.message}
        type={toastConfig.type}
        isVisible={toastConfig.isVisible}
        onClose={() => setToastConfig((prev) => ({ ...prev, isVisible: false }))}
      />

      {/* Habit Modal */}
      <HabitModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        editItem={editingItem}
        onClose={closeModal}
        onSubmit={handleLogHabit}
      />

      {/* 10. Goal Management Modal */}
      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        currentGoals={dbData.goals}
        onSave={handleSaveGoals}
      />

      {/* 1. Welcome Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#34C759]">{todayDate}</span>
            <span className="text-xs text-zinc-400">•</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">MySQL AI Coach Active</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {(() => {
              const hour = new Date().getHours();
              const rawName = user?.fullName || user?.full_name || '';
              const displayName = rawName.trim() ? rawName.trim().split(' ')[0] : 'Friend';
              if (hour >= 5 && hour < 12) return `Good morning, ${displayName} 👋`;
              if (hour >= 12 && hour < 17) return `Good afternoon, ${displayName} 👋`;
              if (hour >= 17 && hour < 21) return `Good evening, ${displayName} 👋`;
              return `Good night, ${displayName} 🌙`;
            })()}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
            Log habits & receive personalized AI health recommendations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NotificationCenter showToast={showToast} />
          <Button variant="outline" size="sm" onClick={() => setIsGoalModalOpen(true)} icon={Target}>
            Edit Goals
          </Button>
          <ThemeToggle />
          <div className="w-10 h-10 rounded-full bg-[#1D1D1F] dark:bg-[#1E1E20] border border-[#2C2C2E] text-white font-bold flex items-center justify-center text-sm shadow-sm uppercase">
            {(user?.fullName || user?.full_name || 'U')[0]}
          </div>
        </div>
      </header>

      {/* Main Tab Render */}
      {activeTab === 'home' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="space-y-8"
        >
          {/* Personalized Daily Summary & Action Dashboard */}
          <PersonalizedDailyDashboard
            dbData={dbData}
            user={user}
            onOpenModal={openModal}
            onNavigateTab={setActiveTab}
            onRefresh={loadDashboard}
            showToast={showToast}
          />

          {/* Workout Assessment & Preferences Card */}
          <WorkoutPreferenceCard showToast={showToast} />

          {/* Phase 2 Personalized Weekly Workout Plan View */}
          <PersonalizedWorkoutPlanView showToast={showToast} onWorkoutLogged={loadDashboard} />

          {/* Personalized Daily Meal Plan View */}
          <PersonalizedMealPlanView showToast={showToast} onMealLogged={loadDashboard} />

          {/* Personalized Daily Habits Section */}
          <MyHabitsSection />

          {/* Today's Activity & Log History Section */}
          <LogHistorySection
            key={historyKey}
            onEditLog={handleOpenEditModal}
            onLogsUpdated={loadDashboard}
            showToast={showToast}
          />
        </motion.div>
      )}

      {/* Progress & Analytics Tab */}
      {activeTab === 'progress' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <AnalyticsView onEditLog={handleOpenEditModal} onLogsUpdated={loadDashboard} showToast={showToast} />
        </motion.div>
      )}

      {/* AI Coach Tab Workspace */}
      {activeTab === 'coach' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <AICoachView currentHealthData={dbData} />
        </motion.div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <ProfileView
            showToast={showToast}
            setIsGoalModalOpen={setIsGoalModalOpen}
            onNavigateAssessment={onNavigateAssessment}
          />
        </motion.div>
      )}

      {/* Bottom Nav Bar */}
      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
};
