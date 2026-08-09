/**
 * HABIX CURATED HIGH-ACCURACY NUTRITION DATABASE & CALCULATOR ENGINE
 * Contains reliable USDA / IFCT per 100g / 100ml / piece nutrition values.
 */

export const NUTRITION_DATABASE = [
  // RICE & GRAINS (COOKED vs RAW)
  { id: 'rice_cooked', name: 'Cooked Rice', state: 'cooked', aliases: ['rice', 'cooked rice', 'white rice cooked', 'steamed rice'], baseQty: 100, unit: 'g', calories: 130, protein: 2.7, carbs: 28.0, fat: 0.3, fiber: 0.4 },
  { id: 'rice_raw', name: 'Raw Rice', state: 'raw', aliases: ['raw rice', 'uncooked rice'], baseQty: 100, unit: 'g', calories: 365, protein: 7.1, carbs: 80.0, fat: 0.7, fiber: 1.3 },
  { id: 'brown_rice_cooked', name: 'Cooked Brown Rice', state: 'cooked', aliases: ['brown rice', 'cooked brown rice'], baseQty: 100, unit: 'g', calories: 123, protein: 2.7, carbs: 25.6, fat: 1.0, fiber: 1.6 },

  // EGGS
  { id: 'boiled_egg', name: 'Boiled Egg', state: 'cooked', aliases: ['egg', 'eggs', 'boiled egg', 'boiled eggs', 'whole egg'], baseQty: 1, unit: 'piece', servingWeightG: 50, calories: 70, protein: 6.3, carbs: 0.4, fat: 4.8, fiber: 0 },
  { id: 'egg_white', name: 'Egg White', state: 'cooked', aliases: ['egg white', 'egg whites', 'boiled egg white'], baseQty: 1, unit: 'piece', servingWeightG: 33, calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1, fiber: 0 },

  // POULTRY & MEAT (COOKED vs RAW)
  { id: 'chicken_breast_cooked', name: 'Cooked Chicken Breast', state: 'cooked', aliases: ['chicken breast', 'cooked chicken breast', 'grilled chicken', 'chicken'], baseQty: 100, unit: 'g', calories: 165, protein: 31.0, carbs: 0, fat: 3.6, fiber: 0 },
  { id: 'chicken_breast_raw', name: 'Raw Chicken Breast', state: 'raw', aliases: ['raw chicken breast', 'raw chicken'], baseQty: 100, unit: 'g', calories: 120, protein: 22.5, carbs: 0, fat: 2.6, fiber: 0 },
  { id: 'fish_fillet_cooked', name: 'Cooked Fish Fillet', state: 'cooked', aliases: ['fish', 'cooked fish', 'grilled fish', 'fish fillet'], baseQty: 100, unit: 'g', calories: 135, protein: 22.0, carbs: 0, fat: 4.5, fiber: 0 },

  // INDIAN BREADS & STAPLES
  { id: 'chapathi', name: 'Chapathi', state: 'cooked', aliases: ['chapathi', 'chapati', 'roti', 'phulka'], baseQty: 1, unit: 'piece', servingWeightG: 40, calories: 120, protein: 3.1, carbs: 22.0, fat: 2.2, fiber: 2.5 },
  { id: 'idli', name: 'Steamed Idli', state: 'cooked', aliases: ['idli', 'idlis', 'steamed idli'], baseQty: 1, unit: 'piece', servingWeightG: 40, calories: 39, protein: 1.6, carbs: 8.0, fat: 0.2, fiber: 0.5 },
  { id: 'dosa', name: 'Plain Dosa', state: 'cooked', aliases: ['dosa', 'dosas', 'plain dosa'], baseQty: 1, unit: 'piece', servingWeightG: 80, calories: 168, protein: 3.9, carbs: 29.0, fat: 3.7, fiber: 1.2 },
  { id: 'muttai_dosa', name: 'Egg Dosa (Muttai Dosa)', state: 'cooked', aliases: ['muttai dosa', 'egg dosa'], baseQty: 1, unit: 'piece', servingWeightG: 120, calories: 240, protein: 10.2, carbs: 29.0, fat: 8.5, fiber: 1.2 },
  { id: 'dal_cooked', name: 'Cooked Dal', state: 'cooked', aliases: ['dal', 'cooked dal', 'sambar', 'moong dal', 'chana dal'], baseQty: 100, unit: 'g', calories: 116, protein: 7.5, carbs: 18.0, fat: 1.5, fiber: 3.8 },
  { id: 'khichdi', name: 'Moong Dal Khichdi', state: 'cooked', aliases: ['khichdi', 'dal khichdi'], baseQty: 100, unit: 'g', calories: 110, protein: 4.8, carbs: 18.0, fat: 2.2, fiber: 1.8 },
  { id: 'biryani_chicken', name: 'Chicken Biryani', state: 'cooked', aliases: ['biryani', 'chicken biryani', 'mutton biryani'], baseQty: 100, unit: 'g', calories: 180, protein: 9.5, carbs: 22.0, fat: 6.5, fiber: 1.2 },

  // OATS, VEGETABLES, FRUITS & DAIRY
  { id: 'oats', name: 'Rolled Oats', state: 'raw', aliases: ['oats', 'rolled oats', 'oatmeal'], baseQty: 100, unit: 'g', calories: 389, protein: 16.9, carbs: 66.0, fat: 6.9, fiber: 10.6 },
  { id: 'banana', name: 'Banana', state: 'raw', aliases: ['banana', 'bananas'], baseQty: 1, unit: 'piece', servingWeightG: 100, calories: 89, protein: 1.1, carbs: 23.0, fat: 0.3, fiber: 2.6 },
  { id: 'apple', name: 'Apple', state: 'raw', aliases: ['apple', 'apples'], baseQty: 1, unit: 'piece', servingWeightG: 150, calories: 95, protein: 0.5, carbs: 25.0, fat: 0.3, fiber: 4.4 },
  { id: 'milk', name: 'Toned Milk', state: 'liquid', aliases: ['milk', 'toned milk', 'cow milk'], baseQty: 100, unit: 'ml', calories: 60, protein: 3.2, carbs: 4.7, fat: 3.1, fiber: 0 },
  { id: 'curd', name: 'Fresh Curd / Yogurt', state: 'prepared', aliases: ['curd', 'yogurt', 'dahi'], baseQty: 100, unit: 'g', calories: 60, protein: 3.5, carbs: 4.7, fat: 3.2, fiber: 0 },
  { id: 'paneer', name: 'Paneer (Cottage Cheese)', state: 'prepared', aliases: ['paneer', 'cottage cheese'], baseQty: 100, unit: 'g', calories: 265, protein: 18.0, carbs: 3.4, fat: 20.0, fiber: 0 },
  { id: 'soya_chunks', name: 'Soya Chunks', state: 'raw', aliases: ['soya chunks', 'soya', 'soya bean'], baseQty: 100, unit: 'g', calories: 345, protein: 52.0, carbs: 33.0, fat: 0.5, fiber: 13.0 },
  { id: 'roasted_chana', name: 'Roasted Chana', state: 'prepared', aliases: ['roasted chana', 'chana'], baseQty: 100, unit: 'g', calories: 360, protein: 18.6, carbs: 58.0, fat: 5.2, fiber: 16.8 },
  { id: 'roasted_peanuts', name: 'Roasted Peanuts', state: 'prepared', aliases: ['peanuts', 'roasted peanuts'], baseQty: 100, unit: 'g', calories: 567, protein: 25.8, carbs: 16.0, fat: 49.0, fiber: 8.5 },
  { id: 'bread_slice', name: 'Whole Wheat Bread', state: 'prepared', aliases: ['bread', 'wheat bread', 'toast'], baseQty: 1, unit: 'slice', servingWeightG: 30, calories: 75, protein: 3.2, carbs: 13.0, fat: 1.0, fiber: 1.8 },
];

/**
 * Fuzzy search food items from database
 */
export function searchFoodDatabase(query) {
  if (!query || typeof query !== 'string') return [];
  const q = query.trim().toLowerCase();

  return NUTRITION_DATABASE.filter((item) => {
    const nameMatch = item.name.toLowerCase().includes(q);
    const aliasMatch = item.aliases.some((alias) => alias.toLowerCase().includes(q) || q.includes(alias.toLowerCase()));
    return nameMatch || aliasMatch;
  });
}

/**
 * Calculate nutrition for a matched food item & given quantity
 */
export function calculateFoodNutrition(foodItem, quantityInput = 1, unitInput = null) {
  if (!foodItem) return null;

  const qty = Number(quantityInput) || 1;
  const unit = (unitInput || foodItem.unit || 'g').toLowerCase();

  let multiplier = 1.0;

  if (foodItem.unit === 'g') {
    if (unit === 'kg' || unit === 'kilogram' || unit === 'kilograms') {
      multiplier = (qty * 1000) / foodItem.baseQty;
    } else {
      multiplier = qty / foodItem.baseQty;
    }
  } else if (foodItem.unit === 'ml') {
    if (unit === 'l' || unit === 'liter' || unit === 'liters' || unit === 'litre') {
      multiplier = (qty * 1000) / foodItem.baseQty;
    } else {
      multiplier = qty / foodItem.baseQty;
    }
  } else {
    // Piece / Egg / Chapathi / Slice
    multiplier = qty / foodItem.baseQty;
  }

  const calories = Math.round(foodItem.calories * multiplier);
  const protein = Math.round(foodItem.protein * multiplier * 10) / 10;
  const carbs = Math.round(foodItem.carbs * multiplier * 10) / 10;
  const fat = Math.round(foodItem.fat * multiplier * 10) / 10;
  const fiber = Math.round(foodItem.fiber * multiplier * 10) / 10;

  return {
    foodId: foodItem.id,
    foodName: foodItem.name,
    state: foodItem.state,
    enteredQuantity: qty,
    enteredUnit: unitInput || foodItem.unit,
    totalWeightGrams: foodItem.unit === 'g' ? qty : (foodItem.servingWeightG ? foodItem.servingWeightG * qty : null),
    calories,
    protein,
    carbs,
    fat,
    fiber,
  };
}

/**
 * Natural language food parser (e.g., "100g oats, 3 boiled eggs", "150g rice + 2 eggs", "200g chicken breast, 2 chapathi")
 */
export function parseNaturalFoodQuery(inputStr) {
  if (!inputStr || typeof inputStr !== 'string') return { results: [], unparsed: [] };

  const results = [];
  const unparsed = [];
  const textSegments = inputStr.split(/,|\band\b|\+/i);

  const commonUnits = ['g', 'gram', 'grams', 'kg', 'kilogram', 'kilograms', 'ml', 'l', 'liter', 'liters', 'litre', 'piece', 'pieces', 'egg', 'eggs', 'chapathi', 'chapati', 'roti', 'slice', 'slices', 'cup', 'cups', 'tbsp'];

  for (const seg of textSegments) {
    let cleanSeg = seg.trim();
    if (!cleanSeg) continue;

    cleanSeg = cleanSeg.replace(/^(in|is|of|about|for|to|can|i|ate|had|have|consumed|with)\s+/i, '').trim();

    let qty = 1;
    let unit = null;
    let foodQuery = cleanSeg;

    // Pattern 1: Leading quantity (e.g. "150g rice", "150 g rice", "2 eggs", "3 boiled eggs", "2 chapathi")
    const leadingQtyMatch = cleanSeg.match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)?(?:\s+(.+))?$/);
    if (leadingQtyMatch) {
      qty = parseFloat(leadingQtyMatch[1]);
      const potentialUnitOrFood = leadingQtyMatch[2] ? leadingQtyMatch[2].trim() : null;
      const rest = leadingQtyMatch[3] ? leadingQtyMatch[3].trim() : '';

      if (rest) {
        unit = potentialUnitOrFood;
        foodQuery = rest;
      } else if (potentialUnitOrFood) {
        if (['g', 'gram', 'grams', 'kg', 'ml', 'l', 'liter', 'liters', 'litre', 'cup', 'cups'].includes(potentialUnitOrFood.toLowerCase())) {
          unit = potentialUnitOrFood;
          foodQuery = '';
        } else {
          unit = null;
          foodQuery = potentialUnitOrFood;
        }
      }
    } else {
      // Pattern 2: Trailing quantity (e.g. "oats 100g", "rice 150g", "chapathi 2")
      const trailingQtyMatch = cleanSeg.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*([a-zA-Z]+)?$/);
      if (trailingQtyMatch) {
        foodQuery = trailingQtyMatch[1].trim();
        qty = parseFloat(trailingQtyMatch[2]);
        unit = trailingQtyMatch[3] || null;
      }
    }

    let finalUnit = unit;
    if (unit && !commonUnits.includes(unit.toLowerCase())) {
      foodQuery = `${unit} ${foodQuery}`.trim();
      finalUnit = null;
    }

    if (!foodQuery) {
      unparsed.push(cleanSeg);
      continue;
    }

    const matches = searchFoodDatabase(foodQuery);
    if (matches.length > 0) {
      const bestMatch = matches[0];
      const calc = calculateFoodNutrition(bestMatch, qty, finalUnit);
      results.push(calc);
    } else {
      unparsed.push(cleanSeg);
    }
  }

  return { results, unparsed };
}
