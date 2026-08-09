import React, { useState, useEffect } from 'react';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { CheckCircle2, RotateCcw, XCircle, Sparkles, Activity, ShieldCheck, Flame, ThumbsUp, ThumbsDown } from 'lucide-react';
import { logMealAdherenceApi, logWorkoutAdherenceApi, fetchPersonalizationAnalysisApi } from '../../services/api';

export const AdherenceTrackerCard = ({ mealTitle, workoutTitle, showToast, onAdherenceLogged }) => {
  const [analysis, setAnalysis] = useState(null);
  const [showReplacementInput, setShowReplacementInput] = useState(false);
  const [replacementDish, setReplacementDish] = useState('');
  const [workoutDifficulty, setWorkoutDifficulty] = useState('comfortable');

  const loadAnalysis = async () => {
    const res = await fetchPersonalizationAnalysisApi();
    if (res && res.success && res.analysis) {
      setAnalysis(res.analysis);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, []);

  const handleMealAdherence = async (status) => {
    if (status === 'replaced' && !replacementDish) {
      setShowReplacementInput(true);
      return;
    }

    const res = await logMealAdherenceApi({
      meal_title: mealTitle || 'Today Meal Plan',
      status,
      replacement_dish: replacementDish,
    });

    if (res && res.success) {
      if (showToast) showToast(`Recorded meal status: ${status.toUpperCase()}`, 'success');
      setShowReplacementInput(false);
      setReplacementDish('');
      loadAnalysis();
      if (onAdherenceLogged) onAdherenceLogged();
    }
  };

  const handleWorkoutAdherence = async (status, difficulty) => {
    const res = await logWorkoutAdherenceApi({
      workout_title: workoutTitle || 'Today Workout Session',
      status,
      difficulty_feedback: difficulty || workoutDifficulty,
      completed_duration_mins: 45,
    });

    if (res && res.success) {
      if (showToast) showToast(`Recorded workout feedback: ${difficulty.toUpperCase()}`, 'success');
      loadAnalysis();
      if (onAdherenceLogged) onAdherenceLogged();
    }
  };

  return (
    <GlassCard variant="card" className="p-5 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4">
      {/* Top Banner: 7-Day Learning Status */}
      <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-full bg-[#34C759]/10 text-[#34C759]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white tracking-tight">
              {analysis?.isAdaptiveReady ? 'Adaptive Coach Mode Active (Day 8+)' : 'Week 1 Learning Mode'}
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {analysis?.isAdaptiveReady
                ? `Personalized based on ${analysis.totalMealsLogged} logged meals & ${analysis.mealAdherenceRate} adherence`
                : `Habix is analyzing your real food & workout habits (${analysis?.totalMealsLogged || 0}/5 meals logged)`}
            </p>
          </div>
        </div>

        <span
          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
            analysis?.isAdaptiveReady
              ? 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/20'
              : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
          }`}
        >
          {analysis?.isAdaptiveReady ? '⚡ ADAPTIVE' : '🌱 LEARNING'}
        </span>
      </div>

      {/* Meal Adherence Logger */}
      {mealTitle && (
        <div className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-zinc-900 dark:text-white">Did you follow: {mealTitle}?</span>
            <span className="text-[10px] text-zinc-400">Log Adherence</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMealAdherence('followed')}
              icon={CheckCircle2}
              className="text-[11px] font-bold text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10"
            >
              ✓ Followed
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReplacementInput(!showReplacementInput)}
              icon={RotateCcw}
              className="text-[11px] font-bold text-amber-500 border-amber-500/30 hover:bg-amber-500/10"
            >
              🔄 Replaced
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMealAdherence('skipped')}
              icon={XCircle}
              className="text-[11px] font-bold text-rose-500 border-rose-500/30 hover:bg-rose-500/10"
            >
              ✕ Skipped
            </Button>
          </div>

          {showReplacementInput && (
            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="What did you actually eat? (e.g. Sambar Rice + Egg)"
                value={replacementDish}
                onChange={(e) => setReplacementDish(e.target.value)}
                className="flex-1 p-2 text-xs rounded-lg bg-white dark:bg-[#202023] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white"
              />
              <Button variant="primary" size="sm" onClick={() => handleMealAdherence('replaced')} className="font-bold text-xs">
                Save
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Workout Difficulty Feedback Logger */}
      {workoutTitle && (
        <div className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-zinc-900 dark:text-white">How did this workout feel?</span>
            <span className="text-[10px] text-zinc-400">Workout Feedback</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => handleWorkoutAdherence('completed', 'easy')}
              className="p-2 rounded-lg border text-center font-bold bg-white dark:bg-[#202023] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-emerald-500 text-emerald-500"
            >
              Too Easy
            </button>

            <button
              type="button"
              onClick={() => handleWorkoutAdherence('completed', 'comfortable')}
              className="p-2 rounded-lg border text-center font-bold bg-white dark:bg-[#202023] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-cyan-500 text-cyan-500"
            >
              Comfortable
            </button>

            <button
              type="button"
              onClick={() => handleWorkoutAdherence('completed', 'challenging')}
              className="p-2 rounded-lg border text-center font-bold bg-white dark:bg-[#202023] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-amber-500 text-amber-500"
            >
              Challenging
            </button>

            <button
              type="button"
              onClick={() => handleWorkoutAdherence('completed', 'difficult')}
              className="p-2 rounded-lg border text-center font-bold bg-white dark:bg-[#202023] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-rose-500 text-rose-500"
            >
              Too Difficult
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
};
