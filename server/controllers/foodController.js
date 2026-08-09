import { executeQuery } from '../database/db.js';
import { TAMIL_NADU_FOOD_LIBRARY } from '../utils/foodDatabase.js';

const safeNum = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return isNaN(num) || num < 0 ? fallback : num;
};

// Helper for parsing portion inputs (e.g. "150g rice", "2 idli", "3 eggs", "1 cup curd")
export const parsePortionQuery = (rawQuery) => {
  if (!rawQuery) return { cleanQuery: '', multiplier: 1, parsedQuantity: null, parsedUnit: '' };

  let str = rawQuery.trim().toLowerCase();

  const matchGrams = str.match(/^(\d+(?:\.\d+)?)\s*(g|gram|grams|ml)\s+(.+)$/);
  if (matchGrams) {
    const qty = parseFloat(matchGrams[1]);
    const unit = matchGrams[2];
    let itemQuery = matchGrams[3].trim();
    if (itemQuery.endsWith('s') && !itemQuery.endsWith('ss')) itemQuery = itemQuery.slice(0, -1);
    return { cleanQuery: itemQuery, multiplier: qty / 100, parsedQuantity: qty, parsedUnit: unit };
  }

  const matchPieces = str.match(/^(\d+)\s+(.+)$/);
  if (matchPieces) {
    const qty = parseInt(matchPieces[1], 10);
    let itemQuery = matchPieces[2].trim();
    if (itemQuery.endsWith('s') && !itemQuery.endsWith('ss')) itemQuery = itemQuery.slice(0, -1);
    return { cleanQuery: itemQuery, multiplier: qty, parsedQuantity: qty, parsedUnit: 'piece' };
  }

  if (str.endsWith('s') && !str.endsWith('ss') && !str.includes(' ')) str = str.slice(0, -1);
  return { cleanQuery: str, multiplier: 1, parsedQuantity: null, parsedUnit: '' };
};

// 1. GET /api/foods/search?q=query
export const searchFoods = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rawQuery = (req.query.q || '').trim();
    const { cleanQuery, multiplier, parsedQuantity, parsedUnit } = parsePortionQuery(rawQuery);

    // 1. Fetch user's custom home foods & recipes
    const userFoodsRaw = await executeQuery('SELECT * FROM user_foods WHERE user_id = ?', [userId]).catch(() => []);
    const userFoods = (Array.isArray(userFoodsRaw[0]) ? userFoodsRaw[0] : userFoodsRaw).map((f) => ({
      id: `custom_${f.id}`,
      originalId: f.id,
      food_name: f.food_name,
      local_name: f.local_name || 'Home Recipe',
      category: f.is_recipe ? 'My Home Recipe' : 'My Custom Food',
      serving_size: f.serving_size || '1 serving',
      calories: safeNum(f.calories),
      protein: safeNum(f.protein),
      carbs: safeNum(f.carbs),
      fat: safeNum(f.fat),
      fiber: safeNum(f.fiber),
      is_custom: true,
      is_recipe: Boolean(f.is_recipe),
      ingredients_json: f.ingredients_json || null,
      source_label: 'User-entered nutrition',
      notes: f.notes || '',
    }));

    // 2. Fetch user's explicit likes and dislikes
    const prefsRaw = await executeQuery('SELECT food_name, preference FROM user_food_preferences WHERE user_id = ?', [userId]).catch(() => []);
    const prefsList = Array.isArray(prefsRaw[0]) ? prefsRaw[0] : (Array.isArray(prefsRaw) ? prefsRaw : []);
    const prefMap = {};
    prefsList.forEach((p) => {
      prefMap[p.food_name.toLowerCase()] = p.preference;
    });

    // Combine built-in Tamil Nadu library + user's custom foods
    const allFoods = [
      ...userFoods,
      ...TAMIL_NADU_FOOD_LIBRARY.map((item) => ({
        ...item,
        source_label: 'Habix Verified Database',
        user_preference: prefMap[item.food_name.toLowerCase()] || 'neutral',
      })),
    ];

    if (!cleanQuery) {
      return res.json({ success: true, count: allFoods.length, foods: allFoods.slice(0, 25) });
    }

    let filtered = allFoods.filter((f) => {
      const nameStr = (f.food_name || '').toLowerCase();
      const localStr = (f.local_name || '').toLowerCase();
      const catStr = (f.category || '').toLowerCase();
      const fullItemStr = `${nameStr} ${localStr} ${catStr}`;

      const queryTokens = cleanQuery.toLowerCase().split(/\s+/).filter(Boolean);
      const allTokensMatch = queryTokens.every((token) => fullItemStr.includes(token));
      const directMatch = nameStr.includes(cleanQuery) || localStr.includes(cleanQuery) || catStr.includes(cleanQuery);

      return directMatch || allTokensMatch;
    });

    filtered.sort((a, b) => {
      const nameA = (a.food_name || '').toLowerCase();
      const nameB = (b.food_name || '').toLowerCase();
      const exactA = nameA === cleanQuery ? -100 : 0;
      const exactB = nameB === cleanQuery ? -100 : 0;
      const startsA = nameA.startsWith(cleanQuery) ? -50 : 0;
      const startsB = nameB.startsWith(cleanQuery) ? -50 : 0;
      return (exactA + startsA + nameA.length) - (exactB + startsB + nameB.length);
    });

    if (multiplier !== 1 && filtered.length > 0) {
      filtered = filtered.map((item) => {
        let factor = multiplier;
        if (item.serving_size?.includes('1 piece') && parsedUnit === 'piece') {
          factor = parsedQuantity;
        }
        return {
          ...item,
          calculated_portion: `${parsedQuantity} ${parsedUnit || 'g/pieces'}`,
          calories: Math.round(item.calories * factor),
          protein: Math.round(item.protein * factor * 10) / 10,
          carbs: Math.round(item.carbs * factor * 10) / 10,
          fat: Math.round(item.fat * factor * 10) / 10,
          fiber: Math.round(item.fiber * factor * 10) / 10,
        };
      });
    }

    return res.json({ success: true, count: filtered.length, foods: filtered });
  } catch (error) {
    console.error('Error searching foods:', error);
    return res.status(500).json({ success: false, error: 'Failed to search foods' });
  }
};

// 2. GET /api/foods/my-foods
export const getMyFoods = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT * FROM user_foods WHERE user_id = ? ORDER BY id DESC', [userId]).catch(() => []);
    const list = Array.isArray(rows[0]) ? rows[0] : rows;
    return res.json({ success: true, foods: list });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch custom foods' });
  }
};

// 3. POST /api/foods/my-foods
export const createMyFood = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { food_name, serving_size, calories, protein, carbs, fat, fiber, notes } = req.body;

    if (!food_name || !food_name.trim()) {
      return res.status(400).json({ success: false, error: 'Food name is required' });
    }

    const numCal = safeNum(calories);
    const numPro = safeNum(protein);
    const numCarbs = safeNum(carbs);
    const numFat = safeNum(fat);
    const numFiber = safeNum(fiber);

    const result = await executeQuery(
      'INSERT INTO user_foods (user_id, food_name, serving_size, calories, protein, carbs, fat, fiber, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, food_name.trim(), serving_size || '1 serving', numCal, numPro, numCarbs, numFat, numFiber, notes || '']
    );

    const insertId = result[0]?.insertId || result.insertId || Date.now();

    return res.status(201).json({
      success: true,
      message: 'Custom food saved to your personal food library!',
      food: {
        id: insertId,
        user_id: userId,
        food_name: food_name.trim(),
        serving_size: serving_size || '1 serving',
        calories: numCal,
        protein: numPro,
        carbs: numCarbs,
        fat: numFat,
        fiber: numFiber,
        notes: notes || '',
      },
    });
  } catch (error) {
    console.error('Error creating custom food:', error);
    return res.status(500).json({ success: false, error: 'Failed to save custom food' });
  }
};

// 4. PUT /api/foods/my-foods/:id
export const updateMyFood = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    const { food_name, serving_size, calories, protein, carbs, fat, fiber, notes } = req.body;

    await executeQuery(
      'UPDATE user_foods SET food_name = ?, serving_size = ?, calories = ?, protein = ?, carbs = ?, fat = ?, fiber = ?, notes = ? WHERE id = ? AND user_id = ?',
      [
        (food_name || '').trim(),
        serving_size || '1 serving',
        safeNum(calories),
        safeNum(protein),
        safeNum(carbs),
        safeNum(fat),
        safeNum(fiber),
        notes || '',
        id,
        userId,
      ]
    );

    return res.json({ success: true, message: 'Custom food updated successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to update custom food' });
  }
};

// 5. DELETE /api/foods/my-foods/:id
export const deleteMyFood = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;

    await executeQuery('DELETE FROM user_foods WHERE id = ? AND user_id = ?', [id, userId]);

    return res.json({ success: true, message: 'Custom food deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to delete custom food' });
  }
};

// 6. POST /api/assessment/tamilnadu-pref
export const saveTamilNaduPref = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { tamilNaduPref } = req.body; // 'yes', 'no', 'mostly', 'mix'

    const chosenPref = ['yes', 'no', 'mostly', 'mix'].includes(tamilNaduPref) ? tamilNaduPref : 'yes';

    await executeQuery('UPDATE user_assessments SET tamil_nadu_pref = ? WHERE user_id = ?', [chosenPref, userId]);

    return res.json({
      success: true,
      message: 'Tamil Nadu food preference saved',
      tamilNaduPref: chosenPref,
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to save Tamil Nadu preference' });
  }
};

// 7. POST /api/nutrition/calculate - Calculate precise nutrition for query
export const calculateNutritionHandler = async (req, res) => {
  try {
    const { searchFoodDatabase, calculateFoodNutrition, parseNaturalFoodQuery, NUTRITION_DATABASE } = await import('../utils/nutritionDatabase.js');
    const { foodName, foodId, naturalQuery, quantity, unit } = req.body || {};

    if (naturalQuery) {
      const { results, unparsed } = parseNaturalFoodQuery(naturalQuery);
      let totalCal = 0;
      let totalPro = 0;
      let totalCarb = 0;
      let totalFat = 0;
      let totalFiber = 0;

      for (const item of results) {
        totalCal += item.calories;
        totalPro += item.protein;
        totalCarb += item.carbs;
        totalFat += item.fat;
        totalFiber += item.fiber;
      }

      const combinedTotals = results.length > 0 ? {
        calories: Math.round(totalCal),
        protein: Math.round(totalPro * 10) / 10,
        carbs: Math.round(totalCarb * 10) / 10,
        fat: Math.round(totalFat * 10) / 10,
        fiber: Math.round(totalFiber * 10) / 10,
      } : null;

      return res.json({
        success: true,
        mode: 'natural',
        results,
        unparsed,
        combinedTotals,
      });
    }

    let item = null;
    if (foodId) {
      item = NUTRITION_DATABASE.find((f) => f.id === foodId);
    }
    if (!item && foodName) {
      const matches = searchFoodDatabase(foodName);
      if (matches.length > 0) item = matches[0];
    }

    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Food item not found in nutrition database. Please refine your search query.',
      });
    }

    const calc = calculateFoodNutrition(item, quantity || 1, unit || item.unit);
    return res.json({ success: true, result: calc });
  } catch (err) {
    console.error('Error calculating nutrition:', err);
    return res.status(500).json({ success: false, error: 'Failed to calculate food nutrition' });
  }
};

// 8. GET /api/nutrition/today-summary - Fetch user's daily totals
export const getDailyNutritionSummaryHandler = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const today = new Date().toISOString().split('T')[0];

    const rows = await executeQuery(
      'SELECT id, food_name, meal_type, serving_size, calories, protein_g, carbs_g, fat_g, fiber_g, log_date, created_at FROM meal_logs WHERE user_id = ? AND log_date = ? ORDER BY id DESC',
      [userId, today]
    ).catch(() => []);

    const logs = Array.isArray(rows[0]) ? rows[0] : (Array.isArray(rows) ? rows : []);

    let totalCal = 0;
    let totalPro = 0;
    let totalCarb = 0;
    let totalFat = 0;
    let totalFiber = 0;

    for (const item of logs) {
      totalCal += safeNum(item.calories);
      totalPro += safeNum(item.protein_g || item.protein);
      totalCarb += safeNum(item.carbs_g || item.carbs);
      totalFat += safeNum(item.fat_g || item.fat);
      totalFiber += safeNum(item.fiber_g || item.fiber);
    }

    return res.json({
      success: true,
      today,
      totals: {
        calories: Math.round(totalCal),
        protein: Math.round(totalPro * 10) / 10,
        carbs: Math.round(totalCarb * 10) / 10,
        fat: Math.round(totalFat * 10) / 10,
        fiber: Math.round(totalFiber * 10) / 10,
      },
      logs,
    });
  } catch (err) {
    console.error('Error fetching daily nutrition summary:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch daily nutrition summary' });
  }
};

// 9. POST /api/foods/recipe - Create custom recipe ("My Home Food")
export const createRecipeFood = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { recipe_name, servings = 1, ingredients = [], notes } = req.body;

    if (!recipe_name || !recipe_name.trim()) {
      return res.status(400).json({ success: false, error: 'Recipe name is required' });
    }

    let totalCal = 0;
    let totalPro = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;

    ingredients.forEach((ing) => {
      totalCal += safeNum(ing.calories);
      totalPro += safeNum(ing.protein);
      totalCarbs += safeNum(ing.carbs);
      totalFat += safeNum(ing.fat);
      totalFiber += safeNum(ing.fiber);
    });

    const numServings = Math.max(1, Number(servings) || 1);
    const calPerServing = Math.round(totalCal / numServings);
    const proPerServing = Math.round((totalPro / numServings) * 10) / 10;
    const carbsPerServing = Math.round((totalCarbs / numServings) * 10) / 10;
    const fatPerServing = Math.round((totalFat / numServings) * 10) / 10;
    const fiberPerServing = Math.round((totalFiber / numServings) * 10) / 10;

    const result = await executeQuery(
      `INSERT INTO user_foods (
        user_id, food_name, serving_size, calories, protein, carbs, fat, fiber, notes, is_recipe, ingredients_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        recipe_name.trim(),
        `1 serving (1 of ${numServings})`,
        calPerServing,
        proPerServing,
        carbsPerServing,
        fatPerServing,
        fiberPerServing,
        notes || 'My Home Recipe',
        1,
        JSON.stringify(ingredients),
      ]
    );

    const insertId = result[0]?.insertId || result.insertId || Date.now();

    return res.status(201).json({
      success: true,
      message: 'Recipe saved to My Home Food library!',
      recipe: {
        id: insertId,
        user_id: userId,
        food_name: recipe_name.trim(),
        servings: numServings,
        serving_size: `1 serving (1 of ${numServings})`,
        calories: calPerServing,
        protein: proPerServing,
        carbs: carbsPerServing,
        fat: fatPerServing,
        fiber: fiberPerServing,
        is_recipe: true,
        source_label: 'User-entered nutrition',
      },
    });
  } catch (error) {
    console.error('Error creating recipe:', error);
    return res.status(500).json({ success: false, error: 'Failed to save recipe' });
  }
};

// 10. POST /api/foods/preference - Save explicit food like / dislike
export const saveFoodPreference = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { food_name, preference } = req.body; // preference: 'like' | 'dislike' | 'neutral'

    if (!food_name || !preference) {
      return res.status(400).json({ success: false, error: 'Food name and preference are required' });
    }

    await executeQuery(
      `REPLACE INTO user_food_preferences (user_id, food_name, preference) VALUES (?, ?, ?)`,
      [userId, food_name.trim(), preference.trim().toLowerCase()]
    );

    return res.json({
      success: true,
      message: `Updated preference for ${food_name}`,
      food_name: food_name.trim(),
      preference: preference.trim().toLowerCase(),
    });
  } catch (error) {
    console.error('Error saving food preference:', error);
    return res.status(500).json({ success: false, error: 'Failed to save preference' });
  }
};

// 11. GET /api/foods/preferences - Fetch user's food preferences
export const getFoodPreferences = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT * FROM user_food_preferences WHERE user_id = ?', [userId]).catch(() => []);
    const list = Array.isArray(rows[0]) ? rows[0] : (Array.isArray(rows) ? rows : []);

    const likes = list.filter((p) => p.preference === 'like').map((p) => p.food_name);
    const dislikes = list.filter((p) => p.preference === 'dislike').map((p) => p.food_name);

    return res.json({ success: true, likes, dislikes, preferences: list });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch food preferences' });
  }
};
