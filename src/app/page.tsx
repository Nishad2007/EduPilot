'use client';

import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';
import AnimatedBackground from '@/components/effects/AnimatedBackground';
import { Brain } from 'lucide-react';
import Link from 'next/link';
import GradientButton from '@/components/ui/GradientButton';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-primary-bg relative">
      {/* Animated Background */}
      <AnimatedBackground />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple">
                <Brain className="h-7 w-7 text-white" />
              </div>
              <span className="text-2xl font-bold gradient-text">EduPilot AI</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <button className="text-text-secondary hover:text-text-primary transition-colors px-4 py-2">
                  Log In
                </button>
              </Link>
              <Link href="/signup">
                <GradientButton variant="primary" size="md">
                  Get Started
                </GradientButton>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <HeroSection />

      {/* Features Section */}
      <FeaturesSection />

      {/* Footer */}
      <footer className="relative border-t border-white/10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-accent-blue" />
              <span className="font-semibold gradient-text">EduPilot AI</span>
            </div>
            <p className="text-sm text-text-secondary">
              © 2024 EduPilot AI. Built with ❤️ for educators worldwide.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
