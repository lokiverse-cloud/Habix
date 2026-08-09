import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, CheckCircle2, Sparkles } from 'lucide-react';

export default function ShoppingListModal({ isOpen, onClose, shoppingList }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[20px] shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-5 text-zinc-900 dark:text-white"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#34C759]/10 text-[#34C759]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold tracking-tight">Weekly Grocery Shopping List</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Aggregated ingredients for your 7-day plan</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {shoppingList && Object.keys(shoppingList).length > 0 ? (
              Object.entries(shoppingList).map(([category, items]) => (
                <div key={category} className="space-y-2 bg-[#F5F5F7] dark:bg-[#161617] p-3.5 rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E]">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#34C759] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {category}
                  </span>
                  <div className="space-y-1.5 pt-1">
                    {items.map((entry, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white dark:bg-zinc-900 p-2 rounded-lg text-xs border border-zinc-200/60 dark:border-zinc-800">
                        <span className="font-semibold">{entry.item}</span>
                        <span className="font-extrabold text-[#34C759] bg-[#34C759]/10 px-2 py-0.5 rounded-md text-[11px]">
                          {entry.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-center text-zinc-500 py-6">No shopping list available. Generate a weekly plan first.</p>
            )}
          </div>

          <div className="flex items-center justify-end border-t border-zinc-100 dark:border-zinc-800 pt-4">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#34C759] hover:bg-[#2FB34F] text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-[#34C759]/25 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Done</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
