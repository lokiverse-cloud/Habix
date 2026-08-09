import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, ChefHat, Sparkles, Search, Check } from 'lucide-react';
import { searchFoodsApi, createRecipeApi } from '../../services/api';

export default function RecipeBuilderModal({ isOpen, onClose, onRecipeCreated, showToast }) {
  const [recipeName, setRecipeName] = useState('');
  const [servings, setServings] = useState(2);
  const [notes, setNotes] = useState('');
  const [ingredients, setIngredients] = useState([]);
  
  // Search ingredient state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [ingredientGrams, setIngredientGrams] = useState(100);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchFoodsApi(searchQuery);
      if (res && res.foods) {
        setSearchResults(res.foods.slice(0, 8));
      }
      setIsSearching(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleAddIngredient = () => {
    if (!selectedIngredient) return;
    const factor = Number(ingredientGrams) / 100;
    const newItem = {
      id: Date.now(),
      food_name: selectedIngredient.food_name,
      grams: Number(ingredientGrams),
      calories: Math.round(selectedIngredient.calories * factor),
      protein: Math.round(selectedIngredient.protein * factor * 10) / 10,
      carbs: Math.round(selectedIngredient.carbs * factor * 10) / 10,
      fat: Math.round(selectedIngredient.fat * factor * 10) / 10,
      fiber: Math.round((selectedIngredient.fiber || 0) * factor * 10) / 10,
    };
    setIngredients([...ingredients, newItem]);
    setSelectedIngredient(null);
    setSearchQuery('');
    setIngredientGrams(100);
  };

  const handleRemoveIngredient = (id) => {
    setIngredients(ingredients.filter((item) => item.id !== id));
  };

  // Totals
  const totalCal = ingredients.reduce((acc, curr) => acc + curr.calories, 0);
  const totalPro = ingredients.reduce((acc, curr) => acc + curr.protein, 0);
  const totalCarbs = ingredients.reduce((acc, curr) => acc + curr.carbs, 0);
  const totalFat = ingredients.reduce((acc, curr) => acc + curr.fat, 0);

  const numServings = Math.max(1, Number(servings) || 1);
  const calPerServing = Math.round(totalCal / numServings);
  const proPerServing = Math.round((totalPro / numServings) * 10) / 10;
  const carbsPerServing = Math.round((totalCarbs / numServings) * 10) / 10;
  const fatPerServing = Math.round((totalFat / numServings) * 10) / 10;

  const handleSubmitRecipe = async () => {
    if (!recipeName.trim()) {
      if (showToast) showToast('Please enter a recipe name', 'error');
      return;
    }
    if (ingredients.length === 0) {
      if (showToast) showToast('Please add at least 1 ingredient', 'error');
      return;
    }

    setLoading(true);
    const res = await createRecipeApi({
      recipe_name: recipeName.trim(),
      servings: numServings,
      ingredients,
      notes,
    });
    setLoading(false);

    if (res && res.success) {
      if (showToast) showToast('Recipe saved to My Home Food library!', 'success');
      setRecipeName('');
      setIngredients([]);
      setNotes('');
      if (onRecipeCreated) onRecipeCreated();
      onClose();
    } else {
      if (showToast) showToast('Failed to save recipe', 'error');
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[20px] shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-6 text-zinc-900 dark:text-white"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#34C759]/10 text-[#34C759]">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">Create My Home Food Recipe</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Calculate exact macros from homemade ingredients</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Recipe Name & Servings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Recipe Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Chicken Biryani / Amma's Sambar"
                  value={recipeName}
                  onChange={(e) => setRecipeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-[#34C759] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Servings *</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs focus:ring-2 focus:ring-[#34C759] outline-none"
                />
              </div>
            </div>

            {/* Add Ingredients Section */}
            <div className="space-y-2 bg-[#F5F5F7] dark:bg-[#161617] p-4 rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
              <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block">Add Ingredients</span>
              
              <div className="relative">
                <div className="flex items-center gap-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl px-3 py-2">
                  <Search className="w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search ingredient (e.g. Rice, Chicken, Oil, Onion)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs bg-transparent outline-none"
                  />
                </div>

                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl max-h-48 overflow-y-auto p-1">
                    {searchResults.map((food) => (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => {
                          setSelectedIngredient(food);
                          setSearchQuery(food.food_name);
                          setSearchResults([]);
                        }}
                        className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-[#34C759]/10 flex items-center justify-between"
                      >
                        <span className="font-bold">{food.food_name}</span>
                        <span className="text-[10px] text-zinc-500">{food.calories} kcal / 100g</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedIngredient && (
                <div className="flex items-center gap-2 pt-2">
                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-500">{selectedIngredient.food_name} (Gram Weight)</span>
                    <input
                      type="number"
                      placeholder="Grams (e.g. 300)"
                      value={ingredientGrams}
                      onChange={(e) => setIngredientGrams(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs"
                    />
                  </div>
                  <button
                    onClick={handleAddIngredient}
                    className="mt-4 px-3 py-1.5 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl flex items-center gap-1 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              )}
            </div>

            {/* Added Ingredients Table */}
            {ingredients.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Added Ingredients ({ingredients.length})</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {ingredients.map((ing) => (
                    <div key={ing.id} className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-2.5 rounded-xl text-xs border border-zinc-100 dark:border-zinc-800">
                      <div>
                        <span className="font-bold block">{ing.food_name} ({ing.grams}g)</span>
                        <span className="text-[10px] text-zinc-500">{ing.calories} kcal | {ing.protein}g P | {ing.carbs}g C | {ing.fat}g F</span>
                      </div>
                      <button onClick={() => handleRemoveIngredient(ing.id)} className="text-rose-500 p-1 hover:bg-rose-500/10 rounded-lg">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Per-Serving Macro Summary Box */}
            <div className="bg-[#34C759]/10 border border-[#34C759]/30 p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#34C759]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Nutrition Per Serving ({numServings} total servings)
                </span>
                <span>{calPerServing} kcal</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                <div className="bg-white/50 dark:bg-black/30 p-2 rounded-lg">
                  <span className="text-[10px] text-zinc-500 font-bold block">Protein</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{proPerServing}g</span>
                </div>
                <div className="bg-white/50 dark:bg-black/30 p-2 rounded-lg">
                  <span className="text-[10px] text-zinc-500 font-bold block">Carbs</span>
                  <span className="font-extrabold text-cyan-600 dark:text-cyan-400">{carbsPerServing}g</span>
                </div>
                <div className="bg-white/50 dark:bg-black/30 p-2 rounded-lg">
                  <span className="text-[10px] text-zinc-500 font-bold block">Fat</span>
                  <span className="font-extrabold text-purple-600 dark:text-purple-400">{fatPerServing}g</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold text-xs rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitRecipe}
              disabled={loading}
              className="px-4 py-2 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl shadow-md shadow-[#34C759]/25 flex items-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Recipe to My Foods'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
