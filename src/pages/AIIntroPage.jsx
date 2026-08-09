import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';
import { Clock, Sparkles, ArrowRight, CheckCircle, Brain, HeartPulse, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const AIIntroPage = ({ onStartAssessment }) => {
  const { user } = useAuth();
  const [assessmentStarted, setAssessmentStarted] = useState(false);

  const handleStart = () => {
    setAssessmentStarted(true);
    if (onStartAssessment) {
      onStartAssessment();
    } else {
      setTimeout(() => {
        alert('AI Health Assessment module initiated! (Demo Phase 1 completed successfully)');
        setAssessmentStarted(false);
      }, 1200);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-2">
      <GlassCard variant="card" className="shadow-xl border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 sm:p-10 relative overflow-hidden">
        {/* Header Progress Bar & Badge */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <Badge variant="primary" icon={Sparkles} className="px-3.5 py-1.5 text-xs font-bold tracking-wide">
              AI Lifestyle Setup
            </Badge>

            <Badge variant="slate" icon={Clock} className="px-3.5 py-1.5 text-xs">
              Estimated time: <span className="text-[#1D1D1F] dark:text-white font-bold ml-1">5 minutes</span>
            </Badge>
          </div>

          <ProgressBar currentStep={1} totalSteps={4} label="Step 1: Introduction & Lifestyle Overview" />
        </div>

        {/* Hero Visual Banner / Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full h-56 sm:h-64 rounded-[16px] overflow-hidden bg-gradient-to-br from-[#1D1D1F] via-[#2C2C2E] to-[#1C3B25] p-6 flex flex-col justify-between shadow-lg mb-8 border border-white/10"
        >
          {/* Floating Vitality Badges inside Graphic */}
          <div className="relative z-10 flex items-center justify-between">

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white text-xs font-semibold">
              <Brain className="w-3.5 h-3.5 text-[#34C759]" />
              <span>Metabolic AI Engine v2.4</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#34C759]/20 backdrop-blur-md border border-[#34C759]/30 text-[#34C759] text-xs font-semibold">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Non-Scale Metrics</span>
            </div>
          </div>

          {/* Hero Content Overlay */}
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#34C759]">
              <Zap className="w-3.5 h-3.5" />
              <span>Personalized Health Architecture</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Beyond Weight & Calories.
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
              Our AI evaluates sleep quality, stress elasticity, hydration patterns, and daily energy curves to craft a routine you can maintain for life.
            </p>
          </div>
        </motion.div>

        {/* Text Content */}
        <div className="text-center space-y-3 mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight"
          >
            Welcome to Habix{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}!
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed max-w-xl mx-auto"
          >
            Before creating your personalized health plan, we would like to understand your lifestyle, daily energy habits, and wellness goals.
          </motion.p>
        </div>

        {/* What to expect checklist */}
        <div className="bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[16px] p-4 sm:p-5 mb-8 space-y-3 text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-1">
            What you will get:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#34C759] flex-shrink-0" />
              <span>AI Habits Scorecard</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#34C759] flex-shrink-0" />
              <span>Daily Energy Optimization</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#34C759] flex-shrink-0" />
              <span>Stress & Recovery Matrix</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#34C759] flex-shrink-0" />
              <span>Custom Health Roadmap</span>
            </div>
          </div>
        </div>


        {/* Start Assessment CTA */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          isLoading={assessmentStarted}
          onClick={handleStart}
          icon={ArrowRight}
          iconPosition="right"
          className="text-base font-bold shadow-md shadow-[#34C759]/25 py-4"
        >
          Start Assessment
        </Button>
      </GlassCard>
    </div>
  );
};


