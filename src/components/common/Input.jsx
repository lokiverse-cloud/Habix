import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  required = false,
  helperText,
  className = '',
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={name} className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 tracking-wide flex items-center justify-between">
          <span>
            {label} {required && <span className="text-[#34C759]">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-4 text-zinc-500 dark:text-zinc-400 pointer-events-none">
            <Icon className="w-5 h-5" />
          </div>
        )}

        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-[#F5F5F7] dark:bg-[#161617] border text-zinc-900 dark:text-white text-sm rounded-[16px] px-4 py-3.5 transition-all duration-200 focus:outline-none focus:bg-white dark:focus:bg-[#1E1E20] placeholder:text-zinc-400 dark:placeholder:text-zinc-500 ${
            Icon ? 'pl-11' : 'pl-4'
          } ${isPassword ? 'pr-11' : 'pr-4'} ${
            error
              ? 'border-[#FF3B30] focus:border-[#FF3B30] focus:ring-4 focus:ring-[#FF3B30]/10'
              : 'border-[#E5E5EA] dark:border-[#2C2C2E] focus:border-[#34C759] focus:ring-4 focus:ring-[#34C759]/15 hover:border-[#D1D1D6] dark:hover:border-[#3A3A3C]'
          }`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors focus:outline-none"
            tabIndex="-1"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>

      {error ? (
        <span className="text-xs font-medium text-[#FF3B30] mt-0.5 animate-fadeIn">
          {error}
        </span>
      ) : helperText ? (
        <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{helperText}</span>
      ) : null}
    </div>
  );
};



