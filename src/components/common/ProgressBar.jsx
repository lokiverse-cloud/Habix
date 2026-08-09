import React from 'react';

export const ProgressBar = ({ currentStep = 1, totalSteps = 4, label }) => {
  const percentage = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-xs font-semibold text-[#6E6E73] dark:text-[#A1A1AA]">
        <span>{label || `Step ${currentStep} of ${totalSteps}`}</span>
        <span className="text-[#34C759] font-bold">{percentage}%</span>
      </div>
      <div className="w-full bg-[#F5F5F7] dark:bg-[#161617] rounded-full h-2.5 overflow-hidden border border-[#E5E5EA] dark:border-[#2C2C2E]">
        <div
          className="bg-gradient-to-r from-[#34C759] to-[#30B955] h-full rounded-full transition-all duration-500 ease-out shadow-sm shadow-[#34C759]/40"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};


