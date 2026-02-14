'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: 'blue' | 'purple' | 'cyan' | 'none';
}

export default function GlassCard({ children, className = '', hover = true, glow = 'blue' }: GlassCardProps) {
  const glowColors = {
    blue: 'hover:shadow-glow-md hover:border-accent-blue/30',
    purple: 'hover:shadow-glow-purple-md hover:border-accent-purple/30',
    cyan: 'hover:shadow-glow-cyan-sm hover:border-accent-cyan/30',
    none: '',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      className={`glass-card rounded-xl p-6 transition-all duration-300 ${
        hover ? glowColors[glow] : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
