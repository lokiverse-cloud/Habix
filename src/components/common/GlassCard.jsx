import React from 'react';
import { motion } from 'framer-motion';

export const GlassCard = ({
  children,
  className = '',
  variant = 'light', // light, dark, card
  animate = true,
  ...props
}) => {
  const variantClasses = {
    light: 'habix-glass rounded-[16px] p-8 text-zinc-900 dark:text-white',
    dark: 'habix-glass-dark rounded-[16px] p-8 text-white',
    card: 'habix-glass-card rounded-[16px] p-8 text-zinc-900 dark:text-white',
  };


  const Component = animate ? motion.div : 'div';

  const animationProps = animate
    ? {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
      }
    : {};

  return (
    <Component
      className={`${variantClasses[variant]} ${className}`}
      {...animationProps}
      {...props}
    >
      {children}
    </Component>
  );
};


