import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { X, Utensils, Flame, DollarSign, Dumbbell, Sparkles } from 'lucide-react';
import { saveMealPreferencesApi } from '../../services/api';

export const MealPreferenceModal = ({ isOpen, initialPreferences, onClose, onSaved, showToast }) => {
  if (!isOpen) return null;

  const [form, setForm] = useState({
    dietPreference: 'Vegetarian',
    foodBudget: 'low',
    calorieTarget: 1800,
    proteinTarget: 120,
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialPreferences) {
      setForm({
        dietPreference: initialPreferences.dietPreference || 'Vegetarian',
        foodBudget: (initialPreferences.foodBudget || 'low').toLowerCase(),
        calorieTarget: Number(initialPreferences.calorieTarget) || 1800,
        proteinTarget: Number(initialPreferences.proteinTarget) || 120,
      });
    }
  }, [initialPreferences]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveMealPreferencesApi(form);
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Meal preferences saved and plan updated!', 'success');
      if (onSaved) onSaved(res.mealPlan, res.preferences);
      onClose();
    } else {
      if (showToast) showToast('Failed to save meal preferences.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-xl bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 sm:p-8 shadow-2xl relative text-zinc-900 dark:text-white space-y-6"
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
            <div className="p-3 rounded-full bg-amber-500/10 text-amber-500">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Edit Meal & Nutrition Preferences
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Customize diet type, budget level, and daily calorie target
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* 1. Diet Preference */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Utensils className="w-4 h-4 text-emerald-500" />
                1. Diet Preference
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Vegetarian', 'Non-Vegetarian', 'Both / Flexible'].map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => setForm({ ...form, dietPreference: opt })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      form.dietPreference === opt
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Food Budget */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-500" />
                2. Food Budget
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Low Budget', val: 'low', desc: 'Affordable staples' },
                  { label: 'Moderate Budget', val: 'moderate', desc: 'Balanced options' },
                  { label: 'High Budget', val: 'high', desc: 'Premium choices' },
                ].map((opt) => (
                  <button
                    type="button"
                    key={opt.val}
                    onClick={() => setForm({ ...form, foodBudget: opt.val })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-left space-y-0.5 ${
                      form.foodBudget.toLowerCase().includes(opt.val)
                        ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <p>{opt.label}</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Daily Calorie Target */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-500" />
                3. Daily Calorie Target (kcal)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1600, 1800, 2000, 2200, 2500].map((cal) => (
                  <button
                    type="button"
                    key={cal}
                    onClick={() => setForm({ ...form, calorieTarget: cal })}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                      form.calorieTarget === cal
                        ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                        : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {cal}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Protein Target */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-sky-500" />
                4. Daily Protein Target (g)
              </label>
              <Input
                type="number"
                value={form.proteinTarget}
                onChange={(e) => setForm({ ...form, proteinTarget: Number(e.target.value) || 120 })}
                placeholder="e.g. 120"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={saving}
              className="mt-6 font-bold shadow-lg shadow-amber-500/25"
            >
              {saving ? 'Saving Preferences...' : 'Save & Update Meal Plan'}
            </Button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
