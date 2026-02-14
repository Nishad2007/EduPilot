'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TrendingUp, Users, BookOpen, Calendar, BarChart3, PieChart, Activity } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import PerformanceCharts from '@/components/dashboard/PerformanceCharts';
import AttendanceChart from '@/components/dashboard/AttendanceChart';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalStudents: 156,
    averagePerformance: 87,
    attendanceRate: 94,
    engagementScore: 82,
    improvementRate: 12,
    atRiskStudents: 8,
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    
    // Demo data - in production, fetch from API
    setLoading(false);
  }, [user, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-purple"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-4xl font-bold gradient-text">Analytics Dashboard</h1>
        <p className="text-text-secondary">Comprehensive insights into student performance and engagement</p>
      </motion.div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard glow="blue" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-blue/20">
                <Users className="h-8 w-8 text-accent-blue" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Total Students</p>
                <p className="text-3xl font-bold text-text-primary">{analytics.totalStudents}</p>
                <p className="text-xs text-semantic-success flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  +{analytics.improvementRate}% from last month
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard glow="purple" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-purple/20">
                <BarChart3 className="h-8 w-8 text-accent-purple" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Average Performance</p>
                <p className="text-3xl font-bold text-text-primary">{analytics.averagePerformance}%</p>
                <p className="text-xs text-semantic-success flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  +5% improvement
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard glow="cyan" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-cyan/20">
                <Calendar className="h-8 w-8 text-accent-cyan" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Attendance Rate</p>
                <p className="text-3xl font-bold text-text-primary">{analytics.attendanceRate}%</p>
                <p className="text-xs text-semantic-success flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  Excellent attendance
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard glow="purple" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-purple/20">
                <Activity className="h-8 w-8 text-accent-purple" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Engagement Score</p>
                <p className="text-3xl font-bold text-text-primary">{analytics.engagementScore}%</p>
                <p className="text-xs text-semantic-success flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  High engagement
                </p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <GlassCard glow="blue" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-blue/20">
                <TrendingUp className="h-8 w-8 text-accent-blue" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Improvement Rate</p>
                <p className="text-3xl font-bold text-text-primary">+{analytics.improvementRate}%</p>
                <p className="text-xs text-text-secondary mt-1">Month over month</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <GlassCard glow="cyan" className="h-full">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-semantic-warning/20">
                <Users className="h-8 w-8 text-semantic-warning" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">At-Risk Students</p>
                <p className="text-3xl font-bold text-text-primary">{analytics.atRiskStudents}</p>
                <p className="text-xs text-semantic-warning mt-1">Needs attention</p>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <GlassCard glow="purple" className="h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent-purple/20">
                  <BarChart3 className="h-5 w-5 text-accent-purple" />
                </div>
                <h2 className="text-xl font-semibold text-text-primary">Performance Trends</h2>
              </div>
              <PerformanceCharts />
            </div>
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <GlassCard glow="blue" className="h-full">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent-cyan/20">
                  <PieChart className="h-5 w-5 text-accent-cyan" />
                </div>
                <h2 className="text-xl font-semibold text-text-primary">Attendance Analytics</h2>
              </div>
              <AttendanceChart />
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Additional Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <GlassCard glow="purple">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold gradient-text">Key Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-accent-blue/10 border border-accent-blue/20">
                <h3 className="text-lg font-semibold text-accent-blue mb-2">Top Performers</h3>
                <p className="text-sm text-text-secondary">
                  23 students are excelling with scores above 90%, showing exceptional progress in recent assessments.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-accent-purple/10 border border-accent-purple/20">
                <h3 className="text-lg font-semibold text-accent-purple mb-2">Engagement Trend</h3>
                <p className="text-sm text-text-secondary">
                  Overall class engagement has increased by 15% this month through interactive activities.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-semantic-warning/10 border border-semantic-warning/20">
                <h3 className="text-lg font-semibold text-semantic-warning mb-2">Areas for Improvement</h3>
                <p className="text-sm text-text-secondary">
                  8 students need additional support in mathematics. Consider targeted interventions.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-semantic-success/10 border border-semantic-success/20">
                <h3 className="text-lg font-semibold text-semantic-success mb-2">Success Story</h3>
                <p className="text-sm text-text-secondary">
                  Attendance improved from 87% to 94% after implementing the new engagement strategies.
                </p>
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
