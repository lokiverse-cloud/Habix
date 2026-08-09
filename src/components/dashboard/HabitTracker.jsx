import React from 'react';
import { motion } from 'framer-motion';
import { Droplet, Utensils, Moon, Dumbbell, Footprints, Plus, Check } from 'lucide-react';

export const HabitTracker = ({ data, onQuickLogWater, onQuickLogProtein, onOpenModal }) => {
  const water = data?.habits?.water || { current: 2400, target: 3000, pct: 80 };
  const protein = data?.habits?.protein || { current: 125, target: 150, pct: 83 };
  const sleep = data?.habits?.sleep || { current: 7.5, target: 8.0, pct: 94 };
  const workout = data?.habits?.workout || { current: 45, target: 45, pct: 100 };
  const steps = data?.habits?.steps || { current: 8420, target: 10000, pct: 84 };

  const waterInL = (water.current / 1000).toFixed(1);
  const waterTargetL = (water.target / 1000).toFixed(1);

  const habitCards = [
    {
      id: 'water',
      title: 'Water Tracker',
      value: `${waterInL} / ${waterTargetL} L`,
      progress: water.pct,
      icon: Droplet,
      color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
      action: () => onQuickLogWater(250),
      actionLabel: '+250ml',
      onClickCard: () => onOpenModal('water'),
    },
    {
      id: 'protein',
      title: 'Daily Protein',
      value: `${protein.current} / ${protein.target} g`,
      progress: protein.pct,
      icon: Utensils,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      action: () => onQuickLogProtein(15),
      actionLabel: '+15g',
      onClickCard: () => onOpenModal('meal'),
    },
    {
      id: 'sleep',
      title: 'Sleep Tracker',
      value: `${sleep.current} / ${sleep.target} hrs`,
      progress: sleep.pct,
      icon: Moon,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      completedBadge: '88% REM Recovery',
      onClickCard: () => onOpenModal('sleep'),
    },
    {
      id: 'workout',
      title: 'Workout Logger',
      value: `${workout.current} / ${workout.target} mins`,
      progress: workout.pct,
      icon: Dumbbell,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      action: () => onOpenModal('workout'),
      actionLabel: '+Log',
      isCheckable: true,
      isDone: workout.pct >= 100,
      onClickCard: () => onOpenModal('workout'),
    },
    {
      id: 'steps',
      title: 'Step Tracker',
      value: `${steps.current.toLocaleString()} / ${steps.target.toLocaleString()}`,
      progress: steps.pct,
      icon: Footprints,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      completedBadge: `${(steps.current * 0.0008).toFixed(1)} km`,
      onClickCard: () => onOpenModal('steps'),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
          Today's Habits Tracker
        </h2>
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Real Database Sync
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {habitCards.map((habit) => {
          const Icon = habit.icon;

          return (
            <motion.div
              key={habit.id}
              whileHover={{ y: -2 }}
              onClick={habit.onClickCard}
              className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] space-y-3 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2.5 rounded-[12px] border ${habit.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-white">{habit.title}</h3>
                    <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">{habit.value}</p>
                  </div>
                </div>

                {/* Quick Action Button */}
                {habit.action && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      habit.action();
                    }}
                    className={`px-2.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      habit.isCheckable && habit.isDone
                        ? 'bg-[#34C759] text-white'
                        : 'bg-[#34C759]/10 text-[#34C759] hover:bg-[#34C759] hover:text-white border border-[#34C759]/20'
                    }`}
                  >
                    {habit.isCheckable ? (
                      habit.isDone ? <Check className="w-3.5 h-3.5" /> : 'Log Workout'
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        <span>{habit.actionLabel}</span>
                      </>
                    )}
                  </button>
                )}

                {habit.completedBadge && (
                  <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {habit.completedBadge}
                  </span>
                )}
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#34C759] to-[#30B955] h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(habit.progress, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                  <span>Goal Progress</span>
                  <span className="text-[#34C759] font-bold">{habit.progress}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
