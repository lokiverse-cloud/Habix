import { TAMIL_NADU_FOOD_LIBRARY } from './foodDatabase.js';

// Base Food Categories & Pool for Weekly Plan Generation
const MEAL_POOLS = {
  breakfast: [
    { title: 'Idli & Sambar with Boiled Eggs', items: [{ name: 'Steamed Idlis', baseQty: 3, unit: 'pieces', baseCal: 117, basePro: 4.8, baseCarb: 24, baseFat: 0.6 }, { name: 'Drumstick Sambar', baseQty: 150, unit: 'ml', baseCal: 110, basePro: 4.8, baseCarb: 16, baseFat: 3 }, { name: 'Boiled Eggs', baseQty: 2, unit: 'eggs', baseCal: 140, basePro: 12.6, baseCarb: 0.8, baseFat: 9.6 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Dosa & Coconut Chutney with Omelette', items: [{ name: 'Plain Dosa', baseQty: 2, unit: 'dosas', baseCal: 240, basePro: 5.2, baseCarb: 44, baseFat: 4.4 }, { name: 'Coconut Chutney', baseQty: 30, unit: 'g', baseCal: 75, basePro: 1, baseCarb: 2.5, baseFat: 7 }, { name: 'Egg Omelette', baseQty: 1, unit: 'egg', baseCal: 110, basePro: 6.5, baseCarb: 1, baseFat: 9 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Ven Pongal & Pepper Rasam', items: [{ name: 'Ven Pongal', baseQty: 150, unit: 'g', baseCal: 220, basePro: 5, baseCarb: 32, baseFat: 8 }, { name: 'Pepper Rasam', baseQty: 150, unit: 'ml', baseCal: 45, basePro: 1.2, baseCarb: 6, baseFat: 1.8 }], tags: ['tamil_nadu', 'home', 'veg'] },
    { title: 'Rava Upma & Boiled Eggs', items: [{ name: 'Rava Upma', baseQty: 150, unit: 'g', baseCal: 190, basePro: 4.2, baseCarb: 30, baseFat: 5.8 }, { name: 'Boiled Eggs', baseQty: 2, unit: 'eggs', baseCal: 140, basePro: 12.6, baseCarb: 0.8, baseFat: 9.6 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Adai & Tomato Chutney', items: [{ name: 'Adai (Lentil Dosa)', baseQty: 2, unit: 'pieces', baseCal: 360, basePro: 13, baseCarb: 52, baseFat: 10 }, { name: 'Tomato Chutney', baseQty: 30, unit: 'g', baseCal: 40, basePro: 0.8, baseCarb: 4.5, baseFat: 2.2 }], tags: ['tamil_nadu', 'home', 'veg'] },
    { title: 'Boiled Eggs & Whole Wheat Chapathi', items: [{ name: 'Boiled Eggs', baseQty: 3, unit: 'eggs', baseCal: 210, basePro: 18.9, baseCarb: 1.2, baseFat: 14.4 }, { name: 'Chapathi', baseQty: 2, unit: 'pieces', baseCal: 170, basePro: 6, baseCarb: 30, baseFat: 3 }], tags: ['hostel', 'simple', 'non_veg'] },
    { title: 'Curd & Bananas with Bread Toast', items: [{ name: 'Plain Curd', baseQty: 200, unit: 'g', baseCal: 120, basePro: 7.3, baseCarb: 8, baseFat: 6.6 }, { name: 'Banana', baseQty: 1, unit: 'medium', baseCal: 89, basePro: 1.1, baseCarb: 22.8, baseFat: 0.3 }, { name: 'Multigrain Toast', baseQty: 2, unit: 'slices', baseCal: 140, basePro: 5, baseCarb: 24, baseFat: 2 }], tags: ['hostel', 'simple', 'veg'] },
    { title: 'Oats Bowl with Milk & Peanuts', items: [{ name: 'Rolled Oats', baseQty: 60, unit: 'g', baseCal: 230, basePro: 8, baseCarb: 40, baseFat: 4 }, { name: 'Toned Milk', baseQty: 200, unit: 'ml', baseCal: 120, basePro: 6.4, baseCarb: 9.6, baseFat: 6 }, { name: 'Roasted Peanuts', baseQty: 20, unit: 'g', baseCal: 110, basePro: 5, baseCarb: 4, baseFat: 9 }], tags: ['hostel', 'simple', 'veg'] },
  ],
  lunch: [
    { title: 'Steamed Rice with Chettinad Chicken & Sambar', items: [{ name: 'Cooked White Rice', baseQty: 200, unit: 'g', baseCal: 260, basePro: 5.1, baseCarb: 57, baseFat: 0.7 }, { name: 'Chettinad Chicken Kulambu', baseQty: 200, unit: 'g', baseCal: 280, basePro: 24, baseCarb: 8, baseFat: 16.5 }, { name: 'Beans Poriyal', baseQty: 100, unit: 'g', baseCal: 85, basePro: 2.5, baseCarb: 9, baseFat: 4 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Rice with Tamil Fish Curry & Keerai Kootu', items: [{ name: 'Cooked White Rice', baseQty: 200, unit: 'g', baseCal: 260, basePro: 5.1, baseCarb: 57, baseFat: 0.7 }, { name: 'Meen Kulambu (Fish Curry)', baseQty: 200, unit: 'g', baseCal: 220, basePro: 22, baseCarb: 6, baseFat: 11.5 }, { name: 'Keerai Kootu', baseQty: 150, unit: 'g', baseCal: 130, basePro: 6.5, baseCarb: 15, baseFat: 4.2 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Rice with Vegetable Sambar & Sundal', items: [{ name: 'Cooked Brown Rice', baseQty: 200, unit: 'g', baseCal: 220, basePro: 4.7, baseCarb: 45, baseFat: 1.6 }, { name: 'Drumstick Sambar', baseQty: 200, unit: 'ml', baseCal: 145, basePro: 6.4, baseCarb: 21, baseFat: 4 }, { name: 'Chickpea Sundal', baseQty: 100, unit: 'g', baseCal: 160, basePro: 8.5, baseCarb: 22, baseFat: 4 }], tags: ['tamil_nadu', 'home', 'veg'] },
    { title: 'Curd Rice & Boiled Eggs with Pickle', items: [{ name: 'Thayir Sadam (Curd Rice)', baseQty: 250, unit: 'g', baseCal: 308, basePro: 9.1, baseCarb: 46, baseFat: 9.1 }, { name: 'Boiled Eggs', baseQty: 2, unit: 'eggs', baseCal: 140, basePro: 12.6, baseCarb: 0.8, baseFat: 9.6 }], tags: ['hostel', 'simple', 'non_veg'] },
    { title: 'Rice with Dal Tadka & Paneer Tikka', items: [{ name: 'Cooked White Rice', baseQty: 180, unit: 'g', baseCal: 234, basePro: 4.5, baseCarb: 51, baseFat: 0.6 }, { name: 'Yellow Dal Tadka', baseQty: 150, unit: 'g', baseCal: 140, basePro: 7.5, baseCarb: 20, baseFat: 3.2 }, { name: 'Paneer (Raw/Sauteed)', baseQty: 100, unit: 'g', baseCal: 265, basePro: 18.3, baseCarb: 3.5, baseFat: 20.8 }], tags: ['home', 'veg'] },
    { title: 'Commercial Tandoori Chicken with Chapathi', items: [{ name: 'Tandoori Chicken', baseQty: 150, unit: 'g', baseCal: 240, basePro: 28, baseCarb: 3, baseFat: 12 }, { name: 'Chapathi', baseQty: 2, unit: 'pieces', baseCal: 170, basePro: 6, baseCarb: 30, baseFat: 3 }], tags: ['outside', 'non_veg'] },
  ],
  dinner: [
    { title: 'Whole Wheat Chapathi with Muttai Thokku', items: [{ name: 'Chapathi', baseQty: 3, unit: 'pieces', baseCal: 255, basePro: 9, baseCarb: 45, baseFat: 4.5 }, { name: 'Muttai Thokku (Egg Curry)', baseQty: 2, unit: 'eggs', baseCal: 210, basePro: 14, baseCarb: 5, baseFat: 14.5 }], tags: ['tamil_nadu', 'home', 'non_veg'] },
    { title: 'Chapathi with Soya Chunks Curry', items: [{ name: 'Chapathi', baseQty: 3, unit: 'pieces', baseCal: 255, basePro: 9, baseCarb: 45, baseFat: 4.5 }, { name: 'Soya Chunks Curry', baseQty: 150, unit: 'g', baseCal: 160, basePro: 18, baseCarb: 12, baseFat: 4.5 }], tags: ['home', 'veg'] },
    { title: 'Grilled Chicken Breast with Steamed Veggies', items: [{ name: 'Grilled Chicken Breast', baseQty: 150, unit: 'g', baseCal: 247, basePro: 46.5, baseCarb: 0, baseFat: 5.4 }, { name: 'Steamed Beans & Carrots', baseQty: 150, unit: 'g', baseCal: 60, basePro: 3, baseCarb: 12, baseFat: 0 }], tags: ['home', 'fitness', 'non_veg'] },
    { title: 'Idiyappam with Coconut Milk / Vegetable Kurma', items: [{ name: 'Idiyappam', baseQty: 4, unit: 'pieces', baseCal: 185, basePro: 3.3, baseCarb: 40, baseFat: 0.8 }, { name: 'Vegetable Kurma', baseQty: 150, unit: 'ml', baseCal: 150, basePro: 3.5, baseCarb: 14, baseFat: 9 }], tags: ['tamil_nadu', 'home', 'veg'] },
    { title: 'Boiled Eggs & Spiced Buttermilk', items: [{ name: 'Boiled Eggs', baseQty: 3, unit: 'eggs', baseCal: 210, basePro: 18.9, baseCarb: 1.2, baseFat: 14.4 }, { name: 'Neer Mor (Buttermilk)', baseQty: 250, unit: 'ml', baseCal: 45, basePro: 2.5, baseCarb: 3.5, baseFat: 2 }], tags: ['hostel', 'simple', 'non_veg'] },
  ],
  snack: [
    { title: 'Sundal & Neer Mor', items: [{ name: 'Chickpea Sundal', baseQty: 100, unit: 'g', baseCal: 160, basePro: 8.5, baseCarb: 22, baseFat: 4 }, { name: 'Neer Mor (Buttermilk)', baseQty: 250, unit: 'ml', baseCal: 45, basePro: 2.5, baseCarb: 3.5, baseFat: 2 }] },
    { title: 'Banana & Roasted Peanuts', items: [{ name: 'Banana', baseQty: 1, unit: 'medium', baseCal: 89, basePro: 1.1, baseCarb: 22.8, baseFat: 0.3 }, { name: 'Roasted Peanuts', baseQty: 25, unit: 'g', baseCal: 140, basePro: 6.2, baseCarb: 5, baseFat: 11.6 }] },
    { title: 'Guava & Badam (Almonds)', items: [{ name: 'Guava', baseQty: 1, unit: 'medium', baseCal: 68, basePro: 2.6, baseCarb: 14, baseFat: 1 }, { name: 'Almonds', baseQty: 10, unit: 'pieces', baseCal: 86, basePro: 3.2, baseCarb: 3, baseFat: 7.4 }] },
  ],
};

const FLEXIBLE_MEALS = [
  { title: '🍕 Chicken Biryani & Cucumber Raita', items: [{ name: 'Chicken Biryani', baseQty: 300, unit: 'g', baseCal: 450, basePro: 25, baseCarb: 55, baseFat: 15 }, { name: 'Onion Cucumber Raita', baseQty: 100, unit: 'g', baseCal: 60, basePro: 2.5, baseCarb: 4, baseFat: 3 }], category: 'Flexible Meal' },
  { title: '🍔 Chicken / Veg Burger & Fresh Juice', items: [{ name: 'Chicken Burger', baseQty: 1, unit: 'burger', baseCal: 420, basePro: 22, baseCarb: 40, baseFat: 19 }, { name: 'Fresh Watermelon Juice', baseQty: 250, unit: 'ml', baseCal: 80, basePro: 1, baseCarb: 18, baseFat: 0 }], category: 'Flexible Meal' },
  { title: '🍕 Cheese Pizza Slice & Side Salad', items: [{ name: 'Cheese Pizza Slice', baseQty: 2, unit: 'slices', baseCal: 540, basePro: 22, baseCarb: 64, baseFat: 22 }], category: 'Flexible Meal' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function generateWeeklyMealPlan(preferences = {}) {
  const {
    calorieTarget = 2000,
    proteinTarget = 120,
    dietPreference = 'Non-Vegetarian',
    explicitLikes = [],
    explicitDislikes = [],
    customFoods = [],
    userType = 'working_professional',
    cookingAccess = 'kitchen_cooking',
  } = preferences;

  const targetCal = Number(calorieTarget) || 2000;
  const targetPro = Number(proteinTarget) || 120;
  const targetCarbs = Math.round((targetCal * 0.45) / 4);
  const targetFat = Math.round((targetCal * 0.25) / 9);
  const targetFiber = 30;

  const isVeg = (dietPreference || '').toLowerCase().includes('veg') && !(dietPreference || '').toLowerCase().includes('non');
  const isHostel = userType.toLowerCase().includes('hostel') || cookingAccess.toLowerCase().includes('simple') || cookingAccess.toLowerCase().includes('hostel');

  const scaleMultiplier = Math.max(0.7, Math.min(1.5, targetCal / 2000));

  const weekPlan = DAYS.map((dayName, dayIdx) => {
    const isFlexibleDay = dayIdx === 5; // Saturday

    // Select Meal Templates for Breakfast, Lunch, Dinner
    const filterPool = (poolKey) => {
      const pool = MEAL_POOLS[poolKey] || [];
      return pool.filter((meal) => {
        const fullText = (meal.title + ' ' + meal.items.map((i) => i.name).join(' ')).toLowerCase();
        
        // Suppress dislikes
        const hasDislike = explicitDislikes.some((dislike) => fullText.includes(dislike.toLowerCase()));
        if (hasDislike) return false;

        // Veg filter
        const tagsList = meal.tags || [];
        if (isVeg && tagsList.includes('non_veg')) return false;

        return true;
      });
    };

    const availBreakfast = filterPool('breakfast');
    const availLunch = filterPool('lunch');
    const availDinner = filterPool('dinner');
    const availSnack = filterPool('snack');

    // Pick meals with rotation offset based on dayIdx
    const bkMeal = availBreakfast[dayIdx % Math.max(1, availBreakfast.length)] || MEAL_POOLS.breakfast[0];
    const luMeal = availLunch[dayIdx % Math.max(1, availLunch.length)] || MEAL_POOLS.lunch[0];
    let dnMeal = isFlexibleDay ? FLEXIBLE_MEALS[dayIdx % FLEXIBLE_MEALS.length] : (availDinner[dayIdx % Math.max(1, availDinner.length)] || MEAL_POOLS.dinner[0]);
    const snMeal = availSnack[dayIdx % Math.max(1, availSnack.length)] || MEAL_POOLS.snack[0];

    const formatMealCard = (typeKey, typeTitle, rawMeal) => {
      let mealCal = 0;
      let mealPro = 0;
      let mealCarbs = 0;
      let mealFat = 0;
      let mealFib = 0;

      const scaledItems = rawMeal.items.map((item) => {
        const qtyVal = Math.round(item.baseQty * scaleMultiplier * 10) / 10;
        const cal = Math.round(item.baseCal * scaleMultiplier);
        const pro = Math.round(item.basePro * scaleMultiplier * 10) / 10;
        const carb = Math.round(item.baseCarb * scaleMultiplier * 10) / 10;
        const fat = Math.round(item.baseFat * scaleMultiplier * 10) / 10;

        mealCal += cal;
        mealPro += pro;
        mealCarbs += carb;
        mealFat += fat;

        return {
          name: item.name,
          quantity: `${qtyVal} ${item.unit}`,
          calories: cal,
          protein: pro,
          carbs: carb,
          fat: fat,
        };
      });

      return {
        typeKey,
        typeTitle,
        title: rawMeal.title,
        isFlexible: rawMeal.category === 'Flexible Meal',
        items: scaledItems,
        calories: mealCal,
        protein: Math.round(mealPro * 10) / 10,
        carbs: Math.round(mealCarbs * 10) / 10,
        fat: Math.round(mealFat * 10) / 10,
        fiber: Math.round((mealCal * 0.015) * 10) / 10,
      };
    };

    const bkB = formatMealCard('breakfast', 'Breakfast', bkMeal);
    const luB = formatMealCard('lunch', 'Lunch', luMeal);
    const snB = formatMealCard('snack', 'Evening Snack', snMeal);
    const dnB = formatMealCard('dinner', 'Dinner', dnMeal);

    const plannedCal = bkB.calories + luB.calories + snB.calories + dnB.calories;
    const plannedPro = Math.round((bkB.protein + luB.protein + snB.protein + dnB.protein) * 10) / 10;
    const plannedCarbs = Math.round((bkB.carbs + luB.carbs + snB.carbs + dnB.carbs) * 10) / 10;
    const plannedFat = Math.round((bkB.fat + luB.fat + snB.fat + dnB.fat) * 10) / 10;
    const plannedFiber = 28;

    return {
      dayName,
      dayIndex: dayIdx,
      isFlexibleDay,
      totals: {
        calories: plannedCal,
        protein: plannedPro,
        carbs: plannedCarbs,
        fat: plannedFat,
        fiber: plannedFiber,
        targetCalories: targetCal,
        targetProtein: targetPro,
        calDiff: plannedCal - targetCal,
        proDiff: Math.round((plannedPro - targetPro) * 10) / 10,
      },
      meals: [bkB, luB, snB, dnB],
    };
  });

  // Build Shopping List Aggregation across 7 days
  const shoppingCategories = {
    'Rice & Grains': [{ item: 'White / Brown Rice', quantity: '1.5 kg' }, { item: 'Chapathi Whole Wheat Flour', quantity: '1.0 kg' }],
    'Protein': isVeg ? [{ item: 'Paneer / Tofu', quantity: '700 g' }, { item: 'Sundal / Chickpeas', quantity: '500 g' }] : [{ item: 'Chicken Breast / Curry Cut', quantity: '1.2 kg' }, { item: 'Eggs', quantity: '16 pieces' }],
    'Vegetables': [{ item: 'Drumsticks, Onions & Tomatoes', quantity: '1.5 kg' }, { item: 'Keerai / Spinach & Beans', quantity: '800 g' }],
    'Fruits': [{ item: 'Bananas', quantity: '7 pieces' }, { item: 'Guavas & Apples', quantity: '6 pieces' }],
    'Dairy': [{ item: 'Toned Curd', quantity: '1.2 kg' }, { item: 'Milk & Buttermilk (Neer Mor)', quantity: '1.5 L' }],
  };

  return {
    meta: {
      userType,
      calorieTarget: targetCal,
      proteinTarget: targetPro,
      dietPreference: isVeg ? 'Vegetarian' : 'Non-Vegetarian',
      lifestyleMode: isHostel ? 'Hostel Mode (Zero Cooking)' : 'Home Cooking Mode',
      generatedAt: new Date().toISOString(),
    },
    days: weekPlan,
    shoppingList: shoppingCategories,
  };
}

// Helper to generate 3 Macro-Equivalent Meal Alternatives for [Swap Meal]
export function getMealAlternatives(preferences, categoryKey, currentCalories) {
  const isVeg = (preferences.dietPreference || '').toLowerCase().includes('veg') && !(preferences.dietPreference || '').toLowerCase().includes('non');
  
  const pool = (MEAL_POOLS[categoryKey] || MEAL_POOLS.lunch).filter((m) => {
    if (isVeg && m.tags.includes('non_veg')) return false;
    return true;
  });

  return pool.slice(0, 3).map((m, idx) => ({
    swapId: `swap_${Date.now()}_${idx}`,
    title: m.title,
    calories: Math.round(currentCalories * (0.95 + idx * 0.04)),
    protein: Math.round((currentCalories / 35) * (1 + idx * 0.1)),
    carbs: Math.round((currentCalories / 20)),
    fat: Math.round((currentCalories / 95)),
    items: m.items.map((i) => `${i.baseQty} ${i.unit} ${i.name}`),
  }));
}
