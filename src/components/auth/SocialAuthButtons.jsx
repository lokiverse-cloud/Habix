import React from 'react';
import { motion } from 'framer-motion';

export const SocialAuthButtons = ({ onGoogleAuth, onAppleAuth }) => {
  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="relative flex items-center justify-center my-2">
        <div className="border-t border-[#E5E5EA] dark:border-[#2C2C2E] w-full" />
        <span className="bg-white/90 dark:bg-[#1E1E20]/90 backdrop-blur-md px-3 text-xs font-semibold text-[#6E6E73] dark:text-[#A1A1AA] uppercase tracking-wider absolute">
          Or continue with
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Google Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onGoogleAuth}
          className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-[16px] bg-white dark:bg-[#161617] border border-[#E5E5EA] dark:border-[#2C2C2E] shadow-sm hover:border-[#D1D1D6] dark:hover:border-[#3A3A3C] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#34C759]/20"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.1 0-5.74-2.09-6.68-4.91H1.21v3.15C3.18 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.32 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.56H1.21C.44 8.1 0 9.99 0 12s.44 3.9 1.21 5.44l4.11-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.7 1.21 6.56l4.11 3.15c.94-2.82 3.58-4.96 6.68-4.96z"
            />
          </svg>
          <span>Google</span>
        </motion.button>

        {/* Apple Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onAppleAuth}
          className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-[16px] bg-[#1D1D1F] dark:bg-[#2C2C2E] border border-[#1D1D1F] dark:border-[#2C2C2E] shadow-sm hover:bg-[#000000] dark:hover:bg-[#3A3A3C] text-white font-semibold text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#1D1D1F]/30"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 170 170">
            <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.34.13-9.14-1.9-14.4-6.1-3.69-3.04-7.7-7.85-12.03-14.42-7.5-11.41-13.43-23.75-17.78-37.03-4.35-13.28-6.53-25.75-6.53-37.42 0-14.67 3.58-26.9 10.74-36.68 7.15-9.78 16.29-14.77 27.42-14.97 4.79 0 9.88 1.15 15.27 3.44 5.38 2.29 9.38 3.44 12 3.44 2.29 0 6.39-1.2 12.3-3.6 5.92-2.4 11.12-3.5 15.6-3.3 12.18.66 22.18 5.12 30.01 13.39-10.89 6.59-16.23 15.75-16.03 27.48.2 9.24 3.79 17.07 10.77 23.49 6.98 6.42 15.34 10.15 25.07 11.2-2.52 7.73-5.99 15.42-10.41 23.08zM119.22 31.08c0-7.28 2.65-14.28 7.95-21 5.3-6.72 11.95-10.68 19.95-11.88.2 1.06.3 2.06.3 3 0 7.39-2.73 14.54-8.19 21.45-5.46 6.91-12.21 10.87-20.25 11.88-.1-1.07-.15-2.07-.15-3.45z" />
          </svg>
          <span>Apple</span>
        </motion.button>
      </div>
    </div>
  );
};


