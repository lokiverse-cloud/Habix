import React from 'react';

export const PasswordStrengthMeter = ({ password = '' }) => {
  const getStrength = (pwd) => {
    let score = 0;
    if (!pwd) return { score: 0, label: '', color: 'bg-[#E5E5EA] dark:bg-[#2C2C2E]' };
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    switch (score) {
      case 1:
        return { score: 1, label: 'Weak', color: 'bg-[#FF3B30]', text: 'text-[#FF3B30]' };
      case 2:
        return { score: 2, label: 'Fair', color: 'bg-[#FF9500]', text: 'text-[#FF9500]' };
      case 3:
        return { score: 3, label: 'Good', color: 'bg-[#34C759]', text: 'text-[#34C759]' };
      case 4:
        return { score: 4, label: 'Strong', color: 'bg-[#30B955]', text: 'text-[#30B955]' };
      default:
        return { score: 0, label: '', color: 'bg-[#E5E5EA] dark:bg-[#2C2C2E]', text: 'text-[#6E6E73] dark:text-[#A1A1AA]' };
    }
  };

  const { score, label, color, text } = getStrength(password);

  if (!password) return null;

  return (
    <div className="space-y-1 mt-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-[#6E6E73] dark:text-[#A1A1AA]">Password strength:</span>
        <span className={`font-semibold ${text}`}>{label}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-full rounded-full transition-all duration-300 ${
              step <= score ? color : 'bg-[#E5E5EA] dark:bg-[#2C2C2E]'
            }`}
          />
        ))}
      </div>
    </div>
  );
};


