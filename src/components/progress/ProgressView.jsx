import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  TrendingUp,
  Award,
  Sparkles,
  Flame,
  Droplet,
  Beef,
  Footprints,
  Dumbbell,
  Moon,
  Plus,
  CheckCircle2,
  Calendar,
  Zap,
  Lock,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Scale,
  Utensils,
  Clock,
  Activity,
  ShieldCheck,
  RefreshCcw,
} from 'lucide-react';
import {
  fetchProgressAnalyticsApi,
  logWeightApi,
  fetchAchievementsApi,
  fetchWeeklySummaryApi,
} from '../../services/api';

export const ProgressView = () => {
  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [weightInput, setWeightInput] = useState('');
  const [loggingWeight, setLoggingWeight] = useState(false);
  const [logSuccess, setLogSuccess] = useState('');
  const [isLogWeightOpen, setIsLogWeightOpen] = useState(false);

  const timeFilters = [
    { label: '7 Days', value: '7d' },
    { label: '30 Days', value: '30d' },
    { label: '90 Days', value: '90d' },
    { label: 'All Time', value: 'all' },
  ];

  const loadData = async (selectedRange) => {
    setLoading(true);
    const [analyticsData, achievementsData] = await Promise.all([
      fetchProgressAnalyticsApi(selectedRange),
      fetchAchievementsApi(),
    ]);

    if (analyticsData) setAnalytics(analyticsData);
    if (achievementsData && achievementsData.achievements) setAchievements(achievementsData.achievements);
    setLoading(false);
  };

  useEffect(() => {
    loadData(range);
  }, [range]);

  const handleLogWeight = async (e) => {
    e.preventDefault();
    if (!weightInput || isNaN(weightInput) || Number(weightInput) <= 0) return;
    setLoggingWeight(true);
    setLogSuccess('');

    const res = await logWeightApi(Number(weightInput));
    if (res && res.success) {
      setLogSuccess(`Logged ${weightInput} kg successfully!`);
      setWeightInput('');
      setIsLogWeightOpen(false);
      loadData(range);
    }
    setLoggingWeight(false);
  };

  if (loading && !analytics) {
    return (
      <div className="w-full max-w-6xl mx-auto py-12 px-4 space-y-4 text-center text-xs text-zinc-500">
        <RefreshCcw className="w-6 h-6 animate-spin text-[#34C759] mx-auto mb-2" />
        Loading your personalized progress analytics & real history...
      </div>
    );
  }

  const weightData = analytics?.weight || {};
  const nutritionData = analytics?.nutrition || {};
  const workoutData = analytics?.workout || {};
  const consistencyData = analytics?.consistency || {};
  const exerciseProgression = analytics?.exerciseProgression || [];
  const personalRecords = analytics?.personalRecords || [];
  const weeklySummary = analytics?.weeklySummary || {};
  const monthlySummary = analytics?.monthlySummary || {};

  const isEmptyState =
    (!weightData.logs || weightData.logs.length === 0) &&
    (nutritionData.daysLogged === 0 || !nutritionData.daysLogged) &&
    (workoutData.totalWorkouts === 0 || !workoutData.totalWorkouts);

  return (
    <div className="w-full max-w-6xl mx-auto py-6 px-4 space-y-8 text-zinc-900 dark:text-white">
      {/* Top Header & Range Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="primary" icon={Sparkles} className="px-3 py-1 text-xs font-bold uppercase tracking-wider mb-2">
            HABIX ANALYTICS & PROGRESS HUB
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Your Real Progress Over Time</h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Real tracked measurements, nutrition consistency, and strength gains
          </p>
        </div>

        {/* Time Filters Pills & Quick Log Weight */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-xl">
            {timeFilters.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setRange(tf.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  range === tf.value
                    ? 'bg-[#34C759] text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsLogWeightOpen(true)}
            className="px-3.5 py-2 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-[#34C759]/20"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>+ Log Weight</span>
          </button>
        </div>
      </div>

      {/* Log Weight Dialog Modal */}
      <AnimatePresence>
        {isLogWeightOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#34C759]" />
                  Log Current Body Weight
                </h3>
                <button onClick={() => setIsLogWeightOpen(false)} className="text-zinc-400 hover:text-zinc-600">✕</button>
              </div>

              <form onSubmit={handleLogWeight} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Weight in kg *</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 74.5"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs outline-none focus:ring-2 focus:ring-[#34C759]"
                    autoFocus
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsLogWeightOpen(false)}
                    className="flex-1 py-2 text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loggingWeight || !weightInput}
                    className="flex-1 py-2 text-xs font-bold bg-[#34C759] hover:bg-[#2FB34F] text-white rounded-xl shadow-md disabled:opacity-50"
                  >
                    {loggingWeight ? 'Saving...' : 'Save Weight'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Empty State Banner for New Users */}
      {isEmptyState && (
        <GlassCard variant="card" className="p-8 text-center space-y-4 border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div className="p-4 bg-[#34C759]/10 text-[#34C759] rounded-full w-14 h-14 mx-auto flex items-center justify-center">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">Your Progress Hub is Ready</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
              Your real charts, trends, strength progression, and achievements will appear here as you log meals, workouts, and weight.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setIsLogWeightOpen(true)}
              className="px-4 py-2 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl shadow-sm"
            >
              + Log Weight
            </button>
          </div>
        </GlassCard>
      )}

      {/* 1. SECTION: WEIGHT PROGRESS & TREND CHART */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#34C759]" />
              Weight Progress & Trend
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{weightData.trendMessage}</p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Starting</span>
              <span className="font-extrabold">{weightData.starting || '--'} kg</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Current</span>
              <span className="font-extrabold text-[#34C759]">{weightData.current || '--'} kg</span>
            </div>
            <div className="bg-[#34C759]/10 text-[#34C759] px-3 py-1.5 rounded-xl border border-[#34C759]/20 font-extrabold">
              <span className="text-[10px] opacity-80 font-bold block">Total Change</span>
              <span>{weightData.totalChange > 0 ? `+${weightData.totalChange}` : weightData.totalChange} kg</span>
            </div>
          </div>
        </div>

        {/* SVG Weight Line Chart */}
        {weightData.logs && weightData.logs.length > 0 ? (
          <div className="space-y-3">
            <div className="h-44 w-full bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 flex items-end justify-between gap-2 overflow-x-auto">
              {weightData.logs.map((log, idx) => {
                const minW = Math.min(...weightData.logs.map((l) => l.weight_kg)) - 1;
                const maxW = Math.max(...weightData.logs.map((l) => l.weight_kg)) + 1;
                const pct = Math.max(15, Math.min(90, ((log.weight_kg - minW) / (maxW - minW || 1)) * 100));

                return (
                  <div key={log.id || idx} className="flex-1 flex flex-col items-center gap-1 group relative min-w-[36px]">
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg pointer-events-none transition-all">
                      {log.weight_kg} kg
                    </div>
                    <div className="w-full max-w-[12px] bg-[#34C759]/20 rounded-t-lg relative flex justify-center" style={{ height: `${pct}%` }}>
                      <div className="w-2.5 h-2.5 bg-[#34C759] rounded-full -top-1 absolute shadow-sm" />
                    </div>
                    <span className="text-[9px] text-zinc-400 font-bold truncate max-w-[36px]">
                      {new Date(log.log_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            No weight entries recorded for this period. Click <strong>+ Log Weight</strong> to add your measurement.
          </div>
        )}
      </GlassCard>

      {/* 2. SECTION: NUTRITION PROGRESS & DAILY TRENDS */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <Utensils className="w-5 h-5 text-emerald-500" />
              Nutrition Progress & Daily Trends
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Average intake across logged days ({nutritionData.daysLogged || 0} days logged)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-500 font-bold uppercase block">Avg Calories</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">{nutritionData.averageCalories || 0} kcal</span>
            <span className="text-[9px] text-zinc-400 block mt-0.5">Target: {nutritionData.calorieTarget}</span>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-500 font-bold uppercase block">Avg Protein</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">{nutritionData.averageProtein || 0}g</span>
            <span className="text-[9px] text-zinc-400 block mt-0.5">Target: {nutritionData.proteinTarget}g</span>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-500 font-bold uppercase block">Avg Carbs</span>
            <span className="text-base font-bold text-cyan-600 dark:text-cyan-400">{nutritionData.averageCarbs || 0}g</span>
            <span className="text-[9px] text-zinc-400 block mt-0.5">Target: {nutritionData.carbsTarget}g</span>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
            <span className="text-[10px] text-zinc-500 font-bold uppercase block">Avg Fat</span>
            <span className="text-base font-bold text-purple-600 dark:text-purple-400">{nutritionData.averageFat || 0}g</span>
            <span className="text-[9px] text-zinc-400 block mt-0.5">Target: {nutritionData.fatTarget}g</span>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-zinc-500 font-bold uppercase block">Avg Fiber</span>
            <span className="text-base font-bold text-amber-600 dark:text-amber-400">{nutritionData.averageFiber || 0}g</span>
            <span className="text-[9px] text-zinc-400 block mt-0.5">Target: 30g</span>
          </div>
        </div>

        {/* Daily Logged Calories Bar Chart */}
        {nutritionData.dailyHistory && nutritionData.dailyHistory.length > 0 ? (
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase text-zinc-500 tracking-wider">Logged Calorie Intake History</span>
            <div className="h-36 w-full bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 flex items-end justify-between gap-2 overflow-x-auto">
              {nutritionData.dailyHistory.map((d, idx) => {
                const targetC = nutritionData.calorieTarget || 2000;
                const calPct = Math.min(100, Math.round((d.total_cal / targetC) * 100));

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative min-w-[32px]">
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg pointer-events-none transition-all">
                      {Math.round(d.total_cal)} kcal
                    </div>
                    <div className="w-full max-w-[14px] bg-emerald-500/20 rounded-t-lg relative flex items-end justify-center" style={{ height: '100%' }}>
                      <div className="w-full bg-emerald-500 rounded-t-lg transition-all" style={{ height: `${calPct}%` }} />
                    </div>
                    <span className="text-[9px] text-zinc-400 font-bold truncate max-w-[32px]">
                      {new Date(d.log_date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-center text-zinc-500 py-4">No food logs recorded in this period.</p>
        )}
      </GlassCard>

      {/* 3. SECTION: WORKOUT PROGRESS & CONSISTENCY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5">
          <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Dumbbell className="w-5 h-5 text-purple-500" />
            Workout Progress & Training Time
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-zinc-50 dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">This Week</span>
              <span className="text-lg font-black text-purple-600 dark:text-purple-400">
                {workoutData.thisWeek} / {workoutData.plannedWorkouts}
              </span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">sessions completed</span>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">This Month</span>
              <span className="text-lg font-black text-purple-600 dark:text-purple-400">{workoutData.thisMonth}</span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">total sessions</span>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">Total Workouts</span>
              <span className="text-lg font-black text-purple-600 dark:text-purple-400">{workoutData.totalWorkouts}</span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">all-time logged</span>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">Training Time</span>
              <span className="text-lg font-black text-purple-600 dark:text-purple-400">{workoutData.totalTrainingTime}</span>
              <span className="text-[10px] text-zinc-400 block mt-0.5">total duration</span>
            </div>
          </div>
        </GlassCard>

        {/* Consistency Score & Supportive Streaks */}
        <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5">
          <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Flame className="w-5 h-5 text-amber-500" />
            Weekly Consistency Score & Streaks
          </h3>

          <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Weekly Consistency Score
              </span>
              <span className="text-xl font-black text-amber-600 dark:text-amber-400">{consistencyData.score || 0}%</span>
            </div>
            <div className="w-full bg-amber-200 dark:bg-amber-950/60 h-2 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${consistencyData.score || 0}%` }} />
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium pt-1">
              "{consistencyData.streakMessage}"
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800 flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Food Logging</span>
                <span className="font-extrabold">{consistencyData.foodLoggingPct || 0}% Consistency</span>
              </div>
            </div>

            <div className="bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-200/60 dark:border-zinc-800 flex items-center gap-2.5">
              <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 font-bold block">Workout Completion</span>
                <span className="font-extrabold">{consistencyData.workoutCompletionPct || 0}% Consistency</span>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* 4. SECTION: EXERCISE STRENGTH PROGRESSION & PERSONAL RECORDS (PRs) */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Exercise Strength Progression & Personal Records (PRs)
          </h3>
        </div>

        {exerciseProgression.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {exerciseProgression.map((ex, idx) => (
              <div key={idx} className="bg-zinc-50 dark:bg-zinc-900/80 p-3.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-zinc-900 dark:text-white">{ex.exerciseName}</span>
                  <span className={`font-black text-[11px] px-2 py-0.5 rounded-md ${ex.isPositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-200 text-zinc-600'}`}>
                    {ex.changeStr}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-0.5">
                  <div className="flex justify-between">
                    <span>Previous:</span>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">{ex.previous}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Latest Best:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{ex.latest}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center bg-zinc-50/50 dark:bg-zinc-900/40 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            No weight-based exercise logs recorded yet. Log sets/reps during workouts to view your strength progression.
          </div>
        )}
      </GlassCard>

      {/* 5. SECTION: WEEKLY & MONTHLY SUMMARIES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* THIS WEEK */}
        <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <span className="text-xs font-black uppercase tracking-wider text-[#34C759]">This Week</span>
            <span className="text-xs text-zinc-400 font-bold">{weeklySummary.foodLoggingDays}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Weight Change</span>
              <span className="font-extrabold text-[#34C759]">{weeklySummary.weightChange}</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Workouts Done</span>
              <span className="font-extrabold">{weeklySummary.workouts} sessions</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Avg Daily Cal</span>
              <span className="font-extrabold text-emerald-600">{weeklySummary.avgCalories} kcal</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Avg Daily Protein</span>
              <span className="font-extrabold text-emerald-600">{weeklySummary.avgProtein}g</span>
            </div>
          </div>
        </GlassCard>

        {/* THIS MONTH */}
        <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <span className="text-xs font-black uppercase tracking-wider text-purple-500">This Month</span>
            <span className="text-xs text-zinc-400 font-bold">{monthlySummary.workouts} Workouts</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Training Time</span>
              <span className="font-extrabold text-purple-500">{monthlySummary.trainingTime}</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Consistency</span>
              <span className="font-extrabold text-amber-500">{monthlySummary.consistencyPct}% Score</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Avg Calories</span>
              <span className="font-extrabold text-emerald-600">{monthlySummary.avgCalories} kcal</span>
            </div>
            <div className="bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-bold block">Avg Protein</span>
              <span className="font-extrabold text-emerald-600">{monthlySummary.avgProtein}g</span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* 6. SECTION: REAL ACHIEVEMENTS GRID */}
      <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            Achievements & Badges ({achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.key}
              className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${
                ach.unlocked
                  ? 'bg-amber-500/10 border-amber-500/30 text-zinc-900 dark:text-white'
                  : 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200/50 dark:border-zinc-800/60 opacity-60'
              }`}
            >
              <div className="text-2xl p-2 rounded-xl bg-white/50 dark:bg-black/40 flex-shrink-0">
                {ach.icon || '🏅'}
              </div>
              <div className="text-xs">
                <div className="font-extrabold flex items-center gap-1.5">
                  <span>{ach.title}</span>
                  {!ach.unlocked && <Lock className="w-3 h-3 text-zinc-400" />}
                </div>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">{ach.description}</p>
                {ach.unlocked && (
                  <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 block mt-1">
                    ✓ Unlocked
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
