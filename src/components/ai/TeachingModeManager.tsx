'use client'

import { useState, useEffect } from 'react'
import { TeachingMode, ClassMetrics } from '@/lib/ai/teaching-modes'
import TeachingModeSelector from './TeachingModeSelector'
import AIAssistantPanel from './AIAssistantPanel'

interface TeachingModeManagerProps {
  initialMode: TeachingMode
  teacherId: string
}

export default function TeachingModeManager({
  initialMode,
  teacherId,
}: TeachingModeManagerProps) {
  const [currentMode, setCurrentMode] = useState<TeachingMode>(initialMode)
  const [classMetrics, setClassMetrics] = useState<ClassMetrics>({
    averageEngagement: 0,
    averagePerformance: 0,
    attendanceRate: 0,
    participationRate: 0,
    strugglingStudents: 0,
    advancedStudents: 0,
    totalStudents: 0,
  })
  const [loading, setLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(true)

  useEffect(() => {
    loadClassMetrics()
  }, [teacherId])

  const loadClassMetrics = async () => {
    setLoading(true)
    try {
      // Fetch aggregated class metrics
      const response = await fetch('/api/teaching-mode/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId }),
      })

      if (response.ok) {
        const data = await response.json()
        setClassMetrics(data.metrics)
      } else {
        // Use mock data for demo
        setClassMetrics({
          averageEngagement: 75,
          averagePerformance: 78,
          attendanceRate: 88,
          participationRate: 72,
          strugglingStudents: 5,
          advancedStudents: 8,
          totalStudents: 28,
        })
      }
    } catch (error) {
      console.error('Failed to load metrics:', error)
      // Use mock data
      setClassMetrics({
        averageEngagement: 75,
        averagePerformance: 78,
        attendanceRate: 88,
        participationRate: 72,
        strugglingStudents: 5,
        advancedStudents: 8,
        totalStudents: 28,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleModeChange = async (newMode: TeachingMode) => {
    try {
      // Save to database
      const response = await fetch('/api/teaching-mode/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId, mode: newMode }),
      })

      if (response.ok) {
        setCurrentMode(newMode)
      }
    } catch (error) {
      console.error('Failed to update mode:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading AI Teaching Assistant...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome AI Message */}
      {showWelcome && (
        <AIAssistantPanel
          message={`Welcome to AI Teaching Strategy Mode! 🎓

I've analyzed your class data and I'm here to help you optimize your teaching approach.

**Current Class Stats:**
• Average Engagement: ${classMetrics.averageEngagement.toFixed(0)}%
• Average Performance: ${classMetrics.averagePerformance.toFixed(0)}%
• Attendance Rate: ${classMetrics.attendanceRate.toFixed(0)}%
• Total Students: ${classMetrics.totalStudents}

Based on these metrics, I'll suggest the most effective teaching mode for your class. You can switch between modes at any time, and I'll guide you through the transition process.

Let's get started! 🚀`}
          title="AI Teaching Assistant"
          type="info"
          isVisible={showWelcome}
          onClose={() => setShowWelcome(false)}
          autoHide={false}
        />
      )}

      {/* Mode Selector */}
      <TeachingModeSelector
        currentMode={currentMode}
        classMetrics={classMetrics}
        onModeChange={handleModeChange}
        showAssistant={true}
      />

      {/* Class Metrics Overview */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Current Class Metrics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <MetricCard
            label="Engagement"
            value={`${classMetrics.averageEngagement.toFixed(0)}%`}
            color="blue"
          />
          <MetricCard
            label="Performance"
            value={`${classMetrics.averagePerformance.toFixed(0)}%`}
            color="green"
          />
          <MetricCard
            label="Attendance"
            value={`${classMetrics.attendanceRate.toFixed(0)}%`}
            color="purple"
          />
          <MetricCard
            label="Participation"
            value={`${classMetrics.participationRate.toFixed(0)}%`}
            color="orange"
          />
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="glass-card p-4">
      <div className={`text-xs text-${color}-400 font-semibold mb-1`}>{label}</div>
      <div className="text-2xl font-bold text-slate-100">{value}</div>
    </div>
  )
}
