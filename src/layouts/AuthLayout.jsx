import React from 'react';
import { Logo } from '../components/common/Logo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { motion } from 'framer-motion';

export const AuthLayout = ({ children, currentScreen, onNavigate }) => {
  return (
    <div className="min-h-screen w-full bg-transparent text-zinc-900 dark:text-white flex flex-col justify-between relative overflow-hidden transition-colors duration-300">

      {/* Top Header Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 relative">
        <div
          onClick={() => onNavigate('splash')}
          className="cursor-pointer transition-opacity hover:opacity-80"
        >
          <Logo size="md" />
        </div>

        <nav className="flex items-center gap-3">
          {currentScreen === 'login' && (
            <button
              onClick={() => onNavigate('register')}
              className="text-xs font-semibold px-4 py-2.5 rounded-[16px] bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:text-[#34C759] dark:hover:text-[#34C759] hover:border-[#34C759]/40 transition-all shadow-sm cursor-pointer"
            >
              Need an account? <span className="text-[#34C759] font-bold ml-1">Sign Up</span>
            </button>
          )}

          {currentScreen === 'register' && (
            <button
              onClick={() => onNavigate('login')}
              className="text-xs font-semibold px-4 py-2.5 rounded-[16px] bg-[#F5F5F7] dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] text-zinc-900 dark:text-zinc-100 hover:text-[#34C759] dark:hover:text-[#34C759] hover:border-[#34C759]/40 transition-all shadow-sm cursor-pointer"
            >
              Already have an account? <span className="text-[#34C759] font-bold ml-1">Log In</span>
            </button>
          )}

          {currentScreen === 'ai-intro' && (
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 bg-[#F5F5F7] dark:bg-[#161617] px-3.5 py-1.5 rounded-full border border-[#E5E5EA] dark:border-[#2C2C2E]">
              Personalized Plan Setup
            </span>
          )}

          {/* Theme Switcher Toggle - Hidden on Dashboard to prevent duplicate selector */}
          {currentScreen !== 'dashboard' && <ThemeToggle />}
        </nav>
      </header>

      {/* Main Screen Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 relative">
        {children}
      </main>

      {/* Footer Branding */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 z-10 relative border-t border-[#E5E5EA] dark:border-[#2C2C2E] gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-zinc-900 dark:text-white">Habix</span>
          <span>© 2026</span>
          <span className="hidden sm:inline">•</span>
          <span>Health Beyond the Scale</span>
        </div>
        <div className="flex items-center gap-4">
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-zinc-900 dark:hover:text-white transition-colors">Privacy Policy</a>
          <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-zinc-900 dark:hover:text-white transition-colors">Terms of Service</a>
          <a href="#support" onClick={(e) => e.preventDefault()} className="hover:text-zinc-900 dark:hover:text-white transition-colors">AI Ethics</a>
        </div>
      </footer>
    </div>
  );
};



