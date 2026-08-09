import React from 'react';

export const Badge = ({ children, variant = 'primary', icon: Icon, className = '' }) => {
  const variantStyles = {
    primary: 'bg-[#34C759]/10 text-[#28A745] dark:text-[#34C759] border-[#34C759]/20',
    dark: 'bg-[#1D1D1F] dark:bg-[#1E1E20] text-white border-[#2C2C2E]',
    slate: 'bg-[#F5F5F7] dark:bg-[#161617] text-[#6E6E73] dark:text-[#A1A1AA] border-[#E5E5EA] dark:border-[#2C2C2E]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border ${variantStyles[variant]} ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}
      <span>{children}</span>
    </span>
  );
};


