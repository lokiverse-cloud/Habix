import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import {
  Dumbbell,
  Calendar as CalendarIcon,
  Flame,
  Award,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { fetchWorkoutHistoryApi, fetchPersonalRecordsApi, fetchWorkoutPlanApi } from '../../services/api';

export const WorkoutProgressSection = () => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [personalRecords, setPersonalRecords] = useState([]);
  const [planTargetDays, setPlanTargetDays] = useState(5);
  const [expandedId, setExpandedId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    const [histRes, prRes, planRes] = await Promise.all([
      fetchWorkoutHistoryApi(),
      fetchPersonalRecordsApi(),
      fetchWorkoutPlanApi(),
    ]);

    if (histRes && histRes.success) {
      setHistory(histRes.history || []);
    }
    if (prRes && prRes.success) {
      setPersonalRecords(prRes.personalRecords || []);
    }
    if (planRes && planRes.success && planRes.preferences) {
      const daysStr = String(planRes.preferences.workoutDaysPerWeek || '5');
      const match = daysStr.match(/\d+/);
      if (match) setPlanTargetDays(parseInt(match[0]) || 5);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Stats
  const totalWorkouts = history.length;

  // Filter this week workouts (last 7 days)
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekWorkouts = history.filter((w) => new Date(w.date) >= sevenDaysAgo);
  const thisWeekCount = thisWeekWorkouts.length;

  // Calculate Streak
  let streak = 0;
  if (history.length > 0) {
    const datesSet = new Set(history.map((w) => w.date));
    let checkDate = new Date();
    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (datesSet.has(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // Allow checking yesterday if today hasn't been completed yet
        if (streak === 0) {
          checkDate.setDate(checkDate.getDate() - 1);
          const yestStr = checkDate.toISOString().split('T')[0];
          if (datesSet.has(yestStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
            continue;
          }
        }
        break;
      }
    }
  }

  // Total Training Time
  const totalMins = history.reduce((acc, curr) => acc + (Number(curr.duration_mins) || 0), 0);
  const totalHrs = Math.floor(totalMins / 60);
  const remMins = totalMins % 60;
  const trainingTimeStr = totalHrs > 0 ? `${totalHrs}h ${remMins}m` : `${totalMins}m`;

  // Weekly Goal Percentage
  const weeklyGoalPct = Math.min(100, Math.round((thisWeekCount / planTargetDays) * 100));

  // Weekly Calendar Days (Mon - Sun of current week)
  const getMonToSunDates = () => {
    const curr = new Date();
    const day = curr.getDay();
    const diffToMon = curr.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(curr.setDate(diffToMon));

    const weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return weekDays.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const dateStr = d.toISOString().split('T')[0];
      const isDone = history.some((h) => h.date === dateStr);
      return { label, dateStr, isDone };
    });
  };

  const calendarDays = getMonToSunDates();

  if (loading) {
    return (
      <div className="w-full space-y-4">
        <div className="animate-pulse h-24 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* 1. Header & Overview Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">
            <Dumbbell className="w-4 h-4" />
            <span>Workout Tracking & Analytics</span>
          </div>
          <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Strength & Fitness Performance
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold bg-[#F5F5F7] dark:bg-[#161617] p-2 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <Clock className="w-4 h-4 text-indigo-500 ml-1" />
          <span>Total Training Time: <strong>{trainingTimeStr}</strong></span>
        </div>
      </div>

      {/* 2. Top Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <GlassCard variant="card" className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">WORKOUTS</span>
          <p className="text-xl font-black text-zinc-900 dark:text-white">{totalWorkouts} completed</p>
        </GlassCard>

        <GlassCard variant="card" className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">THIS WEEK</span>
          <p className="text-xl font-black text-emerald-500">{thisWeekCount} workouts</p>
        </GlassCard>

        <GlassCard variant="card" className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">STREAK</span>
          <p className="text-xl font-black text-amber-500">{streak} days</p>
        </GlassCard>

        <GlassCard variant="card" className="p-4 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">TRAINING TIME</span>
          <p className="text-xl font-black text-indigo-500">{trainingTimeStr}</p>
        </GlassCard>
      </div>

      {/* 3. Weekly Goal Progress & Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weekly Target Progress Bar */}
        <GlassCard variant="card" className="p-6 space-y-3">
          <div className="flex justify-between items-center text-xs font-extrabold">
            <span className="text-zinc-700 dark:text-zinc-300">Weekly Target Goal</span>
            <span className="text-emerald-500">{thisWeekCount} / {planTargetDays} workouts ({weeklyGoalPct}%)</span>
          </div>
          <div className="w-full h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${weeklyGoalPct}%` }}
              transition={{ duration: 0.6 }}
              className="h-full bg-[#34C759] rounded-full"
            />
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {weeklyGoalPct >= 100
              ? '🎉 Weekly training target achieved!'
              : `${planTargetDays - thisWeekCount} more workout(s) remaining for this week.`}
          </p>
        </GlassCard>

        {/* Weekly Workout Calendar Widget */}
        <GlassCard variant="card" className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
            <CalendarIcon className="w-4 h-4 text-emerald-500" />
            <span>Weekly Training Calendar</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 pt-1 text-center">
            {calendarDays.map((d) => (
              <div key={d.label} className="space-y-1">
                <span className="text-[10px] font-bold text-zinc-400">{d.label}</span>
                <div
                  className={`py-2 rounded-xl text-xs font-black transition-all ${
                    d.isDone
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                      : 'bg-[#F5F5F7] dark:bg-[#161617] text-zinc-400 border border-[#E5E5EA] dark:border-[#2C2C2E]'
                  }`}
                >
                  {d.isDone ? '✓' : '—'}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* 4. Personal Records (PRs) Section */}
      <GlassCard variant="card" className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h4 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Personal Records (PRs)
            </h4>
          </div>
          <span className="text-xs font-bold text-zinc-500">Calculated from user logs</span>
        </div>

        {personalRecords.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 italic py-2">
            No personal strength records logged yet. Start recording exercise sets in your workout plan to generate PRs!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {personalRecords.map((pr, idx) => (
              <div
                key={idx}
                className="bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                  {pr.exercise_name}
                </span>
                <p className="text-lg font-black text-zinc-900 dark:text-white">
                  {pr.weight_kg} kg × {pr.reps} reps
                </p>
                <span className="text-[10px] text-zinc-400">Date: {pr.date}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* 5. Detailed Workout History List */}
      <GlassCard variant="card" className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-500" />
            <h4 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Workout History
            </h4>
          </div>
          <span className="text-xs font-bold text-zinc-500">{history.length} Sessions</span>
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 italic py-2">
            No completed workouts logged yet.
          </p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-[#F5F5F7] dark:bg-[#161617] rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] overflow-hidden transition-all"
                >
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-500">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
                            {item.workout_name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            ✓ Completed
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.date} • Duration: <strong>{item.duration_mins} min</strong> • Exercises: <strong>{item.exercises_count}</strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-zinc-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>

                  {/* Expanded Exercise Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-4 pb-4 border-t border-[#E5E5EA] dark:border-[#2C2C2E] pt-3 space-y-2"
                      >
                        {Array.isArray(item.exercises) && item.exercises.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {item.exercises.map((ex, exIdx) => (
                              <div key={exIdx} className="bg-white/80 dark:bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 text-xs space-y-1">
                                <span className="font-extrabold text-zinc-900 dark:text-white">{ex.name}</span>
                                {Array.isArray(ex.sets) && ex.sets.length > 0 ? (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {ex.sets.map((s, sIdx) => (
                                      <span key={sIdx} className="text-[9.5px] font-bold px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 rounded">
                                        Set {s.setNum}: {s.reps} reps {s.weight ? `× ${s.weight}kg` : ''}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-zinc-400">Completed sets recorded</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-zinc-500 italic">Workout session logged without exercise breakdown details.</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
};
