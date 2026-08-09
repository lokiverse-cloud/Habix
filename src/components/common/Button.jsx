import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  variant = 'primary', // primary, secondary, outline, ghost, dark
  size = 'md', // sm, md, lg
  fullWidth = false,
  isLoading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  type = 'button',
  className = '',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-[16px] transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none';

  const variantClasses = {
    primary: 'bg-[#34C759] hover:bg-[#30B955] text-white shadow-md shadow-[#34C759]/25 focus:ring-[#34C759]/30 border border-[#34C759]/40',
    secondary: 'bg-[#1D1D1F] hover:bg-[#2D2D2F] dark:bg-[#161617] dark:hover:bg-[#2C2C2E] dark:border dark:border-[#2C2C2E] text-white shadow-sm focus:ring-[#1D1D1F]/20',
    outline: 'bg-white hover:bg-[#F5F5F7] dark:bg-[#161617] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white border border-[#E5E5EA] dark:border-[#2C2C2E] hover:border-[#D1D1D6] dark:hover:border-[#3A3A3C] shadow-sm focus:ring-[#34C759]/20',
    ghost: 'bg-transparent hover:bg-[#F5F5F7] dark:hover:bg-[#161617] text-[#1D1D1F] dark:text-white focus:ring-[#E5E5EA] dark:focus:ring-[#2C2C2E]',
    dark: 'bg-[#1D1D1F] hover:bg-[#000000] dark:bg-[#1E1E20] dark:hover:bg-[#2C2C2E] text-white border border-[#2C2C2E] focus:ring-[#1D1D1F]/30',
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-6 py-3.5 text-sm gap-2.5',
    lg: 'px-8 py-4 text-base gap-3 font-bold',
  };

  return (
    <motion.button
      whileHover={disabled || isLoading ? {} : { scale: 1.01 }}
      whileTap={disabled || isLoading ? {} : { scale: 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-5 w-5 text-current" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4" />}
        </>
      )}
    </motion.button>
  );
};


