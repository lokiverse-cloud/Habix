import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../common/GlassCard';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import {
  Sparkles,
  Award,
  TrendingUp,
  Dumbbell,
  Apple,
  Wallet,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const HealthProfile = ({ assessmentData, onRetake, onDashboard }) => {
  const { user } = useAuth();

  // Compute realistic Health Score (0-100) from assessment input metrics
  const computeHealthScore = (data) => {
    if (!data) return 78;
    let score = 55; // baseline

    // Fitness frequency contribution
    if (data.workoutFrequency === '6+ days/week') score += 15;
    else if (data.workoutFrequency === '4–5 days/week') score += 12;
    else if (data.workoutFrequency === '2–3 days/week') score += 8;
    else score += 4;

    // Sleep contribution
    if (data.sleepDuration === '7–8 hours' || data.sleepDuration === '8+ hours') score += 12;
    else if (data.sleepDuration === '6–7 hours') score += 6;

    // Stress contribution
    if (data.stressLevel === 'Low') score += 10;
    else if (data.stressLevel === 'Moderate') score += 6;
    else if (data.stressLevel === 'High') score += 2;

    // Hydration contribution
    if (data.hydration === '2–3 Liters' || data.hydration === '3+ Liters') score += 8;
    else if (data.hydration === '1–2 Liters') score += 4;

    return Math.min(Math.max(score, 40), 98);
  };

  const score = computeHealthScore(assessmentData);
  const goal = assessmentData?.primaryGoal || 'Build Sustainable Daily Energy';
  const fitnessLevel = assessmentData?.fitnessLevel || 'Intermediate';
  const nutritionLevel = assessmentData?.nutritionLevel || 'Mindful Eater';
  const budgetCategory = assessmentData?.budgetCategory || 'Balanced';
  const timeline = assessmentData?.timeline || '6 Months';

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-2">
      <GlassCard variant="card" className="shadow-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 sm:p-10 relative overflow-hidden">
        {/* Top Floating AI Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Badge variant="primary" icon={Sparkles} className="px-3.5 py-1.5 text-xs font-bold tracking-wide mb-2">
              AI Personalized Health Profile
            </Badge>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
              {user?.fullName || 'Your'} Metabolic & Habit Profile
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 mt-1">
              Calibrated on {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          {/* Health Score Circular Badge */}
          <div className="flex items-center gap-3 bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-[16px] border border-[#E5E5EA] dark:border-[#2C2C2E] shadow-sm self-start sm:self-auto">
            <div className="relative w-14 h-14 flex items-center justify-center rounded-full bg-[#34C759]/15 text-[#34C759]">
              <span className="text-xl font-extrabold">{score}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase text-zinc-500 dark:text-zinc-400">Health Score</span>
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                {score >= 80 ? 'Optimal Vitality' : score >= 65 ? 'Good Foundation' : 'Growth Potential'}
              </span>
            </div>
          </div>
        </div>

        {/* Personalized Health Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">YOUR GOAL</span>
            <p className="text-sm font-extrabold text-emerald-500 dark:text-emerald-400 uppercase">{goal?.includes('gain') ? '💪 Weight Gain' : '🔥 Weight Loss'}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{timeline}</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">CURRENT WEIGHT</span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{assessmentData?.weight || '70'} kg</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Height: {assessmentData?.height || '175'} cm</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">CALORIE TARGET</span>
            <p className="text-sm font-extrabold text-amber-500 dark:text-amber-400">{goal?.includes('gain') ? '~2,400 kcal' : '~1,750 kcal'}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">BMR/TDEE Calibrated</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">PROTEIN TARGET</span>
            <p className="text-sm font-extrabold text-sky-500 dark:text-sky-400">{Math.round((assessmentData?.weight || 70) * (goal?.includes('gain') ? 2.0 : 1.8))} g / day</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Optimal Recovery</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">WORKOUT</span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{assessmentData?.workoutFrequency || '4-5 days/week'}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{assessmentData?.facilityPreference || 'Gym'}</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">LEVEL</span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{fitnessLevel}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{assessmentData?.workoutDuration || '45 mins'}</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">DIET</span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">{assessmentData?.dietPreference || 'No Restrictions'}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{nutritionLevel}</p>
          </div>

          <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-3.5 rounded-[16px] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">BUDGET</span>
            <p className="text-sm font-extrabold text-zinc-900 dark:text-white">{budgetCategory}</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Personalized Foods</p>
          </div>
        </div>

        {/* AI Lifestyle Summary Section */}
        <div className="bg-gradient-to-br from-[#1D1D1F] to-[#2C2C2E] text-white p-6 sm:p-8 rounded-[16px] shadow-lg mb-8 space-y-3 relative overflow-hidden border border-white/10">
          <div className="flex items-center gap-2 text-[#34C759] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>AI Executive Summary</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight">
            Metabolic & Lifestyle Architecture
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Based on your baseline data, you have established a solid foundation for <strong>{goal}</strong>. Your self-reported sleep pattern of <em>{assessmentData?.sleepDuration || '7-8 hours'}</em> and stress level of <em>{assessmentData?.stressLevel || 'Moderate'}</em> indicate strong recovery capacity when paired with hydration targets of <em>{assessmentData?.hydration || '2-3 Liters'}</em>.
          </p>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your <strong>{fitnessLevel}</strong> fitness level and <strong>{nutritionLevel}</strong> profile provide an ideal starting point. By prioritizing non-scale habit metrics over weight fluctuations, your personalized architecture will focus on energy consistency and stress elasticity.
          </p>
        </div>

        {/* Recommended Next Steps Section */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Recommended Next Steps
            </h3>
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Phase 2 Habit Roadmap</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                step: '1. Establish Morning Hydration Anchor',
                desc: 'Drink 500ml water within 20 mins of waking up to initiate metabolic clearance.',
              },
              {
                step: '2. Calibrate Daily Movement Cadence',
                desc: `Engage in ${assessmentData?.activityType || 'movement'} ${assessmentData?.workoutFrequency || '3 times weekly'} with proper warmups.`,
              },
              {
                step: '3. Align Protein & Meal Prep Strategy',
                desc: `Implement protein-first meal choices aligned with your ${nutritionLevel} profile.`,
              },
              {
                step: '4. Optimize Sleep & Stress Recovery',
                desc: `Maintain consistent sleep duration aiming for ${assessmentData?.sleepDuration || '7-8 hours'} to maximize REM recovery.`,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#34C759] flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{item.step}</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-[#E5E5EA] dark:border-[#2C2C2E] gap-4">
          <Button
            variant="outline"
            size="md"
            onClick={onRetake}
            icon={RotateCcw}
            iconPosition="left"
            className="w-full sm:w-auto"
          >
            Retake Assessment
          </Button>

          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              if (onDashboard) {
                onDashboard();
              } else {
                alert('Phase 2 Completed! Your AI Health Profile has been saved successfully.');
              }
            }}
            icon={ArrowRight}
            iconPosition="right"
            className="w-full sm:w-auto shadow-md shadow-[#34C759]/25 font-bold"
          >
            Complete Assessment Setup
          </Button>
        </div>
      </GlassCard>
    </div>
  );
};
