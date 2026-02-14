'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

export default function StatCard({ title, value, change, icon, trend = 'neutral' }: StatCardProps) {
  const trendColors = {
    up: 'text-semantic-success',
    down: 'text-semantic-danger',
    neutral: 'text-text-secondary',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -5 }}
      className="glass-card rounded-xl p-6 transition-all duration-300 hover:shadow-glow-md hover:border-accent-blue/30"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-text-secondary text-sm font-medium mb-2">{title}</p>
          <h3 className="text-3xl font-bold text-text-primary mb-2">{value}</h3>
          {change && (
            <p className={`text-sm font-medium ${trendColors[trend]}`}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {change}
            </p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-accent-blue/10 text-accent-blue">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
