import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity } from 'lucide-react';

export const WeeklyChart = () => {
  const [metric, setMetric] = useState('consistency'); // 'consistency' | 'energy'

  const weeklyData = [
    { day: 'Mon', consistency: 82, energy: 78, active: false },
    { day: 'Tue', consistency: 90, energy: 85, active: false },
    { day: 'Wed', consistency: 75, energy: 72, active: false },
    { day: 'Thu', consistency: 95, energy: 92, active: false },
    { day: 'Fri', consistency: 88, energy: 86, active: false },
    { day: 'Sat', consistency: 100, energy: 96, active: true }, // Today
    { day: 'Sun', consistency: 85, energy: 80, active: false },
  ];

  return (
    <div className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-6 rounded-[16px] space-y-6 shadow-sm">
      {/* Header & Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-[#34C759]" />
            <h3 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Weekly Progress & Consistency
            </h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Average consistency: <span className="text-[#34C759] font-bold">88.5%</span> (+4.2% vs last week)
          </p>
        </div>

        {/* View Toggle */}
        <div className="inline-flex items-center p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-[#E5E5EA] dark:border-[#2C2C2E] self-start sm:self-auto">
          <button
            onClick={() => setMetric('consistency')}
            className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              metric === 'consistency'
                ? 'bg-[#34C759] text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Habit Score
          </button>
          <button
            onClick={() => setMetric('energy')}
            className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              metric === 'energy'
                ? 'bg-[#34C759] text-white shadow-sm'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Energy Score
          </button>
        </div>
      </div>

      {/* Bar Chart Visualizer */}
      <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 pt-4 px-2">
        {weeklyData.map((item) => {
          const val = metric === 'consistency' ? item.consistency : item.energy;
          const heightPercent = val;

          return (
            <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer">
              {/* Tooltip value on hover */}
              <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity">
                {val}%
              </span>

              {/* Bar Track */}
              <div className="w-full max-w-[36px] bg-zinc-100 dark:bg-zinc-800/80 h-full rounded-t-[10px] flex items-end p-1 overflow-hidden">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPercent}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-full rounded-t-[8px] transition-colors ${
                    item.active
                      ? 'bg-gradient-to-t from-[#34C759] to-[#30B955] shadow-sm shadow-[#34C759]/40'
                      : 'bg-zinc-300 dark:bg-zinc-700 group-hover:bg-[#34C759]/80'
                  }`}
                />
              </div>

              {/* Day Label */}
              <span
                className={`text-xs font-semibold ${
                  item.active
                    ? 'text-[#34C759] font-extrabold'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                {item.day}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
