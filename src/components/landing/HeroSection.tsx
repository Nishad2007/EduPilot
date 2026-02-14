'use client';

import { motion } from 'framer-motion';
import GradientButton from '../ui/GradientButton';
import FloatingOrb from '../effects/FloatingOrb';
import { TypeAnimation } from 'react-type-animation';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20" />
      
      {/* Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-glow-blue opacity-30 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-glow-purple opacity-30 blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-block"
            >
              <div className="glass rounded-full px-4 py-2 border border-accent-blue/30 inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent-blue animate-pulse-glow" />
                <span className="text-sm text-text-secondary">AI-Powered Education Platform</span>
              </div>
            </motion.div>

            {/* Main Headline */}
            <div>
              <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
                <span className="gradient-text">
                  Transforming Teachers
                </span>
                <br />
                <span className="text-text-primary">
                  into High-Impact
                </span>
                <br />
                <span className="text-text-primary">Mentors</span>
              </h1>
              
              {/* Animated Subtitle */}
              <div className="text-xl lg:text-2xl text-text-secondary h-16">
                <TypeAnimation
                  sequence={[
                    'Automate attendance tracking',
                    2000,
                    'Generate AI assessments',
                    2000,
                    'Detect learning gaps instantly',
                    2000,
                    'Analyze student engagement',
                    2000,
                  ]}
                  wrapper="span"
                  speed={50}
                  repeat={Infinity}
                />
              </div>
            </div>

            {/* Description */}
            <p className="text-lg text-text-secondary max-w-xl">
              Reduce cognitive load with AI-powered classroom management. Focus on what matters most - inspiring students.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link href="/signup">
                <GradientButton size="lg" variant="primary">
                  Start Free Trial
                  <span className="ml-2">→</span>
                </GradientButton>
              </Link>
              <Link href="/demo">
                <GradientButton size="lg" variant="outline">
                  View Demo
                </GradientButton>
              </Link>
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-8">
              <div>
                <div className="text-3xl font-bold gradient-text">10K+</div>
                <div className="text-sm text-text-secondary">Teachers</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text">500K+</div>
                <div className="text-sm text-text-secondary">Students</div>
              </div>
              <div>
                <div className="text-3xl font-bold gradient-text">99%</div>
                <div className="text-sm text-text-secondary">Satisfaction</div>
              </div>
            </div>
          </motion.div>

          {/* Right: 3D Orb */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="hidden lg:block"
          >
            <FloatingOrb />
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-accent-blue/50 rounded-full flex justify-center pt-2"
        >
          <motion.div className="w-1 h-2 bg-accent-blue rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
