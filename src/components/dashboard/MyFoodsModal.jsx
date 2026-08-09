import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { X, Utensils, Plus, Pencil, Trash2, Heart, Sparkles } from 'lucide-react';
import { fetchMyFoodsApi, createMyFoodApi, updateMyFoodApi, deleteMyFoodApi } from '../../services/api';

export const MyFoodsModal = ({ isOpen, onClose, showToast, onFoodLogged }) => {
  if (!isOpen) return null;

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingFood, setEditingFood] = useState(null); // null = list/add mode
  const [showAddForm, setShowAddForm] = useState(false);

  const [form, setForm] = useState({
    food_name: '',
    serving_size: '1 bowl',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    notes: '',
  });

  const [saving, setSaving] = useState(false);

  const loadMyFoods = async () => {
    setLoading(true);
    const res = await fetchMyFoodsApi();
    if (res && res.success) {
      setFoods(res.foods || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadMyFoods();
  }, []);

  const handleOpenAdd = () => {
    setEditingFood(null);
    setForm({
      food_name: '',
      serving_size: '1 bowl',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: '',
      notes: '',
    });
    setShowAddForm(true);
  };

  const handleOpenEdit = (food) => {
    setEditingFood(food);
    setForm({
      food_name: food.food_name,
      serving_size: food.serving_size || '1 bowl',
      calories: food.calories || '',
      protein: food.protein || '',
      carbs: food.carbs || '',
      fat: food.fat || '',
      fiber: food.fiber || '',
      notes: food.notes || '',
    });
    setShowAddForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.food_name.trim()) {
      if (showToast) showToast('Food name is required.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      food_name: form.food_name.trim(),
      serving_size: form.serving_size || '1 serving',
      calories: Math.max(0, Number(form.calories) || 0),
      protein: Math.max(0, Number(form.protein) || 0),
      carbs: Math.max(0, Number(form.carbs) || 0),
      fat: Math.max(0, Number(form.fat) || 0),
      fiber: Math.max(0, Number(form.fiber) || 0),
      notes: form.notes || '',
    };

    let res;
    if (editingFood) {
      res = await updateMyFoodApi(editingFood.id, payload);
    } else {
      res = await createMyFoodApi(payload);
    }

    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast(editingFood ? 'Home food updated!' : 'Home food added to My Foods!', 'success');
      setShowAddForm(false);
      setEditingFood(null);
      loadMyFoods();
    } else {
      if (showToast) showToast('Failed to save home food.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this custom home food?')) return;
    const res = await deleteMyFoodApi(id);
    if (res && res.success) {
      if (showToast) showToast('Home food deleted.', 'success');
      loadMyFoods();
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
          <div className="flex items-center justify-between border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-rose-500/10 text-rose-500">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                  My Custom Home Foods
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Your personal recipe library for accurate meal tracking
                </p>
              </div>
            </div>

            {!showAddForm && (
              <Button variant="primary" size="sm" onClick={handleOpenAdd} icon={Plus} className="font-bold text-xs shadow-md shadow-rose-500/20">
                Add Home Food
              </Button>
            )}
          </div>

          {/* Form View vs List View */}
          {showAddForm ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  {editingFood ? 'Edit Home Food' : 'Add New Home Food'}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Food Name *"
                  placeholder="e.g. Keerai Kootu / Amma Curry"
                  value={form.food_name}
                  onChange={(e) => setForm({ ...form, food_name: e.target.value })}
                />

                <Input
                  label="Serving Size *"
                  placeholder="e.g. 1 bowl (150g) / 1 piece"
                  value={form.serving_size}
                  onChange={(e) => setForm({ ...form, serving_size: e.target.value })}
                />

                <Input
                  label="Calories (kcal) *"
                  type="number"
                  placeholder="e.g. 250"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: e.target.value })}
                />

                <Input
                  label="Protein (g) *"
                  type="number"
                  placeholder="e.g. 10"
                  value={form.protein}
                  onChange={(e) => setForm({ ...form, protein: e.target.value })}
                />

                <Input
                  label="Carbohydrates (g) *"
                  type="number"
                  placeholder="e.g. 30"
                  value={form.carbs}
                  onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                />

                <Input
                  label="Fat (g) *"
                  type="number"
                  placeholder="e.g. 8"
                  value={form.fat}
                  onChange={(e) => setForm({ ...form, fat: e.target.value })}
                />

                <Input
                  label="Dietary Fiber (g)"
                  type="number"
                  placeholder="e.g. 5"
                  value={form.fiber}
                  onChange={(e) => setForm({ ...form, fiber: e.target.value })}
                />

                <Input
                  label="Notes (Optional)"
                  placeholder="e.g. Low oil homemade preparation"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={saving} className="font-bold mt-4 shadow-lg shadow-rose-500/25">
                {saving ? 'Saving Food...' : editingFood ? 'Save Changes' : 'Save to My Foods'}
              </Button>
            </form>
          ) : (
            <div className="space-y-3">
              {loading ? (
                <div className="animate-pulse h-32 bg-zinc-200 dark:bg-zinc-800 rounded-2xl" />
              ) : foods.length === 0 ? (
                <div className="p-8 text-center bg-[#F5F5F7] dark:bg-[#161617] rounded-2xl border border-dashed border-[#E5E5EA] dark:border-[#2C2C2E] space-y-3">
                  <Utensils className="w-8 h-8 text-zinc-400 mx-auto" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    No custom home foods added yet. Click <strong>Add Home Food</strong> to save your home recipes!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {foods.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-[#F5F5F7] dark:bg-[#161617] rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-zinc-900 dark:text-white">{item.food_name}</span>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                            {item.serving_size || '1 serving'}
                          </span>
                        </div>
                        <p className="text-zinc-500 dark:text-zinc-400">
                          🔥 <strong className="text-rose-500">{item.calories} kcal</strong> • 🥩 <strong className="text-sky-500">{item.protein}g protein</strong> • 🌾 {item.carbs}g carbs • 🥑 {item.fat}g fat
                        </p>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-rose-400 hover:text-rose-600 rounded-lg hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
