'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface DashboardStatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  gradient?: string;
  delay?: number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export default function DashboardStatCard({
  title,
  value,
  icon,
  gradient = 'from-accent-blue to-accent-purple',
  delay = 0,
  change,
  trend = 'neutral',
}: DashboardStatCardProps) {
  const trendColors = {
    up: 'text-semantic-success',
    down: 'text-semantic-danger',
    neutral: 'text-text-secondary',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="glass-card rounded-2xl p-6 transition-all duration-300 hover:shadow-glow-md hover:border-accent-blue/30 relative overflow-hidden group"
    >
      {/* Background gradient glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
      
      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className="text-text-secondary text-sm font-medium mb-2">{title}</p>
          <h3 className="text-4xl font-bold text-text-primary mb-2">{value}</h3>
          {change && (
            <p className={`text-sm font-medium flex items-center gap-1 ${trendColors[trend]}`}>
              {trend === 'up' && '↑'}
              {trend === 'down' && '↓'}
              {trend === 'neutral' && '→'}
              <span>{change}</span>
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-glow-sm`}>
          <div className="text-white">
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
