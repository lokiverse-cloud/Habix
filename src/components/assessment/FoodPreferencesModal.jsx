import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { X, Sparkles, Heart, ThumbsDown, Ban, Pizza, Utensils, Home, ChefHat } from 'lucide-react';
import {
  fetchPersonalizationProfileApi,
  saveLifestyleProfileApi,
  saveFoodRatingApi,
  searchFoodsApi,
} from '../../services/api';

export const FOOD_SOURCE_OPTIONS = [
  { key: 'self_cooking', label: '🍳 I cook my own food' },
  { key: 'family_home', label: '🏠 Family / home-cooked food' },
  { key: 'hostel_mess', label: '🏫 Hostel / mess food' },
  { key: 'outside_food', label: '🍽️ I mostly buy food outside' },
  { key: 'mixed', label: '🔄 Mix of home and outside food' },
];

export const COOKING_ACCESS_OPTIONS = [
  { key: 'regular', label: 'I cook regularly' },
  { key: 'simple_meals', label: 'I can cook simple meals' },
  { key: 'limited', label: 'I have limited cooking access' },
  { key: 'cannot_cook', label: 'I cannot cook' },
];

export const OUTSIDE_FREQUENCY_OPTIONS = [
  { key: 'rarely', label: 'Rarely' },
  { key: '1_2_weekly', label: '1–2 times/week' },
  { key: '3_4_weekly', label: '3–4 times/week' },
  { key: 'almost_everyday', label: 'Almost every day' },
];

export const POPULAR_TREAT_FOODS = [
  'Pizza',
  'Biryani',
  'Parotta',
  'Burger',
  'Fried Chicken / KFC',
  'Sweets / Halwa',
  'Ice Cream',
  'Chips & Snacks',
];

export const FoodPreferencesModal = ({ isOpen, onClose, showToast, onSaved }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('lifestyle'); // 'lifestyle' | 'ratings' | 'treats'
  const [foodSource, setFoodSource] = useState('mixed');
  const [cookingAccess, setCookingAccess] = useState('simple_meals');
  const [outsideFoodFrequency, setOutsideFoodFrequency] = useState('1_2_weekly');

  const [ratingsMap, setRatingsMap] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    const res = await fetchPersonalizationProfileApi();
    if (res && res.success && res.profile) {
      setFoodSource(res.profile.foodSource || 'mixed');
      setCookingAccess(res.profile.cookingAccess || 'simple_meals');
      setOutsideFoodFrequency(res.profile.outsideFoodFrequency || '1_2_weekly');

      const map = {};
      (res.profile.ratings || []).forEach((r) => {
        map[r.food_name] = r.rating;
      });
      setRatingsMap(map);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSearchFoods = async (q) => {
    setSearchQuery(q);
    const res = await searchFoodsApi(q);
    if (res && res.success) {
      setSearchResults(res.foods || []);
    }
  };

  const handleSetRating = async (foodName, rating) => {
    setRatingsMap((prev) => ({ ...prev, [foodName]: rating }));
    const res = await saveFoodRatingApi(foodName, rating);
    if (res && res.success && showToast) {
      showToast(`Saved preference for ${foodName}`, 'success');
    }
  };

  const handleSaveLifestyle = async () => {
    setSaving(true);
    const res = await saveLifestyleProfileApi({ foodSource, cookingAccess, outsideFoodFrequency });
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Lifestyle & food preferences saved!', 'success');
      if (onSaved) onSaved();
      onClose();
    } else {
      if (showToast) showToast('Failed to save preferences.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-2xl bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 sm:p-8 shadow-2xl relative text-zinc-900 dark:text-white space-y-6 max-h-[90vh] overflow-y-auto"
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
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Lifestyle & Food Preferences
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Personalize Habix to your cooking access, food likes/dislikes & exclusions
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-2 text-xs font-extrabold">
            <button
              onClick={() => setActiveTab('lifestyle')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'lifestyle'
                  ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              🍳 Food Source & Cooking
            </button>

            <button
              onClick={() => {
                setActiveTab('ratings');
                handleSearchFoods('');
              }}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'ratings'
                  ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              ❤️ Likes & Exclusions
            </button>

            <button
              onClick={() => setActiveTab('treats')}
              className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'treats'
                  ? 'bg-[#34C759] text-white shadow-md shadow-[#34C759]/20'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              🍕 Flexible Treat Foods
            </button>
          </div>

          {/* TAB 1: LIFESTYLE & COOKING ACCESS */}
          {activeTab === 'lifestyle' && (
            <div className="space-y-5">
              {/* Question 1: Food Source */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase text-zinc-500 dark:text-zinc-400">
                  How do you usually get your food?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {FOOD_SOURCE_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.key}
                      onClick={() => setFoodSource(opt.key)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        foodSource === opt.key
                          ? 'border-[#34C759] bg-[#34C759]/10 text-zinc-900 dark:text-white ring-2 ring-[#34C759]/20'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 2: Cooking Access */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase text-zinc-500 dark:text-zinc-400">
                  How much can you cook?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COOKING_ACCESS_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.key}
                      onClick={() => setCookingAccess(opt.key)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        cookingAccess === opt.key
                          ? 'border-sky-500 bg-sky-500/10 text-zinc-900 dark:text-white ring-2 ring-sky-500/20'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question 3: Outside Food Frequency */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase text-zinc-500 dark:text-zinc-400">
                  How often do you eat outside?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {OUTSIDE_FREQUENCY_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.key}
                      onClick={() => setOutsideFoodFrequency(opt.key)}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                        outsideFoodFrequency === opt.key
                          ? 'border-amber-500 bg-amber-500/10 text-zinc-900 dark:text-white ring-2 ring-amber-500/20'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-600 dark:text-zinc-400 hover:border-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleSaveLifestyle}
                disabled={saving}
                className="font-bold mt-4 shadow-lg shadow-[#34C759]/25"
              >
                {saving ? 'Saving Profile...' : 'Save Lifestyle Profile'}
              </Button>
            </div>
          )}

          {/* TAB 2: LIKES, DISLIKES & NEVER SUGGEST */}
          {activeTab === 'ratings' && (
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Search food to set preference (e.g. Idli, Oats, Chicken, Avocado)..."
                value={searchQuery}
                onChange={(e) => handleSearchFoods(e.target.value)}
                className="w-full p-3 text-xs rounded-xl bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#34C759]"
              />

              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {searchResults.map((food) => {
                  const currentRating = ratingsMap[food.food_name] || 'neutral';
                  return (
                    <div
                      key={food.id}
                      className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-zinc-900 dark:text-white">{food.food_name}</p>
                        <p className="text-[10px] text-zinc-400">{food.category} • {food.serving_size}</p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSetRating(food.food_name, 'love')}
                          title="Love ❤️"
                          className={`p-1.5 rounded-lg text-xs transition-all ${
                            currentRating === 'love' ? 'bg-rose-500 text-white font-bold' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          ❤️
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetRating(food.food_name, 'like')}
                          title="Like 👍"
                          className={`p-1.5 rounded-lg text-xs transition-all ${
                            currentRating === 'like' ? 'bg-emerald-500 text-white font-bold' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          👍
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetRating(food.food_name, 'dislike')}
                          title="Dislike 👎"
                          className={`p-1.5 rounded-lg text-xs transition-all ${
                            currentRating === 'dislike' ? 'bg-amber-500 text-white font-bold' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          👎
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetRating(food.food_name, 'never_suggest')}
                          title="Never Suggest 🚫"
                          className={`p-1.5 rounded-lg text-xs transition-all ${
                            currentRating === 'never_suggest' ? 'bg-red-600 text-white font-bold' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          🚫 Exclude
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: FLEXIBLE TREAT FOODS */}
          {activeTab === 'treats' && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Select foods you enjoy occasionally. Habix classifies these as <strong>Occasional / Flexible Foods</strong> for sustainable health without restrictive punishment.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {POPULAR_TREAT_FOODS.map((tf) => {
                  const isTreat = ratingsMap[tf] === 'treat';
                  return (
                    <button
                      type="button"
                      key={tf}
                      onClick={() => handleSetRating(tf, isTreat ? 'neutral' : 'treat')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-left flex items-center justify-between ${
                        isTreat
                          ? 'border-purple-500 bg-purple-500/10 text-purple-500 ring-2 ring-purple-500/20'
                          : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <span>🍕 {tf}</span>
                      {isTreat && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
