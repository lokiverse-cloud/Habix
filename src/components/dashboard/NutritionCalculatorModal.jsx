import React, { useState, useEffect } from 'react';
import { Calculator, Utensils, Plus, Trash2, X, Flame, Scale, Sparkles, AlertCircle, CheckCircle2, ChefHat, Heart, ThumbsDown } from 'lucide-react';
import { calculateNutritionApi, fetchDailyNutritionSummaryApi, logMealApi, deleteMealApi, saveFoodPreferenceApi } from '../../services/api';
import RecipeBuilderModal from './RecipeBuilderModal';

export const NutritionCalculatorModal = ({ isOpen, onClose, showToast, onFoodLogged }) => {
  const [foodQuery, setFoodQuery] = useState('');
  const [quantity, setQuantity] = useState('150');
  const [unit, setUnit] = useState('g');
  const [naturalQuery, setNaturalQuery] = useState('');
  const [activeTab, setActiveTab] = useState('natural'); // 'natural' or 'manual'
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);

  const [calculationData, setCalculationData] = useState(null); // { items: [], unparsed: [], combinedTotals: {} }
  const [loading, setLoading] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [dailySummary, setDailySummary] = useState({ totals: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }, logs: [] });
  const [likedFoods, setLikedFoods] = useState(new Set());
  const [dislikedFoods, setDislikedFoods] = useState(new Set());

  const handleTogglePreference = async (foodName, prefType) => {
    const isCurrentlySet = prefType === 'like' ? likedFoods.has(foodName) : dislikedFoods.has(foodName);
    const newPref = isCurrentlySet ? 'neutral' : prefType;

    const res = await saveFoodPreferenceApi(foodName, newPref);
    if (res && res.success) {
      if (newPref === 'like') {
        setLikedFoods(new Set([...likedFoods, foodName]));
        setDislikedFoods(new Set([...dislikedFoods].filter((f) => f !== foodName)));
        if (showToast) showToast(`Added ❤️ ${foodName} to food likes!`, 'success');
      } else if (newPref === 'dislike') {
        setDislikedFoods(new Set([...dislikedFoods, foodName]));
        setLikedFoods(new Set([...likedFoods].filter((f) => f !== foodName)));
        if (showToast) showToast(`Added 👎 ${foodName} to food dislikes!`, 'info');
      } else {
        setLikedFoods(new Set([...likedFoods].filter((f) => f !== foodName)));
        setDislikedFoods(new Set([...dislikedFoods].filter((f) => f !== foodName)));
      }
    }
  };

  const loadTodaySummary = async () => {
    const res = await fetchDailyNutritionSummaryApi();
    if (res && res.success) {
      setDailySummary({
        totals: res.totals || { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
        logs: res.logs || [],
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadTodaySummary();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCalculate = async () => {
    setLoading(true);
    let payload = {};
    if (activeTab === 'natural' && naturalQuery.trim()) {
      payload = { naturalQuery: naturalQuery.trim() };
    } else if (foodQuery.trim()) {
      const q = Number(quantity);
      if (isNaN(q) || q <= 0 || q > 10000) {
        setLoading(false);
        if (showToast) showToast('Please enter a valid positive quantity (max 10,000).', 'error');
        return;
      }
      payload = { foodName: foodQuery.trim(), quantity: q, unit };
    } else {
      setLoading(false);
      return;
    }

    const res = await calculateNutritionApi(payload);
    setLoading(false);

    if (res && res.success) {
      if (res.mode === 'natural' && res.results && res.results.length > 0) {
        setCalculationData({
          items: res.results,
          unparsed: res.unparsed || [],
          combinedTotals: res.combinedTotals || null,
        });
      } else if (res.result) {
        setCalculationData({
          items: [res.result],
          unparsed: [],
          combinedTotals: {
            calories: res.result.calories,
            protein: res.result.protein,
            carbs: res.result.carbs,
            fat: res.result.fat,
            fiber: res.result.fiber,
          },
        });
      }
      if (showToast) showToast('Nutrition calculated successfully!');
    } else {
      if (showToast) showToast(res?.error || 'Food not found. Try searching for rice, eggs, chicken, chapathi, or oats.', 'error');
    }
  };

  const handleAddToLog = async () => {
    if (!calculationData || !calculationData.items || calculationData.items.length === 0 || loading || isAdded) return;
    setLoading(true);

    let loggedCount = 0;
    for (const item of calculationData.items) {
      const payload = {
        food_name: `${item.enteredQuantity} ${item.enteredUnit} ${item.foodName}`,
        meal_type: 'snack',
        serving_size: `${item.enteredQuantity} ${item.enteredUnit}`,
        calories: item.calories,
        protein_g: item.protein,
        carbs_g: item.carbs,
        fat_g: item.fat,
        fiber_g: item.fiber,
      };
      const res = await logMealApi(payload);
      if (res && res.success) loggedCount++;
    }
    setLoading(false);

    if (loggedCount > 0) {
      setIsAdded(true);
      if (showToast) showToast(`Added ${loggedCount} food item(s) to today's food log! 🎉`);
      setTimeout(() => {
        setCalculationData(null);
        setNaturalQuery('');
        setFoodQuery('');
        setIsAdded(false);
        loadTodaySummary();
        if (onFoodLogged) onFoodLogged();
      }, 1200);
    }
  };

  const handleDeleteLog = async (logId) => {
    const res = await deleteMealApi(logId);
    if (res && res.success) {
      if (showToast) showToast('Food entry deleted');
      loadTodaySummary();
      if (onFoodLogged) onFoodLogged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1C1C1E] rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Nutrition Calculator & Food Logger</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Calculate & log single or multi-food inputs</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Tab Selector & Recipe Builder Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-1 bg-zinc-100 dark:bg-zinc-800/60 rounded-xl">
            <div className="flex-1 flex gap-1">
              <button
                onClick={() => setActiveTab('natural')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'natural'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Natural Multi-Food Query (e.g. 150g rice, 3 boiled eggs)
              </button>
              <button
                onClick={() => setActiveTab('manual')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'manual'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                Manual Single Input
              </button>
            </div>

            <button
              onClick={() => setIsRecipeModalOpen(true)}
              className="px-3 py-1.5 bg-[#34C759]/15 hover:bg-[#34C759]/25 text-[#34C759] font-bold text-xs rounded-lg transition-all flex items-center gap-1.5"
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>+ Create My Home Recipe</span>
            </button>
          </div>

          <RecipeBuilderModal
            isOpen={isRecipeModalOpen}
            onClose={() => setIsRecipeModalOpen(false)}
            onRecipeCreated={() => {
              loadTodaySummary();
              if (onFoodLogged) onFoodLogged();
            }}
            showToast={showToast}
          />

          {/* Search Inputs */}
          {activeTab === 'natural' ? (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Enter Food & Portion Items</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={naturalQuery}
                  onChange={(e) => setNaturalQuery(e.target.value)}
                  placeholder="e.g. 100g oats, 3 boiled eggs or 150g rice + 2 eggs"
                  className="flex-1 px-4 py-2.5 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-zinc-900 dark:text-white"
                  onKeyDown={(e) => e.key === 'Enter' && handleCalculate()}
                />
                <button
                  onClick={handleCalculate}
                  disabled={loading || !naturalQuery.trim()}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{loading ? 'Calculating...' : 'Calculate'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1 space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Food Name</label>
                <input
                  type="text"
                  value={foodQuery}
                  onChange={(e) => setFoodQuery(e.target.value)}
                  placeholder="e.g. rice, chicken, oats"
                  className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 text-zinc-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 text-zinc-900 dark:text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Unit</label>
                <div className="flex gap-2">
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:border-emerald-500 text-zinc-900 dark:text-white"
                  >
                    <option value="g">grams (g)</option>
                    <option value="ml">ml</option>
                    <option value="piece">piece / egg</option>
                    <option value="chapathi">chapathi</option>
                    <option value="kg">kg</option>
                  </select>
                  <button
                    onClick={handleCalculate}
                    disabled={loading || !foodQuery.trim()}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-all cursor-pointer"
                  >
                    {loading ? 'Calculating...' : 'Calculate'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick Multi-Food Examples */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
            <span className="font-semibold">Multi-Food Try:</span>
            {[
              '100g oats, 3 boiled eggs',
              '150g rice + 2 eggs',
              '200g chicken breast, 2 chapathi',
              '100g oats and 250ml milk',
            ].map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setActiveTab('natural');
                  setNaturalQuery(ex);
                }}
                className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500/10 hover:text-emerald-500 dark:hover:text-emerald-400 rounded-full transition-all text-[11px] cursor-pointer font-medium"
              >
                {ex}
              </button>
            ))}
          </div>

          {/* Unparsed Food Alert */}
          {calculationData && calculationData.unparsed && calculationData.unparsed.length > 0 && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>
                Could not identify: <strong>"{calculationData.unparsed.join(', ')}"</strong>. Please check spelling or specify portion size.
              </span>
            </div>
          )}

          {/* Calculation Result Cards & Multi-Food Combined Section */}
          {calculationData && calculationData.items && calculationData.items.length > 0 && (
            <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-4 animate-in fade-in">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                <span>Calculated Food Items ({calculationData.items.length})</span>
                {calculationData.combinedTotals && (
                  <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-300">
                    Total: {calculationData.combinedTotals.calories} kcal
                  </span>
                )}
              </div>

              {/* Individual Food Cards */}
              <div className="space-y-2">
                {calculationData.items.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white/90 dark:bg-zinc-900/90 rounded-xl border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <span>{item.enteredQuantity} {item.enteredUnit} {item.foodName}</span>
                        {item.state && (
                          <span className="text-[9px] uppercase px-1.5 py-0.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full font-bold">
                            {item.state}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        P: {item.protein}g | C: {item.carbs}g | F: {item.fat}g | Fiber: {item.fiber}g
                      </div>
                    </div>
                    <div className="font-black text-sm text-emerald-600 dark:text-emerald-400">
                      {item.calories} kcal
                    </div>
                  </div>
                ))}
              </div>

              {/* Combined Totals Card */}
              {calculationData.combinedTotals && (
                <div className="p-3 bg-emerald-500/20 dark:bg-emerald-950/40 rounded-xl border border-emerald-500/30 text-center space-y-2">
                  <div className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                    Combined Total Nutrition
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Calories</div>
                      <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">{calculationData.combinedTotals.calories} kcal</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Protein</div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">{calculationData.combinedTotals.protein} g</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Carbs</div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">{calculationData.combinedTotals.carbs} g</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Fat</div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">{calculationData.combinedTotals.fat} g</div>
                    </div>
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 uppercase">Fiber</div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">{calculationData.combinedTotals.fiber} g</div>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleAddToLog}
                disabled={loading || isAdded}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAdded ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {loading
                    ? 'Adding...'
                    : isAdded
                    ? "Added to today's food log ✓"
                    : `Add ${calculationData.items.length > 1 ? `All ${calculationData.items.length} Items` : 'Item'} to Today's Food Log`}
                </span>
              </button>
            </div>
          )}

          {/* Today's Daily Totals Section */}
          <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>Today's Daily Nutrition Summary</span>
            </h3>

            <div className="grid grid-cols-5 gap-2">
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/60 dark:border-zinc-800 text-center">
                <div className="text-[10px] font-bold text-zinc-400 uppercase">Calories</div>
                <div className="text-sm font-extrabold text-orange-500">{dailySummary.totals.calories} kcal</div>
              </div>
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/60 dark:border-zinc-800 text-center">
                <div className="text-[10px] font-bold text-zinc-400 uppercase">Protein</div>
                <div className="text-sm font-extrabold text-emerald-500">{dailySummary.totals.protein} g</div>
              </div>
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/60 dark:border-zinc-800 text-center">
                <div className="text-[10px] font-bold text-zinc-400 uppercase">Carbs</div>
                <div className="text-sm font-extrabold text-blue-500">{dailySummary.totals.carbs} g</div>
              </div>
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/60 dark:border-zinc-800 text-center">
                <div className="text-[10px] font-bold text-zinc-400 uppercase">Fat</div>
                <div className="text-sm font-extrabold text-amber-500">{dailySummary.totals.fat} g</div>
              </div>
              <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/60 dark:border-zinc-800 text-center">
                <div className="text-[10px] font-bold text-zinc-400 uppercase">Fiber</div>
                <div className="text-sm font-extrabold text-teal-500">{dailySummary.totals.fiber} g</div>
              </div>
            </div>

            {/* Logged Foods List */}
            <div className="space-y-1.5 pt-2">
              <div className="text-xs font-semibold text-zinc-500">Today's Logged Foods ({dailySummary.logs.length})</div>
              {dailySummary.logs.length === 0 ? (
                <div className="text-xs text-zinc-400 italic p-3 text-center bg-zinc-50 dark:bg-zinc-900/50 rounded-xl">
                  No foods logged yet today. Calculate & add your first meal above!
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {dailySummary.logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-200/40 dark:border-zinc-800/80 text-xs"
                    >
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-white">{log.food_name}</div>
                        <div className="text-[10px] text-zinc-400">
                          {log.calories} kcal | P: {log.protein_g || log.protein || 0}g | C: {log.carbs_g || log.carbs || 0}g | F: {log.fat_g || log.fat || 0}g
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-1 text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                        title="Delete food entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
