import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../components/common/GlassCard';
import { Button } from '../components/common/Button';
import { Coins, Scale, Crown, ArrowRight, CheckCircle2 } from 'lucide-react';

export const FoodBudgetSelectionPage = ({ onContinue, onBack }) => {
  const [selectedBudget, setSelectedBudget] = useState('moderate');

  const budgetTiers = [
    {
      id: 'low',
      title: 'LOW BUDGET',
      badge: '🪙 AFFORDABLE & LOCAL',
      subtitle: 'Focus on budget-friendly whole foods: Eggs, Soya Chunks, Dal, Rice, Rotis, Peanuts, Bananas, Curd & Milk.',
      icon: Coins,
      color: 'from-amber-500/20 to-yellow-500/20',
      border: 'border-amber-500/40',
      activeBorder: 'border-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.3)]',
      textColor: 'text-amber-400',
    },
    {
      id: 'moderate',
      title: 'MODERATE BUDGET',
      badge: '⚖️ BALANCED & VERSATILE',
      subtitle: 'Balanced mix of everyday staples and moderate-cost protein: Chicken, Eggs, Paneer, Fish, Milk & Fruits.',
      icon: Scale,
      color: 'from-sky-500/20 to-indigo-500/20',
      border: 'border-sky-500/40',
      activeBorder: 'border-sky-500 shadow-[0_0_25px_rgba(56,189,248,0.3)]',
      textColor: 'text-sky-400',
    },
    {
      id: 'high',
      title: 'HIGH BUDGET',
      badge: '👑 PREMIUM NUTRITION',
      subtitle: 'Includes high-grade protein & imported produce: Salmon, Greek Yogurt, Avocado, Whey Isolate & Walnuts.',
      icon: Crown,
      color: 'from-purple-500/20 to-pink-500/20',
      border: 'border-purple-500/40',
      activeBorder: 'border-purple-500 shadow-[0_0_25px_rgba(168,85,247,0.3)]',
      textColor: 'text-purple-400',
    },
  ];

  const handleContinue = () => {
    if (onContinue) {
      onContinue(selectedBudget);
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
            <span className="inline-block px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-semibold tracking-wider uppercase">
              Step 2 of 3 • Food Budget Preference
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Select Your Daily Food Budget
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-md mx-auto">
              Your budget preference selects the exact food sources in your meal plan without altering your daily calorie target.
            </p>
          </div>

          <div className="space-y-3">
            {budgetTiers.map((b) => {
              const Icon = b.icon;
              const isSelected = selectedBudget === b.id;
              return (
                <motion.div
                  key={b.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedBudget(b.id)}
                  className={`relative cursor-pointer p-4 sm:p-5 rounded-2xl border transition-all duration-300 bg-gradient-to-br ${b.color} ${
                    isSelected ? b.activeBorder : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-4 right-4 text-amber-400">
                      <CheckCircle2 className="w-5 h-5 fill-amber-400 text-slate-950" />
                    </div>
                  )}
                  <div className="flex items-start space-x-4">
                    <div className="p-2.5 rounded-xl bg-slate-950/40 border border-white/10 flex-shrink-0">
                      <Icon className={`w-6 h-6 ${b.textColor}`} />
                    </div>
                    <div className="space-y-1 flex-1 pr-6">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-bold text-white tracking-wide">
                          {b.title}
                        </h3>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-950/60 border border-white/10 text-slate-300">
                          {b.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {b.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center space-x-3 pt-4">
            {onBack && (
              <Button
                variant="outline"
                size="lg"
                className="w-1/3 justify-center text-sm font-semibold"
                onClick={onBack}
              >
                Back
              </Button>
            )}
            <Button
              variant="glow"
              size="lg"
              className={`${onBack ? 'w-2/3' : 'w-full'} justify-center group text-base font-bold`}
              onClick={handleContinue}
            >
              Continue to Assessment
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
