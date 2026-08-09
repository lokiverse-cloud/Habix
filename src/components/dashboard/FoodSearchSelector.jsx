import React, { useState, useEffect } from 'react';
import { Search, Plus, Sparkles, Check, Heart, Utensils } from 'lucide-react';
import { searchFoodsApi } from '../../services/api';
import { Button } from '../common/Button';
import { MyFoodsModal } from './MyFoodsModal';

export const FoodSearchSelector = ({ onSelectFood, showToast }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isMyFoodsModalOpen, setIsMyFoodsModalOpen] = useState(false);

  const handleSearch = async (searchTerm) => {
    setLoading(true);
    const res = await searchFoodsApi(searchTerm);
    if (res && res.success) {
      setResults(res.foods || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    handleSearch('');
  }, []);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    handleSearch(val);
  };

  const handleChooseFood = (food) => {
    setSelectedFood(food);
    setQuantity(1);
  };

  const handleAddMealItem = () => {
    if (!selectedFood) return;
    const qty = Math.max(0.25, Number(quantity) || 1);

    const calculated = {
      food_name: selectedFood.food_name,
      local_name: selectedFood.local_name,
      serving_size: selectedFood.serving_size,
      quantity: qty,
      calories: Math.round(selectedFood.calories * qty),
      protein: Math.round(selectedFood.protein * qty * 10) / 10,
      carbs: Math.round(selectedFood.carbs * qty * 10) / 10,
      fat: Math.round(selectedFood.fat * qty * 10) / 10,
      fiber: Math.round(selectedFood.fiber * qty * 10) / 10,
    };

    onSelectFood(calculated);
    setSelectedFood(null);
    setQuantity(1);
    setQuery('');
  };

  return (
    <div className="w-full space-y-4 bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
      <MyFoodsModal
        isOpen={isMyFoodsModalOpen}
        onClose={() => setIsMyFoodsModalOpen(false)}
        showToast={showToast}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-zinc-900 dark:text-white">
          <Utensils className="w-4 h-4 text-emerald-500" />
          <span>Tamil Nadu & Home Food Library</span>
        </div>

        <button
          type="button"
          onClick={() => setIsMyFoodsModalOpen(true)}
          className="text-xs font-extrabold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 transition-all cursor-pointer"
        >
          <Heart className="w-3.5 h-3.5" />
          <span>My Home Foods</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
        <input
          type="text"
          placeholder="Search Tamil Nadu foods (Idli, Dosa, Sambar, Kulambu) or Home Foods..."
          value={query}
          onChange={handleQueryChange}
          className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white dark:bg-[#202023] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#34C759]"
        />
      </div>

      {/* Selected Food Quantity Multiplier Preview */}
      {selectedFood && (
        <div className="p-3 bg-[#34C759]/10 border border-[#34C759]/30 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-extrabold text-xs text-zinc-900 dark:text-white flex items-center gap-1.5">
                <span>{selectedFood.food_name}</span>
                {selectedFood.local_name && (
                  <span className="text-[10px] text-[#34C759] font-bold">({selectedFood.local_name})</span>
                )}
              </p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Base: {selectedFood.serving_size}</p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400">Qty:</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="10"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-14 p-1 text-xs text-center font-bold rounded-lg bg-white dark:bg-[#18181B] border border-[#34C759]/40 text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          {/* Calculated Totals */}
          <div className="grid grid-cols-4 gap-2 text-center text-[10px] pt-1 border-t border-[#34C759]/20">
            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block">Calories</span>
              <strong className="text-rose-500">{Math.round(selectedFood.calories * quantity)} kcal</strong>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block">Protein</span>
              <strong className="text-sky-500">{Math.round(selectedFood.protein * quantity * 10) / 10}g</strong>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block">Carbs</span>
              <strong className="text-amber-500">{Math.round(selectedFood.carbs * quantity * 10) / 10}g</strong>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400 block">Fat</span>
              <strong className="text-emerald-500">{Math.round(selectedFood.fat * quantity * 10) / 10}g</strong>
            </div>
          </div>

          <Button variant="primary" size="sm" fullWidth onClick={handleAddMealItem} className="font-bold text-xs">
            Add {quantity} × {selectedFood.food_name} to Meal Log
          </Button>
        </div>
      )}

      {/* Search Results Dropdown List */}
      <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
        {loading ? (
          <p className="text-[11px] text-zinc-400 text-center py-2">Searching food library...</p>
        ) : results.length === 0 ? (
          <p className="text-[11px] text-zinc-400 text-center py-2">No matching foods found.</p>
        ) : (
          results.map((f) => (
            <button
              type="button"
              key={f.id}
              onClick={() => handleChooseFood(f)}
              className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer text-xs ${
                selectedFood?.id === f.id
                  ? 'border-[#34C759] bg-[#34C759]/10 text-zinc-900 dark:text-white'
                  : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-white dark:bg-[#18181B] hover:border-zinc-400'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-zinc-900 dark:text-white">{f.food_name}</span>
                  {f.local_name && <span className="text-[10px] text-zinc-400">({f.local_name})</span>}
                  {f.is_custom ? (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500">
                      My Food
                    </span>
                  ) : (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-[#34C759]/10 text-[#34C759]">
                      TN Food
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-400">
                  {f.serving_size} • {f.calories} kcal • {f.protein}g protein
                </p>
              </div>

              <span className="text-zinc-400 text-xs font-bold">+ Select</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
