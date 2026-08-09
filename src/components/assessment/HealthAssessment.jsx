import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { saveAssessmentApi } from '../../services/api';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Zap,
  Dumbbell,
  Apple,
  Moon,
  Wallet,
  Stethoscope,
  Activity,
} from 'lucide-react';

const STORAGE_KEY = 'habix_assessment_draft';

export const HealthAssessment = ({ onComplete, onCancel }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formData, setFormData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load assessment draft:', e);
    }
    return {
      // Step 1: Health Goal
      primaryGoal: '',
      timeline: '',
      // Step 2: Fitness Assessment
      fitnessLevel: '',
      workoutFrequency: '',
      activityType: '',
      // Step 3: Nutrition Assessment
      nutritionLevel: '',
      dietPreference: '',
      nutritionChallenge: '',
      // Step 4: Lifestyle Assessment
      sleepDuration: '',
      stressLevel: '',
      hydration: '',
      // Step 5: Budget Assessment
      budgetCategory: '',
      facilityPreference: '',
      // Step 6: Medical Info (Optional)
      medicalNotes: '',
      hasDoctorClearance: false,
    };
  });

  const [validationError, setValidationError] = useState('');

  // Auto-save draft to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (e) {
      console.warn('Failed to save assessment draft:', e);
    }
  }, [formData]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setValidationError('');
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.primaryGoal && formData.timeline;
      case 2:
        return formData.fitnessLevel && formData.workoutFrequency && formData.activityType;
      case 3:
        return formData.nutritionLevel && formData.dietPreference && formData.nutritionChallenge;
      case 4:
        return formData.sleepDuration && formData.stressLevel && formData.hydration;
      case 5:
        return formData.budgetCategory && formData.facilityPreference;
      case 6:
        return true; // Optional step
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!isStepValid()) {
      setValidationError('Please select all required options for this section before continuing.');
      return;
    }
    setValidationError('');
    if (step < 6) {
      setStep((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrev = () => {
    setValidationError('');
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setValidationError('');

    try {
      const res = await saveAssessmentApi(formData);
      setSubmitSuccess(true);

      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}

      if (onComplete) {
        onComplete(formData);
      }
    } catch (err) {
      console.error('Error submitting assessment:', err);
      setValidationError(err.message || 'Failed to submit assessment profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const stepTitles = [
    'Health Goal',
    'Fitness Assessment',
    'Nutrition Knowledge',
    'Lifestyle Assessment',
    'Budget Assessment',
    'Medical Information',
  ];

  const stepIcons = [Zap, Dumbbell, Apple, Moon, Wallet, Stethoscope];
  const StepIcon = stepIcons[step - 1];

  return (
    <div className="w-full max-w-3xl mx-auto py-4 px-2">
      <GlassCard variant="card" className="shadow-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 sm:p-10 relative overflow-hidden">
        {/* Header Navigation Progress */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <Badge variant="primary" icon={StepIcon} className="px-3.5 py-1.5 text-xs font-bold tracking-wide">
              {stepTitles[step - 1]}
            </Badge>

            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
              Section <span className="text-zinc-900 dark:text-white font-extrabold">{step}</span> of 6
            </span>
          </div>

          <ProgressBar currentStep={step} totalSteps={6} label={`Step ${step}: ${stepTitles[step - 1]}`} />
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-[16px] bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#FF3B30] text-xs font-semibold flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{validationError}</span>
          </motion.div>
        )}

        {/* Animated Form Steps Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6 min-h-[380px] flex flex-col justify-between"
          >
            {/* STEP 1: Health Goal */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-1">
                    What is your primary health goal?
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    Select the main outcome you want your AI habit architecture to focus on.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    {
                      id: 'Build Sustainable Daily Energy',
                      title: '⚡ Sustainable Energy',
                      desc: 'Optimize metabolic vitality and avoid afternoon energy crashes.',
                    },
                    {
                      id: 'Weight & Body Composition',
                      title: '⚖️ Body Composition',
                      desc: 'Sustainable fat loss & lean muscle focus past arbitrary scale numbers.',
                    },
                    {
                      id: 'Sleep & Stress Elasticity',
                      title: '🌙 Sleep & Stress Relief',
                      desc: 'Improve deep REM sleep recovery and stress elasticity.',
                    },
                    {
                      id: 'Fitness & Physical Strength',
                      title: '🏋️ Athletic Performance',
                      desc: 'Build functional strength, cardiovascular endurance, and mobility.',
                    },
                  ].map((item) => {
                    const isSelected = formData.primaryGoal === item.id;
                    return (
                      <div
                        key={item.id}
                        onClick={() => updateField('primaryGoal', item.id)}
                        className={`p-4 rounded-[16px] border transition-all cursor-pointer select-none flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                            : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]/40 text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sm">{item.title}</span>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-[#34C759]" />}
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    What is your target timeline for this goal?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      '3 Months (Habit Kickstart)',
                      '6 Months (Transformation)',
                      '12+ Months (Lifelong Wellness)',
                    ].map((time) => {
                      const isSelected = formData.timeline === time;
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => updateField('timeline', time)}
                          className={`py-3 px-3 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Fitness Assessment */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-1">
                    Fitness & Activity Assessment
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    Help us gauge your current activity baseline to calibrate workout intensities safely.
                  </p>
                </div>

                {/* Fitness Level */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Fitness Level
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { level: 'Beginner', desc: 'New to exercise or returning after a long break' },
                      { level: 'Intermediate', desc: 'Active 2–3 times/week with consistent habits' },
                      { level: 'Advanced', desc: 'Train 4+ times/week with structured workouts' },
                    ].map((item) => {
                      const isSelected = formData.fitnessLevel === item.level;
                      return (
                        <div
                          key={item.level}
                          onClick={() => updateField('fitnessLevel', item.level)}
                          className={`p-4 rounded-[16px] border transition-all cursor-pointer select-none text-left flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]/40 text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm">{item.level}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Workout Frequency */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Current Weekly Workout Frequency
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {['0–1 days/week', '2–3 days/week', '4–5 days/week', '6+ days/week'].map((freq) => {
                      const isSelected = formData.workoutFrequency === freq;
                      return (
                        <button
                          key={freq}
                          type="button"
                          onClick={() => updateField('workoutFrequency', freq)}
                          className={`py-3 px-2 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {freq}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Activity */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Preferred Activity Style
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'Strength Training & Resistance',
                      'Cardio (Running, Cycling, Swimming)',
                      'Yoga, Pilates & Mobility Work',
                      'Mixed Functional & HIIT Workouts',
                    ].map((act) => {
                      const isSelected = formData.activityType === act;
                      return (
                        <button
                          key={act}
                          type="button"
                          onClick={() => updateField('activityType', act)}
                          className={`py-3 px-4 rounded-[16px] border text-xs font-semibold transition-all text-left flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          <span>{act}</span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Nutrition Knowledge Assessment */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-1">
                    Nutrition & Dietary Habits
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    Tell us about your nutrition familiarity and eating preferences.
                  </p>
                </div>

                {/* Nutrition Knowledge */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Self-Assessed Nutrition Level
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { level: 'Novice', desc: 'Learning portion control and basic balanced meals' },
                      { level: 'Mindful Eater', desc: 'Focus on whole foods, protein targets, & hydration' },
                      { level: 'Advanced Macro Tracker', desc: 'Track macros, nutrient timing, & caloric density' },
                    ].map((item) => {
                      const isSelected = formData.nutritionLevel === item.level;
                      return (
                        <div
                          key={item.level}
                          onClick={() => updateField('nutritionLevel', item.level)}
                          className={`p-4 rounded-[16px] border transition-all cursor-pointer select-none text-left flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]/40 text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm">{item.level}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Diet Preference */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Dietary Preference
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'No Restrictions (Flexible Whole Foods)',
                      'High Protein / Athletic Focus',
                      'Plant-Based (Vegetarian / Vegan)',
                      'Keto / Low-Carb Lifestyle',
                    ].map((diet) => {
                      const isSelected = formData.dietPreference === diet;
                      return (
                        <button
                          key={diet}
                          type="button"
                          onClick={() => updateField('dietPreference', diet)}
                          className={`py-3 px-4 rounded-[16px] border text-xs font-semibold transition-all text-left flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          <span>{diet}</span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Challenge */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Primary Nutrition Challenge
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      'Meal Prep Time',
                      'Late Night Snacking',
                      'Portion Control',
                      'Hydration Habits',
                    ].map((chal) => {
                      const isSelected = formData.nutritionChallenge === chal;
                      return (
                        <button
                          key={chal}
                          type="button"
                          onClick={() => updateField('nutritionChallenge', chal)}
                          className={`py-3 px-2 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {chal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Lifestyle Assessment */}
            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-1">
                    Sleep, Stress & Vitality
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    Non-scale metrics like recovery and stress elasticity are critical for long-term health.
                  </p>
                </div>

                {/* Sleep Duration */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Daily Average Sleep Duration
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {['Under 6 hours', '6–7 hours', '7–8 hours', '8+ hours'].map((sleep) => {
                      const isSelected = formData.sleepDuration === sleep;
                      return (
                        <button
                          key={sleep}
                          type="button"
                          onClick={() => updateField('sleepDuration', sleep)}
                          className={`py-3 px-2 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {sleep}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stress Level */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Daily Stress Level
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { level: 'Low', color: 'border-emerald-500/30' },
                      { level: 'Moderate', color: 'border-amber-500/30' },
                      { level: 'High', color: 'border-orange-500/30' },
                      { level: 'Extreme', color: 'border-red-500/30' },
                    ].map((item) => {
                      const isSelected = formData.stressLevel === item.level;
                      return (
                        <button
                          key={item.level}
                          type="button"
                          onClick={() => updateField('stressLevel', item.level)}
                          className={`py-3 px-2 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : `bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40`
                          }`}
                        >
                          {item.level}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Daily Hydration */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Daily Water Intake
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {['Under 1 Liter', '1–2 Liters', '2–3 Liters', '3+ Liters'].map((water) => {
                      const isSelected = formData.hydration === water;
                      return (
                        <button
                          key={water}
                          type="button"
                          onClick={() => updateField('hydration', water)}
                          className={`py-3 px-2 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {water}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Budget Assessment */}
            {step === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mb-1">
                    Budget & Resource Category
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    We tailor recommendations to fit your financial comfort level and facility access.
                  </p>
                </div>

                {/* Budget Category */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Budget Category
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      {
                        cat: 'Essential',
                        symbol: '🪙',
                        desc: 'Home bodyweight workouts, grocery staples, & zero cost habit tracking.',
                      },
                      {
                        cat: 'Balanced',
                        symbol: '💳',
                        desc: 'Gym membership, quality food staples, & smart wearable integration.',
                      },
                      {
                        cat: 'Premium Performance',
                        symbol: '💎',
                        desc: 'Personal coaching, organic meal prep services, & top-tier supplements.',
                      },
                    ].map((item) => {
                      const isSelected = formData.budgetCategory === item.cat;
                      return (
                        <div
                          key={item.cat}
                          onClick={() => updateField('budgetCategory', item.cat)}
                          className={`p-4 rounded-[16px] border transition-all cursor-pointer select-none text-left flex flex-col justify-between ${
                            isSelected
                              ? 'bg-[#34C759]/10 border-[#34C759] text-zinc-900 dark:text-white shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]/40 text-zinc-900 dark:text-zinc-100'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm">
                              {item.symbol} {item.cat}
                            </span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#34C759]" />}
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Facility Preference */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Facility / Equipment Access
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      'Bodyweight Only (No Equipment)',
                      'Home Gym (Dumbbells & Bands)',
                      'Full Commercial Gym Membership',
                    ].map((fac) => {
                      const isSelected = formData.facilityPreference === fac;
                      return (
                        <button
                          key={fac}
                          type="button"
                          onClick={() => updateField('facilityPreference', fac)}
                          className={`py-3 px-3 rounded-[16px] border text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? 'bg-[#34C759] text-white border-[#34C759] shadow-sm'
                              : 'bg-[#F5F5F7] dark:bg-[#161617] border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:border-[#34C759]/40'
                          }`}
                        >
                          {fac}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Medical Information (Optional) */}
            {step === 6 && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                      Medical & Safety Information
                    </h2>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                      Optional
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                    If you have any joint sensitivities, medical conditions, or physician notes, list them here.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block">
                    Medical Notes / Injuries / Dietary Allergies (Optional)
                  </label>
                  <textarea
                    rows={4}
                    value={formData.medicalNotes}
                    onChange={(e) => updateField('medicalNotes', e.target.value)}
                    placeholder="e.g., Lower back stiffness, Lactose intolerance, Mild asthma..."
                    className="w-full bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-white text-sm rounded-[16px] p-4 focus:outline-none focus:bg-white dark:focus:bg-[#1E1E20] focus:border-[#34C759] placeholder:text-zinc-400 dark:placeholder:text-zinc-500 transition-all resize-none"
                  />
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-3 cursor-pointer select-none text-xs text-zinc-600 dark:text-zinc-300 font-medium">
                    <input
                      type="checkbox"
                      checked={formData.hasDoctorClearance}
                      onChange={(e) => updateField('hasDoctorClearance', e.target.checked)}
                      className="w-4 h-4 rounded-[4px] border-[#D1D1D6] dark:border-[#2C2C2E] text-[#34C759] focus:ring-[#34C759] focus:ring-offset-0 transition-colors"
                    />
                    <span>I confirm I am physically cleared by a physician to perform exercises.</span>
                  </label>
                </div>
              </div>
            )}

            {/* Navigation Buttons Footer */}
            <div className="flex items-center justify-between pt-6 border-t border-[#E5E5EA] dark:border-[#2C2C2E] gap-4">
              <Button
                variant="outline"
                size="md"
                onClick={handlePrev}
                disabled={step === 1}
                icon={ArrowLeft}
                iconPosition="left"
                className="opacity-90"
              >
                Previous
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={handleNext}
                disabled={isSubmitting}
                isLoading={isSubmitting}
                icon={step === 6 ? Sparkles : ArrowRight}
                iconPosition="right"
                className="shadow-md shadow-[#34C759]/25 font-bold"
              >
                {step === 6
                  ? isSubmitting
                    ? 'Generating AI Profile...'
                    : submitSuccess
                    ? 'Profile Generated ✓'
                    : 'Generate AI Profile'
                  : 'Next Step'}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </GlassCard>
    </div>
  );
};
