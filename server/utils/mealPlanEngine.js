/**
 * Curated Recipe & Food Database categorized by Diet and Budget
 */
const FOOD_TEMPLATES = {
  breakfast: {
    low: {
      vegetarian: [
        {
          name: 'Classic Tamil Nadu Idli & Drumstick Sambar',
          items: [
            { name: 'Steamed Idlis', baseQty: 3, unit: 'pieces', baseCal: 117, basePro: 4.8, baseCarb: 24, baseFat: 0.6 },
            { name: 'Drumstick & Veg Sambar', baseQty: 150, unit: 'ml', baseCal: 110, basePro: 4.8, baseCarb: 16, baseFat: 3.0 },
            { name: 'Fresh Banana / Curd', baseQty: 1, unit: 'medium', baseCal: 90, basePro: 1, baseCarb: 23, baseFat: 0 },
          ],
          alternative: '3 Idlis + Sambar OR Ven Pongal + Sambar',
        },
        {
          name: 'Boiled Eggs & Chapatis with Banana',
          items: [
            { name: 'Whole Eggs / Egg Whites', baseQty: 3, unit: 'eggs', baseCal: 210, basePro: 18, baseCarb: 1, baseFat: 14 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
            { name: 'Fresh Banana', baseQty: 1, unit: 'medium', baseCal: 90, basePro: 1, baseCarb: 23, baseFat: 0 },
          ],
          alternative: '3 Boiled Eggs OR 40g Soya Chunks stir-fry with chapatis',
        },
        {
          name: 'High-Protein Oats & Peanuts with Milk',
          items: [
            { name: 'Rolled Oats', baseQty: 60, unit: 'g', baseCal: 230, basePro: 8, baseCarb: 40, baseFat: 4 },
            { name: 'Toned Milk / Curd', baseQty: 200, unit: 'ml', baseCal: 120, basePro: 6, baseCarb: 10, baseFat: 4 },
            { name: 'Roasted Peanuts', baseQty: 20, unit: 'g', baseCal: 110, basePro: 5, baseCarb: 4, baseFat: 9 },
          ],
          alternative: '60g Oats + Peanuts OR 2 Chapatis + 150g Curd',
        },
      ],
      nonVegetarian: [
        {
          name: 'Egg Omelette & Chapatis with Tea/Coffee',
          items: [
            { name: 'Whole Eggs + Whites', baseQty: 3, unit: 'eggs', baseCal: 210, basePro: 18, baseCarb: 1, baseFat: 14 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
            { name: 'Sauteed Onions & Tomatoes', baseQty: 80, unit: 'g', baseCal: 35, basePro: 1, baseCarb: 7, baseFat: 0 },
          ],
          alternative: '3 Eggs Omelette OR 100g Chicken Keema with 2 Chapatis',
        },
        {
          name: 'South Indian Muttai Dosa & Tomato Chutney',
          items: [
            { name: 'Crispy Muttai Dosa (Egg Dosa)', baseQty: 2, unit: 'dosas', baseCal: 240, basePro: 12, baseCarb: 28, baseFat: 8 },
            { name: 'Spiced Tomato Chutney', baseQty: 50, unit: 'g', baseCal: 45, basePro: 1, baseCarb: 6, baseFat: 2 },
            { name: 'Hard Boiled Egg', baseQty: 1, unit: 'egg', baseCal: 70, basePro: 6, baseCarb: 0, baseFat: 5 },
          ],
          alternative: '2 Egg Dosas OR 3 Idlis with Egg Curry',
        },
        {
          name: 'Scrambled Egg Bhurji & Multigrain Toast',
          items: [
            { name: 'High-Protein Egg Bhurji', baseQty: 3, unit: 'eggs', baseCal: 220, basePro: 18, baseCarb: 2, baseFat: 15 },
            { name: 'Multigrain Toast', baseQty: 2, unit: 'slices', baseCal: 140, basePro: 5, baseCarb: 24, baseFat: 2 },
          ],
          alternative: '3 Egg Bhurji OR 3 Steamed Idlis + 2 Boiled Eggs',
        },
      ],
    },
    moderate: {
      vegetarian: [
        {
          name: 'Sprouts & Moong Dal Chilla with Green Chutney',
          items: [
            { name: 'Moong Dal & Sprouts Chilla', baseQty: 2, unit: 'pieces', baseCal: 220, basePro: 14, baseCarb: 30, baseFat: 5 },
            { name: 'Mint Coriander Chutney', baseQty: 30, unit: 'g', baseCal: 40, basePro: 1, baseCarb: 4, baseFat: 2 },
            { name: 'Fresh Curd', baseQty: 150, unit: 'g', baseCal: 90, basePro: 5, baseCarb: 6, baseFat: 5 },
          ],
          alternative: '2 Moong Dal Chilla OR 150g Sprouts & Curd Salad',
        },
        {
          name: 'Paneer Bhurji with Whole Wheat Toast',
          items: [
            { name: 'Low-Fat Paneer', baseQty: 100, unit: 'g', baseCal: 240, basePro: 18, baseCarb: 4, baseFat: 16 },
            { name: 'Whole Wheat Bread / Chapatis', baseQty: 2, unit: 'slices', baseCal: 140, basePro: 5, baseCarb: 26, baseFat: 2 },
            { name: 'Mixed Fruit Bowl', baseQty: 1, unit: 'cup', baseCal: 80, basePro: 1, baseCarb: 20, baseFat: 0 },
          ],
          alternative: '100g Paneer Bhurji OR 150g Sprouts & Curd Salad',
        },
      ],
      nonVegetarian: [
        {
          name: 'Chicken Sausage / Boiled Eggs with Toast & Fruit',
          items: [
            { name: 'Eggs / Chicken Breast Strips', baseQty: 100, unit: 'g', baseCal: 165, basePro: 24, baseCarb: 0, baseFat: 7 },
            { name: 'Whole Grain Bread', baseQty: 2, unit: 'slices', baseCal: 150, basePro: 6, baseCarb: 28, baseFat: 2 },
            { name: 'Apple / Seasonal Fruit', baseQty: 1, unit: 'medium', baseCal: 80, basePro: 0, baseCarb: 20, baseFat: 0 },
          ],
          alternative: '100g Chicken Strips OR 3 Egg Whites + 1 Whole Egg',
        },
      ],
    },
    high: {
      vegetarian: [
        {
          name: 'Greek Yogurt Protein Bowl with Berries & Almonds',
          items: [
            { name: 'Unsweetened Greek Yogurt', baseQty: 200, unit: 'g', baseCal: 140, basePro: 20, baseCarb: 8, baseFat: 2 },
            { name: 'Whey / Plant Protein Scoop', baseQty: 1, unit: 'scoop (30g)', baseCal: 120, basePro: 24, baseCarb: 2, baseFat: 1 },
            { name: 'Mixed Berries & Almonds', baseQty: 40, unit: 'g', baseCal: 150, basePro: 4, baseCarb: 15, baseFat: 9 },
          ],
          alternative: '200g Greek Yogurt + Protein OR 120g Grilled Paneer + Avocado Toast',
        },
      ],
      nonVegetarian: [
        {
          name: 'Smoked Salmon / Chicken Breast & Avocado Toast',
          items: [
            { name: 'Grilled Chicken Breast / Salmon', baseQty: 120, unit: 'g', baseCal: 195, basePro: 31, baseCarb: 0, baseFat: 7 },
            { name: 'Avocado', baseQty: 50, unit: 'g', baseCal: 80, basePro: 1, baseCarb: 4, baseFat: 7 },
            { name: 'Sourdough Toast', baseQty: 2, unit: 'slices', baseCal: 180, basePro: 7, baseCarb: 34, baseFat: 2 },
          ],
          alternative: '120g Salmon / Chicken OR 4 Egg Whites + 60g Avocado Toast',
        },
      ],
    },
  },

  midMorningSnack: {
    low: {
      vegetarian: [
        {
          name: 'Roasted Chana & Spiced Buttermilk',
          items: [
            { name: 'Roasted Black Chana', baseQty: 40, unit: 'g', baseCal: 140, basePro: 8, baseCarb: 22, baseFat: 2 },
            { name: 'Spiced Buttermilk (Chaach)', baseQty: 250, unit: 'ml', baseCal: 60, basePro: 4, baseCarb: 6, baseFat: 2 },
          ],
          alternative: '40g Roasted Chana OR 1 Large Banana + 15g Peanuts',
        },
        {
          name: 'Fresh Curd & Roasted Peanuts',
          items: [
            { name: 'Fresh Curd / Dahi', baseQty: 150, unit: 'g', baseCal: 95, basePro: 6, baseCarb: 7, baseFat: 5 },
            { name: 'Roasted Peanuts', baseQty: 25, unit: 'g', baseCal: 140, basePro: 6, baseCarb: 5, baseFat: 11 },
          ],
          alternative: '150g Curd + Peanuts OR 1 Bowl Sprouted Chana',
        },
        {
          name: 'Sprouted Moong Beans & Lemon Chaat',
          items: [
            { name: 'Sprouted Moong Beans', baseQty: 100, unit: 'g', baseCal: 120, basePro: 9, baseCarb: 20, baseFat: 1 },
            { name: 'Lemon Juice & Spices', baseQty: 1, unit: 'tsp', baseCal: 10, basePro: 0, baseCarb: 2, baseFat: 0 },
          ],
          alternative: '100g Moong Sprouts OR 40g Roasted Chana',
        },
      ],
      nonVegetarian: [
        {
          name: 'Boiled Egg Whites with Salt & Pepper',
          items: [
            { name: 'Boiled Egg Whites', baseQty: 3, unit: 'whites', baseCal: 50, basePro: 11, baseCarb: 0, baseFat: 0 },
            { name: 'Fresh Banana', baseQty: 1, unit: 'medium', baseCal: 90, basePro: 1, baseCarb: 23, baseFat: 0 },
          ],
          alternative: '3 Egg Whites OR 1 Glass Toned Milk',
        },
        {
          name: 'Hard Boiled Whole Eggs & Green Tea',
          items: [
            { name: 'Hard Boiled Eggs', baseQty: 2, unit: 'eggs', baseCal: 140, basePro: 12, baseCarb: 1, baseFat: 9 },
            { name: 'Green Tea', baseQty: 1, unit: 'cup', baseCal: 2, basePro: 0, baseCarb: 0, baseFat: 0 },
          ],
          alternative: '2 Boiled Eggs OR 200g Curd with Roasted Chana',
        },
      ],
    },
    moderate: {
      vegetarian: [
        {
          name: 'Sprouted Moong Salad & Curd',
          items: [
            { name: 'Sprouted Moong Beans', baseQty: 100, unit: 'g', baseCal: 120, basePro: 9, baseCarb: 20, baseFat: 1 },
            { name: 'Fresh Curd / Dahi', baseQty: 100, unit: 'g', baseCal: 70, basePro: 4, baseCarb: 5, baseFat: 3 },
          ],
          alternative: '100g Moong Sprouts OR 30g Almonds & Walnuts',
        },
      ],
      nonVegetarian: [
        {
          name: 'Chicken Salad / Egg Whites Bowl',
          items: [
            { name: 'Shredded Chicken / Egg Whites', baseQty: 80, unit: 'g', baseCal: 110, basePro: 20, baseCarb: 1, baseFat: 2 },
            { name: 'Cucumber & Tomato Salad', baseQty: 100, unit: 'g', baseCal: 25, basePro: 1, baseCarb: 5, baseFat: 0 },
          ],
          alternative: '80g Chicken Salad OR 4 Boiled Egg Whites',
        },
      ],
    },
    high: {
      vegetarian: [
        {
          name: 'Protein Shake & Mixed Nuts',
          items: [
            { name: 'Whey / Plant Protein', baseQty: 1, unit: 'scoop', baseCal: 120, basePro: 24, baseCarb: 2, baseFat: 1 },
            { name: 'Almonds & Walnuts', baseQty: 25, unit: 'g', baseCal: 160, basePro: 5, baseCarb: 5, baseFat: 14 },
          ],
          alternative: '1 Scoop Whey Protein OR 150g Cottage Cheese',
        },
      ],
      nonVegetarian: [
        {
          name: 'Protein Shake & Berries',
          items: [
            { name: 'Isolate Protein Shake', baseQty: 1, unit: 'scoop', baseCal: 110, basePro: 25, baseCarb: 1, baseFat: 1 },
            { name: 'Fresh Blueberries / Strawberries', baseQty: 80, unit: 'g', baseCal: 45, basePro: 1, baseCarb: 11, baseFat: 0 },
          ],
          alternative: '1 Scoop Isolate Protein OR 100g Grilled Turkey/Chicken',
        },
      ],
    },
  },

  lunch: {
    low: {
      vegetarian: [
        {
          name: 'Soya Chunks Curry, Dal & Brown Rice',
          items: [
            { name: 'Nutritious Soya Chunks', baseQty: 50, unit: 'g (raw)', baseCal: 170, basePro: 26, baseCarb: 15, baseFat: 0 },
            { name: 'Yellow Moong / Toor Dal', baseQty: 150, unit: 'g (cooked)', baseCal: 150, basePro: 8, baseCarb: 24, baseFat: 2 },
            { name: 'Steamed Rice / Chapatis', baseQty: 150, unit: 'g (cooked)', baseCal: 190, basePro: 4, baseCarb: 40, baseFat: 1 },
            { name: 'Green Salad', baseQty: 100, unit: 'g', baseCal: 20, basePro: 1, baseCarb: 4, baseFat: 0 },
          ],
          alternative: '50g Soya Chunks Curry OR 150g Rajma / Chickpea Curry',
        },
      ],
      nonVegetarian: [
        {
          name: 'Homestyle Chicken Curry, Dal & Rice/Chapati',
          items: [
            { name: 'Lean Chicken Curry', baseQty: 150, unit: 'g', baseCal: 220, basePro: 30, baseCarb: 4, baseFat: 9 },
            { name: 'Yellow Dal', baseQty: 120, unit: 'g (cooked)', baseCal: 120, basePro: 6, baseCarb: 19, baseFat: 2 },
            { name: 'Steamed Rice / 2 Chapatis', baseQty: 150, unit: 'g', baseCal: 190, basePro: 4, baseCarb: 40, baseFat: 1 },
          ],
          alternative: '150g Chicken Curry OR 3 Boiled Eggs Curry',
        },
        {
          name: 'Chettinad Fish Curry & Steamed Rice with Rasam',
          items: [
            { name: 'Local Fish Curry (Meen Kulambu)', baseQty: 160, unit: 'g', baseCal: 210, basePro: 28, baseCarb: 3, baseFat: 8 },
            { name: 'Steamed White / Brown Rice', baseQty: 150, unit: 'g', baseCal: 190, basePro: 4, baseCarb: 40, baseFat: 1 },
            { name: 'Pepper Rasam', baseQty: 120, unit: 'ml', baseCal: 40, basePro: 1, baseCarb: 5, baseFat: 1 },
          ],
          alternative: '160g Fish Curry OR 150g Chicken Breast Stir-fry',
        },
        {
          name: 'High-Protein Egg Thokku, Chana Dal & Chapatis',
          items: [
            { name: 'Spiced Egg Thokku (3 Eggs)', baseQty: 3, unit: 'eggs', baseCal: 230, basePro: 19, baseCarb: 6, baseFat: 14 },
            { name: 'Chana Dal Curry', baseQty: 120, unit: 'g', baseCal: 140, basePro: 7, baseCarb: 20, baseFat: 3 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
          ],
          alternative: '3 Eggs Thokku OR 150g Chicken Keema Curry',
        },
      ],
    },
    moderate: {
      vegetarian: [
        {
          name: 'Rajma Masala, Dal & Jeera Rice',
          items: [
            { name: 'Rajma Masala (Red Kidney Beans)', baseQty: 180, unit: 'g (cooked)', baseCal: 220, basePro: 15, baseCarb: 34, baseFat: 3 },
            { name: 'Jeera Steamed Rice', baseQty: 150, unit: 'g (cooked)', baseCal: 190, basePro: 4, baseCarb: 40, baseFat: 2 },
            { name: 'Fresh Cucumber Salad', baseQty: 100, unit: 'g', baseCal: 20, basePro: 1, baseCarb: 4, baseFat: 0 },
          ],
          alternative: '180g Rajma Masala OR 180g Chole Curry',
        },
        {
          name: 'Paneer Tikka Gravy, Dal Tadka & Chapatis',
          items: [
            { name: 'Paneer Tikka', baseQty: 120, unit: 'g', baseCal: 280, basePro: 20, baseCarb: 6, baseFat: 19 },
            { name: 'Dal Tadka', baseQty: 150, unit: 'g', baseCal: 140, basePro: 7, baseCarb: 20, baseFat: 3 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
          ],
          alternative: '120g Paneer Tikka OR 60g Soya Chunks Biryani',
        },
      ],
      nonVegetarian: [
        {
          name: 'Grilled Chicken Breast, Quinoa/Rice & Veggies',
          items: [
            { name: 'Grilled Chicken Breast', baseQty: 160, unit: 'g', baseCal: 260, basePro: 42, baseCarb: 0, baseFat: 6 },
            { name: 'Brown Rice / Quinoa', baseQty: 150, unit: 'g (cooked)', baseCal: 180, basePro: 4, baseCarb: 36, baseFat: 2 },
            { name: 'Steamed Broccoli & Vegetables', baseQty: 100, unit: 'g', baseCal: 40, basePro: 2, baseCarb: 8, baseFat: 0 },
          ],
          alternative: '160g Grilled Chicken OR 180g Fish Curry',
        },
      ],
    },
    high: {
      vegetarian: [
        {
          name: 'Grilled Tofu/Paneer Power Bowl with Avocado & Quinoa',
          items: [
            { name: 'Organic Tofu / Paneer', baseQty: 150, unit: 'g', baseCal: 290, basePro: 24, baseCarb: 5, baseFat: 18 },
            { name: 'Tri-color Quinoa', baseQty: 150, unit: 'g', baseCal: 185, basePro: 6, baseCarb: 32, baseFat: 3 },
            { name: 'Sliced Avocado & Salad', baseQty: 50, unit: 'g', baseCal: 80, basePro: 1, baseCarb: 4, baseFat: 7 },
          ],
          alternative: '150g Tofu Bowl OR 150g Halloumi/Paneer Salad',
        },
      ],
      nonVegetarian: [
        {
          name: 'Seared Salmon / Tenderloin, Asparagus & Sweet Potato',
          items: [
            { name: 'Wild Salmon / Chicken Breast', baseQty: 180, unit: 'g', baseCal: 290, basePro: 40, baseCarb: 0, baseFat: 12 },
            { name: 'Roasted Sweet Potato', baseQty: 150, unit: 'g', baseCal: 130, basePro: 2, baseCarb: 30, baseFat: 0 },
            { name: 'Grilled Asparagus & Veggies', baseQty: 100, unit: 'g', baseCal: 45, basePro: 3, baseCarb: 7, baseFat: 1 },
          ],
          alternative: '180g Salmon OR 200g Grilled Chicken Breast',
        },
      ],
    },
  },

  eveningSnack: {
    low: {
      vegetarian: [
        {
          name: 'Boiled Black Chana Chaat & Green Tea',
          items: [
            { name: 'Boiled Kabuli / Black Chana', baseQty: 60, unit: 'g', baseCal: 130, basePro: 7, baseCarb: 22, baseFat: 2 },
            { name: 'Green Tea', baseQty: 1, unit: 'cup', baseCal: 2, basePro: 0, baseCarb: 0, baseFat: 0 },
          ],
          alternative: '60g Boiled Chana Chaat OR 25g Peanuts + Green Tea',
        },
        {
          name: 'Kondakadalai Sundal (Chickpea) & Soy Milk',
          items: [
            { name: 'Tamil Nadu Kondakadalai Sundal', baseQty: 100, unit: 'g', baseCal: 160, basePro: 8, baseCarb: 22, baseFat: 4 },
            { name: 'Warm Soy Milk / Toned Milk', baseQty: 200, unit: 'ml', baseCal: 110, basePro: 7, baseCarb: 8, baseFat: 3 },
          ],
          alternative: '100g Sundal OR 30g Roasted Chana + Soy Milk',
        },
        {
          name: 'Roasted Makhana & Masala Chai',
          items: [
            { name: 'Roasted Makhana (Fox Nuts)', baseQty: 30, unit: 'g', baseCal: 110, basePro: 4, baseCarb: 20, baseFat: 2 },
            { name: 'Masala Chai (Low Sugar)', baseQty: 150, unit: 'ml', baseCal: 60, basePro: 3, baseCarb: 7, baseFat: 2 },
          ],
          alternative: '30g Makhana OR 1 Bowl Sprouted Chana',
        },
      ],
      nonVegetarian: [
        {
          name: 'Boiled Eggs with Pepper & Green Tea',
          items: [
            { name: 'Boiled Eggs', baseQty: 2, unit: 'eggs', baseCal: 140, basePro: 12, baseCarb: 1, baseFat: 9 },
            { name: 'Green Tea', baseQty: 1, unit: 'cup', baseCal: 2, basePro: 0, baseCarb: 0, baseFat: 0 },
          ],
          alternative: '2 Boiled Eggs OR 3 Egg Whites',
        },
        {
          name: 'Egg White Omelet Roll & Black Coffee',
          items: [
            { name: '3 Egg Whites Omelet', baseQty: 3, unit: 'whites', baseCal: 75, basePro: 16, baseCarb: 1, baseFat: 0 },
            { name: 'Black Coffee / Green Tea', baseQty: 1, unit: 'cup', baseCal: 5, basePro: 0, baseCarb: 1, baseFat: 0 },
          ],
          alternative: '3 Egg Whites OR 80g Chicken Breast Bites',
        },
      ],
    },
    moderate: {
      vegetarian: [
        {
          name: 'Sundal / Roasted Chana & Warm Soy Milk',
          items: [
            { name: 'Kondakadalai Sundal (Chickpea)', baseQty: 100, unit: 'g', baseCal: 160, basePro: 8, baseCarb: 22, baseFat: 4 },
            { name: 'Warm Soy Milk / Toned Milk', baseQty: 200, unit: 'ml', baseCal: 110, basePro: 7, baseCarb: 8, baseFat: 3 },
          ],
          alternative: '100g Sundal OR 30g Roasted Chana + Soy Milk',
        },
        {
          name: 'Paneer Cubes / Roasted Makhana & Milk',
          items: [
            { name: 'Low-Fat Paneer Cubes', baseQty: 60, unit: 'g', baseCal: 140, basePro: 11, baseCarb: 2, baseFat: 9 },
            { name: 'Roasted Makhana (Fox Nuts)', baseQty: 25, unit: 'g', baseCal: 90, basePro: 3, baseCarb: 18, baseFat: 1 },
          ],
          alternative: '60g Low-Fat Cottage Cheese OR 1 Glass Protein Soy Milk',
        },
      ],
      nonVegetarian: [
        {
          name: 'Grilled Chicken Skewers / Egg White Salad',
          items: [
            { name: 'Chicken Breast Skewers', baseQty: 100, unit: 'g', baseCal: 150, basePro: 25, baseCarb: 1, baseFat: 4 },
          ],
          alternative: '100g Chicken Skewers OR 4 Boiled Egg Whites',
        },
      ],
    },
    high: {
      vegetarian: [
        {
          name: 'Protein Bar & Handful of Walnuts',
          items: [
            { name: 'Clean Protein Bar', baseQty: 1, unit: 'bar (50g)', baseCal: 180, basePro: 15, baseCarb: 18, baseFat: 5 },
            { name: 'Raw Walnuts', baseQty: 15, unit: 'g', baseCal: 100, basePro: 2, baseCarb: 2, baseFat: 9 },
          ],
          alternative: '1 Protein Bar OR 150g Greek Yogurt with Chia Seeds',
        },
      ],
      nonVegetarian: [
        {
          name: 'Turkey/Chicken Roll-ups & Almonds',
          items: [
            { name: 'Smoked Turkey / Chicken Breast Slices', baseQty: 100, unit: 'g', baseCal: 120, basePro: 22, baseCarb: 2, baseFat: 2 },
            { name: 'Almonds', baseQty: 15, unit: 'g', baseCal: 90, basePro: 3, baseCarb: 3, baseFat: 8 },
          ],
          alternative: '100g Turkey Slices OR 1 Whey Protein Shake',
        },
      ],
    },
  },

  dinner: {
    low: {
      vegetarian: [
        {
          name: 'Soya Chunks Stir-fry & Chapatis with Cucumber Salad',
          items: [
            { name: 'Soya Chunks', baseQty: 50, unit: 'g (raw)', baseCal: 170, basePro: 26, baseCarb: 15, baseFat: 0 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
            { name: 'Cucumber & Tomato Salad', baseQty: 100, unit: 'g', baseCal: 25, basePro: 1, baseCarb: 5, baseFat: 0 },
          ],
          alternative: '50g Soya Chunks Stir-fry OR 150g Mixed Dal & Veggies',
        },
        {
          name: 'Moong Dal Khichdi & Mixed Veggie Sabzi',
          items: [
            { name: 'Moong Dal Khichdi', baseQty: 250, unit: 'g', baseCal: 260, basePro: 14, baseCarb: 42, baseFat: 4 },
            { name: 'Mixed Veggie Sabzi with Ghee', baseQty: 120, unit: 'g', baseCal: 110, basePro: 3, baseCarb: 12, baseFat: 5 },
          ],
          alternative: '250g Khichdi OR 2 Chapatis with Paneer Curry',
        },
        {
          name: 'Paneer & Tomato Thokku with Whole Wheat Chapatis',
          items: [
            { name: 'Low-Fat Paneer Thokku', baseQty: 90, unit: 'g', baseCal: 210, basePro: 16, baseCarb: 5, baseFat: 14 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
          ],
          alternative: '90g Paneer Thokku OR 50g Soya Chunks Bhurji',
        },
      ],
      nonVegetarian: [
        {
          name: 'Egg Curry / Light Chicken Stew with Chapatis',
          items: [
            { name: 'Egg Curry (2 eggs) / Light Chicken', baseQty: 150, unit: 'g', baseCal: 210, basePro: 18, baseCarb: 4, baseFat: 12 },
            { name: 'Whole Wheat Chapatis', baseQty: 2, unit: 'pieces', baseCal: 160, basePro: 5, baseCarb: 30, baseFat: 2 },
            { name: 'Mixed Veggie Salad', baseQty: 100, unit: 'g', baseCal: 30, basePro: 1, baseCarb: 6, baseFat: 0 },
          ],
          alternative: '2 Eggs Curry OR 40g Soya Chunks Curry',
        },
        {
          name: 'Grilled Chicken Breast & Sauted Vegetables',
          items: [
            { name: 'Herb Grilled Chicken Breast', baseQty: 160, unit: 'g', baseCal: 240, basePro: 38, baseCarb: 0, baseFat: 5 },
            { name: 'Whole Wheat Chapati / Brown Rice', baseQty: 1, unit: 'piece', baseCal: 80, basePro: 3, baseCarb: 15, baseFat: 1 },
            { name: 'Sauted Capsicum & Onions', baseQty: 100, unit: 'g', baseCal: 40, basePro: 1, baseCarb: 7, baseFat: 1 },
          ],
          alternative: '160g Chicken Breast OR 150g Fish Fillet Steak',
        },
        {
          name: 'Pan-Seared Fish Fillet with Light Pepper Gravy & Rice',
          items: [
            { name: 'Pan-Seared Fish Fillet', baseQty: 160, unit: 'g', baseCal: 200, basePro: 30, baseCarb: 0, baseFat: 6 },
            { name: 'Steamed Rice', baseQty: 120, unit: 'g', baseCal: 150, basePro: 3, baseCarb: 32, baseFat: 0 },
            { name: 'Cucumber Salad', baseQty: 80, unit: 'g', baseCal: 20, basePro: 1, baseCarb: 4, baseFat: 0 },
          ],
          alternative: '160g Fish Fillet OR 3 Eggs Scramble with Chapatis',
        },
      ],
    },
    moderate: {
      vegetarian: [
        {
          name: 'High-Protein Tofu / Dal Tadka Stir-fry with Brown Rice',
          items: [
            { name: 'Organic Tofu / Dal Tadka', baseQty: 120, unit: 'g', baseCal: 180, basePro: 16, baseCarb: 6, baseFat: 10 },
            { name: 'Brown Rice / Chapatis', baseQty: 120, unit: 'g', baseCal: 140, basePro: 3, baseCarb: 28, baseFat: 1 },
            { name: 'Steamed Vegetables', baseQty: 100, unit: 'g', baseCal: 40, basePro: 2, baseCarb: 8, baseFat: 0 },
          ],
          alternative: '120g Tofu Curry OR 150g Moong Dal Stew',
        },
        {
          name: 'Paneer & Veggie Stir-fry with Brown Rice',
          items: [
            { name: 'Low-Fat Paneer', baseQty: 100, unit: 'g', baseCal: 240, basePro: 18, baseCarb: 4, baseFat: 16 },
            { name: 'Brown Rice / Chapatis', baseQty: 120, unit: 'g', baseCal: 140, basePro: 3, baseCarb: 28, baseFat: 1 },
            { name: 'Steamed Vegetables', baseQty: 100, unit: 'g', baseCal: 40, basePro: 2, baseCarb: 8, baseFat: 0 },
          ],
          alternative: '100g Cottage Cheese Stir-fry OR 150g Tofu Curry',
        },
      ],
      nonVegetarian: [
        {
          name: 'Baked Fish / Chicken Breast with Steamed Veggies',
          items: [
            { name: 'Baked White Fish / Chicken', baseQty: 160, unit: 'g', baseCal: 220, basePro: 38, baseCarb: 0, baseFat: 6 },
            { name: 'Mashed Potato / Sweet Potato', baseQty: 100, unit: 'g', baseCal: 90, basePro: 2, baseCarb: 20, baseFat: 0 },
            { name: 'Steamed Beans & Carrots', baseQty: 100, unit: 'g', baseCal: 40, basePro: 2, baseCarb: 8, baseFat: 0 },
          ],
          alternative: '160g Baked Fish/Chicken OR 4 Boiled Egg Whites + 50g Paneer',
        },
      ],
    },
    high: {
      vegetarian: [
        {
          name: 'Grilled Halloumi / Tofu Steak with Quinoa & Asparagus',
          items: [
            { name: 'Grilled Tofu / Organic Paneer', baseQty: 140, unit: 'g', baseCal: 260, basePro: 22, baseCarb: 5, baseFat: 16 },
            { name: 'Steamed Quinoa', baseQty: 120, unit: 'g', baseCal: 145, basePro: 5, baseCarb: 25, baseFat: 2 },
            { name: 'Grilled Asparagus', baseQty: 100, unit: 'g', baseCal: 40, basePro: 3, baseCarb: 6, baseFat: 1 },
          ],
          alternative: '140g Tofu Steak OR 150g Edamame & Quinoa Power Salad',
        },
      ],
      nonVegetarian: [
        {
          name: 'Grilled Salmon / Tenderloin, Quinoa & Greens',
          items: [
            { name: 'Grilled Salmon / Fillet', baseQty: 180, unit: 'g', baseCal: 290, basePro: 40, baseCarb: 0, baseFat: 12 },
            { name: 'Herb Quinoa / Wild Rice', baseQty: 120, unit: 'g', baseCal: 145, basePro: 5, baseCarb: 25, baseFat: 2 },
            { name: 'Sauted Spinach & Zucchini', baseQty: 100, unit: 'g', baseCal: 45, basePro: 3, baseCarb: 5, baseFat: 2 },
          ],
          alternative: '180g Salmon Fillet OR 200g Chicken Breast Steak',
        },
      ],
    },
  },
};

/**
 * Main Daily Meal Plan Generator
 */
export function generateDailyMealPlan(preferences) {
  const {
    calorieTarget = 1800,
    proteinTarget = 120,
    dietPreference = 'Vegetarian',
    foodBudget = 'low',
    fitnessGoal = 'Weight Loss',
  } = preferences || {};

  const targetCal = Number(calorieTarget) || 1800;
  const targetPro = Number(proteinTarget) || 120;

  // Determine budget tier string: 'low', 'moderate', or 'high'
  const bgtLower = (foodBudget || 'low').toLowerCase();
  let budgetTier = 'low';
  if (bgtLower.includes('mod') || bgtLower.includes('balanced')) budgetTier = 'moderate';
  else if (bgtLower.includes('high') || bgtLower.includes('premium')) budgetTier = 'high';

  // Determine diet category: 'vegetarian', 'nonVegetarian'
  const dietLower = (dietPreference || 'Vegetarian').toLowerCase();
  let isVeg = true;
  if (dietLower.includes('non') || dietLower.includes('chicken') || dietLower.includes('meat')) {
    isVeg = false;
  }
  const dietCategory = isVeg ? 'vegetarian' : 'nonVegetarian';

  // Base template target calories sum across 5 meals is 1680 kcal. Scale factor:
  const scaleMultiplier = Math.max(0.65, Math.min(1.6, targetCal / 1680));

  const mealKeys = ['breakfast', 'midMorningSnack', 'lunch', 'eveningSnack', 'dinner'];
  const mealDisplayNames = {
    breakfast: '1. Breakfast',
    midMorningSnack: '2. Mid-Morning Snack',
    lunch: '3. Lunch',
    eveningSnack: '4. Evening Snack',
    dinner: '5. Dinner',
  };

  let totalPlannedCal = 0;
  let totalPlannedPro = 0;
  let totalPlannedCarbs = 0;
  let totalPlannedFat = 0;

  const neverList = (preferences?.neverSuggestFoods || []).map((f) => f.toLowerCase());
  const seed = Number(preferences?.generationSeed) || Date.now();

  const meals = mealKeys.map((key, idx) => {
    // Select recipe template for meal category
    const categoryTemplates = FOOD_TEMPLATES[key]?.[budgetTier]?.[dietCategory] ||
      FOOD_TEMPLATES[key]?.['low']?.[dietCategory] ||
      FOOD_TEMPLATES[key]?.['low']?.['vegetarian'];

    // Filter out recipes that match neverSuggestFoods
    const validTemplates = categoryTemplates.filter((rec) => {
      const recStr = (rec.name + ' ' + (rec.alternative || '') + ' ' + rec.items.map((i) => i.name).join(' ')).toLowerCase();
      return !neverList.some((excluded) => recStr.includes(excluded));
    });

    // Score & Rank valid templates based on learned food preferences, explicit likes, and dislikes
    const foodPrefs = preferences?.foodPreferences || {};
    const explicitLikes = (preferences?.explicitLikes || []).map((f) => f.toLowerCase());
    const explicitDislikes = (preferences?.explicitDislikes || []).map((f) => f.toLowerCase());

    // Strict suppression of explicit dislikes
    const cleanValid = validTemplates.filter((rec) => {
      const recStr = (rec.name + ' ' + (rec.alternative || '') + ' ' + rec.items.map((i) => i.name).join(' ')).toLowerCase();
      return !explicitDislikes.some((dislike) => recStr.includes(dislike));
    });

    const candidateTemplates = cleanValid.length > 0 ? cleanValid : validTemplates;

    const scoredTemplates = candidateTemplates.map((rec) => {
      const recStr = (rec.name + ' ' + (rec.alternative || '') + ' ' + rec.items.map((i) => i.name).join(' ')).toLowerCase();
      let score = 1.0;
      Object.keys(foodPrefs).forEach((foodKey) => {
        if (recStr.includes(foodKey)) {
          score *= (foodPrefs[foodKey] || 1.0);
        }
      });
      // Explicit Likes boost
      explicitLikes.forEach((likeFood) => {
        if (recStr.includes(likeFood)) {
          score *= 2.5;
        }
      });
      return { rec, score };
    });

    scoredTemplates.sort((a, b) => b.score - a.score);
    const sortedValid = scoredTemplates.map((s) => s.rec);

    const rotIndex = Math.abs((seed + idx * 7) % Math.max(1, sortedValid.length));

    const recipe = sortedValid.length > 0
      ? sortedValid[rotIndex]
      : (categoryTemplates.find((rec) => {
        const recStr = (rec.name + ' ' + (rec.alternative || '') + ' ' + rec.items.map((i) => i.name).join(' ')).toLowerCase();
        return !neverList.some((excluded) => recStr.includes(excluded));
      }) || categoryTemplates[0]);

    // Scale food items by multiplier
    let mealCal = 0;
    let mealPro = 0;
    let mealCarb = 0;
    let mealFat = 0;

    const scaledItems = recipe.items.map((item) => {
      const scaledQty = Math.round(item.baseQty * scaleMultiplier * 10) / 10;
      const itemCal = Math.round(item.baseCal * scaleMultiplier);
      const itemPro = Math.round(item.basePro * scaleMultiplier);
      const itemCarb = Math.round(item.baseCarb * scaleMultiplier);
      const itemFat = Math.round(item.baseFat * scaleMultiplier);

      mealCal += itemCal;
      mealPro += itemPro;
      mealCarb += itemCarb;
      mealFat += itemFat;

      return {
        name: item.name,
        quantity: `${scaledQty} ${item.unit}`,
        calories: itemCal,
        protein_g: itemPro,
        carbs_g: itemCarb,
        fat_g: itemFat,
      };
    });

    totalPlannedCal += mealCal;
    totalPlannedPro += mealPro;
    totalPlannedCarbs += mealCarb;
    totalPlannedFat += mealFat;

    return {
      categoryKey: key,
      displayName: mealDisplayNames[key],
      title: recipe.name,
      items: scaledItems,
      alternative: recipe.alternative,
      calories: mealCal,
      protein_g: mealPro,
      carbs_g: mealCarb,
      fat_g: mealFat,
    };
  });

  const userTypeKey = (preferences?.userType || 'working_professional').toLowerCase();

  return {
    meta: {
      userType: userTypeKey,
      calorieTarget: targetCal,
      proteinTarget: targetPro,
      dietPreference: isVeg ? 'Vegetarian' : 'Non-Vegetarian',
      foodBudget: budgetTier.toUpperCase() + ' BUDGET',
      fitnessGoal,
      generatedAt: new Date().toISOString(),
    },
    flexibleMealSuggestion: {
      title: '🍕 Weekly Flexible Meal (Guilt-Free)',
      description: 'Enjoy 1 meal of your choice per week (e.g. Chicken Biryani, Pizza, or Parotta) without guilt. Maintain balanced hydration & active movement.',
      allowedFrequency: '1 meal / week',
    },
    summary: {
      targetCalories: targetCal,
      plannedCalories: totalPlannedCal,
      targetProtein: targetPro,
      plannedProtein: totalPlannedPro,
      totalCarbs: totalPlannedCarbs,
      totalFat: totalPlannedFat,
    },
    meals,
  };
}
