import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import {
  CheckCircle2,
  Circle,
  Plus,
  Flame,
  PauseCircle,
  PlayCircle,
  Trash2,
  Sparkles,
  RefreshCcw,
  Zap,
} from 'lucide-react';
import {
  fetchTodayHabitsApi,
  logHabitProgressApi,
  togglePauseHabitApi,
  deleteHabitApi,
} from '../../services/api';
import { CreateHabitModal } from './CreateHabitModal';

export const MyHabitsSection = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadHabits = async () => {
    setLoading(true);
    const res = await fetchTodayHabitsApi();
    if (res && res.success) {
      setData(res);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadHabits();
  }, []);

  const handleToggleLog = async (habit) => {
    if (habit.linkedSystem !== 'manual' && habit.isCompleted) return;
    setActionLoading(true);
    const res = await logHabitProgressApi(habit.id, {
      progress_increment: habit.linkedSystem === 'manual' ? 1 : 0,
      completed: !habit.isCompleted,
    });
    if (res && res.success) {
      loadHabits();
    }
    setActionLoading(false);
  };

  const handleTogglePause = async (id) => {
    setActionLoading(true);
    const res = await togglePauseHabitApi(id);
    if (res && res.success) {
      loadHabits();
    }
    setActionLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit?')) return;
    setActionLoading(true);
    const res = await deleteHabitApi(id);
    if (res && res.success) {
      loadHabits();
    }
    setActionLoading(false);
  };

  if (loading && !data) {
    return (
      <GlassCard variant="card" className="p-5 text-center text-xs text-zinc-500 border border-[#E5E5EA] dark:border-[#2C2C2E]">
        <RefreshCcw className="w-5 h-5 animate-spin text-[#34C759] mx-auto mb-1" />
        Loading your personalized habits...
      </GlassCard>
    );
  }

  const summary = data?.summary || {};
  const habits = data?.habits || [];

  return (
    <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5 text-zinc-900 dark:text-white">
      {/* Header & Streak Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-black tracking-tight uppercase text-zinc-900 dark:text-white">TODAY'S HABITS</h3>
            <span className="text-xs bg-[#34C759]/10 text-[#34C759] px-2.5 py-0.5 rounded-full font-extrabold">
              {summary.completedHabits || 0} / {summary.totalHabits || 0} Done
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{summary.supportiveMessage}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-xl text-xs font-black">
            <Flame className="w-4 h-4 fill-amber-500" />
            <span>{summary.currentStreak || 0} Day Streak</span>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1.5 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Habit</span>
          </button>
        </div>
      </div>

      {/* Habit List */}
      <div className="space-y-3">
        {habits.map((habit) => {
          const pct = Math.min(100, Math.round((habit.currentProgress / (habit.target || 1)) * 100));

          return (
            <div
              key={habit.id}
              className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                habit.isCompleted
                  ? 'bg-emerald-500/5 border-emerald-500/20'
                  : habit.isPaused
                  ? 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 opacity-60'
                  : 'bg-zinc-50/70 dark:bg-zinc-900/60 border-zinc-200/60 dark:border-zinc-800'
              }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <button
                  onClick={() => handleToggleLog(habit)}
                  disabled={habit.isPaused || actionLoading}
                  className="mt-0.5 text-zinc-400 hover:text-[#34C759] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {habit.isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34C759] fill-[#34C759]/20" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${habit.isCompleted ? 'line-through text-zinc-500' : ''}`}>
                      {habit.name}
                    </span>
                    <span className="text-[11px] font-extrabold text-zinc-500 dark:text-zinc-400">
                      {habit.currentProgress} / {habit.target} {habit.unit}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        habit.isCompleted ? 'bg-[#34C759]' : 'bg-[#34C759]/70'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 text-[10px] self-end sm:self-center">
                {habit.linkedSystem !== 'manual' && (
                  <span className="bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold px-2 py-0.5 rounded-md mr-1 uppercase text-[9px]">
                    Auto-Synced ({habit.linkedSystem})
                  </span>
                )}

                <button
                  onClick={() => handleTogglePause(habit.id)}
                  title={habit.isPaused ? 'Resume Habit' : 'Pause Habit'}
                  className="p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {habit.isPaused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => handleDelete(habit.id)}
                  title="Delete Habit"
                  className="p-1.5 hover:bg-rose-500/10 rounded-lg text-zinc-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <CreateHabitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={loadHabits}
      />
    </GlassCard>
  );
};
