'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface PerformanceData {
  subject: string
  score: number
  trend: 'up' | 'down' | 'stable'
  change: number
}

interface ClassPerformanceChartProps {
  classId?: string
}

export default function ClassPerformanceChart({ classId }: ClassPerformanceChartProps) {
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPerformanceData()
  }, [classId])

  const loadPerformanceData = async () => {
    setLoading(true)
    try {
      // TODO: Fetch real performance data from Firestore
      // For now, show empty state
      setPerformanceData([])
    } catch (error) {
      console.error('Failed to load performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="h-4 w-4 text-green-400" />
    if (trend === 'down') return <TrendingDown className="h-4 w-4 text-red-400" />
    return <Minus className="h-4 w-4 text-slate-400" />
  }

  const getScoreColor = (score: number): string => {
    if (score >= 90) return 'from-green-500 to-emerald-500'
    if (score >= 80) return 'from-blue-500 to-cyan-500'
    if (score >= 70) return 'from-yellow-500 to-orange-500'
    return 'from-red-500 to-pink-500'
  }

  if (loading) {
    return (
      <div className="glass-card animate-pulse">
        <div className="h-80 bg-slate-700/50 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass-card fade-in">
      <h3 className="mb-6 text-lg font-semibold text-slate-100 flex items-center gap-2">
        <TrendingUp className="h-5 w-5 text-purple-400" />
        Class Performance Overview
      </h3>

      {performanceData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <TrendingUp className="h-16 w-16 text-slate-600 mb-4" />
          <p className="text-slate-400 mb-2">No performance data yet</p>
          <p className="text-sm text-slate-500">Create assessments and track student progress</p>
        </div>
      ) : (
        <>
          <div className="space-y-6">
        {performanceData.map((item, index) => (
          <div
            key={item.subject}
            className="slide-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-200">{item.subject}</span>
                {getTrendIcon(item.trend)}
                <span className={`text-xs ${
                  item.change > 0 ? 'text-green-400' : item.change < 0 ? 'text-red-400' : 'text-slate-400'
                }`}>
                  {item.change > 0 ? '+' : ''}{item.change}%
                </span>
              </div>
              <span className="text-2xl font-bold text-slate-100">{item.score}%</span>
            </div>

            {/* Progress Bar */}
            <div className="relative h-3 overflow-hidden rounded-full bg-slate-700/50">
              <div
                className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${getScoreColor(item.score)} shadow-lg transition-all duration-1000 ease-out`}
                style={{ 
                  width: `${item.score}%`,
                  boxShadow: `0 0 20px ${item.score >= 90 ? 'rgba(34, 197, 94, 0.5)' : item.score >= 80 ? 'rgba(59, 130, 246, 0.5)' : 'rgba(234, 179, 8, 0.5)'}`
                }}
              >
                <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              </div>
            </div>
          </div>
        ))}
          </div>

          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-3 gap-4 rounded-lg border border-white/10 bg-white/5 p-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">
            {performanceData.filter(d => d.score >= 80).length}
          </div>
          <div className="text-xs text-slate-400">Above 80%</div>
        </div>
        <div className="text-center border-x border-white/10">
          <div className="text-2xl font-bold text-blue-400">
            {Math.round(performanceData.reduce((acc, d) => acc + d.score, 0) / performanceData.length)}%
          </div>
          <div className="text-xs text-slate-400">Average</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">
            {performanceData.filter(d => d.trend === 'up').length}
          </div>
          <div className="text-xs text-slate-400">Improving</div>
          </div>
        </div>
        </>
      )}
    </div>
  )
}
