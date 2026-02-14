'use client';

import { motion } from 'framer-motion';
import { Users, BookOpen, TrendingUp, Brain, Calendar, Award, AlertCircle, CheckCircle, Sparkles } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import Link from 'next/link';

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-primary-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="h-8 w-8 text-accent-blue" />
              <span className="text-2xl font-bold gradient-text">EduPilot AI</span>
              <span className="px-3 py-1 text-xs font-semibold bg-accent-purple/20 text-accent-purple rounded-full border border-accent-purple/30">
                DEMO
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/">
                <button className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors">
                  Back to Home
                </button>
              </Link>
              <Link href="/signup">
                <button className="px-6 py-2 text-sm font-semibold bg-gradient-to-r from-accent-blue to-accent-purple text-white rounded-lg hover:shadow-glow-md transition-all">
                  Start Free Trial
                </button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Interactive Demo</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Explore EduPilot AI's powerful features with sample data. See how our platform helps teachers reduce cognitive load and focus on what matters.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <GlassCard glow="blue">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-blue/20">
                <Users className="h-6 w-6 text-accent-blue" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Total Students</p>
                <p className="text-3xl font-bold text-text-primary">156</p>
                <p className="text-xs text-semantic-success">+12% from last month</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard glow="purple">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-purple/20">
                <BookOpen className="h-6 w-6 text-accent-purple" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Active Classes</p>
                <p className="text-3xl font-bold text-text-primary">8</p>
                <p className="text-xs text-semantic-success">+2 new this term</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard glow="cyan">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-cyan/20">
                <Calendar className="h-6 w-6 text-accent-cyan" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Attendance Rate</p>
                <p className="text-3xl font-bold text-text-primary">94%</p>
                <p className="text-xs text-semantic-success">+3% improvement</p>
              </div>
            </div>
          </GlassCard>

          <GlassCard glow="blue">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent-blue/20">
                <TrendingUp className="h-6 w-6 text-accent-blue" />
              </div>
              <div>
                <p className="text-sm text-text-secondary">Avg Performance</p>
                <p className="text-3xl font-bold text-text-primary">87%</p>
                <p className="text-xs text-semantic-success">+5% this quarter</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Dashboard Grid */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* AI Recommendations */}
          <GlassCard glow="purple">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-accent-purple/20">
                <Sparkles className="h-6 w-6 text-accent-purple" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary">AI Recommendations</h3>
                <p className="text-sm text-text-secondary">Personalized teaching insights</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  title: 'Focus on Interactive Learning',
                  description: 'Students in Math 101 show 23% better retention with hands-on activities.',
                  priority: 'high',
                },
                {
                  title: 'Small Group Sessions',
                  description: '5 students struggling with fractions. Consider targeted intervention.',
                  priority: 'medium',
                },
                {
                  title: 'Engagement Boost',
                  description: 'Friday afternoon classes show lower engagement. Add interactive elements.',
                  priority: 'low',
                },
              ].map((rec, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-4 rounded-lg bg-white/5 border border-white/10 hover:border-accent-purple/30 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-text-primary">{rec.title}</h4>
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        rec.priority === 'high'
                          ? 'bg-semantic-danger/20 text-semantic-danger'
                          : rec.priority === 'medium'
                          ? 'bg-semantic-warning/20 text-semantic-warning'
                          : 'bg-accent-cyan/20 text-accent-cyan'
                      }`}
                    >
                      {rec.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary">{rec.description}</p>
                </motion.div>
              ))}
            </div>
          </GlassCard>

          {/* Student Risk Indicators */}
          <GlassCard glow="blue">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-semantic-warning/20">
                <AlertCircle className="h-6 w-6 text-semantic-warning" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-text-primary">Student Risk Alerts</h3>
                <p className="text-sm text-text-secondary">Early intervention opportunities</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { name: 'Sarah Johnson', risk: 'high', reason: '3 consecutive absences, declining grades' },
                { name: 'Michael Chen', risk: 'medium', reason: 'Engagement dropped by 40%' },
                { name: 'Emma Davis', risk: 'low', reason: 'Slight attendance pattern change' },
              ].map((student, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-lg bg-white/5 border border-white/10 hover:border-accent-blue/30 transition-all"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                      student.risk === 'high'
                        ? 'bg-semantic-danger/20 text-semantic-danger ring-2 ring-semantic-danger/50'
                        : student.risk === 'medium'
                        ? 'bg-semantic-warning/20 text-semantic-warning ring-2 ring-semantic-warning/50'
                        : 'bg-accent-cyan/20 text-accent-cyan ring-2 ring-accent-cyan/50'
                    }`}
                  >
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-text-primary">{student.name}</h4>
                    <p className="text-sm text-text-secondary">{student.reason}</p>
                  </div>
                  <button className="px-4 py-2 text-sm font-semibold bg-accent-blue/20 text-accent-blue rounded-lg hover:bg-accent-blue/30 transition-all">
                    View
                  </button>
                </motion.div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Features Showcase */}
        <GlassCard className="mb-12" glow="cyan">
          <h3 className="text-2xl font-bold text-center mb-8">
            <span className="gradient-text">Powerful Features at Your Fingertips</span>
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Brain,
                title: 'AI Assessment Generation',
                description: 'Create personalized tests in seconds with GPT-4 powered content generation.',
              },
              {
                icon: TrendingUp,
                title: 'Learning Gap Detection',
                description: 'Automatically identify knowledge gaps and get targeted intervention strategies.',
              },
              {
                icon: Award,
                title: 'Performance Analytics',
                description: 'Track student progress with beautiful, interactive charts and insights.',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                className="text-center p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all"
              >
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center">
                  <feature.icon className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-lg font-bold text-text-primary mb-2">{feature.title}</h4>
                <p className="text-sm text-text-secondary">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center py-12"
        >
          <h2 className="text-3xl font-bold mb-4">
            <span className="gradient-text">Ready to Transform Your Teaching?</span>
          </h2>
          <p className="text-text-secondary mb-8 max-w-xl mx-auto">
            Join thousands of teachers using EduPilot AI to reduce workload and focus on student success.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/signup">
              <button className="px-8 py-4 text-lg font-semibold bg-gradient-to-r from-accent-purple via-accent-blue to-accent-cyan text-white rounded-xl hover:shadow-glow-lg transition-all transform hover:scale-105">
                Start Free Trial
                <span className="ml-2">→</span>
              </button>
            </Link>
            <Link href="/">
              <button className="px-8 py-4 text-lg font-semibold bg-white/10 text-text-primary rounded-xl hover:bg-white/20 transition-all border border-white/20">
                Learn More
              </button>
            </Link>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="container mx-auto px-6 text-center text-text-secondary text-sm">
          <p>This is a demo with sample data. Sign up to access your personalized dashboard.</p>
        </div>
      </footer>
    </div>
  );
}
