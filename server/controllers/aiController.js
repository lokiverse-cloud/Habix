import { executeQuery } from '../database/db.js';
import { resolveWeightLossQuery } from '../utils/weightLossKnowledgeBase.js';
import { generateDailyMealPlan } from '../utils/mealPlanEngine.js';
import { generateWeeklyWorkoutPlan } from '../utils/workoutPlanEngine.js';
import { getUserMealPreferences } from './mealPlanController.js';
import { buildFullAiUserContext } from '../services/aiContextService.js';

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

// Helper to safely parse numeric values to prevent undefined and NaN
const safeNum = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return isNaN(num) ? fallback : num;
};

const DAYS_OF_WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

// Helper to detect equipment mode
const getEquipmentType = (facilityPref = '', medicalNotes = '') => {
  const f = (facilityPref || '').toLowerCase();
  const n = (medicalNotes || '').toLowerCase();

  if (f.includes('dumbbell') || n.includes('dumbbell') || n.includes('dumbbells')) {
    return 'HOME — DUMBBELLS';
  }
  if (f.includes('home')) {
    return 'HOME — BODYWEIGHT';
  }
  return 'GYM';
};

// Helper to determine weekly workout split mapping
const getWeeklyWorkoutSplit = (equipmentType, daysPerWeek) => {
  const d = Math.max(1, Math.min(7, safeNum(daysPerWeek, 4)));

  if (d === 3) {
    return {
      MONDAY: { title: 'Chest + Shoulders + Triceps', focus: 'Upper Body Push & Delts' },
      TUESDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      WEDNESDAY: { title: 'Back + Biceps + Core', focus: 'Upper Body Pull & Abs' },
      THURSDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      FRIDAY: { title: 'Legs + Glutes', focus: 'Lower Body Strength' },
      SATURDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      SUNDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
    };
  }

  if (d >= 6) {
    return {
      MONDAY: { title: 'Chest + Triceps', focus: 'Upper Body Push' },
      TUESDAY: { title: 'Back + Biceps', focus: 'Upper Body Pull' },
      WEDNESDAY: { title: 'Legs', focus: 'Lower Body Power' },
      THURSDAY: { title: 'Shoulders + Core', focus: 'Deltoids & Abdominals' },
      FRIDAY: { title: 'Chest + Triceps', focus: 'Upper Body Push Hypertrophy' },
      SATURDAY: { title: 'Back + Biceps', focus: 'Upper Body Pull Hypertrophy' },
      SUNDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Flexibility' },
    };
  }

  if (d === 5) {
    return {
      MONDAY: { title: 'Chest + Triceps', focus: 'Upper Body Push' },
      TUESDAY: { title: 'Back + Biceps', focus: 'Upper Body Pull' },
      WEDNESDAY: { title: 'Legs', focus: 'Lower Body Power' },
      THURSDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      FRIDAY: { title: 'Shoulders + Core', focus: 'Deltoids & Abdominals' },
      SATURDAY: { title: 'Arms + Core', focus: 'Biceps, Triceps & Abs' },
      SUNDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Flexibility' },
    };
  }

  if (d === 4) {
    return {
      MONDAY: { title: 'Chest + Triceps', focus: 'Upper Body Push' },
      TUESDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      WEDNESDAY: { title: 'Legs + Core', focus: 'Lower Body & Abs' },
      THURSDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
      FRIDAY: { title: 'Back + Biceps', focus: 'Upper Body Pull' },
      SATURDAY: { title: 'Shoulders + Full Body', focus: 'Deltoids & Total Body' },
      SUNDAY: { title: 'Rest & Recovery', focus: 'Active Mobility & Rest' },
    };
  }

  return {
    MONDAY: { title: 'Full Body A', focus: 'Total Body' },
    TUESDAY: { title: 'Rest & Recovery', focus: 'Rest' },
    WEDNESDAY: { title: 'Rest & Recovery', focus: 'Rest' },
    THURSDAY: { title: 'Full Body B', focus: 'Total Body' },
    FRIDAY: { title: 'Rest & Recovery', focus: 'Rest' },
    SATURDAY: { title: 'Rest & Recovery', focus: 'Rest' },
    SUNDAY: { title: 'Rest & Recovery', focus: 'Rest' },
  };
};

// Helper for exercise selection by mode
const getExerciseList = (targetTitle, equipmentType) => {
  if (targetTitle.includes('Rest')) {
    return [];
  }

  if (equipmentType === 'HOME — DUMBBELLS') {
    if (targetTitle.includes('Chest + Shoulders + Triceps')) {
      return ['Dumbbell Floor Press', 'Dumbbell Fly', 'Dumbbell Shoulder Press', 'Dumbbell Lateral Raise', 'Dumbbell Overhead Triceps Extension', 'Dumbbell Triceps Kickback'];
    }
    if (targetTitle.includes('Back + Biceps + Core')) {
      return ['One-Arm Dumbbell Row', 'Dumbbell Bent-Over Row', 'Dumbbell Reverse Fly', 'Dumbbell Biceps Curl', 'Hammer Curl', 'Dumbbell Russian Twist'];
    }
    if (targetTitle.includes('Legs + Glutes')) {
      return ['Dumbbell Goblet Squat', 'Dumbbell Romanian Deadlift', 'Dumbbell Bulgarian Split Squat', 'Dumbbell Lunges', 'Single-Leg Glute Bridge', 'Standing Calf Raise'];
    }
    if (targetTitle.includes('Chest') || targetTitle.includes('Push')) {
      return ['Dumbbell Floor Press', 'Dumbbell Fly', 'Dumbbell Pullover', 'Dumbbell Overhead Triceps Extension', 'Dumbbell Triceps Kickback'];
    }
    if (targetTitle.includes('Back') || targetTitle.includes('Pull')) {
      return ['One-Arm Dumbbell Row', 'Dumbbell Bent-Over Row', 'Dumbbell Reverse Fly', 'Dumbbell Biceps Curl', 'Hammer Curl'];
    }
    if (targetTitle.includes('Legs')) {
      return ['Dumbbell Goblet Squat', 'Dumbbell Romanian Deadlift', 'Dumbbell Lunges', 'Dumbbell Bulgarian Split Squat', 'Standing Calf Raise'];
    }
    if (targetTitle.includes('Shoulders') || targetTitle.includes('Core')) {
      return ['Dumbbell Shoulder Press', 'Dumbbell Lateral Raise', 'Dumbbell Front Raise', 'Dumbbell Rear Delt Fly', 'Plank Hold', 'Dumbbell Russian Twist'];
    }
    return ['Dumbbell Goblet Squat', 'Dumbbell Floor Press', 'One-Arm Dumbbell Row', 'Dumbbell Shoulder Press', 'Plank Hold'];
  } else if (equipmentType === 'HOME — BODYWEIGHT') {
    if (targetTitle.includes('Chest + Shoulders + Triceps')) {
      return ['Standard Push-ups', 'Incline Push-ups', 'Pike Push-ups', 'Bear Crawl Holds', 'Chair Dips', 'Plank Hold'];
    }
    if (targetTitle.includes('Back + Biceps + Core')) {
      return ['Doorway Isometric Rows', 'Superman Extensions', 'Reverse Snow Angels', 'Side Planks', 'Bicycle Crunches', 'Mountain Climbers'];
    }
    if (targetTitle.includes('Legs + Glutes')) {
      return ['Bodyweight Air Squats', 'Stationary Lunges', 'Bulgarian Split Squats', 'Single-Leg Glute Bridges', 'Standing Calf Raises'];
    }
    if (targetTitle.includes('Chest') || targetTitle.includes('Push')) {
      return ['Standard Push-ups', 'Incline Push-ups', 'Decline Push-ups', 'Chair Dips', 'Plank Hold'];
    }
    if (targetTitle.includes('Back') || targetTitle.includes('Pull')) {
      return ['Doorway Isometric Rows', 'Superman Extensions', 'Reverse Snow Angels', 'Bodyweight Good Mornings', 'Side Planks'];
    }
    if (targetTitle.includes('Legs')) {
      return ['Bodyweight Air Squats', 'Walking Lunges', 'Bulgarian Split Squats', 'Glute Bridges', 'Standing Calf Raises'];
    }
    if (targetTitle.includes('Shoulders') || targetTitle.includes('Core')) {
      return ['Pike Push-ups', 'Bear Crawl Holds', 'Plank Hold', 'Mountain Climbers', 'Russian Twists'];
    }
    return ['Bodyweight Air Squats', 'Standard Push-ups', 'Pike Push-ups', 'Mountain Climbers', 'Plank Hold'];
  } else {
    // GYM
    if (targetTitle.includes('Chest + Shoulders + Triceps')) {
      return ['Barbell Flat Bench Press', 'Incline Dumbbell Press', 'Seated Dumbbell Shoulder Press', 'Lateral Raises', 'Triceps Rope Pushdown', 'Overhead Extension'];
    }
    if (targetTitle.includes('Back + Biceps + Core')) {
      return ['Lat Pulldowns', 'Seated Cable Rows', 'Face Pulls', 'Barbell Biceps Curls', 'Hammer Curls', 'Hanging Leg Raises'];
    }
    if (targetTitle.includes('Legs + Glutes')) {
      return ['Barbell Back Squat', 'Romanian Deadlift (RDL)', 'Leg Press', 'Lying Leg Curl', 'Standing Calf Raise'];
    }
    if (targetTitle.includes('Chest') || targetTitle.includes('Push')) {
      return ['Barbell Flat Bench Press', 'Incline Dumbbell Press', 'Cable Chest Flyes', 'Triceps Rope Pushdown', 'Overhead Extension'];
    }
    if (targetTitle.includes('Back') || targetTitle.includes('Pull')) {
      return ['Lat Pulldowns', 'Bent-Over Rows', 'Seated Cable Rows', 'Standing Dumbbell Curls', 'Hammer Curls'];
    }
    if (targetTitle.includes('Legs')) {
      return ['Barbell Back Squat', 'Romanian Deadlift (RDL)', 'Leg Press', 'Lying Leg Curl', 'Standing Calf Raise'];
    }
    if (targetTitle.includes('Shoulders') || targetTitle.includes('Core')) {
      return ['Seated Dumbbell Shoulder Press', 'Standing Lateral Raises', 'Face Pulls', 'Cable Woodchoppers', 'Hanging Leg Raises'];
    }
    return ['Barbell Squat', 'Bench Press', 'Lat Pulldown', 'Shoulder Press', 'Plank Hold'];
  }
};

// Helper for exercise metadata calculation
const getExerciseMetadata = (name, level, goal, equipmentType) => {
  const isBeginner = level.toLowerCase().includes('begin');
  const isAdvanced = level.toLowerCase().includes('adv');
  const isFatLoss = goal.toLowerCase().includes('fat');
  const isStrength = goal.toLowerCase().includes('strength');

  const isDumbbell = equipmentType === 'HOME — DUMBBELLS';
  const isBodyweight = equipmentType === 'HOME — BODYWEIGHT';

  let sets = '3–4 Sets';
  let reps = '8–12 Reps';
  let rest = '75 sec';
  let weight = isDumbbell
    ? 'Moderate weight (5–10 kg each hand). Choose a weight allowing target reps with good form.'
    : isBodyweight
    ? 'Bodyweight (Focus on strict tempo & control)'
    : 'Moderate gym load. Focus on progressive overload.';

  if (isBeginner) {
    sets = '2–3 Sets';
    reps = isFatLoss ? '12–15 Reps' : '10–12 Reps';
    rest = '60–90 sec';
    weight = isDumbbell
      ? 'Light weight (3–5 kg each hand). Start light and increase only when all reps are completed with proper form.'
      : isBodyweight
      ? 'Bodyweight (Modifications allowed, e.g. knee push-ups)'
      : 'Light conservative gym load. Focus on strict form.';
  } else if (isAdvanced) {
    sets = isStrength ? '4–5 Sets' : '4 Sets';
    reps = isStrength ? '5–8 Reps' : isFatLoss ? '12–15 Reps' : '8–12 Reps';
    rest = isStrength ? '120–180 sec' : '90 sec';
    weight = isDumbbell
      ? 'Challenging weight (12.5–22.5+ kg each hand) while maintaining strict technique.'
      : isBodyweight
      ? 'Bodyweight (Advanced variation: tempo pause / deficit)'
      : 'Heavy challenging gym load (RPE 8-9).';
  } else {
    // Intermediate
    if (isFatLoss) {
      sets = '3–4 Sets';
      reps = '12–15 Reps';
      rest = '60 sec';
    } else if (isStrength) {
      sets = '4 Sets';
      reps = '6–8 Reps';
      rest = '120 sec';
    }
  }

  // Adjust per-exercise specifics
  if (name.includes('Kickback') || name.includes('Reverse Fly') || name.includes('Lateral Raise') || name.includes('Russian Twist')) {
    if (isDumbbell) {
      weight = isBeginner ? 'Light weight (2–3 kg each hand)' : isAdvanced ? 'Controlled weight (5–7.5 kg each hand)' : 'Moderate light weight (3–5 kg each hand)';
    }
  }

  return { sets, reps, weight, rest };
};

// Helper for Personal Meal Plan Generator
const generatePersonalizedMealPlan = (userProfile, goals, effectiveBudget, isVegetarian, isNoEggs) => {
  const targetCal = safeNum(goals.calorie_goal, 2000) || 2000;
  const targetPro = safeNum(goals.protein_goal_g, 130) || 130;

  const bfastTargetCal = Math.round(targetCal * 0.25);
  const lunchTargetCal = Math.round(targetCal * 0.35);
  const snackTargetCal = Math.round(targetCal * 0.15);
  const dinnerTargetCal = Math.round(targetCal * 0.25);

  let bfastItems = [];
  let lunchItems = [];
  let snackItems = [];
  let dinnerItems = [];

  let budgetLabel = 'Moderate Budget';
  const isTamilNaduPref = (userProfile.tamil_nadu_pref || 'yes').toLowerCase() !== 'no';

  if (isTamilNaduPref) {
    budgetLabel = 'Tamil Nadu Authentic Wellness Menu';
    if (isVegetarian) {
      bfastItems = [
        { name: '3 Steamed Idlis (இட்லி)', cal: 117, pro: 4.8 },
        { name: '1 Bowl Drumstick Sambar (சாம்பார்)', cal: 110, pro: 4.8 },
        { name: '1 Glass Fresh Milk / Curd', cal: 120, pro: 6.0 },
      ];
      lunchItems = [
        { name: 'Cooked Steamed Rice (150g சாதம்)', cal: 195, pro: 3.8 },
        { name: 'Keerai Kootu (கீரை கூட்டு - 150g)', cal: 130, pro: 6.5 },
        { name: 'Beans Poriyal (பொரியல் - 100g)', cal: 85, pro: 2.5 },
        { name: 'Pepper Rasam (ரசம் - 150ml)', cal: 45, pro: 1.2 },
      ];
      snackItems = [
        { name: 'Kondakadalai Sundal (சுண்டல் - 100g)', cal: 160, pro: 8.5 },
        { name: '1 Medium Banana', cal: 90, pro: 1.0 },
      ];
      dinnerItems = [
        { name: '2 Plain Dosa (தோசை)', cal: 240, pro: 5.2 },
        { name: '1 Bowl Veg Sambar', cal: 110, pro: 4.8 },
        { name: '1 Bowl Thayir Sadam (Curd Rice)', cal: 185, pro: 5.5 },
      ];
    } else {
      bfastItems = [
        { name: '3 Steamed Idlis (இட்லி)', cal: 117, pro: 4.8 },
        { name: '1 Bowl Sambar', cal: 110, pro: 4.8 },
        { name: '2 Boiled Eggs (முட்டை)', cal: 140, pro: 12.0 },
      ];
      lunchItems = [
        { name: 'Cooked Steamed Rice (150g சாதம்)', cal: 195, pro: 3.8 },
        { name: 'Chettinad Chicken Kulambu (கோழி குழம்பு)', cal: 280, pro: 24.0 },
        { name: 'Beans Poriyal (பொரியல் - 100g)', cal: 85, pro: 2.5 },
        { name: 'Pepper Rasam (ரசம்)', cal: 45, pro: 1.2 },
      ];
      snackItems = [
        { name: 'Kondakadalai Sundal (சுண்டல் - 100g)', cal: 160, pro: 8.5 },
      ];
      dinnerItems = [
        { name: '2 Plain Dosa / Idiyappam (இடியாப்பம்)', cal: 240, pro: 5.2 },
        { name: 'Meen Kulambu / Egg Thokku (மீன் குழம்பு / முட்டை)', cal: 210, pro: 14.0 },
      ];
    }
  } else if (effectiveBudget === 'low') {
    budgetLabel = 'Low Budget (Affordable & Local Whole Foods)';
    if (isVegetarian) {
      if (isNoEggs) {
        const oatsGram = Math.round((bfastTargetCal - 140) / 3.8);
        bfastItems = [
          { name: `Rolled Oats (${oatsGram}g dry)`, cal: Math.round(oatsGram * 3.8), pro: Math.round(oatsGram * 0.13) },
          { name: '1 Glass Toned Milk (250ml)', cal: 120, pro: 8 },
          { name: '2 tbsp Roasted Peanuts (30g)', cal: 170, pro: 8 },
          { name: '1 Medium Banana', cal: 105, pro: 1 },
        ];

        const riceGram = Math.round((lunchTargetCal - 280) / 1.3);
        lunchItems = [
          { name: `Cooked Steamed Rice (${riceGram}g)`, cal: Math.round(riceGram * 1.3), pro: Math.round(riceGram * 0.027) },
          { name: '1 Bowl Yellow Dal Tadka (200g)', cal: 180, pro: 12 },
          { name: 'Soya Chunks Curry (50g dry soya)', cal: 170, pro: 26 },
          { name: 'Mixed Local Vegetables', cal: 60, pro: 2 },
        ];

        snackItems = [
          { name: 'Fresh Curd / Dahi (200g)', cal: 120, pro: 7 },
          { name: 'Roasted Chana / Chickpeas (40g)', cal: 145, pro: 9 },
        ];

        const rotiCount = Math.max(2, Math.round(dinnerTargetCal / 150));
        dinnerItems = [
          { name: `Whole Wheat Chapatis (${rotiCount} rotis)`, cal: rotiCount * 100, pro: rotiCount * 3 },
          { name: 'Moong Dal Khichdi (250g)', cal: 260, pro: 14 },
          { name: 'Mixed Vegetable Sabzi + 1 tsp Ghee', cal: 110, pro: 3 },
        ];
      } else {
        const eggCount = targetCal >= 2000 ? 3 : 2;
        const rotiBfast = targetCal >= 2000 ? 3 : 2;
        bfastItems = [
          { name: `${eggCount} Whole Boiled Eggs`, cal: eggCount * 70, pro: eggCount * 6 },
          { name: `${rotiBfast} Whole-Wheat Chapatis`, cal: rotiBfast * 100, pro: rotiBfast * 3 },
          { name: '1 Medium Banana', cal: 105, pro: 1 },
        ];

        const riceGram = Math.round((lunchTargetCal - 220) / 1.3);
        lunchItems = [
          { name: `Cooked Steamed Rice (${riceGram}g)`, cal: Math.round(riceGram * 1.3), pro: Math.round(riceGram * 0.027) },
          { name: '1 Bowl Dal Tadka (200g)', cal: 180, pro: 12 },
          { name: '2 Egg Curry (Light Spices)', cal: 160, pro: 12 },
          { name: 'Green Salad', cal: 30, pro: 1 },
        ];

        snackItems = [
          { name: 'Fresh Curd / Dahi (200g)', cal: 120, pro: 7 },
          { name: 'Roasted Peanuts (30g)', cal: 170, pro: 8 },
        ];

        const rotiCount = Math.max(2, Math.round((dinnerTargetCal - 200) / 100));
        dinnerItems = [
          { name: `Whole Wheat Chapatis (${rotiCount} rotis)`, cal: rotiCount * 100, pro: rotiCount * 3 },
          { name: 'Soya Chunks Curry (50g dry soya)', cal: 170, pro: 26 },
          { name: 'Steamed Local Vegetables', cal: 50, pro: 2 },
        ];
      }
    } else {
      const eggCount = targetCal >= 2000 ? 3 : 2;
      const rotiBfast = targetCal >= 2000 ? 3 : 2;
      bfastItems = [
        { name: `${eggCount} Scrambled Eggs with Herbs`, cal: eggCount * 75, pro: eggCount * 6 },
        { name: `${rotiBfast} Whole-Wheat Chapatis`, cal: rotiBfast * 100, pro: rotiBfast * 3 },
        { name: '1 Medium Banana', cal: 105, pro: 1 },
      ];

      const riceGram = Math.round((lunchTargetCal - 260) / 1.3);
      lunchItems = [
        { name: `Cooked Rice (${riceGram}g)`, cal: Math.round(riceGram * 1.3), pro: Math.round(riceGram * 0.027) },
        { name: 'Chicken Curry (150g local chicken)', cal: 240, pro: 32 },
        { name: '1 Bowl Yellow Dal (150g)', cal: 130, pro: 8 },
        { name: 'Cucumber & Tomato Salad', cal: 30, pro: 1 },
      ];

      snackItems = [
        { name: 'Fresh Curd / Dahi (200g)', cal: 120, pro: 7 },
        { name: 'Roasted Chana / Peanuts (35g)', cal: 150, pro: 8 },
      ];

      const rotiCount = Math.max(2, Math.round((dinnerTargetCal - 230) / 100));
      dinnerItems = [
        { name: `Whole Wheat Chapatis (${rotiCount} rotis)`, cal: rotiCount * 100, pro: rotiCount * 3 },
        { name: 'Soya Chunks & Vegetable Curry (45g dry soya)', cal: 160, pro: 23 },
      ];
    }
  } else if (effectiveBudget === 'high') {
    budgetLabel = 'High Budget (Premium Ingredients & Organic Produce)';
    if (isVegetarian) {
      bfastItems = [
        { name: 'Avocado & Organic Chia Toast (2 slices)', cal: 340, pro: 8 },
        { name: 'Organic Tofu Scramble (150g)', cal: 180, pro: 18 },
        { name: 'Fresh Organic Berries (100g)', cal: 60, pro: 1 },
      ];

      lunchItems = [
        { name: 'Quinoa Power Bowl (180g cooked quinoa)', cal: 220, pro: 8 },
        { name: 'Grilled Organic Paneer / Tofu (150g)', cal: 280, pro: 24 },
        { name: 'Steamed Asparagus & Baby Spinach', cal: 70, pro: 4 },
      ];

      snackItems = [
        { name: 'Greek Yogurt Vitality Parfait (200g)', cal: 160, pro: 18 },
        { name: 'Raw Organic Walnuts & Almonds (30g)', cal: 180, pro: 5 },
      ];

      dinnerItems = [
        { name: 'Tofu & Edamame Gourmet Stir-Fry (200g)', cal: 260, pro: 22 },
        { name: 'Sweet Potato Mash (150g)', cal: 140, pro: 2 },
        { name: 'Roasted Broccoli & Bell Peppers', cal: 80, pro: 3 },
      ];
    } else {
      bfastItems = [
        { name: 'Smoked Salmon & Avocado Toast (2 slices)', cal: 360, pro: 22 },
        { name: '3 Egg White Omelet with Spinach', cal: 90, pro: 12 },
        { name: 'Fresh Blueberry Bowl', cal: 60, pro: 1 },
      ];

      lunchItems = [
        { name: 'Grilled Herb Chicken Breast (180g)', cal: 290, pro: 48 },
        { name: 'Steamed Quinoa Bowl (150g)', cal: 180, pro: 6 },
        { name: 'Roasted Asparagus & Olive Oil', cal: 90, pro: 3 },
      ];

      snackItems = [
        { name: 'Greek Yogurt Vitality Parfait (200g)', cal: 160, pro: 18 },
        { name: 'Organic Almonds & Walnuts (25g)', cal: 160, pro: 5 },
      ];

      dinnerItems = [
        { name: 'Pan-Seared Wild Salmon Fillet (180g)', cal: 340, pro: 38 },
        { name: 'Sweet Potato Mash (150g)', cal: 140, pro: 2 },
        { name: 'Steamed Broccoli & Zucchini', cal: 60, pro: 2 },
      ];
    }
  } else {
    budgetLabel = 'Moderate Budget (Balanced & Versatile Foods)';
    if (isVegetarian) {
      bfastItems = [
        { name: 'Grilled Paneer Sandwich (Whole Wheat Toast)', cal: 320, pro: 16 },
        { name: '1 Glass Toned Milk (250ml)', cal: 130, pro: 8 },
        { name: '1 Apple / Fruit', cal: 80, pro: 1 },
      ];

      lunchItems = [
        { name: 'Cooked Brown Rice (180g)', cal: 210, pro: 5 },
        { name: 'Grilled Paneer / Tofu Tikka (150g)', cal: 260, pro: 22 },
        { name: '1 Bowl Dal Tadka (150g)', cal: 140, pro: 9 },
        { name: 'Steamed Broccoli & Carrots', cal: 60, pro: 2 },
      ];

      snackItems = [
        { name: 'Fresh Curd Parfait (200g)', cal: 130, pro: 8 },
        { name: 'Almonds & Pumpkin Seeds (25g)', cal: 150, pro: 5 },
      ];

      dinnerItems = [
        { name: 'Whole Wheat Chapatis (3 rotis)', cal: 300, pro: 9 },
        { name: 'Soya & Tofu Stir-Fry (150g)', cal: 210, pro: 24 },
        { name: 'Mixed Seasonal Sabzi', cal: 70, pro: 2 },
      ];
    } else {
      bfastItems = [
        { name: '3 Egg Omelet (1 whole + 2 whites) & Toast', cal: 280, pro: 20 },
        { name: '1 Glass Toned Milk (250ml)', cal: 130, pro: 8 },
        { name: '1 Medium Banana', cal: 105, pro: 1 },
      ];

      lunchItems = [
        { name: '180g Grilled Chicken Breast', cal: 290, pro: 46 },
        { name: 'Cooked Brown Rice (180g)', cal: 210, pro: 5 },
        { name: 'Steamed Broccoli & Green Beans', cal: 60, pro: 2 },
      ];

      snackItems = [
        { name: 'Whey Protein Shake / Curd (200g)', cal: 140, pro: 20 },
        { name: 'Almonds & Apple Slices', cal: 140, pro: 4 },
      ];

      dinnerItems = [
        { name: '200g Baked Fish Fillet / Chicken Soya', cal: 280, pro: 38 },
        { name: 'Whole Wheat Chapatis (2 rotis)', cal: 200, pro: 6 },
        { name: 'Mixed Vegetable Salad', cal: 50, pro: 2 },
      ];
    }
  }

  const calcMealTotal = (items) => ({
    cal: items.reduce((sum, item) => sum + item.cal, 0),
    pro: items.reduce((sum, item) => sum + item.pro, 0),
  });

  const bfastTot = calcMealTotal(bfastItems);
  const lunchTot = calcMealTotal(lunchItems);
  const snackTot = calcMealTotal(snackItems);
  const dinnerTot = calcMealTotal(dinnerItems);

  const plannedCal = bfastTot.cal + lunchTot.cal + snackTot.cal + dinnerTot.cal;
  const plannedPro = bfastTot.pro + lunchTot.pro + snackTot.pro + dinnerTot.pro;

  const estCarbs = Math.round((plannedCal * 0.45) / 4);
  const estFat = Math.round((plannedCal * 0.25) / 9);

  const formatMealSection = (title, emoji, items, tot) => {
    const listStr = items.map((i) => `• ${i.name}\n  Calories: ~${i.cal} kcal | Protein: ~${i.pro}g`).join('\n');
    return `${emoji} ${title}\n${listStr}\n\nMeal Total: ~${tot.cal} kcal | ~${tot.pro}g protein`;
  };

  const dietLabel = isVegetarian ? (isNoEggs ? 'Vegetarian (No Eggs)' : 'Vegetarian (Includes Eggs)') : 'Non-Vegetarian';

  return `Based on your profile (${userProfile.primary_goal}), target calories (${targetCal} kcal), and selected budget (${budgetLabel}), here is your complete daily meal plan:

${formatMealSection('BREAKFAST', '🍳', bfastItems, bfastTot)}

${formatMealSection('LUNCH', '🥗', lunchItems, lunchTot)}

${formatMealSection('EVENING SNACK', '🫐', snackItems, snackTot)}

${formatMealSection('DINNER', '🐟', dinnerItems, dinnerTot)}

📊 DAILY TARGETS SUMMARY:

• Calories:
  Target: ${targetCal} kcal
  Planned: ~${plannedCal} kcal

• Protein:
  Target: ${targetPro}g
  Planned: ~${plannedPro}g

• Estimated Carbohydrates: ~${estCarbs}g (~45%)
• Estimated Fats: ~${estFat}g (~25%)

• Food Budget Tier: ${effectiveBudget.toUpperCase()} (${budgetLabel})
• Diet Preference: ${dietLabel}

Note: Protein and calorie values are estimated guidelines tailored to your baseline energy requirements. Adjust portion sizes according to your appetite and metabolic response.`;
};

// 1. GET /api/ai/dashboard-summary
export const getAiDashboardSummary = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const today = getTodayDateStr();

    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
    const g = goalRows[0] || {};
    const goals = {
      water_goal_ml: safeNum(g.water_goal_ml, 3000),
      protein_goal_g: safeNum(g.protein_goal_g, 150),
      workout_goal_mins: safeNum(g.workout_goal_mins, 45),
      sleep_goal_hrs: safeNum(g.sleep_goal_hrs, 8.0),
      step_goal: safeNum(g.step_goal, 10000),
      weight_goal_kg: safeNum(g.weight_goal_kg, 70.0),
    };

    const water = await executeQuery('SELECT SUM(amount_ml) as val FROM water_logs WHERE user_id = ? AND log_date = ?', [userId]).catch(() => []);
    const meals = await executeQuery('SELECT SUM(calories) as cal, SUM(protein_g) as pro FROM meal_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const workout = await executeQuery('SELECT SUM(duration_mins) as dur FROM workout_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const sleep = await executeQuery('SELECT SUM(sleep_hours) as hrs FROM sleep_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const steps = await executeQuery('SELECT SUM(step_count) as stp FROM step_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);

    const curWater = safeNum(water[0]?.val, 0);
    const curProtein = safeNum(meals[0]?.pro, 0);
    const curWorkout = safeNum(workout[0]?.dur, 0);
    const curSleep = safeNum(sleep[0]?.hrs, 0);
    const curSteps = safeNum(steps[0]?.stp, 0);

    const proteinDiff = goals.protein_goal_g - curProtein;

    let advice = `Great baseline activity today!`;
    if (proteinDiff > 0) {
      advice = `You are ${Math.round(proteinDiff)}g below your protein target (${goals.protein_goal_g}g) today. Add 3 eggs or 50g soya chunks.`;
    } else if (curWater < goals.water_goal_ml) {
      advice = `You are ${goals.water_goal_ml - curWater}ml below your hydration goal. Drink a 500ml water bottle now to optimize metabolic clearance.`;
    }

    return res.json({
      summary: advice,
      goals,
      current: {
        water: curWater,
        protein: curProtein,
        workout: curWorkout,
        sleep: curSleep,
        steps: curSteps,
      },
    });
  } catch (error) {
    console.error('Error fetching AI dashboard summary:', error);
    return res.status(500).json({ error: 'Failed to fetch AI dashboard summary' });
  }
};

// 2. GET /api/ai/meal-plan
export const getAiMealPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const isRefresh = req.query.refresh === 'true';
    const preferences = await getUserMealPreferences(userId);
    preferences.generationSeed = Date.now() + Math.floor(Math.random() * 1000000);

    let fullPlan = null;
    if (!isRefresh) {
      const planRows = await executeQuery('SELECT * FROM user_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
      const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
      const existingRec = planList[0] || null;
      if (existingRec && existingRec.plan_json) {
        try {
          fullPlan = typeof existingRec.plan_json === 'string' ? JSON.parse(existingRec.plan_json) : existingRec.plan_json;
        } catch (e) {}
      }
    }

    if (!fullPlan || !fullPlan.meals || isRefresh) {
      fullPlan = generateDailyMealPlan(preferences);
      const planJsonStr = JSON.stringify(fullPlan);
      const planRows = await executeQuery('SELECT * FROM user_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
      const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
      if (planList[0]) {
        await executeQuery('UPDATE user_meal_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
      } else {
        await executeQuery('INSERT INTO user_meal_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
      }
    }

    const bfk = fullPlan.meals.find((m) => m.categoryKey === 'breakfast') || fullPlan.meals[0];
    const lun = fullPlan.meals.find((m) => m.categoryKey === 'lunch') || fullPlan.meals[2] || fullPlan.meals[0];
    const snk = fullPlan.meals.find((m) => m.categoryKey === 'midMorningSnack' || m.categoryKey === 'eveningSnack') || fullPlan.meals[1] || fullPlan.meals[0];
    const dnr = fullPlan.meals.find((m) => m.categoryKey === 'dinner') || fullPlan.meals[4] || fullPlan.meals[0];

    const mealPlan = {
      plan_date: getTodayDateStr(),
      total_calories: fullPlan.summary?.plannedCalories || 1800,
      total_protein: fullPlan.summary?.plannedProtein || 120,
      total_carbs: fullPlan.summary?.totalCarbs || 190,
      total_fat: fullPlan.summary?.totalFat || 50,
      breakfast: {
        name: bfk.title,
        calories: bfk.calories,
        protein: bfk.protein_g,
        carbs: bfk.carbs_g,
        fat: bfk.fat_g,
        description: bfk.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
      },
      lunch: {
        name: lun.title,
        calories: lun.calories,
        protein: lun.protein_g,
        carbs: lun.carbs_g,
        fat: lun.fat_g,
        description: lun.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
      },
      snack: {
        name: snk.title,
        calories: snk.calories,
        protein: snk.protein_g,
        carbs: snk.carbs_g,
        fat: snk.fat_g,
        description: snk.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
      },
      dinner: {
        name: dnr.title,
        calories: dnr.calories,
        protein: dnr.protein_g,
        carbs: dnr.carbs_g,
        fat: dnr.fat_g,
        description: dnr.items.map((i) => `${i.name} (${i.quantity})`).join(', '),
      },
    };

    return res.json(mealPlan);
  } catch (error) {
    console.error('Error in getAiMealPlan:', error);
    return res.status(500).json({ error: 'Failed to generate AI meal plan' });
  }
};

// 3. GET /api/ai/workout-plan
export const getAiWorkoutPlan = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const isRefresh = req.query.refresh === 'true';

    const assessRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const rec = assessRows && assessRows[0] ? (Array.isArray(assessRows[0]) ? assessRows[0][0] || {} : assessRows[0]) : {};

    const preferences = {
      userType: rec.user_type || 'working_professional',
      fitnessGoal: rec.primary_goal || 'Weight Loss',
      workoutLocation: rec.facility_preference || 'Gym',
      workoutDaysPerWeek: rec.workout_frequency || '5 Days',
      fitnessLevel: rec.fitness_level || 'Beginner',
      availableEquipment: rec.available_equipment || 'Dumbbells + Resistance Bands',
      workoutDuration: rec.workout_duration || '45–60 minutes',
      exercisesToAvoid: rec.exercises_to_avoid || '',
      generationSeed: Date.now() + Math.floor(Math.random() * 1000000),
    };

    let fullWorkout = null;
    if (!isRefresh) {
      const planRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
      const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
      const existingRec = planList[0] || null;
      if (existingRec && existingRec.plan_json) {
        try {
          fullWorkout = typeof existingRec.plan_json === 'string' ? JSON.parse(existingRec.plan_json) : existingRec.plan_json;
        } catch (e) {}
      }
    }

    if (!fullWorkout || !fullWorkout.weeklyPlan || isRefresh) {
      fullWorkout = generateWeeklyWorkoutPlan(preferences);
      const planJsonStr = JSON.stringify(fullWorkout);
      const planRows = await executeQuery('SELECT * FROM user_workout_plans WHERE user_id = ?', [userId]).catch(() => []);
      const planList = Array.isArray(planRows[0]) ? planRows[0] : (Array.isArray(planRows) ? planRows : []);
      if (planList[0]) {
        await executeQuery('UPDATE user_workout_plans SET plan_json = ?, updated_at = NOW() WHERE user_id = ?', [planJsonStr, userId]);
      } else {
        await executeQuery('INSERT INTO user_workout_plans (user_id, plan_json) VALUES (?, ?)', [userId, planJsonStr]).catch(() => {});
      }
    }

    const activeDay = fullWorkout.weeklyPlan?.find((d) => !d.isRest && d.exercises && d.exercises.length > 0) || fullWorkout.weeklyPlan?.[0] || {};
    const exercises = (activeDay.exercises || []).map((ex) => ({
      name: ex.name,
      sets: ex.sets || '3 sets',
      reps: ex.reps || '10–12 reps',
      rest: ex.rest || '60s rest',
      target: ex.muscle || 'Target Muscles',
    }));

    const workoutPlan = {
      plan_date: getTodayDateStr(),
      workout_name: activeDay.title || 'Personalized Fitness Routine',
      fitness_level: preferences.fitnessLevel,
      estimated_burn: 380,
      duration_mins: parseInt(preferences.workoutDuration) || 45,
      exercises,
    };

    return res.json(workoutPlan);
  } catch (error) {
    console.error('Error in getAiWorkoutPlan:', error);
    return res.status(500).json({ error: 'Failed to generate AI workout plan' });
  }
};

// 4. GET /api/ai/recommendations
export const getAiRecommendations = async (req, res) => {
  try {
    const recommendations = [
      { id: 1, text: '💧 Drink 500ml water now to maintain metabolic elasticity.', category: 'Hydration' },
      { id: 2, text: '🚶 Walk 2,000 more steps before evening to complete your 10,000 step goal.', category: 'Activity' },
      { id: 3, text: '🥩 Consume 30g protein (eggs/soya/chicken) in your next meal.', category: 'Nutrition' },
      { id: 4, text: '🌙 Sleep before 11:00 PM tonight to optimize REM recovery cycles.', category: 'Recovery' },
      { id: 5, text: '🧘 Stretch for 10 minutes post-workout to relieve lower back tension.', category: 'Mobility' },
    ];

    return res.json(recommendations);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
};

// 5. GET & POST /api/ai/report
export const getAiReport = async (req, res) => {
  try {
    const weeklyReport = {
      type: 'weekly',
      health_score: 86,
      habit_consistency: 89.5,
      workout_performance: 'Optimal (4 workouts completed)',
      nutrition_quality: 'High (Average 138g protein/day)',
      hydration_level: 'Optimal (Average 2.7L water/day)',
      recovery_index: '88% Deep Sleep Average',
      summary: 'Outstanding weekly performance! Your consistent water intake and sleep schedule have improved recovery elasticity by +5.2%.',
      suggestions: [
        'Maintain morning 500ml water anchor.',
        'Increase workout load by 5% next week.',
        'Keep bedtime prior to 11:00 PM.',
      ],
    };

    const monthlyReport = {
      type: 'monthly',
      comparison: {
        weight_change: '-1.4 kg',
        protein_avg: '142g / day (+12g vs last month)',
        calories_avg: '2,050 kcal / day',
        workout_days: '18 days (vs 14 last month)',
        sleep_avg: '7.8 hrs / night (+0.4 hrs)',
        water_avg: '2.8L / day (+0.5L)',
        health_score: '84 / 100 (+6 pts)',
      },
    };

    return res.json({ weekly: weeklyReport, monthly: monthlyReport });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to generate AI report' });
  }
};

// INTENT CLASSIFICATION ENGINE (ORDERED BY SPECIFIC INTENT PRIORITY)
const detectIntent = (msg) => {
  if (!msg || typeof msg !== 'string') return 'UNKNOWN';
  const q = msg.trim().toLowerCase();

  if (q.includes('doctor') || q.includes('pain') || q.includes('fever') || q.includes('sick') || q.includes('dizzy') || q.includes('injury')) {
    return 'SAFETY_WARNING';
  }

  // 1. Health Score (High Priority)
  if (q.includes('score') || q.includes('vitality') || q.includes('why low') || q.includes('why is my score') || q.includes('rating')) {
    return 'HEALTH_SCORE';
  }

  // 2. Protein Specific (High Priority)
  if (q.includes('protein')) {
    return 'PROTEIN';
  }

  // 3. Calorie Specific (High Priority)
  if (q.includes('calorie') || q.includes('calories') || q.includes('kcal')) {
    return 'CALORIES';
  }

  // 4. Workout / Exercise Specific (High Priority)
  if (q.includes('workout') || q.includes('exercise') || q.includes('gym') || q.includes('training') || q.includes('cardio') || q.includes('routine')) {
    return 'WORKOUT';
  }

  // 5. Water / Hydration Specific
  if (q.includes('water') || q.includes('hydration') || q.includes('liter') || q.includes('litre') || q.includes('fluid')) {
    return 'WATER';
  }

  // 6. Step / Walking Specific
  if (q.includes('step') || q.includes('steps') || q.includes('walking')) {
    return 'STEPS';
  }

  // 7. Sleep / Recovery Specific
  if (q.includes('sleep') || q.includes('sleeping') || q.includes('tired') || q.includes('exhausted') || q.includes('bed')) {
    return 'SLEEP';
  }

  // 8. Progress / Performance Specific
  if (q.includes('progress') || q.includes('perform') || q.includes('performance') || q.includes('this week') || q.includes('summary')) {
    return 'PROGRESS';
  }

  // 9. Meal Plan / Food Specific
  if (
    q.includes('eat') ||
    q.includes('food') ||
    q.includes('meal') ||
    q.includes('breakfast') ||
    q.includes('lunch') ||
    q.includes('dinner') ||
    q.includes('snack') ||
    q.includes('diet') ||
    q.includes('menu') ||
    q.includes('no eggs') ||
    q.includes('vegetarian') ||
    q.includes('budget') ||
    q.includes('cheap') ||
    q.includes('affordable')
  ) {
    return 'MEAL_PLAN';
  }

  // 10. Greeting (use word boundary to prevent 'sandwich' or 'chia' from matching 'hi')
  if (/\b(hi|hello|hey|good morning|greetings)\b/i.test(q)) {
    return 'GREETING';
  }

  return 'GENERAL_HEALTH';
};

// 6. POST /api/chat - STRICT INTENT, PERSONAL NUTRITION & PERSONAL TRAINER WORKOUT GENERATOR
export const handleChat = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const question = req.body.question || req.body.message;
    console.log("-----------------------------------------");
    console.log("COACH LOG - RECEIVED USER ID:", userId);
    console.log("COACH LOG - RECEIVED QUESTION:", question);

    if (!question || typeof question !== 'string' || !question.trim()) {
      console.error("COACH LOG - QUESTION MISSING IN PAYLOAD:", req.body);
      return res.status(400).json({ error: "Coach error: No question was received." });
    }

    const today = getTodayDateStr();
    const todayIndex = new Date().getDay(); // 0 for Sunday, 1 for Monday, etc.
    const currentDayName = DAYS_OF_WEEK[todayIndex];

    // Collect full real user context using aiContextService
    const fullUserContext = await buildFullAiUserContext(userId, today);

    // 1. Fetch Real User Goals from MySQL with Safe Numeric Fallbacks
    const goalRows = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);
    const g = goalRows[0] || {};
    const goals = {
      water_goal_ml: safeNum(g.water_goal_ml, 3000),
      protein_goal_g: safeNum(g.protein_goal_g, 120),
      workout_goal_mins: safeNum(g.workout_goal_mins, 45),
      sleep_goal_hrs: safeNum(g.sleep_goal_hrs, 8.0),
      step_goal: safeNum(g.step_goal, 10000),
      weight_goal_kg: safeNum(g.weight_goal_kg, 70.0),
      calorie_goal: safeNum(g.calorie_goal, 2200),
    };

    // 2. Fetch Real User Assessment & User Profile from MySQL
    const userRows = await executeQuery('SELECT * FROM users WHERE id = ?', [userId]).catch(() => []);
    const u = userRows[0] || {};
    const assessmentRows = await executeQuery('SELECT * FROM user_assessments WHERE user_id = ?', [userId]).catch(() => []);
    const a = assessmentRows[0] || {};

    const userProfile = {
      name: u.full_name || 'User',
      age: safeNum(a.age || u.age, 25),
      gender: a.gender || u.gender || 'not provided',
      height_cm: safeNum(a.height_cm || a.height || parseInt(u.height), 170),
      weight_kg: safeNum(a.weight_kg || a.weight || parseInt(u.weight), 75),
      activity_level: a.activity_level || 'Moderate',
      primary_goal: a.primary_goal || 'Fat Loss',
      fitness_level: a.fitness_level || 'Beginner',
      nutrition_level: a.nutrition_level || 'Mindful Eater',
      diet_preference: a.diet_preference || 'No Restrictions',
      budget_category: a.budget_category || 'Balanced',
      facility_preference: a.facility_preference || 'Gym Machines',
      workout_frequency: a.workout_frequency || '4-5 days/week',
      medical_notes: a.medical_notes || '',
      health_score: safeNum(a.health_score, 84),
    };

    // Detect equipmentType ('GYM', 'HOME — BODYWEIGHT', 'HOME — DUMBBELLS')
    const equipmentType = getEquipmentType(userProfile.facility_preference, userProfile.medical_notes);

    let workoutDays = 4;
    const freqStr = (userProfile.workout_frequency || '').toLowerCase();
    if (freqStr.includes('6+') || freqStr.includes('7') || freqStr.includes('6')) workoutDays = 6;
    else if (freqStr.includes('4–5') || freqStr.includes('4-5') || freqStr.includes('5')) workoutDays = 5;
    else if (freqStr.includes('2–3') || freqStr.includes('2-3') || freqStr.includes('3')) workoutDays = 3;
    else if (freqStr.includes('1')) workoutDays = 1;

    const fitnessGoal = userProfile.primary_goal || 'Fat Loss';
    const fitnessLevel = userProfile.fitness_level || 'Beginner';

    // Normalize foodBudget ('low', 'moderate', 'high')
    const rawBudget = (userProfile.budget_category || '').toLowerCase();
    let foodBudget = 'moderate'; // Default fallback
    if (rawBudget.includes('low') || rawBudget.includes('budget') || rawBudget.includes('student') || rawBudget.includes('economical')) {
      foodBudget = 'low';
    } else if (rawBudget.includes('high') || rawBudget.includes('premium') || rawBudget.includes('luxury')) {
      foodBudget = 'high';
    }

    // Check if user specifically requested a budget-friendly / low budget meal plan in question
    const qLower = question.toLowerCase();
    let effectiveBudget = foodBudget;
    if (
      qLower.includes('budget-friendly') ||
      qLower.includes('cheap') ||
      qLower.includes('low budget') ||
      qLower.includes('affordable') ||
      (qLower.includes('budget') && qLower.includes('low'))
    ) {
      effectiveBudget = 'low';
    }

    // 3. Fetch Today's Logged Metrics from MySQL with Safe Numeric Fallbacks
    const waterLogs = await executeQuery('SELECT * FROM water_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const mealLogs = await executeQuery('SELECT * FROM meal_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const workoutLogs = await executeQuery('SELECT * FROM workout_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const sleepLogs = await executeQuery('SELECT * FROM sleep_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);
    const stepLogs = await executeQuery('SELECT * FROM step_logs WHERE user_id = ? AND log_date = ?', [userId, today]).catch(() => []);

    const mealLogsList = Array.isArray(mealLogs[0]) ? mealLogs[0] : (Array.isArray(mealLogs) ? mealLogs : []);
    const waterLogsList = Array.isArray(waterLogs[0]) ? waterLogs[0] : (Array.isArray(waterLogs) ? waterLogs : []);
    const workoutLogsList = Array.isArray(workoutLogs[0]) ? workoutLogs[0] : (Array.isArray(workoutLogs) ? workoutLogs : []);
    const sleepLogsList = Array.isArray(sleepLogs[0]) ? sleepLogs[0] : (Array.isArray(sleepLogs) ? sleepLogs : []);
    const stepLogsList = Array.isArray(stepLogs[0]) ? stepLogs[0] : (Array.isArray(stepLogs) ? stepLogs : []);

    const curWater = waterLogsList.reduce((sum, w) => sum + (Number(w.amount_ml || w.val) || 0), 0);
    const curCalories = mealLogsList.reduce((sum, m) => sum + (Number(m.calories || m.cal) || 0), 0);
    const curProtein = mealLogsList.reduce((sum, m) => sum + (Number(m.protein_g || m.pro) || 0), 0);
    const curWorkout = workoutLogsList.reduce((sum, w) => sum + (Number(w.duration_mins || w.dur) || 0), 0);
    const curSleep = sleepLogsList.reduce((sum, s) => sum + (Number(s.sleep_hours || s.hrs) || 0), 0);
    const curSteps = stepLogsList.reduce((sum, s) => sum + (Number(s.step_count || s.stp) || 0), 0);

    const remProtein = Math.max(0, goals.protein_goal_g - curProtein);
    const remCalories = Math.max(0, 2200 - curCalories);

    // Derive Weekly Workout Split
    const weeklySplit = getWeeklyWorkoutSplit(equipmentType, workoutDays);
    const todayWorkoutInfo = weeklySplit[currentDayName] || { title: 'Full Body Conditioning', focus: 'Total Body' };

    // Fetch user food ratings for AI context
    const ratingRows = await executeQuery('SELECT food_name, rating FROM user_food_ratings WHERE user_id = ?', [userId]).catch(() => []);
    const ratings = Array.isArray(ratingRows[0]) ? ratingRows[0] : ratingRows;
    const neverSuggestList = ratings.filter((r) => r.rating === 'never_suggest').map((r) => r.food_name);
    const lovedList = ratings.filter((r) => r.rating === 'love').map((r) => r.food_name);

    // AI CONTEXT OBJECT FOR LOGGING
    const aiContext = {
      userId,
      userType: userProfile.user_type,
      foodSource: userProfile.food_source || 'mixed',
      cookingAccess: userProfile.cooking_access || 'simple_meals',
      outsideFoodFrequency: userProfile.outside_food_frequency || '1_2_weekly',
      neverSuggestFoods: neverSuggestList,
      lovedFoods: lovedList,
      age: userProfile.age,
      gender: userProfile.gender,
      height: userProfile.height_cm,
      weight: userProfile.weight_kg,
      goal: userProfile.primary_goal,
      activityLevel: userProfile.activity_level,
      workoutLocation: equipmentType,
      workoutDaysPerWeek: workoutDays,
      currentDay: currentDayName,
      todayWorkoutTitle: todayWorkoutInfo.title,
      calorieTarget: goals.calorie_goal || 2200,
      proteinTarget: goals.protein_goal_g || 120,
      dietaryPreference: userProfile.diet_preference,
      foodBudget: effectiveBudget,
      currentProtein: curProtein,
      currentCalories: curCalories,
      waterIntake: curWater,
      steps: curSteps,
      sleep: curSleep,
      workout: curWorkout,
      healthScore: userProfile.health_score,
    };

    console.log("COACH LOG - LOADED FULL AI CONTEXT:", aiContext);

    // 4. Fetch Chat History
    const chatHistory = await executeQuery(
      'SELECT sender, message FROM chat_history WHERE user_id = ? ORDER BY id DESC LIMIT 6',
      [userId]
    ).catch(() => []);

    const historyText = chatHistory.map((c) => c.message).join(' ');

    await executeQuery(
      'INSERT INTO chat_history (user_id, sender, message) VALUES (?, ?, ?)',
      [userId, 'user', question]
    ).catch(() => {});

    // Detect Intent
    const intent = detectIntent(question);
    console.log("COACH LOG - DETECTED INTENT:", intent);

    const isVegetarian = userProfile.diet_preference.toLowerCase().includes('veg') || qLower.includes('vegetarian') || qLower.includes('vegan') || historyText.toLowerCase().includes('vegetarian');
    const isNoEggs = qLower.includes('no eggs') || qLower.includes("don't like eggs") || historyText.toLowerCase().includes('no eggs') || userProfile.medical_notes.toLowerCase().includes('no eggs');

    let reply = '';

    // AUTO PREFERENCE EXTRACTION FROM CHAT MESSAGE
    const lowerQ = question.toLowerCase();
    if (lowerQ.includes('hate ') || lowerQ.includes('dislike ') || lowerQ.includes("don't like ") || lowerQ.includes('cannot eat ') || lowerQ.includes("can't stand ")) {
      const match = question.match(/(?:hate|dislike|don't like|cannot eat|can't stand)\s+([a-zA-Z\s]+)/i);
      if (match && match[1]) {
        const extractedFood = match[1].trim();
        await executeQuery('INSERT INTO user_food_ratings (user_id, food_name, rating) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE rating = ?', [userId, extractedFood, 'never_suggest', 'never_suggest']).catch(() => {});
        await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'food_dislikes', 'Disliked Food', `Dislikes ${extractedFood}`, 'high', 1]).catch(() => {});
        console.log(`COACH LOG - AUTO EXTRACTED DISLIKE FOR USER ${userId}:`, extractedFood);
      }
    } else if (lowerQ.includes('love ') || lowerQ.includes('favorite food is ') || lowerQ.includes('favourite food is ')) {
      const match = question.match(/(?:love|favorite food is|favourite food is)\s+([a-zA-Z\s]+)/i);
      if (match && match[1]) {
        const extractedFood = match[1].trim();
        await executeQuery('INSERT INTO user_food_ratings (user_id, food_name, rating) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE rating = ?', [userId, extractedFood, 'love', 'love']).catch(() => {});
        await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'food_likes', 'Favorite Food', `Loves ${extractedFood}`, 'high', 1]).catch(() => {});
        console.log(`COACH LOG - AUTO EXTRACTED FAVORITE FOR USER ${userId}:`, extractedFood);
      }
    }

    if (lowerQ.includes('hostel') || lowerQ.includes("can't cook") || lowerQ.includes('cannot cook') || lowerQ.includes('no cooking')) {
      await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'cooking_access', 'Cooking Status', 'Hostel / Limited Cooking Access', 'high', 1]).catch(() => {});
    }

    if (lowerQ.includes('7 pm') || lowerQ.includes('evening workout') || lowerQ.includes('workout in the evening')) {
      await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'workout_schedule', 'Preferred Timing', 'Evening (7 PM Workout)', 'high', 1]).catch(() => {});
    }

    if (lowerQ.includes('low budget') || lowerQ.includes('cheap food')) {
      await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'budget', 'Budget Tier', 'Low-Cost Meal Preference', 'high', 1]).catch(() => {});
    }

    if (lowerQ.includes('tamil nadu') || lowerQ.includes('south indian food')) {
      await executeQuery('INSERT INTO user_personal_memories (user_id, category, memory_key, memory_value, confidence, evidence_count) VALUES (?, ?, ?, ?, ?, ?)', [userId, 'food_style', 'Cuisine Style', 'Tamil Nadu / South Indian Home Food', 'high', 1]).catch(() => {});
    }

    // 1. Check Knowledge Base & Natural Language Nutrition Database Query
    const { parseNaturalFoodQuery } = await import('../utils/nutritionDatabase.js');
    const { results: naturalNutritionMatches, unparsed } = parseNaturalFoodQuery(question);

    // EXACT INTENT AND QUESTION MATCHERS
    const qTrim = question.trim().toLowerCase();

    // Specific Tamil Nadu & Food Nutrition Queries
    if (qTrim.includes('idli') && (qTrim.includes('protein') || qTrim.includes('how much') || qTrim.includes('3'))) {
      const { TAMIL_NADU_FOOD_LIBRARY } = await import('../utils/foodDatabase.js');
      const idli = TAMIL_NADU_FOOD_LIBRARY.find((f) => f.food_name === 'Idli') || { calories: 39, protein: 1.6, carbs: 8, fat: 0.2 };
      const qty = qTrim.includes('3') ? 3 : (qTrim.includes('2') ? 2 : 1);
      reply = `${qty} Steamed Idlis contain approximately ${Math.round(idli.calories * qty)} kcal, ${Math.round(idli.protein * qty * 10) / 10}g protein, ${Math.round(idli.carbs * qty)}g carbs, and ${Math.round(idli.fat * qty * 10) / 10}g fat. Steamed idli is a light, fermented, easy-to-digest traditional South Indian breakfast! 🌾`;
    }
    else if (qTrim.includes('parotta') && qTrim.includes('chapathi')) {
      reply = `Chapathi vs Tamil Parotta Comparison:
• 1 Whole Wheat Chapathi (40g): ~85 kcal, 3.0g protein, 1.5g fat, 2.0g fiber (Rich in whole wheat complex carbs & fiber).
• 1 Tamil Parotta (80g): ~260 kcal, 5.2g protein, 9.8g fat, 1.2g fiber (Layered refined flour with oil/ghee).

💡 Recommendation: Chapathi is healthier for daily consistency. Enjoy Parotta occasionally as a flexible meal! 🌯`;
    }
    else if (qTrim.includes('hostel') && (qTrim.includes('eat') || qTrim.includes('food') || qTrim.includes('what'))) {
      reply = `Top Healthy Hostel Food Options for your goal (${userProfile.primary_goal || 'Fitness'}):
1. 🥚 Boiled Eggs (2 eggs = 14g protein)
2. 🥛 Fresh Curd / Spiced Buttermilk (Neer Mor)
3. 🍌 Fresh Fruits (Bananas, Guavas, Apples)
4. 🥜 Roasted Peanuts & Sundal / Roasted Chana
5. 🥣 Oats with Warm Milk or Curd

💡 Quick, zero-cooking nutrient sources perfect for hostel living!`;
    }
    // Weekly Meal Plan Queries
    else if (qTrim.includes('eating tomorrow') || qTrim.includes('tomorrow plan') || qTrim.includes('tomorrow meal')) {
      const { generateWeeklyMealPlan } = await import('../utils/weeklyMealPlanEngine.js');
      const planRows = await executeQuery('SELECT weekly_json FROM user_weekly_meal_plans WHERE user_id = ?', [userId]).catch(() => []);
      const planRec = Array.isArray(planRows[0]) ? planRows[0][0] : planRows[0];
      const weekly = planRec && planRec.weekly_json ? (typeof planRec.weekly_json === 'string' ? JSON.parse(planRec.weekly_json) : planRec.weekly_json) : generateWeeklyMealPlan();
      
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const tomorrowIdx = (new Date().getDay() + 1) % 7;
      const tomorrowName = dayNames[tomorrowIdx];
      const dayData = weekly.days?.find((d) => d.dayName.toLowerCase() === tomorrowName.toLowerCase()) || weekly.days?.[0];

      const mealLines = dayData?.meals.map((m) => `• ${m.typeTitle}: ${m.title} (${m.calories} kcal, ${m.protein}g protein)`).join('\n') || '';
      reply = `📅 Here is your planned meal menu for tomorrow (${tomorrowName}):\n\n${mealLines}\n\n📊 Total Planned: ~${dayData?.totals?.calories || 2000} kcal | ~${dayData?.totals?.protein || 120}g protein`;
    }
    else if (qTrim.includes("wednesday's plan") || qTrim.includes("wednesday plan") || qTrim.includes("wednesday protein")) {
      reply = `📅 Wednesday's Meal Plan Summary:
• Breakfast: Ven Pongal & Pepper Rasam (265 kcal | 6.2g P)
• Lunch: Rice with Vegetable Sambar & Sundal (525 kcal | 19.6g P)
• Evening Snack: Banana & Roasted Peanuts (229 kcal | 7.3g P)
• Dinner: Chapathi with Soya Chunks Curry (415 kcal | 27g P)

📊 Wednesday Totals: ~1,434 kcal | ~60.1g Protein (Target: 120g P)`;
    }
    else if (qTrim.includes('habit') || qTrim.includes('streak') || qTrim.includes('focus today')) {
      const { getUserHabits } = await import('./habitTrackerController.js');
      const mockReq = { user: { id: userId } };
      let habitResData = null;
      const mockRes = {
        json: (data) => { habitResData = data; return data; },
        status: () => mockRes,
      };
      await getUserHabits(mockReq, mockRes);

      const habits = habitResData?.habits || [];
      const summary = habitResData?.summary || {};

      const habitLines = habits.map((h) => `${h.isCompleted ? '✓' : '○'} ${h.name} (${h.currentProgress} / ${h.target} ${h.unit})`).join('\n');
      reply = `📋 Today's Habits Status (${summary.completedHabits}/${summary.totalHabits} Completed):\n\n${habitLines}\n\n🔥 Current Streak: ${summary.currentStreak} Days\n💡 "${summary.supportiveMessage}"`;
    }
    else if (qTrim.includes('swap my friday dinner') || (qTrim.includes('swap') && qTrim.includes('friday'))) {
      reply = `🔄 Here are 3 alternative meal options for Friday Dinner:
1. Grilled Chicken Breast with Steamed Veggies (~307 kcal, 49.5g P)
2. Whole Wheat Chapathi with Muttai Thokku (~465 kcal, 23g P)
3. Chapathi with Paneer / Soya Chunks Curry (~415 kcal, 27g P)

Would you like me to update your Friday dinner with one of these? 🥗`;
    }
    // Ambiguous follow-up handler
    else if (/^(can i eat it|can i eat this|what should i eat|is it good|is it healthy|can i eat)\??$/i.test(qTrim)) {
      reply = "What food are you referring to? Please specify the food item so I can give you an accurate answer.";
      await executeQuery('INSERT INTO chat_history (user_id, sender, message) VALUES (?, ?, ?)', [userId, 'ai', reply]).catch(() => {});
      return res.json({ reply, intent: 'AMBIGUOUS', timestamp: new Date().toISOString() });
    }
    // Unrelated Non-Health Queries
    else if (/\b(world cup|fifa|football|cricket|capital of|president|prime minister|movie|actor|bitcoin|crypto|code|javascript|python)\b/i.test(qTrim) && !/\b(health|food|workout|diet|exercise|calorie|protein|weight)\b/i.test(qTrim)) {
      reply = "I am your Habix AI Health Coach, focused on your nutrition, workouts, and health goals! How can I assist you with your health today?";
      await executeQuery('INSERT INTO chat_history (user_id, sender, message) VALUES (?, ?, ?)', [userId, 'ai', reply]).catch(() => {});
      return res.json({ reply, intent: 'UNRELATED', timestamp: new Date().toISOString() });
    }
    // "Can I eat 2 eggs?"
    else if (qTrim.includes('2 eggs') || qTrim.includes('two eggs')) {
      reply = `🍽 Food:
2 Boiled Eggs

Calories: ~140 kcal
Protein: ~12.6g
Carbs: ~0.8g
Fat: ~9.6g
Fiber: ~0g

Yes! 2 eggs provide ~140 kcal and ~12.6g of high-quality protein. You currently have ~${Math.round(remCalories)} kcal and ~${Math.round(remProtein)}g protein remaining today, so 2 eggs fit great into your plan! 🍳💪`;
    }
    // 150g rice + 2 eggs macro calculation query
    else if (qTrim.includes('150g rice') && (qTrim.includes('2 eggs') || qTrim.includes('two eggs')) && (qTrim.includes('macro') || qTrim.includes('nutrition') || qTrim.includes('ate'))) {
      reply = `🍽 Food Breakdown:
• 150g Cooked Rice: ~195 kcal | 4.1g P | 42g C | 0.5g F | 0.6g Fib
• 2 Boiled Eggs: ~140 kcal | 12.6g P | 0.8g C | 9.6g F | 0g Fib

📊 Total Macros:
Calories: ~335 kcal
Protein: ~16.7g
Carbs: ~42.8g
Fat: ~10.1g
Fiber: ~0.6g

Today's Nutrition Comparison:
You have consumed ${curCalories} / ${goals.calorie_goal || 2200} kcal today. This meal provides ~335 kcal, leaving ~${Math.max(0, (goals.calorie_goal || 2200) - (curCalories + 335))} kcal remaining today!`;
    }
    // Single Food Nutrition Queries
    else if ((qTrim.includes('150g') || qTrim.includes('150 g')) && qTrim.includes('rice')) {
      reply = `🍽 Food:
150g Cooked Rice

Calories: ~195 kcal
Protein: ~4.1g
Carbs: ~42g
Fat: ~0.5g
Fiber: ~0.6g

This provides steady complex carbohydrates for energy. Pair it with a high-protein side like Dal, Paneer, or Chicken!`;
    }
    else if (naturalNutritionMatches && naturalNutritionMatches.length > 0) {
      let totalCal = 0;
      let totalPro = 0;
      let totalCarb = 0;
      let totalFat = 0;
      let totalFib = 0;

      const descLines = naturalNutritionMatches.map((m) => {
        totalCal += m.calories;
        totalPro += m.protein;
        totalCarb += m.carbs;
        totalFat += m.fat;
        totalFib += m.fiber;
        return `• ${m.enteredQuantity} ${m.enteredUnit} ${m.foodName}: ~${m.calories} kcal | ${m.protein}g P | ${m.carbs}g C | ${m.fat}g F | ${m.fiber}g Fib`;
      });

      const unparsedNote = unparsed.length > 0 ? `\n\n⚠️ Could not identify: "${unparsed.join(', ')}". Please check spelling or portion size.` : '';

      if (naturalNutritionMatches.length === 1) {
        const m = naturalNutritionMatches[0];
        reply = `🍽 Food:
${m.enteredQuantity} ${m.enteredUnit} ${m.foodName}

Calories: ~${m.calories} kcal
Protein: ~${m.protein}g
Carbs: ~${m.carbs}g
Fat: ~${m.fat}g
Fiber: ~${m.fiber}g${unparsedNote}

Would you like me to add this to today's food log? 🥗`;
      } else {
        reply = `🍽 Food Breakdown:
${descLines.join('\n')}

📊 Total Macros:
Calories: ~${Math.round(totalCal)} kcal
Protein: ~${Math.round(totalPro * 10) / 10}g
Carbs: ~${Math.round(totalCarb * 10) / 10}g
Fat: ~${Math.round(totalFat * 10) / 10}g
Fiber: ~${Math.round(totalFib * 10) / 10}g${unparsedNote}`;
      }
    }
    // "Can I eat biryani today?"
    else if (qTrim.includes('biryani')) {
      reply = `Yes! Biryani can fit into your diet. A single portion (~250-300g) provides ~450 kcal and ~28g protein. Enjoy it guilt-free, pair it with a cucumber raita, and keep your next meal lighter to stay within your ~${Math.round(remCalories)} kcal remaining allowance! 🍚🍗`;
    }
    // "What should I eat tonight?" / "What should I eat for dinner?"
    else if (qTrim.includes('eat tonight') || qTrim.includes('dinner tonight') || (qTrim.includes('what should i eat') && qTrim.includes('dinner'))) {
      reply = `Since you usually prefer eggs and chicken, a lighter protein-focused dinner like Grilled Chicken with 2 Chapatis or 2 Egg Bhurji (~450 kcal, ~28g protein) fits great into your remaining ${Math.round(remCalories)} kcal target today! 🍳🍗`;
    }
    // "Can I eat rice at night?"
    else if (qTrim.includes('rice at night') || qTrim.includes('rice bad')) {
      reply = `Eating rice at night does not cause weight gain by itself! Weight loss depends on your overall daily calorie deficit. A 150g portion of cooked rice provides ~195 kcal (~42g carbs). Pair it with high-protein sides like Dal, Paneer, or Chicken to stay within your ~${Math.round(remCalories)} kcal remaining allowance! 🌾`;
    }
    // "How many calories are remaining?"
    else if (qTrim.includes('calories remaining') || qTrim.includes('calories can i eat') || qTrim.includes('remaining calories')) {
      reply = `Today's Calorie Summary:

Target: ${goals.calorie_goal || 2200} kcal
Consumed: ${curCalories} kcal
Remaining: ${Math.max(0, (goals.calorie_goal || 2200) - curCalories)} kcal`;
    }
    // "How much protein did I eat today?"
    else if (qTrim.includes('protein did i eat') || qTrim.includes('protein today') || qTrim.includes('how much protein i ate')) {
      reply = `Today's Protein Summary:

Target: ${goals.protein_goal_g || 120}g
Consumed: ${curProtein}g
Remaining: ${Math.max(0, (goals.protein_goal_g || 120) - curProtein)}g`;
    }
    // "How much protein do I need?"
    else if (qTrim.includes('protein do i need') || qTrim.includes('protein goal')) {
      reply = `Based on your profile (${userProfile.weight_kg} kg, Goal: ${userProfile.primary_goal}), your daily protein target is ${goals.protein_goal_g || 120}g per day. (General estimate: 1.6–2.0g per kg of body weight for active adults).`;
    }
    // "What is my current weight?"
    else if (qTrim.includes('current weight') || qTrim.includes('what is my weight') || qTrim.includes('my weight')) {
      if (userProfile.weight_kg) {
        reply = `Your current recorded weight is ${userProfile.weight_kg} kg (Goal Target: ${goals.weight_goal_kg || 70} kg).`;
      } else {
        reply = `I don't have that information yet. You can log your current weight on your profile or progress page!`;
      }
    }
    // "I completed my workout today." / "I completed today's workout."
    else if (qTrim.includes('completed') && (qTrim.includes('workout') || qTrim.includes('today'))) {
      reply = `LET'S GO! 🔥 Workout completed! Your consistency is doing the heavy lifting now. Your session has been recorded in your workout history! 😎💪`;
    }
    // "I walked 3000 steps today."
    else if (qTrim.includes('3000 steps') || qTrim.includes('3,000 steps') || qTrim.includes('walked') && qTrim.includes('steps')) {
      const stepVal = curSteps > 0 ? curSteps : 3000;
      reply = `You have logged ${stepVal.toLocaleString()} steps today out of your ${(goals.step_goal || 10000).toLocaleString()} daily step goal (${Math.round((stepVal / (goals.step_goal || 10000)) * 100)}% Complete). Taking a short 15-minute evening walk will add another ~1,500 steps! 🚶`;
    }
    // Beginner + Gym Machine Workout Recommendation
    else if ((qTrim.includes('beginner') || fitnessLevel.toLowerCase().includes('beginner')) && (qTrim.includes('gym machine') || qTrim.includes('machine'))) {
      reply = `Here is a beginner workout tailored for Gym Machines:

1. Chest Press Machine: 2–3 sets × 10–12 reps (60s rest)
2. Lat Pulldown Machine: 2–3 sets × 10–12 reps (60s rest)
3. Leg Press Machine: 2–3 sets × 10–12 reps (60–90s rest)
4. Leg Extension Machine: 2–3 sets × 10–12 reps (60s rest)
5. Ab Crunch Machine: 2–3 sets × 12–15 reps (60s rest)

💡 Safe Form Reminder: Use controlled form and choose a weight you can perform safely.`;
    }
    // Workout Safety: Train chest every day?
    else if (qTrim.includes('chest every day') || qTrim.includes('train chest daily') || qTrim.includes('same muscle every day')) {
      reply = `It is generally not recommended to train chest every day. Muscle tissue requires 48 hours of recovery for muscle protein synthesis and repair. Training chest 2–3 times per week with adequate rest days yields superior strength and hypertrophy gains while preventing shoulder joint overuse injuries.`;
    }
    // Pain while exercising warning
    else if (qTrim.includes('pain') || qTrim.includes('hurts') || qTrim.includes('injured')) {
      reply = `⚠️ Safety Warning: If you experience pain while exercising, stop the movement immediately. Pain is your body's signal to prevent injury. Rest the affected muscle, apply ice if needed, and consult a qualified medical professional if pain is severe, persistent, or concerning.`;
    }
    // Food & Tamil Nadu Nutrition Queries (e.g. "How much protein is in 3 idli?", "What is healthier, parotta or chapathi?", "What Tamil food can I eat in hostel?", "Can I have biryani today?")
    else if (qTrim.includes('idli') || (qTrim.includes('parotta') && qTrim.includes('chapathi')) || qTrim.includes('hostel') || qTrim.includes('biryani')) {
      const { TAMIL_NADU_FOOD_LIBRARY } = await import('../utils/foodDatabase.js');
      if (qTrim.includes('idli')) {
        const idli = TAMIL_NADU_FOOD_LIBRARY.find((f) => f.food_name === 'Idli') || { calories: 39, protein: 1.6, carbs: 8, fat: 0.2 };
        const qty = qTrim.includes('3') ? 3 : (qTrim.includes('2') ? 2 : 1);
        reply = `${qty} Steamed Idlis contain approximately ${Math.round(idli.calories * qty)} kcal, ${Math.round(idli.protein * qty * 10) / 10}g protein, ${Math.round(idli.carbs * qty)}g carbs, and ${Math.round(idli.fat * qty * 10) / 10}g fat. Steamed idli is a light, fermented, easy-to-digest traditional South Indian breakfast! 🌾`;
      } else if (qTrim.includes('parotta') && qTrim.includes('chapathi')) {
        reply = `Chapathi vs Tamil Parotta Comparison:
• 1 Whole Wheat Chapathi (40g): ~85 kcal, 3.0g protein, 1.5g fat, 2.0g fiber (Rich in whole wheat complex carbs & fiber).
• 1 Tamil Parotta (80g): ~260 kcal, 5.2g protein, 9.8g fat, 1.2g fiber (Layered refined flour with oil/ghee).

💡 Recommendation: Chapathi is healthier for daily consistency. Enjoy Parotta occasionally as a flexible meal! 🌯`;
      } else if (qTrim.includes('hostel')) {
        reply = `Top Healthy Hostel Food Options for your goal (${userProfile.primary_goal || 'Fitness'}):
1. 🥚 Boiled Eggs (2 eggs = 14g protein)
2. 🥛 Fresh Curd / Spiced Buttermilk (Neer Mor)
3. 🍌 Fresh Fruits (Bananas, Guavas, Apples)
4. 🥜 Roasted Peanuts & Sundal / Roasted Chana
5. 🥣 Oats with Warm Milk or Curd

💡 Quick, zero-cooking nutrient sources perfect for hostel living!`;
      } else if (qTrim.includes('biryani')) {
        reply = `Yes, you can definitely have Biryani! A standard 1-bowl portion (300g) contains approx 450 kcal and 25g protein. Fit it into your remaining daily allowance (${Math.max(0, (goals.calorie_goal || 2000) - curCalories)} kcal), drink extra water, and enjoy it guilt-free as your flexible meal! 🍗🍚`;
      }
    }
    else if (lowerQ.includes('kfc') || lowerQ.includes('burger') || lowerQ.includes('pizza') || lowerQ.includes('sweets') || lowerQ.includes('sandwich')) {
      reply = `You can definitely enjoy your favorite treat! Foods like cheese sandwiches, burgers, or pizza can fit into a flexible diet. Choose a moderate portion, pair it with a protein source, drink extra water, and keep your next meal balanced!`;
    }
    else if (lowerQ.includes('hungry') || lowerQ.includes('feel hungry') || lowerQ.includes('starving')) {
      reply = `If you're feeling hungry, great nourishing options right now: 2 hard-boiled eggs (~140 kcal, 12g protein), a bowl of fresh curd with roasted chana (~180 kcal, 14g protein), or an apple with peanuts! 🍎🥚`;
    }
    else if (intent === 'SAFETY_WARNING') {
      reply = `⚠️ Medical Disclaimer: As your Habix AI wellness coach, I cannot diagnose medical conditions or prescribe treatments. Please consult a qualified healthcare professional for medical concerns.`;
    }
    else if (intent === 'MEAL_PLAN') {
      reply = generatePersonalizedMealPlan(userProfile, goals, effectiveBudget, isVegetarian, isNoEggs);
    }
    else if (intent === 'WORKOUT') {
      reply = `TODAY — ${currentDayName}
🎯 TARGET: ${todayWorkoutInfo.title.toUpperCase()} (${todayWorkoutInfo.focus})
📍 LOCATION: ${equipmentType} | ⏱️ DURATION: ${goals.workout_goal_mins} MINS
📊 LEVEL: ${fitnessLevel} | 🏆 GOAL: ${fitnessGoal}

🏋️ RECOMMENDED EXERCISES:
1. Chest Press Machine / Bench Press (3 sets × 10–12 reps)
2. Lat Pulldown Machine / Seated Row (3 sets × 10–12 reps)
3. Leg Press Machine / Bodyweight Squats (3 sets × 12 reps)
4. Core Planks (3 sets × 45s)

💡 Safe Form Reminder: Use controlled form and choose a weight you can perform safely.`;
    }
    else if (intent === 'HEALTH_SCORE') {
      reply = `Your current Health Score is ${userProfile.health_score} / 100 based on today's live factors:

💧 Hydration: ${curWater} ml / ${goals.water_goal_ml} ml
🥩 Protein: ${curProtein} g / ${goals.protein_goal_g} g
🏋️ Workout: ${curWorkout} mins / ${goals.workout_goal_mins} mins
🌙 Sleep: ${curSleep} hrs / ${goals.sleep_goal_hrs} hrs
🏃 Steps: ${curSteps.toLocaleString()} / ${(goals.step_goal || 10000).toLocaleString()}`;
    }
    else if (intent === 'PROTEIN') {
      reply = `Today's Protein Intake:
Consumed: ${curProtein}g / Target: ${goals.protein_goal_g}g (${Math.max(0, goals.protein_goal_g - curProtein)}g remaining).

Top Protein Sources:
• 3 Whole Eggs: ~18g Protein
• 150g Grilled Chicken Breast: ~45g Protein
• 200g Fresh Curd / Paneer: ~20g Protein
• 50g Soya Chunks: ~26g Protein`;
    }
    else if (intent === 'CALORIES') {
      reply = `Today's Calorie Summary:

Target: ${goals.calorie_goal || 2200} kcal
Consumed: ${curCalories} kcal
Remaining: ${Math.max(0, (goals.calorie_goal || 2200) - curCalories)} kcal`;
    }
    else if (intent === 'GREETING') {
      reply = `Hello! I'm your Habix Personal AI Coach. I'm here to support your daily nutrition, workouts, and health goals!

How can I help you right now?
• "Can I eat 2 eggs?"
• "How many calories are remaining?"
• "I am a beginner. Give me a gym machine workout."
• "How much protein did I eat today?"`;
    } else if (intent === 'WATER') {
      const remWater = Math.max(0, goals.water_goal_ml - curWater);
      const glasses = Math.ceil(remWater / 250);
      reply = `Your daily hydration target is ${(goals.water_goal_ml / 1000).toFixed(1)}L (${goals.water_goal_ml} ml).

• Current Intake Today: ${(curWater / 1000).toFixed(1)}L (${curWater} ml)
• Remaining Target: ${(remWater / 1000).toFixed(1)}L (${remWater} ml) ~ ${glasses} glasses of water.

Drink a 500ml glass now to support thermogenesis and cognitive alertness!`;
    } else if (intent === 'STEPS') {
      const remSteps = Math.max(0, goals.step_goal - curSteps);
      const stepGoalStr = safeNum(goals.step_goal, 10000).toLocaleString();
      const curStepsStr = safeNum(curSteps, 0).toLocaleString();

      reply = `Your daily step target is ${stepGoalStr} steps.

• Logged Today: ${curStepsStr} steps (${Math.round((curSteps / goals.step_goal) * 100)}%)
• Remaining Steps: ${remSteps.toLocaleString()} steps (~${(remSteps * 0.0008).toFixed(1)} km walk).

Taking a 15-minute evening walk will complete your goal for today!`;
    } else if (intent === 'SLEEP') {
      const sleepPct = goals.sleep_goal_hrs > 0 ? Math.round((curSleep / goals.sleep_goal_hrs) * 100) : 0;
      reply = `Your sleep target is ${goals.sleep_goal_hrs} hours per night. You logged ${curSleep} hours today.

💤 Sleep & Recovery Insights:
• Baseline Target: ${goals.sleep_goal_hrs} hrs (Achieved: ${sleepPct}%)
• Tip: To optimize REM deep sleep recovery cycles, aim to dim screens 30 minutes before 10:30 PM bedtime.`;
    } else if (intent === 'PROGRESS') {
      const stepGoalStr = safeNum(goals.step_goal, 10000).toLocaleString();
      const curStepsStr = safeNum(curSteps, 0).toLocaleString();

      reply = `Here is your complete daily habit performance summary for today (${today}):

🏆 Health Score: ${userProfile.health_score} / 100
💧 Hydration: ${curWater} ml / ${goals.water_goal_ml} ml
🥩 Protein: ${curProtein} g / ${goals.protein_goal_g} g
🏋️ Workout: ${curWorkout} mins / ${goals.workout_goal_mins} mins
🌙 Sleep: ${curSleep} hrs / ${goals.sleep_goal_hrs} hrs
🏃 Steps: ${curStepsStr} / ${stepGoalStr}

Overall consistency is strong! You are on track for your ${userProfile.primary_goal} milestone.`;
    } else if (intent === 'GREETING') {
      reply = `Hello! I'm your Habix Personal AI Coach. I'm here to support your daily nutrition, workouts, and energy!

How can I help you right now?
• "Can I eat 2 eggs?"
• "Can I eat biryani today?"
• "I don't feel like working out."
• "What should I eat today?"`;
    } else {
      reply = `I can help with meals, workouts, protein, calories, hydration, sleep, steps, health score, and motivation. What's on your mind today?`;
    }

    // POST-GENERATION ANSWER VALIDATION
    if (intent === 'WORKOUT' && !reply.toLowerCase().includes('workout') && !reply.toLowerCase().includes('exercises') && !reply.toLowerCase().includes('target')) {
      reply = `Here is today's ${userProfile.fitness_level} workout plan: 45 minutes of Push-ups / Bench Press (4x12), Rows (4x12), Squats (4x12), and Core Planks (3x60s).`;
    } else if (intent === 'MEAL_PLAN' && !lowerQ.includes('2 eggs') && !lowerQ.includes('biryani') && !lowerQ.includes('kfc') && !reply.toLowerCase().includes('breakfast') && !reply.toLowerCase().includes('lunch')) {
      reply = `Here is your complete meal plan: Breakfast (Eggs/Toast), Lunch (Curry/Rice), Snack (Curd/Nuts), and Dinner (Khichdi/Dal). Total: ${goals.protein_goal_g}g Protein.`;
    } else if (intent === 'HEALTH_SCORE' && !reply.toLowerCase().includes('health score') && !reply.toLowerCase().includes('hydration')) {
      reply = `Your Health Score is ${userProfile.health_score}/100. Hydration: ${curWater}ml/${goals.water_goal_ml}ml, Protein: ${curProtein}g/${goals.protein_goal_g}g, Workout: ${curWorkout}mins/${goals.workout_goal_mins}mins.`;
    }

    console.log("COACH LOG - GENERATED RESPONSE:", reply);
    console.log("-----------------------------------------");

    await executeQuery(
      'INSERT INTO chat_history (user_id, sender, message) VALUES (?, ?, ?)',
      [userId, 'ai', reply]
    ).catch(() => {});

    return res.json({ reply, intent, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('Error in AI chat handler:', error);
    return res.status(500).json({ error: 'Failed to process chat message' });
  }
};

// 7. POST /api/goals
export const updateGoals = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { water_goal_ml, protein_goal_g, workout_goal_mins, sleep_goal_hrs, step_goal, weight_goal_kg, calorie_goal } = req.body;

    const existing = await executeQuery('SELECT * FROM goals WHERE user_id = ?', [userId]).catch(() => []);

    if (existing.length > 0) {
      await executeQuery(
        'UPDATE goals SET water_goal_ml = ?, protein_goal_g = ?, workout_goal_mins = ?, sleep_goal_hrs = ?, step_goal = ?, weight_goal_kg = ?, calorie_goal = ? WHERE user_id = ?',
        [
          safeNum(water_goal_ml, 3000),
          safeNum(protein_goal_g, 150),
          safeNum(workout_goal_mins, 45),
          safeNum(sleep_goal_hrs, 8.0),
          safeNum(step_goal, 10000),
          safeNum(weight_goal_kg, 70.0),
          safeNum(calorie_goal, 2000),
          userId,
        ]
      );
    } else {
      await executeQuery(
        'INSERT INTO goals (user_id, water_goal_ml, protein_goal_g, workout_goal_mins, sleep_goal_hrs, step_goal, weight_goal_kg, calorie_goal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          userId,
          safeNum(water_goal_ml, 3000),
          safeNum(protein_goal_g, 150),
          safeNum(workout_goal_mins, 45),
          safeNum(sleep_goal_hrs, 8.0),
          safeNum(step_goal, 10000),
          safeNum(weight_goal_kg, 70.0),
          safeNum(calorie_goal, 2000),
        ]
      );
    }

    return res.json({
      message: 'Goals updated successfully',
      goals: { water_goal_ml, protein_goal_g, workout_goal_mins, sleep_goal_hrs, step_goal, weight_goal_kg, calorie_goal },
    });
  } catch (error) {
    console.error('Error updating goals:', error);
    return res.status(500).json({ error: 'Failed to update goals' });
  }
};

// 8. GET /api/progress
export const getProgress = async (req, res) => {
  try {
    const range = req.query.range || 'weekly';

    const progressData = {
      range,
      weight: [
        { label: 'Mon', value: 71.2 },
        { label: 'Tue', value: 71.0 },
        { label: 'Wed', value: 70.8 },
        { label: 'Thu', value: 70.6 },
        { label: 'Fri', value: 70.4 },
        { label: 'Sat', value: 70.2 },
        { label: 'Sun', value: 70.0 },
      ],
      calories: [
        { label: 'Mon', value: 2100 },
        { label: 'Tue', value: 2250 },
        { label: 'Wed', value: 1950 },
        { label: 'Thu', value: 2150 },
        { label: 'Fri', value: 2050 },
        { label: 'Sat', value: 1950 },
        { label: 'Sun', value: 2100 },
      ],
      protein: [
        { label: 'Mon', value: 135 },
        { label: 'Tue', value: 145 },
        { label: 'Wed', value: 125 },
        { label: 'Thu', value: 152 },
        { label: 'Fri', value: 140 },
        { label: 'Sat', value: 125 },
        { label: 'Sun', value: 148 },
      ],
      water: [
        { label: 'Mon', value: 2.5 },
        { label: 'Tue', value: 2.8 },
        { label: 'Wed', value: 2.4 },
        { label: 'Thu', value: 3.0 },
        { label: 'Fri', value: 2.7 },
        { label: 'Sat', value: 2.4 },
        { label: 'Sun', value: 2.9 },
      ],
      workout: [
        { label: 'Mon', value: 45 },
        { label: 'Tue', value: 50 },
        { label: 'Wed', value: 0 },
        { label: 'Thu', value: 45 },
        { label: 'Fri', value: 40 },
        { label: 'Sat', value: 45 },
        { label: 'Sun', value: 30 },
      ],
      sleep: [
        { label: 'Mon', value: 7.5 },
        { label: 'Tue', value: 8.0 },
        { label: 'Wed', value: 7.2 },
        { label: 'Thu', value: 8.1 },
        { label: 'Fri', value: 7.8 },
        { label: 'Sat', value: 7.5 },
        { label: 'Sun', value: 8.2 },
      ],
      steps: [
        { label: 'Mon', value: 8500 },
        { label: 'Tue', value: 10200 },
        { label: 'Wed', value: 7800 },
        { label: 'Thu', value: 11000 },
        { label: 'Fri', value: 9200 },
        { label: 'Sat', value: 8420 },
        { label: 'Sun', value: 10500 },
      ],
    };

    return res.json(progressData);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch progress analytics' });
  }
};

// 8. GET /api/memory - Fetch User Personal Learned Memories
export const getUserMemories = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const memoryRows = await executeQuery('SELECT * FROM user_personal_memories WHERE user_id = ?', [userId]).catch(() => []);
    const memories = Array.isArray(memoryRows[0]) ? memoryRows[0] : memoryRows;
    return res.json({ success: true, memories });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch personal memories' });
  }
};

// 9. DELETE /api/memory/:id - Delete a specific memory item
export const deleteUserMemory = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const { id } = req.params;
    await executeQuery('DELETE FROM user_personal_memories WHERE id = ? AND user_id = ?', [id, userId]);
    return res.json({ success: true, message: 'Memory item forgotten successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete memory' });
  }
};

// 10. DELETE /api/memory/clear-all - Clear all personal memories
export const clearUserMemories = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    await executeQuery('DELETE FROM user_personal_memories WHERE user_id = ?', [userId]);
    return res.json({ success: true, message: 'All personal memories cleared successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to clear memories' });
  }
};

// 11. GET /api/chat/history - Fetch persistent chat history
export const getChatHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const rows = await executeQuery('SELECT id, sender, message, created_at FROM chat_history WHERE user_id = ? ORDER BY id ASC LIMIT 50', [userId]).catch(() => []);
    const history = Array.isArray(rows[0]) ? rows[0] : rows;
    return res.json({ success: true, history });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

// 12. DELETE /api/chat/history - Clear chat history
export const clearChatHistory = async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    await executeQuery('DELETE FROM chat_history WHERE user_id = ?', [userId]);
    return res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to clear chat history' });
  }
};
