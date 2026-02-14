'use client';

import { motion } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { 
  BrainCircuit, 
  BarChart3, 
  Users, 
  TrendingUp, 
  Sparkles, 
  Target 
} from 'lucide-react';

const features = [
  {
    icon: <BrainCircuit className="w-8 h-8" />,
    title: 'AI Assessment Generator',
    description: 'Create personalized tests and quizzes in seconds using GPT-4. Aligned with your curriculum and learning objectives.',
    glow: 'blue' as const,
  },
  {
    icon: <Target className="w-8 h-8" />,
    title: 'Learning Gap Detection',
    description: 'Automatically identify knowledge gaps and get AI-powered recommendations for targeted interventions.',
    glow: 'purple' as const,
  },
  {
    icon: <BarChart3 className="w-8 h-8" />,
    title: 'Smart Analytics',
    description: 'Real-time insights into attendance patterns, performance trends, and engagement metrics with interactive visualizations.',
    glow: 'cyan' as const,
  },
  {
    icon: <Users className="w-8 h-8" />,
    title: 'Engagement Tracking',
    description: 'Monitor student participation and interaction levels. Get alerts for at-risk students automatically.',
    glow: 'blue' as const,
  },
  {
    icon: <Sparkles className="w-8 h-8" />,
    title: 'Pedagogical AI',
    description: 'Receive evidence-based teaching strategies personalized to your class performance and learning styles.',
    glow: 'purple' as const,
  },
  {
    icon: <TrendingUp className="w-8 h-8" />,
    title: 'Performance Reports',
    description: 'Comprehensive analytics and reports. Track progress over time with beautiful, shareable charts.',
    glow: 'cyan' as const,
  },
];

export default function FeaturesSection() {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-6xl font-bold mb-6">
            <span className="gradient-text">Powerful Features</span>
            <br />
            <span className="text-text-primary">Built for Educators</span>
          </h2>
          <p className="text-xl text-text-secondary max-w-2xl mx-auto">
            Everything you need to manage your classroom efficiently and focus on teaching excellence.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <GlassCard glow={feature.glow} className="h-full">
                <div className="p-3 rounded-lg bg-accent-blue/10 text-accent-blue inline-block mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
