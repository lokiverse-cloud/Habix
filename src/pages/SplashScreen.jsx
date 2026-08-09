import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '../components/common/Logo';
import { Button } from '../components/common/Button';
import { Sparkles, ArrowRight, ShieldCheck, Heart, Activity } from 'lucide-react';

export const SplashScreen = ({ onGetStarted, onLogin }) => {
  const [loadingDemo, setLoadingDemo] = useState(false);

  const handleGetStarted = () => {
    setLoadingDemo(true);
    setTimeout(() => {
      setLoadingDemo(false);
      onGetStarted();
    }, 600);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center px-4 py-8">
      {/* Top Floating Badge */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#34C759]/10 border border-[#34C759]/20 text-[#28A745] dark:text-[#34C759] text-xs font-bold uppercase tracking-wider mb-8 shadow-sm backdrop-blur-md"
      >
        <Sparkles className="w-4 h-4 text-[#34C759] animate-spin-slow" />
        <span>Next-Gen AI Lifestyle Intelligence</span>
      </motion.div>

      {/* Main Animated Logo Hero */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8"
      >
        <Logo size="xl" animated={true} showText={false} />
      </motion.div>

      {/* Title & Tagline */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="space-y-4 max-w-2xl"
      >
        <h1 className="text-4xl sm:text-6xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight">
          Habix<span className="text-[#34C759]">.</span>
        </h1>
        <p className="text-2xl sm:text-3xl font-semibold text-[#34C759] tracking-tight">
          Health Beyond the Scale.
        </p>
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed pt-2">
          Experience AI-crafted daily habits tailored to your unique metabolic profile, energy cycles, and mindset—moving past arbitrary weight numbers.
        </p>
      </motion.div>

      {/* Key Feature Chips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.3 }}
        className="flex flex-wrap items-center justify-center gap-3.5 my-8"
      >
        <div className="flex items-center gap-2 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] px-4 py-2.5 rounded-[16px] shadow-sm text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Activity className="w-4 h-4 text-[#34C759]" />
          <span>Biometric Habit Scoring</span>
        </div>
        <div className="flex items-center gap-2 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] px-4 py-2.5 rounded-[16px] shadow-sm text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <Heart className="w-4 h-4 text-[#FF3B30]" />
          <span>Holistic Vitality Metrics</span>
        </div>
        <div className="flex items-center gap-2 bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] px-4 py-2.5 rounded-[16px] shadow-sm text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <ShieldCheck className="w-4 h-4 text-[#34C759]" />
          <span>HIPAA & GDPR Compliant</span>
        </div>
      </motion.div>


      {/* CTA Button Group */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.45 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md pt-2"
      >
        <Button
          variant="primary"
          size="lg"
          fullWidth
          isLoading={loadingDemo}
          onClick={handleGetStarted}
          icon={ArrowRight}
          iconPosition="right"
          className="shadow-md shadow-[#34C759]/30 text-base"
        >
          Get Started
        </Button>

        <Button
          variant="outline"
          size="lg"
          fullWidth
          onClick={onLogin}
          className="text-base"
        >
          Log In
        </Button>
      </motion.div>
    </div>
  );
};


