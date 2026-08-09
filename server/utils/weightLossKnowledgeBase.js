// weightLossKnowledgeBase.js - Real-World Weight Loss Science & Indian/Tamil Nadu Nutrition Knowledge

export const WEIGHT_LOSS_FOOD_DATABASE = {
  'chicken breast': { name: 'Chicken Breast (Cooked)', calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, serving: '100g' },
  'eggs': { name: 'Whole Eggs (Boiled)', calories: 140, protein: 12, carbs: 1, fat: 10, fiber: 0, serving: '2 eggs' },
  'egg whites': { name: 'Egg Whites', calories: 52, protein: 11, carbs: 0.7, fat: 0.2, fiber: 0, serving: '3 whites' },
  'soya chunks': { name: 'Soya Chunks (Raw)', calories: 345, protein: 52, carbs: 33, fat: 0.5, fiber: 13, serving: '100g' },
  'steamed rice': { name: 'Cooked White Rice', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, serving: '100g' },
  'brown rice': { name: 'Cooked Brown Rice', calories: 111, protein: 2.6, carbs: 23, fat: 0.9, fiber: 1.8, serving: '100g' },
  'chapati': { name: 'Wheat Chapati', calories: 85, protein: 3, carbs: 15, fat: 1.5, fiber: 2, serving: '1 piece' },
  'dosa': { name: 'Plain Dosa', calories: 120, protein: 2.6, carbs: 21, fat: 3, fiber: 1, serving: '1 piece' },
  'idli': { name: 'Steamed Idli', calories: 39, protein: 1.6, carbs: 8, fat: 0.2, fiber: 0.5, serving: '1 piece' },
  'oats': { name: 'Rolled Oats (Raw)', calories: 389, protein: 16.9, carbs: 66, fat: 6.9, fiber: 10.6, serving: '100g' },
  'milk': { name: 'Whole Milk', calories: 150, protein: 8, carbs: 12, fat: 8, fiber: 0, serving: '1 glass (250ml)' },
  'curd': { name: 'Fresh Curd / Dahi', calories: 120, protein: 6, carbs: 8, fat: 7, fiber: 0, serving: '200g' },
  'greek yogurt': { name: 'Greek Yogurt (Unsweetened)', calories: 120, protein: 18, carbs: 6, fat: 2.5, fiber: 0, serving: '200g' },
  'paneer': { name: 'Fresh Paneer', calories: 265, protein: 18, carbs: 6, fat: 20, fiber: 0, serving: '100g' },
  'mutton': { name: 'Lean Mutton Curry', calories: 250, protein: 25, carbs: 2, fat: 16, fiber: 0, serving: '150g' },
  'prawns': { name: 'Prawns (Cooked)', calories: 99, protein: 24, carbs: 0.2, fat: 0.3, fiber: 0, serving: '100g' },
  'jackfruit': { name: 'Raw / Ripe Jackfruit', calories: 95, protein: 1.7, carbs: 24, fat: 0.6, fiber: 1.5, serving: '100g' },
  'watermelon': { name: 'Fresh Watermelon', calories: 30, protein: 0.6, carbs: 7.5, fat: 0.2, fiber: 0.4, serving: '100g' },
  'biryani': { name: 'Chicken Biryani', calories: 450, protein: 22, carbs: 55, fat: 15, fiber: 2, serving: '1 bowl (300g)' },
  'sweets': { name: 'Gulab Jamun / Laddu', calories: 180, protein: 2, carbs: 28, fat: 7, fiber: 0, serving: '1 piece' },
};

export const WEIGHT_FLUCTUATION_SCIENCE = `
💡 Scale Weight Fluctuation Science:
• Daily scale weight fluctuates by 0.5kg – 1.5kg due to water retention, sodium/salt intake, glycogen storage, and bowel movements.
• Drinking water or eating rice increases temporary water binding (1g carbohydrate binds 3g water) but does NOT increase body fat.
• Weighing morning vs evening shows normal differences due to food and liquid mass in your digestive tract.
• Focus on 7-day average trends rather than single daily weigh-in numbers!
`;

export const INDIAN_DIET_RULES = `
🌾 Indian & Tamil Nadu Weight Loss Guidelines:
• You can eat Rice, Idli, Dosa, and Sambar while losing weight! Weight loss is driven by a calorie deficit, not eliminating home staples.
• 100g cooked white rice = ~130 kcal. Control portion size and pair with high-protein sides (Eggs, Soya, Chicken, Dal, Fish).
• Tea with sugar (1 tsp = ~20 kcal) is fine in moderation; just stay aware of daily added sugar intake.
`;

export const BUDGET_SUBSTITUTIONS = {
  'paneer': ['Whole Eggs (3 pcs = ~18g pro, affordable)', 'Soya Chunks (50g dry = ~26g pro, super economical)', 'Fresh Curd / Dahi'],
  'protein powder': ['Soya Chunks', 'Eggs', 'Roasted Chana / Peanuts', 'Double-boiled Milk'],
  'salmon': ['Local Fish (Meen Kulambu)', 'Chicken Breast', 'Eggs'],
  'greek yogurt': ['Homemade Fresh Curd (strained)', 'Soya Chunks', 'Eggs'],
};

export const resolveWeightLossQuery = (question = '', userProfile = {}, todayMetrics = {}, historyText = '') => {
  const q = question.toLowerCase();
  const remCal = Math.max(0, (userProfile.calorie_target || 2000) - (todayMetrics.calories || 0));
  const remPro = Math.max(0, (userProfile.protein_target || 120) - (todayMetrics.protein || 0));
  const budget = (userProfile.budget_category || userProfile.food_budget || 'low').toLowerCase();

  // 1. Weight Fluctuation Queries
  if (q.includes('yesterday i was') || q.includes('gained weight') || q.includes('scale went up') || q.includes('weighing scale') || q.includes('morning and evening') || q.includes('pooping') || q.includes('water affect weight') || q.includes('salt affect')) {
    return `Don't worry 😌 Short-term scale weight shifts (0.5kg - 1.5kg) are completely normal! They are caused by water retention, sodium/salt, glycogen storage, and digestive transit time — not fat gain. 

Eating carbs/rice binds 3g of water per 1g carb, which shows on the scale temporarily. Focus on your 7-day average trend instead of single daily weigh-ins!`;
  }

  // 2. Ruined Diet / Guilt Queries
  if (q.includes('ruined my diet') || q.includes('cheat meal') || q.includes('ate sweets today') || q.includes('guilty')) {
    return `Nope 😌 One meal or sweet doesn't erase your progress! Weight loss is about your overall weekly consistency, not single-meal perfection. Enjoy your food without guilt, stay hydrated, and return to your normal routine! 👏`;
  }

  // 3. Indian Food & Rice Queries
  if (q.includes('rice') && (q.includes('can i eat') || q.includes('lose weight') || q.includes('cooked rice'))) {
    return `Yes! 👍 You can eat rice and still lose weight. 100g of cooked white rice is ~130 kcal. What matters most is your overall daily calorie deficit. Keep your portion to 1 bowl (~150g) and pair it with a protein source like eggs, soya, or chicken curry! 🍚`;
  }

  // 4. Budget Food Substitution Queries
  if (q.includes("can't afford") || q.includes('expensive') || q.includes('cheap protein') || q.includes('budget protein')) {
    return `You don't need expensive fitness foods! 🥚 High-protein budget squad for your ${budget.toUpperCase()} tier:
• 3 Whole Eggs: ~18g Protein (~₹20)
• Soya Chunks (50g dry): ~26g Protein (~₹15)
• Fresh Curd / Dahi: ~8g Protein
• Roasted Chana: ~13g Protein

These deliver maximum protein at a fraction of the cost! 💪`;
  }

  // 5. Walking & Steps Queries
  if (q.includes('walking') || q.includes('steps') || q.includes('can i lose weight by walking') || q.includes('only walk')) {
    return `Yes! 🚶 Walking is one of the most effective, low-stress ways to create a calorie deficit. 8,000 to 10,000 daily steps burn ~300-400 extra calories while preserving joint health and recovery. Combine walking with adequate protein (${userProfile.protein_target || 120}g) to maintain lean muscle!`;
  }

  // 6. Muscle Loss & Protein Queries
  if (q.includes('lose muscle') || q.includes('muscle loss') || q.includes('protein while losing weight')) {
    return `To preserve lean muscle while losing weight:
1. Eat ~1.6g to 2.0g protein per kg bodyweight (your target: ${userProfile.protein_target || 120}g protein).
2. Continue resistance training (gym or bodyweight workouts 3–4x/week).
3. Keep calorie deficit moderate (~300–500 kcal deficit). This forces your body to burn fat while holding onto muscle tissue! 💪`;
  }

  // 7. Water Hydration Queries
  if (q.includes('water') && (q.includes('how much') || q.includes('3 litres') || q.includes('help weight loss'))) {
    return `Aim for 2.5L to 3.5L of water daily. Hydration supports thermogenesis, reduces false hunger cues, and optimizes kidney clearance. 💧 Drinking water temporarily increases scale weight simply due to liquid volume in your stomach!`;
  }

  // 8. Sleep & Weight Loss Queries
  if (q.includes('sleep') && (q.includes('affect weight') || q.includes('slept late') || q.includes('hours'))) {
    return `Sleep is critical for weight loss! 🌙 Sleeping <7 hours increases ghrelin (hunger hormone) and elevates cortisol, leading to cravings and water retention. Aim for 7-8 hours to maximize fat loss and recovery!`;
  }

  return null;
};
