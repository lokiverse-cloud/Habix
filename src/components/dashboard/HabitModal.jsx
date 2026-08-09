import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { X, Droplet, Utensils, Dumbbell, Moon, Footprints, Scale } from 'lucide-react';

export const HabitModal = ({ isOpen, type, editItem, onClose, onSubmit }) => {
  if (!isOpen) return null;

  const isEdit = !!editItem;

  // Water Form State
  const [waterCustom, setWaterCustom] = useState('');

  // Meal Form State
  const [mealForm, setMealForm] = useState({
    mealName: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    mealTime: 'Lunch',
    notes: '',
  });

  // Workout Form State
  const [workoutForm, setWorkoutForm] = useState({
    workoutName: '',
    workoutType: 'Strength Training',
    exercise: '',
    sets: '4',
    reps: '12',
    weight: '25',
    duration: '45',
    caloriesBurned: '300',
    notes: '',
  });

  // Sleep Form State
  const [sleepForm, setSleepForm] = useState({
    bedTime: '23:00',
    wakeTime: '07:00',
    sleepHours: '8.0',
  });

  // Steps Form State
  const [stepsForm, setStepsForm] = useState({
    stepCount: '8420',
  });

  // Weight Form State
  const [weightForm, setWeightForm] = useState({
    weightKg: '70',
  });

  useEffect(() => {
    if (editItem) {
      if (type === 'water') setWaterCustom(String(editItem.amount_ml || ''));
      if (type === 'meal') {
        setMealForm({
          mealName: editItem.meal_name || '',
          calories: String(editItem.calories || ''),
          protein: String(editItem.protein_g || ''),
          carbs: String(editItem.carbs_g || ''),
          fat: String(editItem.fat_g || ''),
          mealTime: editItem.meal_time || 'Lunch',
          notes: editItem.notes || '',
        });
      }
      if (type === 'workout') {
        setWorkoutForm({
          workoutName: editItem.workout_name || '',
          workoutType: editItem.workout_type || 'Strength Training',
          exercise: editItem.exercise || editItem.workout_name || '',
          sets: String(editItem.sets || '4'),
          reps: String(editItem.reps || '12'),
          weight: String(editItem.weight_kg || '25'),
          duration: String(editItem.duration_mins || '45'),
          caloriesBurned: String(editItem.calories_burned || '300'),
          notes: editItem.notes || '',
        });
      }
      if (type === 'sleep') {
        setSleepForm({
          bedTime: editItem.bed_time || '23:00',
          wakeTime: editItem.wake_time || '07:00',
          sleepHours: String(editItem.sleep_hours || '8.0'),
        });
      }
      if (type === 'steps') setStepsForm({ stepCount: String(editItem.step_count || '') });
      if (type === 'weight') setWeightForm({ weightKg: String(editItem.weight_kg || '') });
    }
  }, [editItem, type]);

  const handleWaterSubmit = (amount) => {
    onSubmit('water', { amount_ml: Number(amount) }, editItem?.id);
    setWaterCustom('');
    onClose();
  };

  const handleMealSubmit = (e) => {
    e.preventDefault();
    if (!mealForm.mealName) return;
    onSubmit(
      'meal',
      {
        meal_name: mealForm.mealName,
        calories: Number(mealForm.calories || 0),
        protein_g: Number(mealForm.protein || 0),
        carbs_g: Number(mealForm.carbs || 0),
        fat_g: Number(mealForm.fat || 0),
        meal_time: mealForm.mealTime,
        notes: mealForm.notes,
      },
      editItem?.id
    );
    onClose();
  };

  const handleWorkoutSubmit = (e) => {
    e.preventDefault();
    if (!workoutForm.workoutName) return;
    onSubmit(
      'workout',
      {
        workout_name: workoutForm.workoutName,
        workout_type: workoutForm.workoutType,
        exercise: workoutForm.exercise || workoutForm.workoutName,
        sets: Number(workoutForm.sets || 4),
        reps: Number(workoutForm.reps || 12),
        weight_kg: Number(workoutForm.weight || 0),
        duration_mins: Number(workoutForm.duration || 45),
        calories_burned: Number(workoutForm.caloriesBurned || 0),
        notes: `Exercise: ${workoutForm.exercise || workoutForm.workoutName} | ${workoutForm.sets || 4} sets × ${workoutForm.reps || 12} reps @ ${workoutForm.weight || 0}kg`,
      },
      editItem?.id
    );
    onClose();
  };

  const handleSleepSubmit = (e) => {
    e.preventDefault();
    let computedHours = Number(sleepForm.sleepHours);
    if (!computedHours && sleepForm.bedTime && sleepForm.wakeTime) {
      const [bH, bM] = sleepForm.bedTime.split(':').map(Number);
      const [wH, wM] = sleepForm.wakeTime.split(':').map(Number);
      let diff = (wH + wM / 60) - (bH + bM / 60);
      if (diff < 0) diff += 24;
      computedHours = Math.round(diff * 10) / 10;
    }
    onSubmit(
      'sleep',
      {
        bed_time: sleepForm.bedTime,
        wake_time: sleepForm.wakeTime,
        sleep_hours: computedHours || 8.0,
      },
      editItem?.id
    );
    onClose();
  };

  const handleStepsSubmit = (e) => {
    e.preventDefault();
    if (!stepsForm.stepCount) return;
    onSubmit('steps', { step_count: Number(stepsForm.stepCount) }, editItem?.id);
    onClose();
  };

  const handleWeightSubmit = (e) => {
    e.preventDefault();
    if (!weightForm.weightKg) return;
    onSubmit('weight', { weight_kg: Number(weightForm.weightKg) }, editItem?.id);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-lg bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[20px] p-6 shadow-2xl relative text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>

          {/* 1. WATER MODAL */}
          {type === 'water' && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-cyan-500/10 text-cyan-500">
                  <Droplet className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Water Log' : 'Log Water Intake'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Target Goal: 3000 ml daily</p>
                </div>
              </div>

              {!isEdit && (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleWaterSubmit(250)}
                    className="p-4 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] hover:border-[#34C759] transition-all text-center cursor-pointer"
                  >
                    <span className="text-lg font-extrabold text-[#34C759] block">+250 ml</span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">1 Standard Glass</span>
                  </button>

                  <button
                    onClick={() => handleWaterSubmit(500)}
                    className="p-4 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] hover:border-[#34C759] transition-all text-center cursor-pointer"
                  >
                    <span className="text-lg font-extrabold text-[#34C759] block">+500 ml</span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">1 Water Bottle</span>
                  </button>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
                <label className="text-xs font-bold text-zinc-900 dark:text-white block">Water Amount (ml)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="e.g., 350"
                    value={waterCustom}
                    onChange={(e) => setWaterCustom(e.target.value)}
                    className="flex-1 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white text-sm rounded-[16px] px-4 py-3 focus:outline-none"
                  />
                  <Button
                    variant="primary"
                    size="md"
                    disabled={!waterCustom}
                    onClick={() => handleWaterSubmit(waterCustom)}
                  >
                    {isEdit ? 'Save Changes' : 'Add'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 2. MEAL MODAL */}
          {type === 'meal' && (
            <form onSubmit={handleMealSubmit} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-full bg-amber-500/10 text-amber-500">
                  <Utensils className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Meal Entry' : 'Log Meal & Macros'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Daily Protein Goal: 150g</p>
                </div>
              </div>

              <Input
                label="Meal Name"
                placeholder="Grilled Chicken Breast & Quinoa"
                value={mealForm.mealName}
                onChange={(e) => setMealForm({ ...mealForm, mealName: e.target.value })}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Calories (kcal)"
                  type="number"
                  placeholder="450"
                  value={mealForm.calories}
                  onChange={(e) => setMealForm({ ...mealForm, calories: e.target.value })}
                />
                <Input
                  label="Protein (g)"
                  type="number"
                  placeholder="35"
                  value={mealForm.protein}
                  onChange={(e) => setMealForm({ ...mealForm, protein: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Carbohydrates (g)"
                  type="number"
                  placeholder="40"
                  value={mealForm.carbs}
                  onChange={(e) => setMealForm({ ...mealForm, carbs: e.target.value })}
                />
                <Input
                  label="Fats (g)"
                  type="number"
                  placeholder="12"
                  value={mealForm.fat}
                  onChange={(e) => setMealForm({ ...mealForm, fat: e.target.value })}
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-4 font-bold">
                {isEdit ? 'Save Changes' : 'Log Meal'}
              </Button>
            </form>
          )}

          {/* 3. WORKOUT MODAL */}
          {type === 'workout' && (
            <form onSubmit={handleWorkoutSubmit} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Workout Entry' : 'Log Workout Session'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Workout Goal: 45 mins/day</p>
                </div>
              </div>

              <Input
                label="Workout Name"
                placeholder="Upper Body Hypertrophy"
                value={workoutForm.workoutName}
                onChange={(e) => setWorkoutForm({ ...workoutForm, workoutName: e.target.value })}
                required
              />

              <Input
                label="Exercise Name"
                placeholder="Bench Press / Squats / Pull-ups"
                value={workoutForm.exercise}
                onChange={(e) => setWorkoutForm({ ...workoutForm, exercise: e.target.value })}
              />

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Sets"
                  type="number"
                  placeholder="4"
                  value={workoutForm.sets}
                  onChange={(e) => setWorkoutForm({ ...workoutForm, sets: e.target.value })}
                />
                <Input
                  label="Reps"
                  type="number"
                  placeholder="12"
                  value={workoutForm.reps}
                  onChange={(e) => setWorkoutForm({ ...workoutForm, reps: e.target.value })}
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  placeholder="25"
                  value={workoutForm.weight}
                  onChange={(e) => setWorkoutForm({ ...workoutForm, weight: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Duration (minutes)"
                  type="number"
                  placeholder="45"
                  value={workoutForm.duration}
                  onChange={(e) => setWorkoutForm({ ...workoutForm, duration: e.target.value })}
                  required
                />
                <Input
                  label="Calories Burned"
                  type="number"
                  placeholder="320"
                  value={workoutForm.caloriesBurned}
                  onChange={(e) => setWorkoutForm({ ...workoutForm, caloriesBurned: e.target.value })}
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-4 font-bold">
                {isEdit ? 'Save Changes' : 'Log Workout'}
              </Button>
            </form>
          )}

          {/* 4. SLEEP MODAL */}
          {type === 'sleep' && (
            <form onSubmit={handleSleepSubmit} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-500">
                  <Moon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Sleep Entry' : 'Log Sleep Recovery'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Sleep Goal: 8.0 hours/night</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Bed Time"
                  type="time"
                  value={sleepForm.bedTime}
                  onChange={(e) => setSleepForm({ ...sleepForm, bedTime: e.target.value })}
                />
                <Input
                  label="Wake Time"
                  type="time"
                  value={sleepForm.wakeTime}
                  onChange={(e) => setSleepForm({ ...sleepForm, wakeTime: e.target.value })}
                />
              </div>

              <Input
                label="Total Sleep Hours"
                type="number"
                step="0.5"
                placeholder="7.5"
                value={sleepForm.sleepHours}
                onChange={(e) => setSleepForm({ ...sleepForm, sleepHours: e.target.value })}
                required
              />

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-4 font-bold">
                {isEdit ? 'Save Changes' : 'Log Sleep Session'}
              </Button>
            </form>
          )}

          {/* 5. STEPS MODAL */}
          {type === 'steps' && (
            <form onSubmit={handleStepsSubmit} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-full bg-purple-500/10 text-purple-500">
                  <Footprints className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Step Count' : 'Log Daily Steps'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Daily Step Goal: 10,000 steps</p>
                </div>
              </div>

              <Input
                label="Total Step Count"
                type="number"
                placeholder="8420"
                value={stepsForm.stepCount}
                onChange={(e) => setStepsForm({ ...stepsForm, stepCount: e.target.value })}
                required
              />

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-4 font-bold">
                {isEdit ? 'Save Changes' : 'Update Daily Steps'}
              </Button>
            </form>
          )}

          {/* 6. WEIGHT MODAL */}
          {type === 'weight' && (
            <form onSubmit={handleWeightSubmit} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-3 rounded-full bg-sky-500/10 text-sky-500">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
                    {isEdit ? 'Edit Weight Log' : 'Log Body Weight'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Track Body Trajectory</p>
                </div>
              </div>

              <Input
                label="Body Weight (kg)"
                type="number"
                step="0.1"
                placeholder="79.5"
                value={weightForm.weightKg}
                onChange={(e) => setWeightForm({ ...weightForm, weightKg: e.target.value })}
                required
              />

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-4 font-bold">
                {isEdit ? 'Save Changes' : 'Log Weight'}
              </Button>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
