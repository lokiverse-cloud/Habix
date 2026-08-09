import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export const ThemeToggle = ({ compact = false, className = '' }) => {
  const { theme, setTheme } = useTheme();

  const options = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div
      className={`inline-flex items-center p-1 rounded-full bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] transition-colors duration-300 ${className}`}
      role="radiogroup"
      aria-label="Theme selector"
    >
      {options.map((option) => {
        const Icon = option.icon;
        const isActive = theme === option.id;

        return (
          <button
            key={option.id}
            onClick={() => setTheme(option.id)}
            role="radio"
            aria-checked={isActive}
            title={`${option.label} mode`}
            className={`relative flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full transition-colors duration-200 cursor-pointer focus:outline-none select-none z-10 ${
              isActive
                ? 'text-[#1D1D1F] dark:text-white'
                : 'text-[#6E6E73] dark:text-[#A1A1AA] hover:text-[#1D1D1F] dark:hover:text-white'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activeThemePill"
                className="absolute inset-0 bg-white dark:bg-[#1E1E20] rounded-full shadow-sm border border-[#E5E5EA] dark:border-[#2C2C2E] z-[-1]"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <Icon className="w-3.5 h-3.5 flex-shrink-0" />
            {!compact && <span className="hidden sm:inline">{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
};
