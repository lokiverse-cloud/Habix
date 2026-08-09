import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../common/Button';
import { X, Sparkles, GraduationCap, Briefcase, Home, HeartPulse, Backpack, User } from 'lucide-react';
import { saveUserTypeApi } from '../../services/api';

export const LIFE_STAGE_OPTIONS = [
  {
    key: 'school_student',
    title: 'School Student',
    icon: Backpack,
    emoji: '🎒',
    desc: 'Fun, active & sustainable fitness for young learners',
    color: 'border-pink-500 bg-pink-500/10 text-pink-500',
  },
  {
    key: 'college_student',
    title: 'College Student',
    icon: GraduationCap,
    emoji: '🎓',
    desc: 'Affordable, flexible & campus-friendly routines',
    color: 'border-amber-500 bg-amber-500/10 text-amber-500',
  },
  {
    key: 'working_professional',
    title: 'Working Professional',
    icon: Briefcase,
    emoji: '💼',
    desc: 'Efficient workouts, posture & desk mobility',
    color: 'border-emerald-500 bg-emerald-500/10 text-emerald-500',
  },
  {
    key: 'parent_homemaker',
    title: 'Parent / Homemaker',
    icon: Home,
    emoji: '🏠',
    desc: 'Flexible home-friendly workouts & family meals',
    color: 'border-sky-500 bg-sky-500/10 text-sky-500',
  },
  {
    key: 'older_adult',
    title: 'Older Adult / Grandparent',
    icon: HeartPulse,
    emoji: '👴',
    desc: 'Low-impact strength, mobility, balance & safety',
    color: 'border-[#34C759] bg-[#34C759]/10 text-[#34C759]',
  },
  {
    key: 'other',
    title: 'Other',
    icon: User,
    emoji: '✨',
    desc: 'Customized wellness tailored to your unique lifestyle',
    color: 'border-purple-500 bg-purple-500/10 text-purple-500',
  },
];

export const LifeStageModal = ({ isOpen, currentType, onClose, onSaved, showToast }) => {
  if (!isOpen) return null;

  const [selected, setSelected] = useState(currentType || 'working_professional');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await saveUserTypeApi(selected);
    setSaving(false);

    if (res && res.success) {
      if (showToast) showToast('Life stage preferences updated!', 'success');
      if (onSaved) onSaved(selected);
      onClose();
    } else {
      if (showToast) showToast('Failed to save life stage.', 'error');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-xl bg-white dark:bg-[#18181B] border border-[#E5E5EA] dark:border-[#2C2C2E] rounded-[24px] p-6 sm:p-8 shadow-2xl relative text-zinc-900 dark:text-white space-y-6"
        >
          {/* Close Button */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Header */}
          <div className="flex items-center gap-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E] pb-4">
            <div className="p-3 rounded-full bg-[#34C759]/10 text-[#34C759]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                Which best describes you?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Personalize your workouts, meals, and AI Coach for your life stage
              </p>
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LIFE_STAGE_OPTIONS.map((opt) => {
              const IconComp = opt.icon;
              const isSelected = selected === opt.key;

              return (
                <button
                  type="button"
                  key={opt.key}
                  onClick={() => setSelected(opt.key)}
                  className={`p-4 rounded-2xl border text-left transition-all space-y-1 relative cursor-pointer ${
                    isSelected
                      ? opt.color + ' ring-2 ring-[#34C759]/30 shadow-md'
                      : 'border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#161617] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{opt.emoji}</span>
                    <p className="font-extrabold text-sm text-zinc-900 dark:text-white">{opt.title}</p>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-tight">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleSave}
            disabled={saving}
            className="mt-6 font-bold shadow-lg shadow-[#34C759]/25"
          >
            {saving ? 'Saving Selection...' : 'Continue to Habix'}
          </Button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
