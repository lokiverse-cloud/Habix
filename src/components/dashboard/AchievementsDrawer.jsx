import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Utensils, Droplet, Footprints, Dumbbell, Moon, Bell, CheckCircle2 } from 'lucide-react';

export const AchievementsDrawer = () => {
  const achievements = [
    { id: 'streak', name: '7 Day Streak', icon: Flame, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', desc: 'Logged habits for 7 consecutive days', unlocked: true },
    { id: 'protein', name: 'Protein Master', icon: Utensils, color: 'text-orange-500 bg-orange-500/10 border-orange-500/20', desc: 'Hit 150g protein goal 5 times this week', unlocked: true },
    { id: 'water', name: 'Hydration Hero', icon: Droplet, color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20', desc: 'Drank 3,000ml water for 3 days in a row', unlocked: true },
    { id: 'steps', name: 'Step Champion', icon: Footprints, color: 'text-purple-500 bg-purple-500/10 border-purple-500/20', desc: 'Reached 10,000 daily steps 4 times', unlocked: true },
    { id: 'workout', name: 'Workout Warrior', icon: Dumbbell, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', desc: 'Completed 45+ mins workout session', unlocked: true },
    { id: 'sleep', name: 'Sleep Expert', icon: Moon, color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20', desc: 'Achieved 8+ hrs sleep with 88% REM', unlocked: true },
  ];

  const notifications = [
    { id: 1, title: '💧 Drink Water Reminder', msg: 'Time to drink 500ml of water to reach your 3,000ml target.', time: '10 mins ago' },
    { id: 2, title: '🏋️ Time to Workout', msg: 'Your scheduled 45-min Hypertrophy circuit is coming up.', time: '1 hour ago' },
    { id: 3, title: '🥩 Protein Goal Remaining', msg: 'You need 25g more protein to finish your daily goal.', time: '3 hours ago' },
    { id: 4, title: '🌙 Sleep Schedule Anchor', msg: 'Set screen dimming at 10:30 PM to sleep before 11:00 PM.', time: '5 hours ago' },
  ];

  return (
    <div className="space-y-8">
      {/* Achievements Badges Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Unlocked Achievements & Badges
            </h3>
          </div>
          <span className="text-xs font-bold text-[#34C759]">6 / 6 Unlocked</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {achievements.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] flex items-start gap-3 shadow-sm"
              >
                <div className={`p-3 rounded-full border ${item.color} flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{item.name}</h4>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34C759]" />
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Notifications & Reminders Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#34C759]" />
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white tracking-tight">
              Daily Smart Reminders & Notifications
            </h3>
          </div>
          <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Real-time</span>
        </div>

        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="bg-white/80 dark:bg-[#18181B]/80 backdrop-blur-md border border-[#E5E5EA] dark:border-[#2C2C2E] p-4 rounded-[16px] flex items-center justify-between shadow-sm"
            >
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{n.title}</h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300">{n.msg}</p>
              </div>
              <span className="text-[10px] font-semibold text-zinc-400 flex-shrink-0 ml-4">{n.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
