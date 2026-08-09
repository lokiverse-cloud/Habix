import React from 'react';
import { motion } from 'framer-motion';
import { Home, TrendingUp, Bot, User } from 'lucide-react';

export const BottomNav = ({ activeTab = 'home', onChangeTab }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'progress', label: 'Progress', icon: TrendingUp },
    { id: 'coach', label: 'AI Coach', icon: Bot },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 pointer-events-auto">
      <div className="bg-white/90 dark:bg-[#18181B]/90 backdrop-blur-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-full p-1.5 shadow-2xl flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer select-none focus:outline-none ${
                isActive
                  ? 'text-white'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-[#34C759] rounded-full shadow-md shadow-[#34C759]/30 z-0"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="w-4 h-4 z-10 flex-shrink-0" />
              <span className="z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
