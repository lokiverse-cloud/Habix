import React from 'react';
import { motion } from 'framer-motion';

export const Logo = ({ size = 'md', animated = true, showText = true, textColor = 'dark' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8 p-1.5',
    md: 'w-10 h-10 p-2',
    lg: 'w-16 h-16 p-3.5',
    xl: 'w-24 h-24 p-5',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-5xl',
  };

  return (
    <div className="flex items-center gap-3 inline-flex select-none">
      <div className="relative flex items-center justify-center">
        {/* Subtle Ambient Aura */}
        {animated && (
          <motion.div
            animate={{
              scale: [1, 1.12, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute rounded-full bg-[#34C759]/12 blur-md ${sizeClasses[size]}`}

          />
        )}

        {/* Custom Flat 'H' Logo Emblem (Linear/Notion/Oura Inspired) */}
        <motion.div
          whileHover={animated ? { scale: 1.04, rotate: 2 } : {}}
          whileTap={animated ? { scale: 0.96 } : {}}
          className={`relative z-10 flex items-center justify-center rounded-[16px] bg-[#1D1D1F] dark:bg-[#1E1E20] border border-[#2C2C2E]/40 text-white shadow-sm ${sizeClasses[size]}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-full h-full"
          >
            {/* Left Pillar */}
            <rect x="4.5" y="4" width="3.5" height="16" rx="1.75" fill="#34C759" />

            {/* Right Pillar */}
            <rect x="16" y="4" width="3.5" height="16" rx="1.75" fill="#34C759" />

            {/* Oura-Linear Arch Bridge */}
            <path d="M8 12.5C10.5 12.5 13.5 9.5 16 9.5" stroke="#34C759" strokeWidth="3.2" strokeLinecap="round" />

            {/* AI Intelligence Spark Node */}
            <circle cx="12" cy="6.5" r="1.75" fill="#34C759" />
          </svg>
        </motion.div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-extrabold tracking-tight ${textSizeClasses[size]} ${textColor === 'light' ? 'text-white' : 'text-[#1D1D1F] dark:text-white'}`}>
            Habix<span className="text-[#34C759]">.</span>
          </span>
        </div>
      )}
    </div>
  );
};




