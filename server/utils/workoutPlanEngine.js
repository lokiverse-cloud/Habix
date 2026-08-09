/**
 * HABIX WORKOUT ENGINE v3.0 — COMPREHENSIVE PERSONALIZED WORKOUT GENERATOR
 * Supports Full Gym, Gym Machines, Home — Dumbbells, and Home — No Equipment.
 * Fully tailored by Experience Level (Beginner, Intermediate, Advanced), Goal, and Rotation.
 */

export const EXERCISE_DATABASE = [
  // ==========================================
  // GYM MACHINES CATEGORY (DEDICATED)
  // ==========================================
  {
    id: 'chest_press_machine',
    name: 'Chest Press Machine',
    muscle: 'Chest',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Fat Loss', 'Muscle Gain', 'General Fitness', 'Strength'],
    instructions: 'Adjust seat height so handles are at mid-chest. Grip handles firmly and press forward in a smooth, controlled motion until arms are almost extended.',
    safetyNote: 'Keep back flat against pad. Avoid locking elbows forcibly at full extension.',
    alternatives: ['Incline Chest Press Machine', 'Pec Deck Machine', 'Dumbbell Bench Press'],
  },
  {
    id: 'incline_chest_press_machine',
    name: 'Incline Chest Press Machine',
    muscle: 'Chest',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Fat Loss', 'General Fitness'],
    instructions: 'Sit in machine with back supported. Press handles upward at an incline angle to target upper chest.',
    safetyNote: 'Control the weight back down slowly; do not let weights slam.',
    alternatives: ['Chest Press Machine', 'Pec Deck Machine'],
  },
  {
    id: 'pec_deck_machine',
    name: 'Pec Deck Machine',
    muscle: 'Chest',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Chest Isolation', 'General Fitness'],
    instructions: 'Sit with back flat against backrest. Place forearms or hands on pads and bring handles together in front of chest.',
    safetyNote: 'Focus on squeezing chest muscles at center. Do not overstretch shoulders backward.',
    alternatives: ['Chest Press Machine', 'Cable Fly'],
  },
  {
    id: 'lat_pulldown_machine',
    name: 'Lat Pulldown Machine',
    muscle: 'Back',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Strength', 'General Fitness', 'Fat Loss'],
    instructions: 'Adjust thigh pad. Grip bar slightly wider than shoulder-width, sit down, and pull bar smoothly down to upper chest.',
    safetyNote: 'Do not swing body excessively backward or pull bar behind neck.',
    alternatives: ['Seated Row Machine', 'Assisted Pull-up Machine'],
  },
  {
    id: 'seated_row_machine',
    name: 'Seated Row Machine',
    muscle: 'Back',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Muscle Gain', 'General Fitness', 'Posture Support'],
    instructions: 'Sit with chest pressed against support pad. Grip handles and pull back toward abdomen while squeezing shoulder blades together.',
    safetyNote: 'Keep torso still; avoid using momentum from hips.',
    alternatives: ['Lat Pulldown Machine', 'Assisted Pull-up Machine'],
  },
  {
    id: 'assisted_pullup_machine',
    name: 'Assisted Pull-up Machine',
    muscle: 'Back',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Strength', 'Muscle Gain', 'General Fitness'],
    instructions: 'Select assistance weight, place knees/feet on pad, grip handles wide, and pull chin above bar height.',
    safetyNote: 'Step off machine carefully after completing set.',
    alternatives: ['Lat Pulldown Machine', 'Seated Row Machine'],
  },
  {
    id: 'shoulder_press_machine',
    name: 'Shoulder Press Machine',
    muscle: 'Shoulders',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Strength', 'Muscle Gain', 'General Fitness'],
    instructions: 'Adjust seat so handles align with shoulders. Press handles vertically overhead until arms are nearly straight.',
    safetyNote: 'Do not arch lower back away from back pad.',
    alternatives: ['Lateral Raise Machine', 'Dumbbell Shoulder Press'],
  },
  {
    id: 'lateral_raise_machine',
    name: 'Lateral Raise Machine',
    muscle: 'Shoulders',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'General Fitness'],
    instructions: 'Sit against pad, place arms against padded levers, raise arms sideways until parallel with floor.',
    safetyNote: 'Use smooth controlled motion; do not jerk elbows.',
    alternatives: ['Shoulder Press Machine', 'Reverse Pec Deck Machine'],
  },
  {
    id: 'reverse_pec_deck_machine',
    name: 'Reverse Pec Deck Machine',
    muscle: 'Shoulders',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Posture Support', 'General Fitness'],
    instructions: 'Sit facing machine chest-first. Grip handles and pull arms out laterally to rear delt level.',
    safetyNote: 'Keep shoulder blades squeezed together at peak contraction.',
    alternatives: ['Lateral Raise Machine', 'Seated Row Machine'],
  },
  {
    id: 'leg_press_machine',
    name: 'Leg Press Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Strength', 'Muscle Gain', 'Fat Loss', 'General Fitness'],
    instructions: 'Place feet hip-width apart on platform. Release safety bar, lower platform until knees reach 90 degrees, press back up through heels.',
    safetyNote: 'NEVER lock knees straight at top of movement. Keep lower back flat against seat.',
    alternatives: ['Hack Squat Machine', 'Leg Extension Machine'],
  },
  {
    id: 'leg_extension_machine',
    name: 'Leg Extension Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Quadriceps Isolation', 'General Fitness'],
    instructions: 'Adjust back pad and leg roller over lower shins. Extend legs upward until straight, hold for 1 sec, lower slowly.',
    safetyNote: 'Do not kick weight up explosively.',
    alternatives: ['Leg Press Machine', 'Hack Squat Machine'],
  },
  {
    id: 'seated_leg_curl_machine',
    name: 'Seated Leg Curl Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Hamstring Isolation', 'General Fitness'],
    instructions: 'Sit in machine with pad over lower calves and lap pad secured. Curl legs downward toward seat base.',
    safetyNote: 'Keep thighs locked under lap pad.',
    alternatives: ['Lying Leg Curl Machine', 'Leg Press Machine'],
  },
  {
    id: 'lying_leg_curl_machine',
    name: 'Lying Leg Curl Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Hamstrings', 'General Fitness'],
    instructions: 'Lie face down on pad with roller positioned above ankles. Curl heels toward glutes smoothly.',
    safetyNote: 'Keep hips pressed firmly into bench; do not arch lower back.',
    alternatives: ['Seated Leg Curl Machine', 'Leg Press Machine'],
  },
  {
    id: 'hack_squat_machine',
    name: 'Hack Squat Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Strength'],
    instructions: 'Position shoulders under pads, feet shoulder-width apart. Squat down until thighs are parallel to footplate, then drive back up.',
    safetyNote: 'Keep knees tracking over toes.',
    alternatives: ['Leg Press Machine', 'Leg Extension Machine'],
  },
  {
    id: 'calf_raise_machine',
    name: 'Calf Raise Machine',
    muscle: 'Legs',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Calf Strength', 'General Fitness'],
    instructions: 'Place balls of feet on block, shoulders under pads or seated with lap pad. Rise up onto toes, hold peak contraction, lower heels.',
    safetyNote: 'Avoid bouncing at bottom of stretch.',
    alternatives: ['Leg Press Calf Raise', 'Dumbbell Calf Raise'],
  },
  {
    id: 'biceps_curl_machine',
    name: 'Biceps Curl Machine',
    muscle: 'Arms',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Arm Isolation', 'General Fitness'],
    instructions: 'Rest upper arms flat on preacher pad, grip handles, curl handles upward toward shoulders.',
    safetyNote: 'Keep triceps flat against pad throughout range of motion.',
    alternatives: ['Cable Biceps Curl', 'Dumbbell Biceps Curl'],
  },
  {
    id: 'triceps_extension_machine',
    name: 'Triceps Extension Machine',
    muscle: 'Arms',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Muscle Gain', 'Arm Isolation', 'General Fitness'],
    instructions: 'Sit in seat, rest elbows against pad, press handles downward or outward until arms extend straight.',
    safetyNote: 'Focus on triceps contraction at full extension.',
    alternatives: ['Cable Triceps Pushdown', 'Overhead Triceps Extension'],
  },
  {
    id: 'ab_crunch_machine',
    name: 'Ab Crunch Machine',
    muscle: 'Core',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Core Strength', 'Fat Loss', 'General Fitness'],
    instructions: 'Sit in seat, grip handles overhead or against chest, contract abs to flex torso forward.',
    safetyNote: 'Pull with abdominal muscles, not arms or neck.',
    alternatives: ['Rotary Torso Machine', 'Cable Crunch'],
  },
  {
    id: 'rotary_torso_machine',
    name: 'Rotary Torso Machine',
    muscle: 'Core',
    category: 'Gym Machines',
    equipment: 'Gym Machine',
    training_environment: 'Gym Machines',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Core Strength', 'Obliques', 'General Fitness'],
    instructions: 'Sit firmly in machine, secure chest pad, rotate torso smoothly from center to one side, hold, return.',
    safetyNote: 'Perform with light weight to protect lumbar spine.',
    alternatives: ['Ab Crunch Machine', 'Side Plank'],
  },

  // ==========================================
  // HOME / BODYWEIGHT CATEGORY
  // ==========================================
  {
    id: 'push_ups',
    name: 'Push-ups',
    muscle: 'Chest',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Fat Loss', 'General Fitness', 'Beginner Fitness'],
    instructions: 'Place hands slightly wider than shoulder-width, keep body in straight plank, lower chest to floor and press up.',
    safetyNote: 'Do not let hips sag or lower back arch excessively.',
    alternatives: ['Incline Push-ups', 'Wide Push-ups'],
  },
  {
    id: 'incline_push_ups',
    name: 'Incline Push-ups',
    muscle: 'Chest',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Beginner Fitness', 'General Fitness'],
    instructions: 'Place hands on an elevated surface like a chair or sofa, keep body rigid, lower chest to edge and press back up.',
    safetyNote: 'Great safe entry movement for beginners.',
    alternatives: ['Push-ups', 'Wide Push-ups'],
  },
  {
    id: 'decline_push_ups',
    name: 'Decline Push-ups',
    muscle: 'Chest',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Upper Chest'],
    instructions: 'Place feet on elevated bed/chair with hands on floor. Lower chest to floor and press up, targeting upper chest.',
    safetyNote: 'Keep neck aligned with spine.',
    alternatives: ['Diamond Push-ups', 'Push-ups'],
  },
  {
    id: 'diamond_push_ups',
    name: 'Diamond Push-ups',
    muscle: 'Chest',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Triceps Isolation', 'Muscle Gain'],
    instructions: 'Place hands close together on floor forming a diamond shape with thumbs and index fingers. Lower chest and press up.',
    safetyNote: 'If wrist strain occurs, widen hands slightly.',
    alternatives: ['Push-ups', 'Decline Push-ups'],
  },
  {
    id: 'wide_push_ups',
    name: 'Wide Push-ups',
    muscle: 'Chest',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Chest Width', 'General Fitness'],
    instructions: 'Position hands 1.5× shoulder width apart. Lower chest toward floor while keeping elbows tucked at 45 degrees.',
    safetyNote: 'Do not flare elbows straight out at 90 degrees.',
    alternatives: ['Push-ups', 'Incline Push-ups'],
  },
  {
    id: 'superman',
    name: 'Superman',
    muscle: 'Back',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Lower Back Strength', 'Posture Support'],
    instructions: 'Lie face down with arms extended forward. Simultaneously lift chest, arms, and legs off floor, hold 2 sec, lower.',
    safetyNote: 'Focus on gentle glute and lower back squeeze, not extreme hyperextension.',
    alternatives: ['Reverse Snow Angels', 'Bird Dog'],
  },
  {
    id: 'reverse_snow_angels',
    name: 'Reverse Snow Angels',
    muscle: 'Back',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Upper Back', 'Posture Support'],
    instructions: 'Lie face down with forehead resting near floor. Lift hands off floor and sweep arms in wide arc from hips to overhead.',
    safetyNote: 'Keep shoulder blades depressed and retracted.',
    alternatives: ['Superman', 'Backpack Rows'],
  },
  {
    id: 'backpack_rows',
    name: 'Backpack Rows',
    muscle: 'Back',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Fat Loss'],
    instructions: 'Fill backpack with books/water bottles. Hinge forward at hips with flat back, pull backpack to stomach.',
    safetyNote: 'Maintain neutral spine throughout row.',
    alternatives: ['Towel Rows', 'Superman'],
  },
  {
    id: 'towel_rows',
    name: 'Towel Rows',
    muscle: 'Back',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Back Thickness', 'Home Conditioning'],
    instructions: 'Wrap strong towel around sturdy door handle, lean back at 45 degree angle, pull chest to door handle.',
    safetyNote: 'Ensure door is securely latched before pulling.',
    alternatives: ['Backpack Rows', 'Reverse Snow Angels'],
  },
  {
    id: 'bodyweight_squat',
    name: 'Bodyweight Squats',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Fat Loss', 'General Fitness', 'Leg Endurance'],
    instructions: 'Stand feet shoulder-width apart. Push hips back, bend knees until thighs are parallel to floor, drive back up through feet.',
    safetyNote: 'Keep chest upright and knees tracking over toes.',
    alternatives: ['Reverse Lunges', 'Glute Bridges'],
  },
  {
    id: 'reverse_lunges',
    name: 'Reverse Lunges',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Glute Strength', 'Balance', 'Fat Loss'],
    instructions: 'Step back with right leg, lowering back knee toward floor until front thigh is 90 degrees. Push back to standing.',
    safetyNote: 'Safer on knee joints than forward lunges.',
    alternatives: ['Walking Lunges', 'Bodyweight Squats'],
  },
  {
    id: 'walking_lunges',
    name: 'Walking Lunges',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Fat Loss', 'Leg Endurance'],
    instructions: 'Lunge forward alternating legs continuously while traveling forward in straight line.',
    safetyNote: 'Maintain upright posture.',
    alternatives: ['Reverse Lunges', 'Bulgarian Split Squat'],
  },
  {
    id: 'bulgarian_split_squat',
    name: 'Bulgarian Split Squats',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Leg Hypertrophy', 'Single-Leg Strength'],
    instructions: 'Place back foot on chair or bed. Lower hips until back knee nearly touches floor, press up through front foot.',
    safetyNote: 'Keep weight centered over middle of front foot.',
    alternatives: ['Reverse Lunges', 'Bodyweight Squats'],
  },
  {
    id: 'glute_bridges',
    name: 'Glute Bridges',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Glute Activation', 'General Fitness'],
    instructions: 'Lie on back with knees bent, feet flat. Drive hips upward squeezing glutes at top for 2 sec.',
    safetyNote: 'Do not push through lower back.',
    alternatives: ['Bodyweight Squats', 'Reverse Lunges'],
  },
  {
    id: 'calf_raises',
    name: 'Calf Raises',
    muscle: 'Legs',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Calf Strength', 'Ankle Stability'],
    instructions: 'Stand on edge of step or floor. Raise up onto toes as high as possible, lower heels slowly.',
    safetyNote: 'Hold wall for balance if needed.',
    alternatives: ['Bodyweight Squats', 'Glute Bridges'],
  },
  {
    id: 'pike_push_ups',
    name: 'Pike Push-ups',
    muscle: 'Shoulders',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Shoulder Strength', 'Home Pressing'],
    instructions: 'Pike hips up into inverted V shape. Lower top of head toward floor between hands, press back up.',
    safetyNote: 'Keep core tight to protect lower back.',
    alternatives: ['Shoulder Taps', 'Wall Handstand Hold'],
  },
  {
    id: 'shoulder_taps',
    name: 'Shoulder Taps',
    muscle: 'Shoulders',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Core Stability', 'Shoulder Endurance'],
    instructions: 'Hold high push-up plank. Tap right hand to left shoulder, place down, tap left hand to right shoulder with zero hip sway.',
    safetyNote: 'Widen feet slightly to keep hips stable.',
    alternatives: ['Pike Push-ups', 'Plank'],
  },
  {
    id: 'wall_handstand_hold',
    name: 'Wall Handstand Progression',
    muscle: 'Shoulders',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Overhead Strength', 'Advanced Bodyweight'],
    instructions: 'Kick up or wall-walk feet up wall into handstand. Hold body rigid with arms locked overhead.',
    safetyNote: 'Only attempt with clear open space and solid arm strength.',
    alternatives: ['Pike Push-ups', 'Shoulder Taps'],
  },
  {
    id: 'plank',
    name: 'Plank',
    muscle: 'Core',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Core Stability', 'General Fitness'],
    instructions: 'Rest forearms on floor, legs straight out behind. Maintain straight line from head to heels.',
    safetyNote: 'Breathe continuously; do not hold breath.',
    alternatives: ['Side Plank', 'Dead Bug'],
  },
  {
    id: 'side_plank',
    name: 'Side Plank',
    muscle: 'Core',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Obliques', 'Core Stability'],
    instructions: 'Lie on side supported by one forearm. Lift hips until body forms straight diagonal line.',
    safetyNote: 'Keep shoulder stacked directly above forearm elbow.',
    alternatives: ['Plank', 'Dead Bug'],
  },
  {
    id: 'dead_bug',
    name: 'Dead Bug',
    muscle: 'Core',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Core Control', 'Lower Back Health'],
    instructions: 'Lie on back with arms pointing up and knees bent 90 degrees. Lower opposite arm and leg toward floor slowly.',
    safetyNote: 'Keep lower back pressed flat into floor throughout.',
    alternatives: ['Plank', 'Mountain Climbers'],
  },
  {
    id: 'mountain_climbers',
    name: 'Mountain Climbers',
    muscle: 'Core',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Fat Loss', 'Cardio Core'],
    instructions: 'From high plank position, rapidly drive knees toward chest alternating back and forth.',
    safetyNote: 'Keep shoulders over hands; do not let hips bounce up.',
    alternatives: ['Dead Bug', 'Leg Raises'],
  },
  {
    id: 'lying_leg_raises',
    name: 'Leg Raises',
    muscle: 'Core',
    category: 'Bodyweight',
    equipment: 'No Equipment',
    training_environment: 'Home — No Equipment',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Lower Abs', 'Core Strength'],
    instructions: 'Lie on back, hands under glutes. Keep legs straight and raise them to 90 degrees, lower slowly without touching floor.',
    safetyNote: 'Stop lowering if lower back arches off floor.',
    alternatives: ['Dead Bug', 'Plank'],
  },

  // ==========================================
  // DUMBBELL WORKOUTS CATEGORY
  // ==========================================
  {
    id: 'dumbbell_bench_press',
    name: 'Dumbbell Bench Press',
    muscle: 'Chest',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Muscle Gain', 'Strength', 'Fat Loss'],
    instructions: 'Lie flat holding dumbbells over chest, lower until elbows reach 90 degrees, press back up.',
    safetyNote: 'Keep wrists straight and strong above elbows.',
    alternatives: ['Incline Dumbbell Press', 'Dumbbell Fly'],
  },
  {
    id: 'incline_dumbbell_press',
    name: 'Incline Dumbbell Press',
    muscle: 'Chest',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Upper Chest', 'Muscle Gain'],
    instructions: 'Set bench to 30 degrees, press dumbbells upward focusing on upper chest contraction.',
    safetyNote: 'Do not flare elbows outward at 90 degrees.',
    alternatives: ['Dumbbell Bench Press', 'Dumbbell Fly'],
  },
  {
    id: 'dumbbell_chest_fly',
    name: 'Dumbbell Fly',
    muscle: 'Chest',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Chest Stretch', 'Muscle Gain'],
    instructions: 'Lie flat, lower dumbbells out sideways with slight elbow bend, hug arms back together over chest.',
    safetyNote: 'Do not lower weights below shoulder level to protect joints.',
    alternatives: ['Dumbbell Bench Press', 'Push-ups'],
  },
  {
    id: 'one_arm_dumbbell_row',
    name: 'One-Arm Dumbbell Row',
    muscle: 'Back',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Back Thickness', 'Muscle Gain', 'Fat Loss'],
    instructions: 'Rest one knee and hand on bench. Hold dumbbell in other hand and pull elbow up toward hip.',
    safetyNote: 'Keep spine flat and shoulders level.',
    alternatives: ['Two-Arm Dumbbell Row', 'Dumbbell Pullover'],
  },
  {
    id: 'two_arm_dumbbell_row',
    name: 'Dumbbell Row',
    muscle: 'Back',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Back Width', 'Muscle Gain'],
    instructions: 'Hinge forward 45 degrees holding dumbbells. Pull elbows up to waist squeezing lats.',
    safetyNote: 'Maintain tight core and flat spine.',
    alternatives: ['One-Arm Dumbbell Row', 'Dumbbell Pullover'],
  },
  {
    id: 'dumbbell_pullover',
    name: 'Dumbbell Pullover',
    muscle: 'Back',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Lat Stretch', 'Muscle Gain'],
    instructions: 'Lie across bench supporting shoulders. Hold one dumbbell with both hands overhead, lower behind head, pull back to chest.',
    safetyNote: 'Keep hips slightly dipped and core engaged.',
    alternatives: ['One-Arm Dumbbell Row', 'Dumbbell Row'],
  },
  {
    id: 'dumbbell_shoulder_press',
    name: 'Dumbbell Shoulder Press',
    muscle: 'Shoulders',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Shoulder Strength', 'Muscle Gain'],
    instructions: 'Sit upright holding dumbbells at ear level. Press overhead smoothly until arms extend.',
    safetyNote: 'Avoid overarching lower back.',
    alternatives: ['Lateral Raise', 'Front Raise'],
  },
  {
    id: 'dumbbell_lateral_raise',
    name: 'Lateral Raise',
    muscle: 'Shoulders',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Side Delts', 'Shoulder Width'],
    instructions: 'Stand holding dumbbells at sides. Raise arms out sideways until parallel to floor with slight pinky tilt.',
    safetyNote: 'Use light weight to avoid shrugging traps.',
    alternatives: ['Front Raise', 'Rear Delt Fly'],
  },
  {
    id: 'dumbbell_front_raise',
    name: 'Front Raise',
    muscle: 'Shoulders',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Front Delts', 'General Fitness'],
    instructions: 'Stand holding dumbbells on front of thighs. Raise one arm at a time forward to eye level.',
    safetyNote: 'Keep movement smooth without swinging hips.',
    alternatives: ['Lateral Raise', 'Dumbbell Shoulder Press'],
  },
  {
    id: 'rear_delt_fly',
    name: 'Rear Delt Fly',
    muscle: 'Shoulders',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Rear Delts', 'Posture'],
    instructions: 'Hinge forward at hips. Raise dumbbells out to sides squeezing back of shoulders.',
    safetyNote: 'Keep elbows slightly bent.',
    alternatives: ['Lateral Raise', 'Dumbbell Shoulder Press'],
  },
  {
    id: 'dumbbell_biceps_curl',
    name: 'Dumbbell Biceps Curl',
    muscle: 'Arms',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Biceps Strength', 'Muscle Gain'],
    instructions: 'Stand with dumbbells at sides. Supinate palms upward as you curl weights toward shoulders.',
    safetyNote: 'Keep elbows pinned near ribs.',
    alternatives: ['Hammer Curl', 'Concentration Curl'],
  },
  {
    id: 'dumbbell_hammer_curl',
    name: 'Hammer Curl',
    muscle: 'Arms',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Brachialis', 'Forearm Strength'],
    instructions: 'Hold dumbbells with neutral palms facing each other. Curl up toward shoulders without rotating wrists.',
    safetyNote: 'Strict form without swinging torso.',
    alternatives: ['Dumbbell Biceps Curl', 'Concentration Curl'],
  },
  {
    id: 'concentration_curl',
    name: 'Concentration Curl',
    muscle: 'Arms',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Biceps Peak', 'Isolation'],
    instructions: 'Sit on bench, brace elbow against inner thigh. Curl dumbbell upward squeezing biceps.',
    safetyNote: 'Focus solely on biceps contraction.',
    alternatives: ['Dumbbell Biceps Curl', 'Hammer Curl'],
  },
  {
    id: 'overhead_dumbbell_triceps_ext',
    name: 'Overhead Triceps Extension',
    muscle: 'Arms',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Triceps Long Head', 'Muscle Gain'],
    instructions: 'Hold one dumbbell vertically overhead with both hands. Lower behind head, press back up.',
    safetyNote: 'Keep elbows pointed forward, not flared out.',
    alternatives: ['Diamond Push-ups', 'Bench Dips'],
  },
  {
    id: 'goblet_squat',
    name: 'Goblet Squat',
    muscle: 'Legs',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: true,
    suitableGoals: ['Leg Strength', 'Fat Loss', 'Beginner Fitness'],
    instructions: 'Hold one dumbbell vertically against chest. Squat down between knees until thighs hit parallel, press up.',
    safetyNote: 'Keep chest high and heels flat on floor.',
    alternatives: ['Dumbbell Romanian Deadlift', 'Dumbbell Lunges'],
  },
  {
    id: 'dumbbell_romanian_deadlift',
    name: 'Dumbbell Romanian Deadlift',
    muscle: 'Legs',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Hamstrings', 'Glutes', 'Strength'],
    instructions: 'Hold dumbbells in front of thighs. Hinge back at hips sliding weights down legs until hamstring stretch, drive hips forward.',
    safetyNote: 'Maintain slight knee bend and perfectly flat spine.',
    alternatives: ['Goblet Squat', 'Dumbbell Lunges'],
  },
  {
    id: 'dumbbell_walking_lunges',
    name: 'Dumbbell Lunges',
    muscle: 'Legs',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Leg Endurance', 'Muscle Gain'],
    instructions: 'Hold dumbbells at sides, step forward into lunge, drive off front heel to step into next lunge.',
    safetyNote: 'Keep front knee behind toes.',
    alternatives: ['Goblet Squat', 'Bulgarian Split Squat'],
  },
  {
    id: 'dumbbell_calf_raise',
    name: 'Dumbbell Calf Raise',
    muscle: 'Legs',
    category: 'Dumbbell',
    equipment: 'Dumbbells',
    training_environment: 'Home — Dumbbells',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Calf Hypertrophy'],
    instructions: 'Hold dumbbells at sides, stand on edge of step, rise high onto toes and lower slowly.',
    safetyNote: 'Controlled stretch at bottom.',
    alternatives: ['Calf Raises', 'Goblet Squat'],
  },

  // ==========================================
  // FULL GYM CATEGORY
  // ==========================================
  {
    id: 'barbell_bench_press',
    name: 'Barbell Bench Press',
    muscle: 'Chest',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Strength', 'Muscle Gain'],
    instructions: 'Lie on bench, unrack barbell, lower smoothly to mid-chest, and press explosively up.',
    safetyNote: 'Keep feet flat and maintain slight arch in lower back. Use a spotter for heavy sets.',
    alternatives: ['Incline Bench Press', 'Chest Press Machine', 'Dumbbell Bench Press'],
  },
  {
    id: 'incline_bench_press',
    name: 'Incline Bench Press',
    muscle: 'Chest',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Upper Chest', 'Muscle Gain'],
    instructions: 'Set bench to 30-degree incline, unrack barbell, lower to upper chest, press up.',
    safetyNote: 'Control bar trajectory smoothly.',
    alternatives: ['Barbell Bench Press', 'Incline Dumbbell Press'],
  },
  {
    id: 'cable_fly',
    name: 'Cable Fly',
    muscle: 'Chest',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Chest Isolation', 'Muscle Gain'],
    instructions: 'Stand between cable pulleys at chest height, bring handles together in wide hugging arc.',
    safetyNote: 'Keep slight bend in elbows.',
    alternatives: ['Pec Deck Machine', 'Dumbbell Fly'],
  },
  {
    id: 'lat_pulldown',
    name: 'Lat Pulldown',
    muscle: 'Back',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Back Width', 'Muscle Gain'],
    instructions: 'Grip wide bar, sit under thigh pads, pull bar smoothly down to collarbone level.',
    safetyNote: 'Keep chest lifted toward bar.',
    alternatives: ['Lat Pulldown Machine', 'Pull-ups', 'Seated Cable Row'],
  },
  {
    id: 'seated_cable_row',
    name: 'Seated Cable Row',
    muscle: 'Back',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Back Thickness', 'Strength'],
    instructions: 'Sit with feet on pegs, pull V-bar to midsection while driving elbows back.',
    safetyNote: 'Do not rock torso back and forth.',
    alternatives: ['Seated Row Machine', 'Barbell Row'],
  },
  {
    id: 'barbell_bent_over_row',
    name: 'Barbell Row',
    muscle: 'Back',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Strength', 'Back Mass'],
    instructions: 'Bend hips to 45 degrees, grip barbell overhand, pull bar into lower ribcage.',
    safetyNote: 'Brace core hard to protect lumbar spine.',
    alternatives: ['Chest-Supported Row', 'Seated Cable Row'],
  },
  {
    id: 'chest_supported_row',
    name: 'Chest-Supported Row',
    muscle: 'Back',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Back Hypertrophy', 'Posture'],
    instructions: 'Lie face down on incline bench. Row dumbbells or T-bar up smoothly.',
    safetyNote: 'Takes pressure off lower back.',
    alternatives: ['Seated Cable Row', 'Lat Pulldown'],
  },
  {
    id: 'pull_ups',
    name: 'Pull-ups',
    muscle: 'Back',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: true,
    suitableGoals: ['Upper Body Strength', 'Back Width'],
    instructions: 'Grip overhead bar overhand, pull body up until chin clears bar.',
    safetyNote: 'Controlled descent without jerking shoulders.',
    alternatives: ['Assisted Pull-up Machine', 'Lat Pulldown'],
  },
  {
    id: 'barbell_overhead_press',
    name: 'Shoulder Press (Barbell)',
    muscle: 'Shoulders',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Overhead Strength', 'Muscle Gain'],
    instructions: 'Stand tall, unrack barbell at collarbone, press bar straight up overhead locking out.',
    safetyNote: 'Tighten glutes and core to stabilize spine.',
    alternatives: ['Shoulder Press Machine', 'Dumbbell Shoulder Press'],
  },
  {
    id: 'barbell_squat',
    name: 'Barbell Squat',
    muscle: 'Legs',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Leg Strength', 'Muscle Mass'],
    instructions: 'Rest barbell on upper traps, squat down until hips drop below knee crease, drive back up.',
    safetyNote: 'Use safety pins in squat rack.',
    alternatives: ['Leg Press Machine', 'Hack Squat Machine'],
  },
  {
    id: 'romanian_deadlift',
    name: 'Barbell Romanian Deadlift',
    muscle: 'Legs',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Advanced',
    compound: true,
    suitableGoals: ['Hamstrings', 'Glutes', 'Posterior Chain'],
    instructions: 'Hinge back at hips with barbell close to shins, lower until hamstring stretch, drive hips forward.',
    safetyNote: 'Never round lower back.',
    alternatives: ['Lying Leg Curl Machine', 'Dumbbell Romanian Deadlift'],
  },
  {
    id: 'cable_biceps_curl',
    name: 'Cable Biceps Curl',
    muscle: 'Arms',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Biceps Isolation', 'Constant Tension'],
    instructions: 'Attach straight/EZ-bar to low cable pulley. Curl bar up to shoulders under constant tension.',
    safetyNote: 'Keep elbows tucked into sides.',
    alternatives: ['Biceps Curl Machine', 'Dumbbell Biceps Curl'],
  },
  {
    id: 'ez_bar_biceps_curl',
    name: 'EZ-Bar Curl',
    muscle: 'Arms',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Biceps Mass'],
    instructions: 'Hold angled EZ-bar, curl up smoothly keeping wrists comfortable.',
    safetyNote: 'Angled bar protects wrists.',
    alternatives: ['Cable Biceps Curl', 'Dumbbell Biceps Curl'],
  },
  {
    id: 'cable_triceps_pushdown',
    name: 'Cable Triceps Pushdown',
    muscle: 'Arms',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Beginner',
    compound: false,
    suitableGoals: ['Triceps Isolation'],
    instructions: 'Attach rope or bar to high pulley. Push down until arms extend fully, hold 1 sec.',
    safetyNote: 'Keep shoulders pinned back.',
    alternatives: ['Triceps Extension Machine', 'Overhead Cable Extension'],
  },
  {
    id: 'overhead_cable_triceps_ext',
    name: 'Overhead Cable Extension',
    muscle: 'Arms',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Triceps Stretch', 'Long Head'],
    instructions: 'Attach rope to mid/high pulley, face away, extend arms overhead forward.',
    safetyNote: 'Focus on full triceps stretch.',
    alternatives: ['Cable Triceps Pushdown', 'Triceps Extension Machine'],
  },
  {
    id: 'cable_crunch',
    name: 'Cable Crunch',
    muscle: 'Core',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Abs Strength', 'Core Mass'],
    instructions: 'Kneel in front of high cable rope. Hold rope near ears, flex spine to curl elbows to knees.',
    safetyNote: 'Flex at abs, not by hip hinging.',
    alternatives: ['Ab Crunch Machine', 'Hanging Knee Raise'],
  },
  {
    id: 'hanging_knee_raise',
    name: 'Hanging Knee Raise',
    muscle: 'Core',
    category: 'Gym',
    equipment: 'Full Gym',
    training_environment: 'Full Gym',
    difficulty: 'Intermediate',
    compound: false,
    suitableGoals: ['Lower Abs', 'Grip Strength'],
    instructions: 'Hang from pull-up bar, raise knees smoothly up to chest height, lower slowly.',
    safetyNote: 'Avoid swinging body back and forth.',
    alternatives: ['Cable Crunch', 'Ab Crunch Machine'],
  },
];

/**
 * Filter exercises by environment, level, goal, and avoid list
 */
export function getEligibleExercises(trainingEnvironment = 'Full Gym', availableEquipment = 'Full Gym', avoidListInput = [], fitnessLevel = 'Beginner') {
  let avoidList = [];
  if (Array.isArray(avoidListInput)) {
    avoidList = avoidListInput.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  } else if (typeof avoidListInput === 'string') {
    avoidList = avoidListInput.toLowerCase().split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  }

  const lvl = String(fitnessLevel || 'Beginner').toLowerCase();
  const envRaw = String(trainingEnvironment || availableEquipment || 'Full Gym').toLowerCase();

  return EXERCISE_DATABASE.filter((ex) => {
    // 1. Avoid List
    const nameLower = ex.name.toLowerCase();
    if (avoidList.some((item) => item && nameLower.includes(item))) return false;

    // 2. Beginner Safety: exclude Advanced free-weight movements
    if (lvl.includes('beginner') && ex.difficulty === 'Advanced') {
      return false;
    }

    // 3. Gym Machines Category Filter
    if (envRaw.includes('machine') || envRaw === 'gym machines' || envRaw === 'gym_machines') {
      return ex.category === 'Gym Machines' || ex.equipment === 'Gym Machine' || ex.name.toLowerCase().includes('machine');
    }

    // 4. Home — Bodyweight / No Equipment Filter
    if (envRaw.includes('no equipment') || envRaw.includes('bodyweight') || envRaw === 'home — no equipment') {
      return ex.category === 'Bodyweight';
    }

    // 5. Home — Dumbbells Filter
    if ((envRaw.includes('dumbbell') && !envRaw.includes('gym')) || envRaw === 'home — dumbbells') {
      return ex.category === 'Bodyweight' || ex.category === 'Dumbbell';
    }

    // 6. Full Gym Filter
    if (envRaw.includes('gym') || envRaw === 'full gym') {
      if (ex.category === 'Bodyweight' && (ex.name.includes('Push-up') || ex.name.includes('Snow') || ex.name.includes('Backpack') || ex.name.includes('Towel'))) {
        return false;
      }
      return true;
    }

    return true;
  });
}

/**
 * Calibrate Sets, Reps, Weight Guidance, and Rest Time based on Level & Goal
 */
export function calibrateExerciseParameters(ex, fitnessLevel = 'Beginner', fitnessGoal = 'Fat Loss') {
  const lvl = String(fitnessLevel || 'Beginner').toLowerCase();
  const goal = String(fitnessGoal || 'Fat Loss').toLowerCase();

  let sets = '3 Sets';
  let reps = '10–12 reps';
  let restTime = ex.compound ? '90 sec' : '60 sec';
  let weightGuidance = 'Choose a weight that allows all reps with clean form.';

  if (lvl.includes('beginner')) {
    sets = ex.category === 'Gym Machines' || ex.category === 'Gym' ? '3 Sets' : '2–3 Sets';
    if (goal.includes('strength')) reps = '8–10 reps';
    else if (goal.includes('loss') || goal.includes('fat')) reps = '10–12 reps';
    else reps = '8–12 reps';
    restTime = '60–90 sec';
    weightGuidance = ex.category === 'Gym Machines' ? 'Light to moderate machine weight (focus on controlled form)' : 'Light to manageable weight';
  } else if (lvl.includes('moderate') || lvl.includes('intermediate')) {
    sets = ex.compound ? '3–4 Sets' : '3 Sets';
    if (goal.includes('gain') || goal.includes('hypertrophy')) reps = '8–12 reps';
    else if (goal.includes('strength')) reps = '6–8 reps';
    else reps = '10–12 reps';
    restTime = ex.compound ? '90–120 sec' : '60 sec';
    weightGuidance = 'Moderate weight (aim for progressive overload)';
  } else if (lvl.includes('advanced')) {
    sets = ex.compound ? '4–5 Sets' : '3–4 Sets';
    if (goal.includes('gain') || goal.includes('hypertrophy')) reps = ex.compound ? '6–10 reps' : '10–15 reps';
    else if (goal.includes('strength')) reps = ex.compound ? '5–6 reps' : '8–10 reps';
    else reps = '8–12 reps';
    restTime = ex.compound ? '120–180 sec' : '90 sec';
    weightGuidance = 'Challenging weight with solid technique';
  }

  if (ex.name.toLowerCase().includes('plank')) {
    reps = lvl.includes('beginner') ? '30–45 sec hold' : lvl.includes('advanced') ? '60–90 sec hold' : '45–60 sec hold';
  }

  const difficultyStr = lvl.includes('advanced') ? 'Advanced' : lvl.includes('inter') || lvl.includes('mod') ? 'Intermediate' : 'Beginner';

  return {
    id: ex.id || ex.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    name: ex.name,
    muscle: ex.muscle,
    target_muscle: ex.muscle,
    category: ex.category,
    equipment: ex.equipment,
    training_environment: ex.training_environment || ex.category,
    difficulty: ex.difficulty || difficultyStr,
    primary_goal: ex.suitableGoals ? ex.suitableGoals.join(', ') : goal,
    instructions: ex.instructions,
    safetyNote: ex.safetyNote || 'Use controlled form and choose a weight you can perform safely.',
    sets,
    reps,
    weight: weightGuidance,
    rest: restTime,
    alternatives: ex.alternatives || [],
  };
}

function pseudoRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function pickExercises(eligible, targetMuscles, countPerMuscle = 2, seed = Date.now(), usedExerciseIds = new Set()) {
  const selected = [];
  let currentSeed = Number(seed) || Date.now();

  targetMuscles.forEach((m) => {
    const list = eligible.filter((ex) => {
      if (ex.muscle === m) return true;
      if (m === 'Arms' && (ex.muscle === 'Biceps' || ex.muscle === 'Triceps' || ex.muscle === 'Arms')) return true;
      if (m === 'Legs' && (ex.muscle === 'Legs' || ex.muscle === 'Quads' || ex.muscle === 'Hamstrings' || ex.muscle === 'Calves')) return true;
      return false;
    });

    if (list.length === 0) return;

    // Separate unused exercises from already picked ones in this generation
    const unused = list.filter((ex) => !usedExerciseIds.has(ex.id));
    const pool = unused.length >= countPerMuscle ? unused : list;

    const compounds = pool.filter((ex) => ex.compound);
    const isolations = pool.filter((ex) => !ex.compound);

    const shuffledComp = [...compounds];
    for (let i = shuffledComp.length - 1; i > 0; i--) {
      const r = pseudoRandom(currentSeed++);
      const j = Math.floor(r * (i + 1));
      [shuffledComp[i], shuffledComp[j]] = [shuffledComp[j], shuffledComp[i]];
    }

    const shuffledIso = [...isolations];
    for (let i = shuffledIso.length - 1; i > 0; i--) {
      const r = pseudoRandom(currentSeed++);
      const j = Math.floor(r * (i + 1));
      [shuffledIso[i], shuffledIso[j]] = [shuffledIso[j], shuffledIso[i]];
    }

    const combined = [...shuffledComp, ...shuffledIso];
    const picked = combined.slice(0, countPerMuscle);

    picked.forEach((ex) => {
      usedExerciseIds.add(ex.id);
      selected.push(ex);
    });
  });

  return selected;
}

/**
 * Main Workout Generator Function
 */
export function generateWeeklyWorkoutPlan(preferences = {}) {
  const {
    userType = 'working_professional',
    fitnessGoal = 'Fat Loss',
    workoutLocation = 'Full Gym',
    trainingEnvironment = 'Full Gym',
    workoutDaysPerWeek = '5 Days',
    fitnessLevel = 'Beginner',
    availableEquipment = 'Full Gym',
    workoutDuration = '45–60 minutes',
    exercisesToAvoid = '',
  } = preferences || {};

  const userTypeKey = (userType || 'working_professional').toLowerCase();
  const env = trainingEnvironment || workoutLocation || availableEquipment || 'Full Gym';
  const lvlKey = (fitnessLevel || 'Beginner').toLowerCase();

  const eligible = getEligibleExercises(env, availableEquipment, exercisesToAvoid, fitnessLevel);

  let exercisesPerDayCount = 4;
  const dur = (workoutDuration || '').toLowerCase();
  if (dur.includes('20–30') || dur.includes('20-30')) exercisesPerDayCount = 3;
  else if (dur.includes('30–45') || dur.includes('30-45')) exercisesPerDayCount = 4;
  else if (dur.includes('45–60') || dur.includes('45-60')) exercisesPerDayCount = 5;
  else if (dur.includes('60+')) exercisesPerDayCount = 5;

  let daysNum = 5;
  if (String(workoutDaysPerWeek).includes('3')) daysNum = 3;
  else if (String(workoutDaysPerWeek).includes('4')) daysNum = 4;
  else if (String(workoutDaysPerWeek).includes('5')) daysNum = 5;
  else if (String(workoutDaysPerWeek).includes('6')) daysNum = 6;

  const rawSplits = [];

  // LEVEL-BASED PROGRAM SPLIT DESIGN
  if (lvlKey.includes('beginner')) {
    // Beginner Routine: Full Body & Active Recovery Focus (3–5 Days)
    if (daysNum <= 3) {
      rawSplits.push({ dayName: 'Monday', title: 'Day 1 — Full Body (Push Focus)', muscles: ['Chest', 'Legs', 'Triceps'], isRest: false });
      rawSplits.push({ dayName: 'Tuesday', title: 'Recovery / Rest Day', muscles: [], isRest: true, restTip: 'Active recovery: Light walking & hydration.' });
      rawSplits.push({ dayName: 'Wednesday', title: 'Day 2 — Full Body (Pull Focus)', muscles: ['Back', 'Biceps', 'Core'], isRest: false });
      rawSplits.push({ dayName: 'Thursday', title: 'Recovery / Rest Day', muscles: [], isRest: true, restTip: 'Focus on sleep & protein intake.' });
      rawSplits.push({ dayName: 'Friday', title: 'Day 3 — Full Body (Legs & Shoulders)', muscles: ['Legs', 'Shoulders', 'Core'], isRest: false });
      rawSplits.push({ dayName: 'Saturday', title: 'Weekend Rest Day', muscles: [], isRest: true, restTip: 'Light stretching & mobility.' });
      rawSplits.push({ dayName: 'Sunday', title: 'Weekend Rest Day', muscles: [], isRest: true, restTip: 'Prepare for upcoming week.' });
    } else {
      rawSplits.push({ dayName: 'Monday', title: 'Day 1 — Upper Body Foundations', muscles: ['Chest', 'Back', 'Shoulders'], isRest: false });
      rawSplits.push({ dayName: 'Tuesday', title: 'Day 2 — Lower Body & Core', muscles: ['Legs', 'Core'], isRest: false });
      rawSplits.push({ dayName: 'Wednesday', title: 'Mid-Week Rest Day', muscles: [], isRest: true, restTip: 'Active mobility & foam rolling.' });
      rawSplits.push({ dayName: 'Thursday', title: 'Day 3 — Full Body Focus', muscles: ['Chest', 'Legs', 'Arms'], isRest: false });
      rawSplits.push({ dayName: 'Friday', title: 'Day 4 — Back & Core Stability', muscles: ['Back', 'Shoulders', 'Core'], isRest: false });
      rawSplits.push({ dayName: 'Saturday', title: 'Light Activity Day', muscles: [], isRest: true, restTip: '20 min walking or light yoga.' });
      rawSplits.push({ dayName: 'Sunday', title: 'Weekly Rest Day', muscles: [], isRest: true, restTip: 'Full body rest and muscle recovery.' });
    }
  } else if (lvlKey.includes('advanced')) {
    // Advanced Split: Higher Volume PPL / Upper-Lower Heavy Split
    rawSplits.push({ dayName: 'Monday', title: 'Day 1 — Push Heavy (Chest, Shoulders & Triceps)', muscles: ['Chest', 'Shoulders', 'Arms'], isRest: false });
    rawSplits.push({ dayName: 'Tuesday', title: 'Day 2 — Pull Heavy (Back, Rear Delts & Biceps)', muscles: ['Back', 'Shoulders', 'Arms'], isRest: false });
    rawSplits.push({ dayName: 'Wednesday', title: 'Day 3 — Legs & Calves Hypertrophy', muscles: ['Legs', 'Core'], isRest: false });
    rawSplits.push({ dayName: 'Thursday', title: 'Rest & Mobility Day', muscles: [], isRest: true, restTip: 'Dynamic stretching & soft tissue recovery.' });
    rawSplits.push({ dayName: 'Friday', title: 'Day 4 — Push Hypertrophy (Upper Body Volume)', muscles: ['Chest', 'Shoulders', 'Arms'], isRest: false });
    rawSplits.push({ dayName: 'Saturday', title: 'Day 5 — Pull & Core Volume', muscles: ['Back', 'Arms', 'Core'], isRest: false });
    rawSplits.push({ dayName: 'Sunday', title: 'Weekly Rest Day', muscles: [], isRest: true, restTip: 'Full mental & physical rest.' });
  } else {
    // Intermediate Split: Classic Upper / Lower / Push / Pull Split
    rawSplits.push({ dayName: 'Monday', title: 'Day 1 — Chest & Triceps', muscles: ['Chest', 'Arms'], isRest: false });
    rawSplits.push({ dayName: 'Tuesday', title: 'Day 2 — Back & Biceps', muscles: ['Back', 'Arms'], isRest: false });
    rawSplits.push({ dayName: 'Wednesday', title: 'Mid-Week Rest Day', muscles: [], isRest: true, restTip: 'Hydrate well and stretch tight muscle groups.' });
    rawSplits.push({ dayName: 'Thursday', title: 'Day 3 — Legs & Glutes', muscles: ['Legs'], isRest: false });
    rawSplits.push({ dayName: 'Friday', title: 'Day 4 — Shoulders & Core', muscles: ['Shoulders', 'Core'], isRest: false });
    rawSplits.push({ dayName: 'Saturday', title: 'Day 5 — Full Body Conditioning', muscles: ['Chest', 'Legs', 'Back'], isRest: false });
    rawSplits.push({ dayName: 'Sunday', title: 'Weekly Rest Day', muscles: [], isRest: true, restTip: 'Rest & review weekly targets.' });
  }

  const baseSeed = Number(preferences?.generationSeed) || Date.now();
  const usedExerciseIds = new Set();

  const weeklyPlan = rawSplits.map((day, dayIdx) => {
    if (day.isRest) {
      return {
        dayName: day.dayName,
        title: day.title,
        isRest: true,
        restTip: day.restTip,
        exercises: [],
      };
    }

    const daySeed = baseSeed + dayIdx * 37 + Math.floor(Math.random() * 100);
    const countNeeded = Math.max(3, Math.min(6, Math.ceil(exercisesPerDayCount)));

    let pickedRaw = pickExercises(eligible, day.muscles, Math.ceil(countNeeded / Math.max(1, day.muscles.length)), daySeed, usedExerciseIds);

    const sliced = pickedRaw.slice(0, countNeeded);
    const calibrated = sliced.map((ex) => calibrateExerciseParameters(ex, fitnessLevel, fitnessGoal));

    return {
      dayName: day.dayName,
      title: day.title,
      isRest: false,
      estimatedMins: workoutDuration,
      exercises: calibrated,
    };
  });

  return {
    meta: {
      userType: userTypeKey,
      fitnessGoal,
      workoutLocation: env,
      trainingEnvironment: env,
      workoutDaysPerWeek: `${daysNum} Days`,
      fitnessLevel,
      availableEquipment: env,
      workoutDuration,
      exercisesToAvoid,
      generatedAt: new Date().toISOString(),
    },
    weeklyPlan,
  };
}
