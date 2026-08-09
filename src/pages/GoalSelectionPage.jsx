import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { TrendingUp, Flame, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const GoalSelectionPage = ({ onContinue }) => {
  const { user } = useAuth();
  const [selectedGoal, setSelectedGoal] = useState('weight_loss');

  const goals = [
    {
      id: 'weight_loss',
      title: 'LOSE WEIGHT',
      badge: '🔥 FAT LOSS',
      subtitle: 'Reduce body fat while maintaining lean muscle',
      icon: Flame,
      color: 'from-orange-500/20 to-red-500/20',
      border: 'border-orange-500/40',
      activeBorder: 'border-orange-500 shadow-[0_0_25px_rgba(249,115,22,0.3)]',
      textColor: 'text-orange-400',
    },
    {
      id: 'weight_gain',
      title: 'GAIN WEIGHT',
      badge: '💪 MUSCLE GAIN',
      subtitle: 'Build healthy weight and athletic muscle',
      icon: TrendingUp,
      color: 'from-emerald-500/20 to-teal-500/20',
      border: 'border-emerald-500/40',
      activeBorder: 'border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.3)]',
      textColor: 'text-emerald-400',
    },
  ];

  const handleContinue = () => {
    if (onContinue) {
      onContinue(selectedGoal);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-slate-950 text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl"
      >
        <GlassCard variant="glow" className="p-6 sm:p-8 space-y-6 border-slate-800">
          <div className="text-center space-y-2">
            <span className="inline-block px-3 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded-full text-xs font-semibold tracking-wider uppercase">
              Step 1 of 2 • Personalized Onboarding
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              What's your main goal?
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-md mx-auto">
              Select your primary health objective so Habix AI can engineer your precise daily calorie and workout targets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {goals.map((g) => {
              const Icon = g.icon;
              const isSelected = selectedGoal === g.id;
              return (
                <motion.div
                  key={g.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedGoal(g.id)}
                  className={`relative cursor-pointer p-5 rounded-2xl border transition-all duration-300 bg-gradient-to-br ${g.color} ${
                    isSelected ? g.activeBorder : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-3 right-3 text-sky-400">
                      <CheckCircle2 className="w-5 h-5 fill-sky-400 text-slate-950" />
                    </div>
                  )}
                  <div className="flex flex-col h-full justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Icon className={`w-6 h-6 ${g.textColor}`} />
                        <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">
                          {g.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white tracking-wide">
                        {g.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {g.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="pt-4">
            <Button
              variant="glow"
              size="lg"
              className="w-full justify-center group text-base font-bold"
              onClick={handleContinue}
            >
              Continue to Personal Assessment
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
