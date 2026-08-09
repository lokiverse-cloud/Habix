import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { X, Dumbbell, Target, MapPin, Calendar, Activity, ShieldAlert, Clock } from 'lucide-react';
import { saveWorkoutAssessmentApi } from '../../services/api';

export const WorkoutAssessmentModal = ({ isOpen, initialData, onClose, onSaved, showToast }) => {
  if (!isOpen) return null;

  const [form, setForm] = useState({
    fitnessGoal: 'Fat Loss',
    workoutLocation: 'Full Gym',
    trainingEnvironment: 'Full Gym',
    workoutDaysPerWeek: '5 Days',
    fitnessLevel: 'Beginner',
    availableEquipment: 'Full Gym',
    workoutDuration: '45–60 minutes',
    exercisesToAvoid: '',
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        fitnessGoal: initialData.fitnessGoal || initialData.primaryGoal || 'Fat Loss',
        workoutLocation: initialData.workoutLocation || initialData.trainingEnvironment || 'Full Gym',
        trainingEnvironment: initialData.trainingEnvironment || initialData.workoutLocation || 'Full Gym',
        workoutDaysPerWeek: initialData.workoutDaysPerWeek || '5 Days',
        fitnessLevel: initialData.fitnessLevel || initialData.experienceLevel || 'Beginner',
        availableEquipment: initialData.availableEquipment || initialData.trainingEnvironment || 'Full Gym',
        workoutDuration: initialData.workoutDuration || '45–60 minutes',
        exercisesToAvoid: initialData.exercisesToAvoid || '',
      });
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveWorkoutAssessmentApi(form);
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Workout preferences & GYM environment saved!', 'success');
      if (onSaved) onSaved(res.workoutPreferences || form);
      onClose();
    } else {
      if (showToast) showToast('Failed to save workout preferences.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-xl bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 sm:p-8 shadow-2xl relative text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto space-y-6"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
            <div className="p-3 rounded-full bg-[#34C759]/10 text-[#34C759]">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Workout Environment & Goals
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Configure your training environment, experience level & goal
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. Training Environment ("Where do you work out?") */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-500" />
                1. Where do you work out? (Training Environment)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Home — No Equipment', value: 'Home — No Equipment' },
                  { label: 'Home — Dumbbells', value: 'Home — Dumbbells' },
                  { label: 'Full Gym', value: 'Full Gym' },
                  { label: 'Gym Machines', value: 'Gym Machines' },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() =>
                      setForm({
                        ...form,
                        workoutLocation: opt.value,
                        trainingEnvironment: opt.value,
                        availableEquipment: opt.value,
                      })
                    }
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                      form.trainingEnvironment === opt.value || form.workoutLocation === opt.value
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-500 shadow-sm'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Experience Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-500" />
                2. Experience Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Beginner', 'Intermediate', 'Advanced'].map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setForm({ ...form, fitnessLevel: opt })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      form.fitnessLevel.includes(opt)
                        ? 'border-amber-500 bg-amber-500/10 text-amber-500 shadow-sm'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Primary Goal */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" />
                3. Primary Goal
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Fat Loss', 'Muscle Gain', 'Strength', 'General Fitness'].map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setForm({ ...form, fitnessGoal: opt })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-left ${
                      form.fitnessGoal === opt
                        ? 'border-[#34C759] bg-[#34C759]/10 text-[#34C759] shadow-sm'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Workout Days Per Week */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-500" />
                4. Days Per Week
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['3 Days', '4 Days', '5 Days', '6 Days'].map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setForm({ ...form, workoutDaysPerWeek: opt })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      form.workoutDaysPerWeek === opt
                        ? 'border-purple-500 bg-purple-500/10 text-purple-500 shadow-sm'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Exercises to Avoid */}
            <div className="space-y-2 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                5. Are there any exercises to avoid / injuries? (Optional)
              </label>
              <Input
                placeholder="e.g. Overhead Press, Barbell Squats"
                value={form.exercisesToAvoid}
                onChange={(e) => setForm({ ...form, exercisesToAvoid: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={saving}
              className="mt-6 font-bold shadow-lg shadow-[#34C759]/25 cursor-pointer"
            >
              {saving ? 'Calibrating Routine...' : 'Save & Generate Workout Routine'}
            </Button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
