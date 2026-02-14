'use client'

import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Link from 'next/link'
import { BookOpen, Plus, Brain } from 'lucide-react'
import { motion } from 'framer-motion'
import GlassCard from '@/components/ui/GlassCard'
import GradientButton from '@/components/ui/GradientButton'

export default function AssessmentsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [assessments, setAssessments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    
    // For demo purposes, set empty assessments
    setAssessments([])
    setLoading(false)
  }, [user, router])

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-accent-blue border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">AI Assessments</h1>
            <p className="text-text-secondary">
              Generate and manage AI-powered assessments for your classes
            </p>
          </div>
          <Link href="/dashboard/assessments/generate">
            <GradientButton size="lg">
              <Plus className="mr-2 h-5 w-5" />
              Generate Assessment
            </GradientButton>
          </Link>
        </motion.div>

        {/* Assessments Grid */}
        {assessments && assessments.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assessments.map((assessment: any, index: number) => (
              <motion.div
                key={assessment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard hover glow="blue">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-xl bg-accent-blue/20">
                      <BookOpen className="h-6 w-6 text-accent-blue" />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        assessment.difficulty === 'hard'
                          ? 'bg-semantic-danger/20 text-semantic-danger'
                          : assessment.difficulty === 'medium'
                          ? 'bg-semantic-warning/20 text-semantic-warning'
                          : 'bg-semantic-success/20 text-semantic-success'
                      }`}
                    >
                      {assessment.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-text-primary mb-2">{assessment.title}</h3>
                  
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-text-secondary">
                      <strong className="text-text-primary">Topic:</strong> {assessment.topic}
                    </p>
                    <p className="text-sm text-text-secondary">
                      <strong className="text-text-primary">Questions:</strong> {assessment.questions?.length || 0}
                    </p>
                    <p className="text-sm text-text-secondary">
                      <strong className="text-text-primary">Points:</strong> {assessment.total_points}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Link href={`/dashboard/assessments/${assessment.id}`} className="flex-1">
                      <GradientButton variant="outline" className="w-full">
                        View
                      </GradientButton>
                    </Link>
                    <Link href={`/dashboard/assessments/${assessment.id}/results`} className="flex-1">
                      <GradientButton variant="outline" className="w-full">
                        Results
                      </GradientButton>
                    </Link>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <GlassCard className="text-center py-16">
              <div className="flex justify-center mb-6">
                <div className="p-6 rounded-2xl bg-accent-purple/20">
                  <Brain className="h-16 w-16 text-accent-purple" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-text-primary mb-2">No Assessments Yet</h3>
              <p className="text-text-secondary mb-8 max-w-md mx-auto">
                Generate your first AI-powered assessment to get started. Our AI will create personalized questions based on your curriculum.
              </p>
              <Link href="/dashboard/assessments/generate">
                <GradientButton size="lg">
                  <Plus className="mr-2 h-5 w-5" />
                  Generate Your First Assessment
                </GradientButton>
              </Link>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </div>
  )
}
