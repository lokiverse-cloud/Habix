import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Utensils,
  Flame,
  Sparkles,
  RotateCcw,
  RefreshCw,
  ShoppingBag,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import {
  fetchWeeklyMealPlanApi,
  generateWeeklyMealPlanApi,
  regenerateMealPlanDayApi,
  fetchMealSwapAlternativesApi,
  logMealApi,
} from '../../services/api';
import ShoppingListModal from './ShoppingListModal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function WeeklyMealPlanTab({ showToast, onMealLogged }) {
  const [weeklyPlan, setWeeklyPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [isShoppingOpen, setIsShoppingOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [loggedMeals, setLoggedMeals] = useState(new Set());

  // Swap modal state
  const [activeSwapMeal, setActiveSwapMeal] = useState(null);
  const [swapAlternatives, setSwapAlternatives] = useState([]);
  const [loadingSwap, setLoadingSwap] = useState(false);

  const loadWeeklyPlan = async () => {
    setLoading(true);
    const res = await fetchWeeklyMealPlanApi();
    if (res && res.success) {
      setWeeklyPlan(res.weeklyPlan);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadWeeklyPlan();
  }, []);

  const handleGenerateNewWeek = async () => {
    setGenerating(true);
    const res = await generateWeeklyMealPlanApi();
    setGenerating(false);
    setIsConfirmModalOpen(false);
    if (res && res.success) {
      setWeeklyPlan(res.weeklyPlan);
      if (showToast) showToast('Generated fresh 7-day personalized meal plan! 🎉', 'success');
    } else {
      if (showToast) showToast('Failed to generate weekly plan.', 'error');
    }
  };

  const handleRegenerateDay = async () => {
    setGenerating(true);
    const res = await regenerateMealPlanDayApi(selectedDayIdx);
    setGenerating(false);
    if (res && res.success) {
      setWeeklyPlan(res.weeklyPlan);
      if (showToast) showToast(`Regenerated ${DAYS[selectedDayIdx]} meal plan!`, 'success');
    } else {
      if (showToast) showToast('Failed to regenerate day.', 'error');
    }
  };

  const handleLogMeal = async (meal, dayName) => {
    const mealKey = `${dayName}_${meal.typeKey}_${meal.title}`;
    const res = await logMealApi({
      meal_name: `${meal.typeTitle}: ${meal.title}`,
      calories: meal.calories,
      protein_g: meal.protein,
      carbs_g: meal.carbs,
      fat_g: meal.fat,
      meal_time: meal.typeTitle,
      notes: meal.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
    });

    if (res && res.success) {
      setLoggedMeals(new Set([...loggedMeals, mealKey]));
      if (showToast) showToast(`Logged ${meal.typeTitle} to today's food log!`, 'success');
      if (onMealLogged) onMealLogged();
    } else {
      if (showToast) showToast('Failed to log meal.', 'error');
    }
  };

  const handleOpenSwap = async (meal) => {
    setActiveSwapMeal(meal);
    setLoadingSwap(true);
    const res = await fetchMealSwapAlternativesApi(meal.typeKey, meal.calories);
    setLoadingSwap(false);
    if (res && res.success) {
      setSwapAlternatives(res.alternatives || []);
    }
  };

  const handleApplySwap = (alt) => {
    if (!weeklyPlan || !activeSwapMeal) return;
    const updatedDays = [...weeklyPlan.days];
    const currentDayObj = { ...updatedDays[selectedDayIdx] };
    const updatedMeals = currentDayObj.meals.map((m) => {
      if (m.typeKey === activeSwapMeal.typeKey) {
        return {
          ...m,
          title: alt.title,
          calories: alt.calories,
          protein: alt.protein,
          carbs: alt.carbs,
          fat: alt.fat,
          items: alt.items.map((str) => ({ name: str, quantity: '1 portion' })),
        };
      }
      return m;
    });

    currentDayObj.meals = updatedMeals;
    updatedDays[selectedDayIdx] = currentDayObj;
    setWeeklyPlan({ ...weeklyPlan, days: updatedDays });
    setActiveSwapMeal(null);
    if (showToast) showToast(`Swapped meal to ${alt.title}!`, 'success');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-zinc-500">
        <RefreshCw className="w-5 h-5 animate-spin text-[#34C759] mr-2" />
        Loading your personalized 7-day weekly meal plan...
      </div>
    );
  }

  const currentDayData = weeklyPlan?.days?.[selectedDayIdx] || null;

  return (
    <div className="space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#18181B] p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h2 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
            <Utensils className="w-5 h-5 text-[#34C759]" />
            Smart 7-Day Weekly Meal Planner
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Adapted to your goal ({weeklyPlan?.meta?.dietPreference}, {weeklyPlan?.meta?.lifestyleMode})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsShoppingOpen(true)}
            className="px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Shopping List</span>
          </button>

          <button
            onClick={handleRegenerateDay}
            disabled={generating}
            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Regenerate {DAYS[selectedDayIdx]}</span>
          </button>

          <button
            onClick={() => setIsConfirmModalOpen(true)}
            disabled={generating}
            className="px-3.5 py-1.5 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-[#34C759]/20 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate New Week</span>
          </button>
        </div>
      </div>

      {/* Day Pills Selector (Monday to Sunday) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {DAYS.map((dayName, idx) => {
          const isSelected = selectedDayIdx === idx;
          const isFlex = idx === 5; // Saturday
          return (
            <button
              key={dayName}
              onClick={() => setSelectedDayIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/25 scale-105'
                  : 'bg-white dark:bg-[#18181B] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
            >
              <span>{dayName}</span>
              {isFlex && <span className="text-[10px] bg-amber-400/20 text-amber-600 dark:text-amber-300 px-1 rounded">🍕 Flex</span>}
            </button>
          );
        })}
      </div>

      {/* Selected Day Nutrition Summary */}
      {currentDayData && (
        <div className="bg-[#34C759]/10 border border-[#34C759]/30 p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#34C759]">
            <span className="flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              {currentDayData.dayName}'s Planned Nutrition Targets
            </span>
            <span>
              {currentDayData.totals.calories} planned / {currentDayData.totals.targetCalories} target kcal
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="bg-white/60 dark:bg-black/30 p-2.5 rounded-xl">
              <span className="text-[10px] text-zinc-500 font-bold block">Calories</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{currentDayData.totals.calories} kcal</span>
              <span className="text-[9px] text-zinc-400 block">Diff: {currentDayData.totals.calDiff > 0 ? `+${currentDayData.totals.calDiff}` : currentDayData.totals.calDiff} kcal</span>
            </div>

            <div className="bg-white/60 dark:bg-black/30 p-2.5 rounded-xl">
              <span className="text-[10px] text-zinc-500 font-bold block">Protein</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{currentDayData.totals.protein}g</span>
              <span className="text-[9px] text-zinc-400 block">Target: {currentDayData.totals.targetProtein}g</span>
            </div>

            <div className="bg-white/60 dark:bg-black/30 p-2.5 rounded-xl">
              <span className="text-[10px] text-zinc-500 font-bold block">Carbs</span>
              <span className="font-extrabold text-cyan-600 dark:text-cyan-400">{currentDayData.totals.carbs}g</span>
              <span className="text-[9px] text-zinc-400 block">Planned</span>
            </div>

            <div className="bg-white/60 dark:bg-black/30 p-2.5 rounded-xl">
              <span className="text-[10px] text-zinc-500 font-bold block">Fat</span>
              <span className="font-extrabold text-purple-600 dark:text-purple-400">{currentDayData.totals.fat}g</span>
              <span className="text-[9px] text-zinc-400 block">Planned</span>
            </div>
          </div>
        </div>
      )}

      {/* Meal Cards Grid */}
      {currentDayData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentDayData.meals.map((meal) => {
            const mealKey = `${currentDayData.dayName}_${meal.typeKey}_${meal.title}`;
            const isLogged = loggedMeals.has(mealKey);

            return (
              <div
                key={meal.typeKey}
                className={`bg-white dark:bg-[#18181B] p-4 rounded-2xl border ${
                  meal.isFlexible ? 'border-amber-400/40 bg-amber-500/5' : 'border-zinc-200 dark:border-zinc-800'
                } space-y-3 shadow-sm`}
              >
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {meal.typeTitle}
                    </span>
                    {meal.isFlexible && (
                      <span className="text-[10px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2 py-0.5 rounded-full">
                        🍕 Flexible Meal
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleOpenSwap(meal)}
                    className="text-[11px] font-bold text-zinc-500 hover:text-emerald-500 flex items-center gap-1 transition-colors"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                    <span>Swap</span>
                  </button>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">{meal.title}</h4>
                  <div className="space-y-1 mt-2">
                    {meal.items.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-900/60 px-2.5 py-1.5 rounded-lg">
                        <span>{it.name}</span>
                        <span className="font-semibold text-zinc-500">{it.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-2.5 text-xs">
                  <div className="text-zinc-500">
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{meal.calories} kcal</span>
                    <span className="mx-1.5">•</span>
                    <span>{meal.protein}g P | {meal.carbs}g C | {meal.fat}g F</span>
                  </div>

                  <button
                    onClick={() => handleLogMeal(meal, currentDayData.dayName)}
                    disabled={isLogged}
                    className={`px-3 py-1.5 font-bold text-xs rounded-xl flex items-center gap-1 transition-all ${
                      isLogged
                        ? 'bg-emerald-500/15 text-emerald-600 cursor-default'
                        : 'bg-[#34C759] hover:bg-[#2FB34F] text-white shadow-sm'
                    }`}
                  >
                    {isLogged ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Logged</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Log</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Shopping List Modal */}
      <ShoppingListModal
        isOpen={isShoppingOpen}
        onClose={() => setIsShoppingOpen(false)}
        shoppingList={weeklyPlan?.shoppingList}
      />

      {/* Confirm Regenerate New Week Modal */}
      <AnimatePresence>
        {isConfirmModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-4 text-center"
            >
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">Generate New Weekly Plan?</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">This will replace your current saved 7-day meal plan with a new personalized menu.</p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setIsConfirmModalOpen(false)}
                  className="flex-1 py-2 text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateNewWeek}
                  disabled={generating}
                  className="flex-1 py-2 text-xs font-bold bg-[#34C759] hover:bg-[#2FB34F] text-white rounded-xl shadow-md"
                >
                  {generating ? 'Generating...' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Swap Alternatives Modal */}
      <AnimatePresence>
        {activeSwapMeal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 max-w-md w-full space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
                <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  Swap Alternatives for {activeSwapMeal.typeTitle}
                </h3>
                <button onClick={() => setActiveSwapMeal(null)} className="text-zinc-400 hover:text-zinc-600">
                  ✕
                </button>
              </div>

              {loadingSwap ? (
                <p className="text-xs text-center text-zinc-500 py-4">Finding macro-equivalent options...</p>
              ) : (
                <div className="space-y-2">
                  {swapAlternatives.map((alt) => (
                    <div
                      key={alt.swapId}
                      className="p-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-1.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-extrabold block text-zinc-900 dark:text-white">{alt.title}</span>
                        <span className="text-[10px] text-zinc-500">{alt.calories} kcal | {alt.protein}g P | {alt.carbs}g C | {alt.fat}g F</span>
                      </div>
                      <button
                        onClick={() => handleApplySwap(alt)}
                        className="px-3 py-1.5 bg-[#34C759] text-white font-bold text-xs rounded-lg hover:bg-[#2FB34F]"
                      >
                        Swap
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
