import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Flame,
  Utensils,
  Dumbbell,
  Droplet,
  Footprints,
  Moon,
  Bot,
  Plus,
  Scale,
  CheckCircle2,
  Circle,
  TrendingDown,
  TrendingUp,
  Award,
  Clock,
  ArrowRight,
  Target,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { Button } from '../common/Button';
import { LearningDashboardCard } from './LearningDashboardCard';
import { logWeightApi } from '../../services/api';

export const PersonalizedDailyDashboard = ({
  dbData = {},
  user = {},
  onOpenModal,
  onNavigateTab,
  onRefresh,
  showToast,
}) => {
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [savingWeight, setSavingWeight] = useState(false);

  // Time-of-day Greeting
  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const name = dbData.userName || user?.fullName || user?.full_name || 'Champion';

  // Data Extraction & Safe Normalization
  const caloriesLogged = Number(dbData.nutrition?.calories || 0);
  const calorieTarget = Number(dbData.nutrition?.calorieTarget || 2200);

  const proteinLogged = Number(dbData.habits?.protein?.current || dbData.nutrition?.protein || 0);
  const proteinTarget = Number(dbData.habits?.protein?.target || 120);

  const carbsLogged = Number(dbData.nutrition?.carbs || 0);
  const carbsTarget = Number(dbData.nutrition?.carbsTarget || 250);

  const fatLogged = Number(dbData.nutrition?.fat || 0);
  const fatTarget = Number(dbData.nutrition?.fatTarget || 65);

  const fiberLogged = Number(dbData.nutrition?.fiber || 0);
  const fiberTarget = Number(dbData.nutrition?.fiberTarget || 30);

  const workoutMins = Number(dbData.habits?.workout?.current || 0);
  const isWorkoutCompleted = workoutMins > 0;
  const isRestDay = dbData.userProfile?.fitness_level === 'Beginner' && new Date().getDay() === 0;

  const stepsCount = Number(dbData.habits?.steps?.current || 0);
  const waterMl = Number(dbData.habits?.water?.current || 0);
  const waterLiters = (waterMl / 1000).toFixed(1);

  const sleepHours = Number(dbData.habits?.sleep?.current || 0);

  const consistencyScore = dbData.consistencyScore !== undefined ? dbData.consistencyScore : 80;

  // Meal recommendation
  const nextMeal = dbData.nextMealSuggestion || {
    title: '🍗 Grilled Chicken & Rice Bowl',
    calories: 520,
    protein: 42,
    why: 'High-protein option that fits your remaining nutrition target.',
  };

  // Smart Next Action logic
  const getSmartNextAction = () => {
    if (waterMl === 0) return { text: "💧 You haven't logged water yet today.", action: () => onOpenModal('water') };
    if (caloriesLogged === 0) return { text: '🍳 Log your breakfast.', action: () => onOpenModal('meal') };
    if (!isWorkoutCompleted && !isRestDay) return { text: '🏋️ Your workout is scheduled for today.', action: () => onNavigateTab('workout-plan') };
    if (proteinLogged < proteinTarget) {
      const pGap = proteinTarget - proteinLogged;
      return { text: `🍽 You have ${pGap}g of protein left today. Consider a protein-rich meal.`, action: () => onOpenModal('meal') };
    }
    return { text: "🎉 You've completed everything planned today!", action: null };
  };

  const nextAction = getSmartNextAction();

  // Motivation quote based on current state
  const getMotivationMessage = () => {
    if (isWorkoutCompleted) return "🔥 You showed up today. That's consistency!";
    if (caloriesLogged > 0) return 'One meal at a time. Every entry builds your awareness!';
    if (dbData.streaks?.workout > 0) return `🔥 ${dbData.streaks.workout} day workout streak active! Keep going.`;
    return 'Every healthy step counts today. Let’s make it a great day!';
  };

  // Weight Logging Handler
  const handleSaveWeight = async (e) => {
    e.preventDefault();
    if (!weightInput || isNaN(weightInput) || Number(weightInput) <= 0) {
      if (showToast) showToast('Please enter a valid weight in kg.', 'error');
      return;
    }

    setSavingWeight(true);
    const res = await logWeightApi(Number(weightInput));
    setSavingWeight(false);

    if (res && res.success) {
      if (showToast) showToast(`Weight updated to ${weightInput} kg!`, 'success');
      setIsWeightModalOpen(false);
      setWeightInput('');
      if (onRefresh) onRefresh();
    } else {
      if (showToast) showToast('Failed to update weight.', 'error');
    }
  };

  return (
    <div className="space-y-8 text-zinc-900 dark:text-white">
      {/* 1. Header Greeting & Personalized Summary Banner */}
      <div className="bg-gradient-to-br from-[#121214] via-[#1C1C1E] to-[#142E1B] text-white p-6 sm:p-8 rounded-[24px] shadow-2xl relative overflow-hidden border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalized Daily Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {getTimeGreeting()}, {name} 👋
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Here is your real-time health trajectory and today’s action plan.
            </p>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-extrabold text-white">
              {consistencyScore >= 80 ? "🔥 You're on track today" : '⚡ Let’s build momentum today'}
            </span>
          </div>
        </div>

        {/* 5 Today's Habix Live Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          {/* Calories */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Calories</span>
            <p className="text-sm font-black text-white mt-1">
              {caloriesLogged > 0 ? `${caloriesLogged.toLocaleString()} / ${calorieTarget} kcal` : 'Not logged yet'}
            </p>
          </div>

          {/* Protein */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Protein</span>
            <p className="text-sm font-black text-emerald-400 mt-1">
              {proteinLogged > 0 ? `${proteinLogged} / ${proteinTarget} g` : 'Not logged yet'}
            </p>
          </div>

          {/* Workout */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Workout</span>
            <p className="text-sm font-black text-indigo-400 mt-1">
              {isWorkoutCompleted ? '✓ Completed' : isRestDay ? '😌 Recovery Day' : 'Not logged yet'}
            </p>
          </div>

          {/* Steps */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Steps</span>
            <p className="text-sm font-black text-cyan-400 mt-1">
              {stepsCount > 0 ? `${stepsCount.toLocaleString()}` : 'Not logged yet'}
            </p>
          </div>

          {/* Water */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Water</span>
            <p className="text-sm font-black text-sky-400 mt-1">
              {waterMl > 0 ? `${waterLiters} L` : 'Not logged yet'}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Today's Plan & Smart Action Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TODAY'S HABIX PLAN */}
        <div className="lg:col-span-2 bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-500" />
              <h2 className="text-lg font-black tracking-tight">TODAY’S HABIX PLAN</h2>
            </div>
            <span className="text-xs font-extrabold text-emerald-500">Adapts to your schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Morning */}
            <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 space-y-2">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-extrabold text-xs">
                <span>☀️ Morning</span>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  {caloriesLogged > 0 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Breakfast</span>
                </li>
                <li className="flex items-center gap-2">
                  {waterMl >= 500 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>500 ml water</span>
                </li>
                <li className="flex items-center gap-2">
                  {stepsCount >= 1000 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>10-minute walk</span>
                </li>
              </ul>
            </div>

            {/* Afternoon */}
            <div className="p-4 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/20 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400 font-extrabold text-xs">
                <span>🍱 Afternoon</span>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  {caloriesLogged >= 600 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Lunch</span>
                </li>
                <li className="flex items-center gap-2">
                  {waterMl >= 1500 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>5-minute walk / hydration</span>
                </li>
              </ul>
            </div>

            {/* Evening */}
            <div className="p-4 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 space-y-2">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-extrabold text-xs">
                <span>🏋️ Evening</span>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  {isWorkoutCompleted ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Workout session ({dbData.userProfile?.fitness_level || 'Custom'})</span>
                </li>
                <li className="flex items-center gap-2">
                  {proteinLogged >= 60 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Post-workout protein meal</span>
                </li>
              </ul>
            </div>

            {/* Night */}
            <div className="p-4 rounded-2xl bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/20 space-y-2">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-extrabold text-xs">
                <span>🌙 Night</span>
              </div>
              <ul className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <li className="flex items-center gap-2">
                  {caloriesLogged >= 1200 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Dinner</span>
                </li>
                <li className="flex items-center gap-2">
                  {consistencyScore >= 60 ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4 text-zinc-400" />}
                  <span>Log today's progress & sleep</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SMART NEXT ACTION & CONSISTENCY SCORE CARD */}
        <div className="space-y-6 flex flex-col justify-between">
          {/* Smart Next Action Card */}
          <div className="bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 p-5 rounded-[24px] space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" />
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Smart Next Action
              </h3>
            </div>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white leading-relaxed">
              "{nextAction.text}"
            </p>
            {nextAction.action && (
              <Button variant="primary" size="sm" onClick={nextAction.action} className="w-full font-extrabold text-xs">
                Take Action Now →
              </Button>
            )}
          </div>

          {/* Daily Consistency Score Card */}
          <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-5 rounded-[24px] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-500">TODAY'S CONSISTENCY</span>
              <span className="text-base font-black text-emerald-500">{consistencyScore}%</span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-3 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${consistencyScore}%` }}
              />
            </div>
            <p className="text-[11px] text-zinc-500 leading-normal">
              Based on actual completed habits (Water, Food, Workout, Steps, Sleep).
            </p>
          </div>
        </div>
      </div>

      {/* 3. Nutrition Progress & Next Meal Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calorie & Macro Progress Card */}
        <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Utensils className="w-5 h-5 text-orange-500" />
              <h3 className="text-base font-black tracking-tight">Today's Nutrition Progress</h3>
            </div>
            <span className="text-xs font-extrabold text-zinc-500">
              {caloriesLogged > 0 ? `${caloriesLogged} / ${calorieTarget} kcal` : 'Not logged yet'}
            </span>
          </div>

          {/* Calories Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Calories</span>
              <span className="text-orange-500">{caloriesLogged} / {calorieTarget} kcal</span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-orange-500 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.round((caloriesLogged / calorieTarget) * 100))}%` }}
              />
            </div>
          </div>

          {/* Protein Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Protein</span>
              <span className="text-emerald-500">{proteinLogged} / {proteinTarget} g</span>
            </div>
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.round((proteinLogged / proteinTarget) * 100))}%` }}
              />
            </div>
          </div>

          {/* Carbs, Fat, Fiber Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">Carbs</span>
              <span className="font-extrabold text-zinc-900 dark:text-white mt-0.5 block">{carbsLogged} / {carbsTarget} g</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">Fat</span>
              <span className="font-extrabold text-zinc-900 dark:text-white mt-0.5 block">{fatLogged} / {fatTarget} g</span>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 block">Fiber</span>
              <span className="font-extrabold text-zinc-900 dark:text-white mt-0.5 block">{fiberLogged} / {fiberTarget} g</span>
            </div>
          </div>
        </div>

        {/* Next Meal Recommendation Card */}
        <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-orange-500">NEXT MEAL RECOMMENDATION</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/10 text-orange-500 border border-orange-500/20">
                Personalized
              </span>
            </div>

            <h3 className="text-xl font-black text-zinc-900 dark:text-white">
              {nextMeal.title}
            </h3>

            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                🔥 {nextMeal.calories} kcal
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                🥩 {nextMeal.protein}g Protein
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-black uppercase text-zinc-400 block mb-0.5">Why this meal</span>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {nextMeal.why}
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={() => onOpenModal('meal')} className="w-full font-extrabold text-xs">
            Log This Meal →
          </Button>
        </div>
      </div>

      {/* 4. Today's Workout & Habit Checkpoints */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Workout Card */}
        <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-indigo-500" />
              <h3 className="text-base font-black tracking-tight">TODAY’S WORKOUT</h3>
            </div>
            <span className="text-xs font-extrabold text-indigo-500">
              {dbData.userProfile?.facility_preference || 'Full Gym'}
            </span>
          </div>

          {isRestDay ? (
            <div className="p-6 text-center space-y-2 bg-indigo-500/5 rounded-2xl border border-indigo-500/20">
              <span className="text-3xl">😌</span>
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white">Recovery Day</h4>
              <p className="text-xs text-zinc-500">Your body gets stronger while it recovers too.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <h4 className="text-base font-black text-zinc-900 dark:text-white">
                    {dbData.userProfile?.primary_goal === 'Muscle Gain' ? 'Chest + Triceps Hypertrophy' : 'Full Body Conditioning'}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-0.5">5 Exercises • 45 minutes</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                  {dbData.userProfile?.fitness_level || 'Intermediate'}
                </span>
              </div>

              {isWorkoutCompleted ? (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-extrabold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>✓ Workout Completed Today ({workoutMins} mins)</span>
                </div>
              ) : (
                <Button variant="primary" size="md" fullWidth onClick={() => onNavigateTab('workout-plan')} className="font-extrabold text-xs">
                  Start Workout →
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Daily Habits Checkpoints */}
        <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black tracking-tight">Daily Habit Checkpoints</h3>
            <span className="text-xs font-bold text-zinc-400">Real-time status</span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Water */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Droplet className="w-4 h-4 text-sky-500" />
                <span className="font-bold">Water Intake</span>
              </div>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {waterMl > 0 ? `${waterLiters} L` : 'Not logged'}
              </span>
            </div>

            {/* Steps */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Footprints className="w-4 h-4 text-cyan-500" />
                <span className="font-bold">Steps</span>
              </div>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {stepsCount > 0 ? `${stepsCount.toLocaleString()}` : 'Not logged'}
              </span>
            </div>

            {/* Workout */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Dumbbell className="w-4 h-4 text-indigo-500" />
                <span className="font-bold">Workout</span>
              </div>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {isWorkoutCompleted ? '✓ Completed' : 'Not logged'}
              </span>
            </div>

            {/* Food Logging */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Utensils className="w-4 h-4 text-orange-500" />
                <span className="font-bold">Food Logging</span>
              </div>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {caloriesLogged > 0 ? '✓ Logged' : 'Not logged'}
              </span>
            </div>

            {/* Sleep */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Moon className="w-4 h-4 text-purple-500" />
                <span className="font-bold">Sleep</span>
              </div>
              <span className="font-extrabold text-zinc-900 dark:text-white">
                {sleepHours > 0 ? `${sleepHours} hrs` : 'Not logged'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Progress Snapshot & Weight Update Section */}
      <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <h3 className="text-lg font-black tracking-tight">Progress Snapshot & Weight Tracking</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Real weight history and weekly workout target tracking.</p>
          </div>

          <Button variant="outline" size="sm" onClick={() => setIsWeightModalOpen(true)} icon={Scale} className="font-extrabold text-xs">
            Update Weight
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Current Weight */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Current Weight</span>
            <p className="text-xl font-black text-emerald-500 mt-1">
              {dbData.currentWeight || dbData.userProfile?.weight_kg || '74'} kg
            </p>
          </div>

          {/* Starting Weight */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Starting Weight</span>
            <p className="text-xl font-black text-zinc-900 dark:text-white mt-1">
              {dbData.startingWeight || dbData.currentWeight || '74'} kg
            </p>
          </div>

          {/* Net Change */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Total Net Change</span>
            <p className="text-xl font-black text-indigo-400 mt-1">
              {(Number(dbData.currentWeight || 74) - Number(dbData.startingWeight || 74)).toFixed(1)} kg
            </p>
          </div>

          {/* Workouts This Week */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Workouts This Week</span>
            <p className="text-xl font-black text-sky-400 mt-1">
              {dbData.workoutsThisWeek || (isWorkoutCompleted ? 1 : 0)} / {dbData.weeklyWorkoutGoal || 5}
            </p>
          </div>
        </div>

        {/* Personalized Motivation Quote Banner */}
        <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>{getMotivationMessage()}</span>
          </div>
        </div>
      </div>

      {/* 6. Habix 14-Day Learning Status Card */}
      <LearningDashboardCard showToast={showToast} />

      {/* 7. Quick Actions Bar */}
      <div className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 p-6 rounded-[24px] shadow-sm space-y-4">
        <h3 className="text-base font-black tracking-tight">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <Button variant="outline" size="md" onClick={() => onOpenModal('meal')} icon={Utensils} className="font-bold text-xs">
            + Log Food
          </Button>
          <Button variant="outline" size="md" onClick={() => onOpenModal('water')} icon={Droplet} className="font-bold text-xs">
            + Log Water
          </Button>
          <Button variant="outline" size="md" onClick={() => onNavigateTab('workout-plan')} icon={Dumbbell} className="font-bold text-xs">
            + Start Workout
          </Button>
          <Button variant="outline" size="md" onClick={() => setIsWeightModalOpen(true)} icon={Scale} className="font-bold text-xs">
            + Log Weight
          </Button>
          <Button variant="outline" size="md" onClick={() => onNavigateTab('ai-coach')} icon={Bot} className="font-bold text-xs">
            + Ask AI Coach
          </Button>
        </div>
      </div>

      {/* Weight Log Modal */}
      <AnimatePresence>
        {isWeightModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 rounded-[24px] p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">Log Current Weight</h3>
                  <p className="text-xs text-zinc-500">Updates profile & records 1 history entry</p>
                </div>
              </div>

              <form onSubmit={handleSaveWeight} className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-zinc-500 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 74.5"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    required
                    className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-sm font-extrabold text-zinc-900 dark:text-white"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="md" onClick={() => setIsWeightModalOpen(false)} className="flex-1 font-bold text-xs">
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md" disabled={savingWeight} className="flex-1 font-bold text-xs">
                    {savingWeight ? 'Saving...' : 'Save Weight'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
