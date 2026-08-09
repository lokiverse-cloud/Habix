import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

export const Toast = ({ message, type = 'success', isVisible, onClose }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
        >
          <div className="bg-[#1D1D1F]/90 dark:bg-[#18181B]/95 text-white backdrop-blur-xl border border-white/10 px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 text-xs font-semibold select-none">
            {type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#34C759]" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400" />
            )}
            <span>{message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
