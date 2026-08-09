import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Utensils,
  Flame,
  Dumbbell,
  Sparkles,
  RotateCcw,
  Pencil,
  CheckCircle2,
  DollarSign,
  Zap,
  ArrowRightLeft,
  Apple,
  Calculator,
} from 'lucide-react';
import { fetchMealPlanApi, generateMealPlanApi, logMealApi } from '../../services/api';
import { MealPreferenceModal } from '../assessment/MealPreferenceModal';
import { FoodPreferencesModal } from '../assessment/FoodPreferencesModal';
import { FoodSearchSelector } from './FoodSearchSelector';
import { MyFoodsModal } from './MyFoodsModal';
import { NutritionCalculatorModal } from './NutritionCalculatorModal';
import { AdherenceTrackerCard } from './AdherenceTrackerCard';
import { RecommendationFeedbackBar } from './RecommendationFeedbackBar';
import WeeklyMealPlanTab from './WeeklyMealPlanTab';

export const PersonalizedMealPlanView = ({ showToast, onMealLogged }) => {
  const [mealPlan, setMealPlan] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMyFoodsOpen, setIsMyFoodsOpen] = useState(false);
  const [isFoodPrefOpen, setIsFoodPrefOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [loggingMeal, setLoggingMeal] = useState(null);
  const [activePlanTab, setActivePlanTab] = useState('weekly'); // 'weekly' or 'daily'

  const handleSelectFoodItem = async (food) => {
    const res = await logMealApi({
      meal_name: `${food.food_name} (${food.quantity} serving)`,
      calories: food.calories,
      protein_g: food.protein,
      carbs_g: food.carbs,
      fat_g: food.fat,
      meal_time: 'Custom Meal',
      notes: `Portion: ${food.quantity} × ${food.serving_size}`,
    });

    if (res && res.success) {
      if (showToast) showToast(`Logged ${food.food_name}! +${food.calories} kcal`, 'success');
      if (onMealLogged) onMealLogged();
    } else {
      if (showToast) showToast('Failed to log food.', 'error');
    }
  };

  const loadMealPlan = async () => {
    setLoading(true);
    const res = await fetchMealPlanApi();
    if (res && res.success) {
      setMealPlan(res.mealPlan);
      setPreferences(res.preferences);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMealPlan();
  }, []);

  const handleRegenerate = async () => {
    setGenerating(true);
    const res = await generateMealPlanApi();
    setGenerating(false);
    if (res && res.success) {
      setMealPlan(res.mealPlan);
      setPreferences(res.preferences);
      if (showToast) showToast('Meal plan regenerated successfully!', 'success');
    } else {
      if (showToast) showToast('Failed to regenerate meal plan.', 'error');
    }
  };

  const handleSavedPreferences = (newPlan, newPreferences) => {
    setMealPlan(newPlan);
    setPreferences(newPreferences);
  };

  const handleLogSingleMeal = async (mealItem) => {
    setLoggingMeal(mealItem.categoryKey);
    const res = await logMealApi({
      meal_name: `${mealItem.displayName}: ${mealItem.title}`,
      calories: mealItem.calories,
      protein_g: mealItem.protein_g,
      carbs_g: mealItem.carbs_g,
      fat_g: mealItem.fat_g,
      meal_time: mealItem.displayName.split('. ')[1] || 'Meal',
      notes: mealItem.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
    });
    setLoggingMeal(null);

    if (res && res.success) {
      if (showToast) showToast(`${mealItem.displayName} logged! +${mealItem.calories} kcal`, 'success');
      if (onMealLogged) onMealLogged();
    } else {
      if (showToast) showToast('Failed to log meal.', 'error');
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

  const meta = mealPlan?.meta || {};
  const summary = mealPlan?.summary || {};
  const meals = mealPlan?.meals || [];

  return (
    <div className="w-full space-y-6">
      <FoodPreferencesModal
        isOpen={isFoodPrefOpen}
        onClose={() => setIsFoodPrefOpen(false)}
        showToast={showToast}
        onSaved={loadMealPlan}
      />

      <NutritionCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        showToast={showToast}
        onFoodLogged={onMealLogged}
      />

      {/* Preferences Edit Modal */}
      <MealPreferenceModal
        isOpen={isModalOpen}
        initialPreferences={{
          dietPreference: meta.dietPreference || preferences?.dietPreference,
          foodBudget: meta.foodBudget || preferences?.foodBudget,
          calorieTarget: summary.targetCalories || preferences?.calorieTarget,
          proteinTarget: summary.targetProtein || preferences?.proteinTarget,
        }}
        onClose={() => setIsModalOpen(false)}
        onSaved={handleSavedPreferences}
        showToast={showToast}
      />

      {/* Plan View Mode Switcher: Weekly 7-Day Plan vs Today's Single Plan */}
      <div className="flex items-center gap-2 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl w-fit">
        <button
          onClick={() => setActivePlanTab('weekly')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activePlanTab === 'weekly'
              ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          📅 Weekly 7-Day Plan
        </button>
        <button
          onClick={() => setActivePlanTab('daily')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            activePlanTab === 'daily'
              ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
              : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          🍽 Today's Single Plan
        </button>
      </div>

      {activePlanTab === 'weekly' ? (
        <WeeklyMealPlanTab showToast={showToast} onMealLogged={onMealLogged} />
      ) : (
        <>
          {/* Food Library Search & Log Selector */}
          <FoodSearchSelector onSelectFood={handleSelectFoodItem} showToast={showToast} />

      {/* Main Nutrition Plan Banner */}
      <GlassCard variant="card" className="p-6 sm:p-8 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" icon={Sparkles} className="px-3 py-1 text-xs font-bold">
                AI Personalized Nutrition Engine
              </Badge>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                {meta.dietPreference || 'Vegetarian'}
              </span>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                {meta.foodBudget || 'LOW BUDGET'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Today's Personalized Meal Plan
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Calibrated for <strong>{meta.fitnessGoal || 'Weight Loss'}</strong> • 5 Balanced Meals • Affordable Food Alternatives
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <Button
              variant="emerald"
              size="sm"
              onClick={() => setIsCalculatorOpen(true)}
              icon={Calculator}
              className="text-xs font-bold shadow-sm"
            >
              🥗 Nutrition Calculator & Food Logger
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFoodPrefOpen(true)}
              className="text-xs font-bold shadow-sm"
            >
              🍳 Food Preferences
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              icon={Pencil}
              className="text-xs font-bold shadow-sm"
            >
              Edit Target Macros
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRegenerate}
              disabled={generating}
              icon={RotateCcw}
              className="text-xs font-bold shadow-sm"
            >
              {generating ? 'Regenerating...' : 'Regenerate'}
            </Button>
          </div>
        </div>

        {/* Daily Summary Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-[18px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-500" /> DAILY CALORIES
            </span>
            <p className="text-sm font-extrabold text-rose-500 dark:text-rose-400">
              ~{summary.plannedCalories || 1800} kcal
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Target: {summary.targetCalories || 1800} kcal</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-[18px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-sky-500" /> DAILY PROTEIN
            </span>
            <p className="text-sm font-extrabold text-sky-500 dark:text-sky-400">
              ~{summary.plannedProtein || 120} g
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Target: {summary.targetProtein || 120} g</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-[18px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Apple className="w-3.5 h-3.5 text-emerald-500" /> CARBOHYDRATES
            </span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
              ~{summary.totalCarbs || 190} g
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Energy & Fiber</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-[18px] border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> HEALTHY FATS
            </span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
              ~{summary.totalFat || 50} g
            </p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Hormone Balance</p>
          </div>
        </div>
      </GlassCard>

      {/* 5 Meal Cards */}
      <div className="space-y-4">
        {meals.map((meal) => (
          <GlassCard
            key={meal.categoryKey}
            variant="card"
            className="p-6 border border-[#E5E5EA] dark:border-[#2C2C2E] space-y-4"
          >
            {/* Meal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-500">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    {meal.displayName}
                  </span>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
                    {meal.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="text-right text-xs">
                  <span className="font-extrabold text-rose-500 dark:text-rose-400">~{meal.calories} kcal</span>
                  <span className="text-zinc-400 mx-1">•</span>
                  <span className="font-extrabold text-sky-500 dark:text-sky-400">~{meal.protein_g}g Protein</span>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleLogSingleMeal(meal)}
                  disabled={loggingMeal === meal.categoryKey}
                  icon={CheckCircle2}
                  className="text-xs font-bold shadow-md shadow-[#34C759]/20"
                >
                  {loggingMeal === meal.categoryKey ? 'Logging...' : 'Log Meal'}
                </Button>
              </div>
            </div>

            {/* Food Items Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {meal.items.map((item, i) => (
                <div
                  key={i}
                  className="bg-[#F5F5F7] dark:bg-[#161617] p-3 rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-zinc-900 dark:text-white">{item.name}</p>
                    <p className="text-[11px] text-emerald-500 font-bold">{item.quantity}</p>
                  </div>
                  <div className="text-right text-[11px] text-zinc-500 dark:text-zinc-400">
                    <p className="font-bold text-rose-500">{item.calories} kcal</p>
                    <p className="font-bold text-sky-500">{item.protein_g}g pro</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Affordable Alternative Box */}
            {meal.alternative && (
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-2 text-xs text-indigo-400">
                <ArrowRightLeft className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>Affordable Alternative:</strong> {meal.alternative}
                </span>
              </div>
            )}
            {/* Daily Feedback Component for Meal */}
            <RecommendationFeedbackBar title={meal.title} category="meal" showToast={showToast} />
          </GlassCard>
        ))}
      </div>

      {/* Real Adherence Tracker & Learning Card */}
      <AdherenceTrackerCard
        mealTitle="Today's Personalized Meal Plan"
        workoutTitle="Today's Scheduled Session"
        showToast={showToast}
        onAdherenceLogged={loadMealPlan}
      />
        </>
      )}
    </div>
  );
};
