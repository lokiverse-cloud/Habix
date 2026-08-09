import React, { useState, useEffect } from 'react';
import { GlassCard } from '../common/GlassCard';
import { Sparkles, Brain, Clock, ChefHat, Dumbbell, Flame, CheckCircle2, TrendingUp, ShieldCheck } from 'lucide-react';
import { fetchLearningDashboardApi } from '../../services/api';

export const LearningDashboardCard = ({ showToast }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    const res = await fetchLearningDashboardApi();
    if (res && res.success && res.learning) {
      setData(res.learning);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading || !data) return null;

  const status = data.status || {};
  const scores = data.scores || {};
  const dayNum = status.day || 1;
  const isLearned = dayNum >= 14 || status.isLearned;

  return (
    <GlassCard variant="card" className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-5 relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-full ${isLearned ? 'bg-emerald-500/10 text-emerald-500' : 'bg-indigo-500/10 text-indigo-500'}`}>
            {isLearned ? <ShieldCheck className="w-6 h-6" /> : <Brain className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
                {isLearned
                  ? 'Habix has learned your preferences and is now adapting your recommendations.'
                  : 'Habix is learning your preferences'}
              </h3>
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${isLearned ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'}`}>
                {isLearned ? 'PERSONALIZED' : 'LEARNING'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {isLearned
                ? 'Your recommendations are continuously optimized based on your 14-day history.'
                : "We're learning what works best for you."}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right self-start sm:self-auto">
          <span className="text-xs font-extrabold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            Learning Period
          </span>
          <p className="text-sm font-extrabold text-indigo-400">
            {isLearned ? '14 / 14 (Complete)' : `Day ${dayNum} of 14`}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>Personalization Progress</span>
          <span className="font-bold text-indigo-400">{status.progressPct || Math.round((dayNum / 14) * 100)}%</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#F5F5F7] dark:bg-[#161617] overflow-hidden border border-[#E5E5EA] dark:border-[#2C2C2E]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-[#34C759] transition-all duration-700"
            style={{ width: `${status.progressPct || Math.round((dayNum / 14) * 100)}%` }}
          />
        </div>
      </div>

      {/* Internal Checklist Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-[#E5E5EA]/50 dark:border-[#2C2C2E]/50">
        <div className="flex items-center gap-2 p-2 bg-[#F5F5F7]/80 dark:bg-[#161617]/80 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Food preferences</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-[#F5F5F7]/80 dark:bg-[#161617]/80 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Workout preferences</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-[#F5F5F7]/80 dark:bg-[#161617]/80 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Lifestyle</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-[#F5F5F7]/80 dark:bg-[#161617]/80 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>Consistency</span>
        </div>
      </div>
    </GlassCard>
  );
};
