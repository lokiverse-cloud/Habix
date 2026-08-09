import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { X, Target, Droplet, Utensils, Dumbbell, Moon, Footprints, Weight } from 'lucide-react';

export const GoalModal = ({ isOpen, onClose, currentGoals, onSave }) => {
  if (!isOpen) return null;

  const [goals, setGoals] = useState({
    water_goal_ml: currentGoals?.water_goal_ml || 3000,
    protein_goal_g: currentGoals?.protein_goal_g || 150,
    workout_goal_mins: currentGoals?.workout_goal_mins || 45,
    sleep_goal_hrs: currentGoals?.sleep_goal_hrs || 8.0,
    step_goal: currentGoals?.step_goal || 10000,
    weight_goal_kg: currentGoals?.weight_goal_kg || 70.0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(goals);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-lg bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[20px] p-6 shadow-2xl relative"
        >
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-full bg-[#34C759]/15 text-[#34C759]">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">Edit Daily Health Goals</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Updates all dashboard calculations automatically</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Water Goal (ml)"
                type="number"
                value={goals.water_goal_ml}
                onChange={(e) => setGoals({ ...goals, water_goal_ml: Number(e.target.value) })}
                icon={Droplet}
                required
              />

              <Input
                label="Protein Goal (g)"
                type="number"
                value={goals.protein_goal_g}
                onChange={(e) => setGoals({ ...goals, protein_goal_g: Number(e.target.value) })}
                icon={Utensils}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Workout Goal (mins)"
                type="number"
                value={goals.workout_goal_mins}
                onChange={(e) => setGoals({ ...goals, workout_goal_mins: Number(e.target.value) })}
                icon={Dumbbell}
                required
              />

              <Input
                label="Sleep Goal (hours)"
                type="number"
                step="0.5"
                value={goals.sleep_goal_hrs}
                onChange={(e) => setGoals({ ...goals, sleep_goal_hrs: Number(e.target.value) })}
                icon={Moon}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Daily Steps Goal"
                type="number"
                value={goals.step_goal}
                onChange={(e) => setGoals({ ...goals, step_goal: Number(e.target.value) })}
                icon={Footprints}
                required
              />

              <Input
                label="Target Weight (kg)"
                type="number"
                step="0.1"
                value={goals.weight_goal_kg}
                onChange={(e) => setGoals({ ...goals, weight_goal_kg: Number(e.target.value) })}
                icon={Weight}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth className="mt-6 font-bold shadow-md shadow-[#34C759]/25">
              Save & Recalculate Goals
            </Button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
