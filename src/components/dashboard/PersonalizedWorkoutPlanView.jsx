import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Dumbbell,
  Calendar,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Activity,
  Coffee,
  Zap,
  SlidersHorizontal,
  RefreshCw,
  Scale,
  ShieldCheck,
  Play,
  Pause,
  Clock,
  Check,
  Plus,
  Timer,
  Award,
} from 'lucide-react';
import {
  fetchWorkoutPlanApi,
  generateWorkoutPlanApi,
  logWorkoutApi,
  logExerciseSetApi,
  fetchWorkoutHistoryApi,
} from '../../services/api';
import { WorkoutAssessmentModal } from '../assessment/WorkoutAssessmentModal';
import { RecommendationFeedbackBar } from './RecommendationFeedbackBar';

export const PersonalizedWorkoutPlanView = ({ showToast, onWorkoutLogged }) => {
  const [planData, setPlanData] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [loggingDay, setLoggingDay] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Completed workouts map for today/week: { [dayName]: { date, duration, exercisesCount } }
  const [completedWorkouts, setCompletedWorkouts] = useState({});

  // Active Workout Timer state (persisted in localStorage)
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Exercise Rest Timer state
  const [restTimer, setRestTimer] = useState(null); // { exId, exName, secondsLeft, totalSeconds, isFinished }

  // Set Logs per exercise: { [exId]: [ { setNum, reps, weight, notes } ] }
  const [exerciseSetLogs, setExerciseSetLogs] = useState({});
  const [editingExId, setEditingExId] = useState(null);
  const [setForm, setSetForm] = useState({ reps: '', weight: '', notes: '' });
  const [savingSet, setSavingSet] = useState(false);

  const loadPlanAndHistory = async () => {
    setLoading(true);
    const res = await fetchWorkoutPlanApi();
    if (res && res.success) {
      setPlanData(res.workoutPlan);
      setPreferences(res.preferences);
    }

    // Load recent completed workouts to populate completed state
    const histRes = await fetchWorkoutHistoryApi();
    if (histRes && histRes.success && Array.isArray(histRes.history)) {
      const todayStr = new Date().toISOString().split('T')[0];
      const compMap = {};
      histRes.history.forEach((w) => {
        if (w.date === todayStr || w.completed) {
          compMap[w.workout_name] = {
            date: w.date,
            duration: w.duration_mins,
            exercisesCount: w.exercises_count || (w.exercises ? w.exercises.length : 0),
          };
        }
      });
      setCompletedWorkouts(compMap);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadPlanAndHistory();

    // Restore timer state if active
    const savedTime = localStorage.getItem('habix_workout_timer_sec');
    const savedRunning = localStorage.getItem('habix_workout_timer_running');
    if (savedTime) setTimerSeconds(parseInt(savedTime) || 0);
    if (savedRunning === 'true') setTimerRunning(true);
  }, []);

  // Active Workout Timer Interval
  useEffect(() => {
    let interval = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          const next = prev + 1;
          localStorage.setItem('habix_workout_timer_sec', String(next));
          return next;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Rest Timer Interval
  useEffect(() => {
    let interval = null;
    if (restTimer && restTimer.secondsLeft > 0 && !restTimer.isFinished) {
      interval = setInterval(() => {
        setRestTimer((prev) => {
          if (!prev) return null;
          if (prev.secondsLeft <= 1) {
            if (showToast) showToast(`Rest Complete for ${prev.exName}! 🎉`, 'success');
            return { ...prev, secondsLeft: 0, isFinished: true };
          }
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [restTimer, showToast]);

  const handleStartTimer = () => {
    setTimerRunning(true);
    localStorage.setItem('habix_workout_timer_running', 'true');
  };

  const handlePauseTimer = () => {
    setTimerRunning(false);
    localStorage.setItem('habix_workout_timer_running', 'false');
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(0);
    localStorage.removeItem('habix_workout_timer_sec');
    localStorage.setItem('habix_workout_timer_running', 'false');
  };

  const formatTimerStr = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(remMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(remMins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStartRestTimer = (ex) => {
    let sec = 60;
    if (ex.rest && typeof ex.rest === 'string') {
      const match = ex.rest.match(/\d+/);
      if (match) sec = parseInt(match[0]) || 60;
    }
    setRestTimer({
      exId: ex.id || ex.name,
      exName: ex.name,
      secondsLeft: sec,
      totalSeconds: sec,
      isFinished: false,
    });
    if (showToast) showToast(`Rest Timer started (${sec}s) ⏱️`);
  };

  const handleRegenerate = async () => {
    setGenerating(true);
    const res = await generateWorkoutPlanApi();
    setGenerating(false);
    if (res && res.success) {
      setPlanData(res.workoutPlan);
      setPreferences(res.preferences);
      if (showToast) showToast('Workout plan re-calibrated successfully!', 'success');
    } else {
      if (showToast) showToast('Failed to regenerate plan.', 'error');
    }
  };

  const handleSaveSetLog = async (ex) => {
    if (!setForm.reps.trim()) {
      if (showToast) showToast('Please enter reps completed.', 'error');
      return;
    }
    setSavingSet(true);
    const exId = ex.id || ex.name;
    const existingSets = exerciseSetLogs[exId] || [];
    const setNum = existingSets.length + 1;

    const payload = {
      exercise_name: ex.name,
      muscle: ex.target_muscle || ex.muscle,
      set_num: setNum,
      reps: parseInt(setForm.reps) || 10,
      weight_kg: parseFloat(setForm.weight) || 0,
      notes: setForm.notes.trim(),
    };

    const res = await logExerciseSetApi(payload);
    setSavingSet(false);

    if (res && res.success) {
      const updatedSets = [
        ...existingSets,
        {
          setNum,
          reps: payload.reps,
          weight: payload.weight_kg,
          notes: payload.notes,
        },
      ];
      setExerciseSetLogs({ ...exerciseSetLogs, [exId]: updatedSets });
      setSetForm({ reps: '', weight: '', notes: '' });
      setEditingExId(null);
      if (showToast) showToast(`Logged Set ${setNum}: ${payload.reps} reps ${payload.weight_kg ? `(${payload.weight_kg} kg)` : ''} ${res.progressDelta ? `[${res.progressDelta}]` : ''}`);
    } else {
      if (showToast) showToast('Failed to save exercise set.', 'error');
    }
  };

  const handleCompleteWorkout = async (dayItem) => {
    if (!dayItem || dayItem.isRest || loggingDay === dayItem.dayName) return;
    setLoggingDay(dayItem.dayName);

    const workoutName = dayItem.title || 'Personalized Workout';
    const activeMins = Math.max(1, Math.round(timerSeconds / 60));
    const durationMins = activeMins > 1 ? activeMins : parseInt(dayItem.estimatedMins) || 45;
    const caloriesBurned = Math.round(durationMins * 7.5);

    // Build structured details array for all exercises in this workout session
    const exerciseDetails = (dayItem.exercises || []).map((ex) => {
      const exId = ex.id || ex.name;
      const setsLogged = exerciseSetLogs[exId] || [];
      return {
        name: ex.name,
        muscle: ex.target_muscle || ex.muscle,
        category: ex.category,
        sets_count: setsLogged.length || parseInt(ex.sets) || 3,
        sets: setsLogged,
      };
    });

    const res = await logWorkoutApi({
      workout_name: workoutName,
      workout_type: 'Strength & Conditioning',
      duration_mins: durationMins,
      calories_burned: caloriesBurned,
      exercises_completed: dayItem.exercises.length,
      exercise_details: exerciseDetails,
      notes: `Completed ${dayItem.exercises.length} exercises from weekly plan.`,
    });

    setLoggingDay(null);

    if (res && res.success) {
      const todayStr = new Date().toISOString().split('T')[0];
      setCompletedWorkouts({
        ...completedWorkouts,
        [workoutName]: {
          date: todayStr,
          duration: durationMins,
          exercisesCount: dayItem.exercises.length,
        },
      });

      handleResetTimer();
      if (showToast) showToast(`Workout logged! +${caloriesBurned} kcal burned 🔥`, 'success');
      if (onWorkoutLogged) onWorkoutLogged();
    } else {
      if (showToast) showToast('Failed to log workout completion.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="w-full space-y-4 p-4">
        <div className="animate-pulse h-12 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
        <div className="animate-pulse h-64 bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
      </div>
    );
  }

  const weeklyPlan = planData?.weeklyPlan || [];
  const meta = planData?.meta || preferences || {};

  const getSafeString = (val, fallback = 'Full Gym') => {
    if (typeof val === 'string' && val.trim()) return val.trim();
    if (typeof val === 'object' && val !== null) {
      if (typeof val.name === 'string') return val.name;
      if (typeof val.label === 'string') return val.label;
      if (typeof val.value === 'string') return val.value;
    }
    return fallback;
  };

  const rawEnvVal =
    typeof meta?.trainingEnvironment === 'string'
      ? meta.trainingEnvironment
      : typeof meta?.workoutLocation === 'string'
      ? meta.workoutLocation
      : typeof preferences?.trainingEnvironment === 'string'
      ? preferences.trainingEnvironment
      : typeof preferences?.workoutLocation === 'string'
      ? preferences.workoutLocation
      : 'Full Gym';

  const envDisplayStr = getSafeString(rawEnvVal, 'Full Gym');
  const modeBadgeText = envDisplayStr.toUpperCase();
  const isGym = modeBadgeText.includes('GYM');

  const safeFitnessLevel = getSafeString(meta?.fitnessLevel, 'Beginner');
  const safeFitnessGoal = getSafeString(meta?.fitnessGoal, 'Fat Loss');
  const safeWorkoutDays = getSafeString(meta?.workoutDaysPerWeek, '5 Days');

  return (
    <div className="w-full space-y-6">
      <WorkoutAssessmentModal
        isOpen={isModalOpen}
        initialData={meta}
        onClose={() => setIsModalOpen(false)}
        onSaved={loadPlanAndHistory}
        showToast={showToast}
      />

      {/* Header Banner & Active Workout Timer Toolbar */}
      <GlassCard variant="card" className="p-6 sm:p-8 border border-[#E5E5EA] dark:border-[#2C2C2E] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" icon={Sparkles} className="px-3 py-1 text-xs font-bold">
                AI Workout Engine v3.0
              </Badge>
              <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                isGym
                  ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
              }`}>
                {isGym ? '🏋️ FULL GYM WORKOUT MODE' : '🏠 HOME WORKOUT MODE'}
              </span>
              <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                {safeFitnessLevel} • {safeFitnessGoal}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Your Weekly Gym & Training Routine
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Calibrated for <strong>{safeFitnessGoal}</strong> • Environment: <strong>{envDisplayStr}</strong> • {safeWorkoutDays} / week
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            {/* Active Timer Controls */}
            <div className="flex items-center gap-2 bg-[#F5F5F7] dark:bg-[#161617] p-2 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
              <Clock className="w-4 h-4 text-emerald-500 ml-1" />
              <span className="font-mono font-extrabold text-xs text-zinc-900 dark:text-white min-w-[55px] text-center">
                {formatTimerStr(timerSeconds)}
              </span>
              {timerRunning ? (
                <button
                  onClick={handlePauseTimer}
                  className="p-1.5 bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 rounded-xl transition-all cursor-pointer"
                  title="Pause Timer"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleStartTimer}
                  className="p-1.5 bg-emerald-500 text-white hover:bg-emerald-600 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold px-2"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Start</span>
                </button>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              icon={SlidersHorizontal}
              className="text-xs font-bold shadow-sm"
            >
              ⚙️ Settings
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRegenerate}
              disabled={generating}
              icon={RotateCcw}
              className="text-xs font-bold shadow-sm"
            >
              {generating ? 'Re-calibrating...' : 'Regenerate'}
            </Button>
          </div>
        </div>

        {/* Active Rest Timer Banner */}
        {restTimer && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-2xl border flex items-center justify-between text-xs font-bold ${
              restTimer.isFinished
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400'
            }`}
          >
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4" />
              <span>
                {restTimer.isFinished
                  ? `Rest Complete for ${restTimer.exName}! 🎉`
                  : `Rest Countdown (${restTimer.exName}):`}
              </span>
              {!restTimer.isFinished && (
                <span className="font-mono text-sm font-black">{formatTimerStr(restTimer.secondsLeft)}</span>
              )}
            </div>
            <button
              onClick={() => setRestTimer(null)}
              className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 bg-white/60 dark:bg-zinc-800/60 rounded-xl hover:bg-white dark:hover:bg-zinc-800 transition-all cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </GlassCard>

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveDayIndex('all')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer ${
            activeDayIndex === 'all'
              ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md'
              : 'bg-[#F5F5F7] dark:bg-[#161617] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
          }`}
        >
          📅 All Days
        </button>

        {weeklyPlan.map((day, idx) => (
          <button
            key={day.dayName}
            onClick={() => setActiveDayIndex(idx)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeDayIndex === idx
                ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
                : day.isRest
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                : 'bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
            }`}
          >
            <span>{day.dayName.slice(0, 3)}</span>
            {day.isRest ? <Coffee className="w-3 h-3" /> : <Dumbbell className="w-3 h-3" />}
          </button>
        ))}
      </div>

      {/* Weekly Plan Content */}
      <div className="space-y-4">
        {weeklyPlan.map((dayItem, idx) => {
          if (activeDayIndex !== 'all' && activeDayIndex !== idx) return null;

          const isCompleted = completedWorkouts[dayItem.title];
          const isLogging = loggingDay === dayItem.dayName;

          return (
            <motion.div
              key={dayItem.dayName}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <GlassCard
                variant="card"
                className={`p-6 border transition-all ${
                  dayItem.isRest
                    ? 'border-amber-500/30 bg-amber-500/5'
                    : isCompleted
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : 'border-[#E5E5EA] dark:border-[#2C2C2E]'
                }`}
              >
                {/* Day Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-3 rounded-2xl ${
                        dayItem.isRest
                          ? 'bg-amber-500/15 text-amber-500'
                          : isCompleted
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-[#34C759]/15 text-[#34C759]'
                      }`}
                    >
                      {dayItem.isRest ? <Coffee className="w-6 h-6" /> : <Dumbbell className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                          {dayItem.dayName}
                        </span>
                        {!dayItem.isRest && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            {dayItem.exercises.length} Exercises
                          </span>
                        )}
                        {isCompleted && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white uppercase tracking-wider">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
                        {dayItem.title}
                      </h3>
                    </div>
                  </div>

                  {!dayItem.isRest && (
                    <Button
                      variant={isCompleted ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => handleCompleteWorkout(dayItem)}
                      disabled={isLogging || isCompleted}
                      icon={isCompleted ? Check : CheckCircle2}
                      className={`text-xs font-bold shadow-md self-start sm:self-auto cursor-pointer ${
                        isCompleted
                          ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                          : 'shadow-[#34C759]/20'
                      }`}
                    >
                      {isLogging ? 'Saving...' : isCompleted ? '✓ Workout Completed' : 'Mark Workout Complete'}
                    </Button>
                  )}
                </div>

                {/* Workout Completion Summary Banner */}
                {isCompleted && (
                  <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex flex-wrap items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span>✓ Workout Completed • Date: {isCompleted.date || 'Today'}</span>
                    <span>Exercises: {isCompleted.exercisesCount || dayItem.exercises.length} • Duration: {isCompleted.duration} minutes</span>
                  </div>
                )}

                {/* Body Content */}
                {dayItem.isRest ? (
                  <div className="py-6 flex flex-col items-center text-center space-y-2">
                    <Coffee className="w-8 h-8 text-amber-500 opacity-80" />
                    <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                      Active Recovery & Muscle Repair
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md">
                      {dayItem.restTip || 'Focus on sleep, protein intake, and mobility drills.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
                    {dayItem.exercises.map((ex, exIdx) => {
                      const exId = ex.id || ex.name;
                      const setsLogged = exerciseSetLogs[exId] || [];
                      const isBodyweight = (ex.category === 'Bodyweight' || ex.equipment === 'No Equipment');

                      return (
                        <div
                          key={exIdx}
                          className="bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-[18px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-3 relative hover:border-[#34C759]/40 transition-colors"
                        >
                          {/* Exercise Header */}
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-[#34C759]">
                                  {ex.target_muscle || ex.muscle}
                                </span>
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                                  {ex.category || 'Gym'}
                                </span>
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                                  Level: {ex.difficulty || 'Beginner'}
                                </span>
                              </div>
                              <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white tracking-tight">
                                {ex.name}
                              </h4>
                            </div>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              {ex.sets}
                            </span>
                          </div>

                          {/* Exercise Parameters */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E] text-xs">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-zinc-400 font-medium">TARGET REPS</span>
                              <p className="font-extrabold text-zinc-800 dark:text-zinc-200">{ex.reps}</p>
                            </div>

                            <div className="space-y-0.5">
                              <span className="text-[10px] text-zinc-400 font-medium">REST TIME</span>
                              <p className="font-extrabold text-amber-500">{ex.rest}</p>
                            </div>
                          </div>

                          {/* Instructions & Rest Timer Action */}
                          <div className="bg-white/80 dark:bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 text-[11px] text-zinc-600 dark:text-zinc-300 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 font-bold text-zinc-800 dark:text-zinc-200">
                                <Zap className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                                <span>Equipment: {ex.equipment}</span>
                              </div>
                              <button
                                onClick={() => handleStartRestTimer(ex)}
                                className="text-[10px] font-extrabold text-amber-500 hover:text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20 transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Timer className="w-3 h-3" />
                                <span>Start Rest ({ex.rest})</span>
                              </button>
                            </div>
                            <p className="text-[10px] text-zinc-500 leading-normal">{ex.instructions}</p>
                          </div>

                          {/* Logged Sets List */}
                          {setsLogged.length > 0 && (
                            <div className="space-y-1 pt-1 border-t border-zinc-200/40 dark:border-zinc-800/40">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500">
                                Logged Sets ({setsLogged.length})
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {setsLogged.map((s, sIdx) => (
                                  <span key={sIdx} className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-500/20">
                                    Set {s.setNum}: {s.reps} reps {s.weight ? `× ${s.weight}kg` : ''}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Per-Exercise Set Logging Form */}
                          <div className="pt-2 border-t border-zinc-200/40 dark:border-zinc-800/40">
                            {editingExId === exId ? (
                              <div className="space-y-2 bg-white dark:bg-zinc-900 p-2.5 rounded-xl border border-emerald-500/40">
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="text-[9px] font-bold text-zinc-400">REPS</label>
                                    <input
                                      type="number"
                                      placeholder="e.g. 10"
                                      value={setForm.reps}
                                      onChange={(e) => setSetForm({ ...setForm, reps: e.target.value })}
                                      className="w-full px-2 py-1 text-xs bg-[#F5F5F7] dark:bg-[#161617] border border-zinc-300 dark:border-zinc-700 rounded-lg focus:outline-none"
                                    />
                                  </div>
                                  {!isBodyweight && (
                                    <div>
                                      <label className="text-[9px] font-bold text-zinc-400">WEIGHT (KG)</label>
                                      <input
                                        type="number"
                                        placeholder="e.g. 40"
                                        value={setForm.weight}
                                        onChange={(e) => setSetForm({ ...setForm, weight: e.target.value })}
                                        className="w-full px-2 py-1 text-xs bg-[#F5F5F7] dark:bg-[#161617] border border-zinc-300 dark:border-zinc-700 rounded-lg focus:outline-none"
                                      />
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleSaveSetLog(ex)}
                                    disabled={savingSet}
                                    className="flex-1 py-1.5 bg-[#34C759] text-white text-xs font-extrabold rounded-lg hover:bg-emerald-600 transition-all cursor-pointer text-center"
                                  >
                                    {savingSet ? 'Saving...' : 'Save Set'}
                                  </button>
                                  <button
                                    onClick={() => setEditingExId(null)}
                                    className="px-2.5 py-1.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-bold rounded-lg cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingExId(exId);
                                  setSetForm({ reps: '', weight: '', notes: '' });
                                }}
                                className="w-full py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 text-xs font-extrabold rounded-xl border border-indigo-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Record Set {setsLogged.length + 1}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {!dayItem.isRest && (
                  <div className="mt-4">
                    <RecommendationFeedbackBar title={dayItem.title} category="workout" showToast={showToast} />
                  </div>
                )}
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* Safety Reminder Banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-3 text-amber-600 dark:text-amber-400 text-xs font-bold shadow-sm">
        <ShieldCheck className="w-5 h-5 flex-shrink-0 text-amber-500" />
        <span>Use controlled form and choose a weight you can perform safely.</span>
      </div>
    </div>
  );
};
