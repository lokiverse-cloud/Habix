import React, { useState } from 'react';
import { saveMealFeedbackApi, saveWorkoutFeedbackApi } from '../../services/api';

export const RecommendationFeedbackBar = ({ title, category = 'meal', showToast }) => {
  const [feedback, setFeedback] = useState(null);

  const handleMealFeedback = async (val) => {
    setFeedback(val);
    const res = await saveMealFeedbackApi(title || 'Meal Item', val);
    if (showToast) {
      showToast('Thank you! Meal feedback saved for personalized recommendations.', 'success');
    }
  };

  const handleWorkoutFeedback = async (val) => {
    setFeedback(val);
    const res = await saveWorkoutFeedbackApi(title || 'Workout Session', val);
    if (showToast) {
      showToast('Thank you! Workout feedback saved for adaptive intensity.', 'success');
    }
  };

  return (
    <div className="p-3 bg-[#F5F5F7] dark:bg-[#161617] rounded-xl border border-[#E5E5EA] dark:border-[#2C2C2E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
      <span className="font-bold text-zinc-700 dark:text-zinc-300">
        {category === 'meal' ? 'How did you like this meal?' : 'How did this workout feel?'}
      </span>

      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-auto">
        {category === 'meal' ? (
          <>
            <button
              type="button"
              onClick={() => handleMealFeedback('liked')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'liked' ? 'bg-[#34C759] text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]'
              }`}
            >
              👍 Liked
            </button>
            <button
              type="button"
              onClick={() => handleMealFeedback('okay')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'okay' ? 'bg-amber-500 text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-amber-500'
              }`}
            >
              😐 Okay
            </button>
            <button
              type="button"
              onClick={() => handleMealFeedback('disliked')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'disliked' ? 'bg-rose-500 text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-rose-500'
              }`}
            >
              👎 Didn't like
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => handleWorkoutFeedback('easy')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'easy' ? 'bg-cyan-500 text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-cyan-500'
              }`}
            >
              💪 Easy
            </button>
            <button
              type="button"
              onClick={() => handleWorkoutFeedback('good')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'good' ? 'bg-[#34C759] text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#34C759]'
              }`}
            >
              👍 Good
            </button>
            <button
              type="button"
              onClick={() => handleWorkoutFeedback('challenging')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'challenging' ? 'bg-amber-500 text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-amber-500'
              }`}
            >
              🔥 Challenging
            </button>
            <button
              type="button"
              onClick={() => handleWorkoutFeedback('too_difficult')}
              className={`px-2.5 py-1 rounded-lg font-extrabold transition-all cursor-pointer ${
                feedback === 'too_difficult' ? 'bg-rose-500 text-white shadow-sm' : 'bg-white dark:bg-[#202023] text-zinc-700 dark:text-zinc-200 border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-rose-500'
              }`}
            >
              😓 Too difficult
            </button>
          </>
        )}
      </div>
    </div>
  );
};
