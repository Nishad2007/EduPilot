'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GradientButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

export default function GradientButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
}: GradientButtonProps) {
  const variants = {
    primary:
      'bg-gradient-to-r from-accent-blue via-accent-purple to-accent-cyan text-white shadow-glow-md hover:shadow-glow-lg',
    secondary:
      'bg-primary-secondary text-text-primary border border-accent-blue/30 hover:border-accent-blue/60 hover:shadow-glow-sm',
    outline:
      'bg-transparent text-text-primary border-2 border-accent-blue hover:bg-accent-blue/10 hover:shadow-glow-sm',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      type={type}
      className={`
        ${variants[variant]} 
        ${sizes[size]} 
        rounded-lg font-semibold
        transition-all duration-300
        ${className}
      `}
    >
      {children}
    </motion.button>
  );
}
