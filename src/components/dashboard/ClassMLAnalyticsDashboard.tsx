'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { AlertTriangle, TrendingUp, Users, Brain, RefreshCw } from 'lucide-react'

interface ClassMLAnalytics {
  student_id: string
  predicted_score: number
  risk_level: 'low' | 'medium' | 'high'
  engagement_index: number
  trend: 'improving' | 'stable' | 'declining'
}

interface ClassMLAnalyticsDashboardProps {
  classId: string
}

export function ClassMLAnalyticsDashboard({ classId }: ClassMLAnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<ClassMLAnalytics[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/ai/ml/class/${classId}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data.data || [])
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const generateAnalytics = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/ai/ml/class/${classId}`, {
        method: 'POST',
      })
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data.data || [])
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (classId) {
      loadAnalytics()
    }
  }, [classId])

  // Calculate summary statistics
  const riskDistribution = {
    high: analytics.filter(a => a.risk_level === 'high').length,
    medium: analytics.filter(a => a.risk_level === 'medium').length,
    low: analytics.filter(a => a.risk_level === 'low').length,
  }

  const trendDistribution = {
    improving: analytics.filter(a => a.trend === 'improving').length,
    stable: analytics.filter(a => a.trend === 'stable').length,
    declining: analytics.filter(a => a.trend === 'declining').length,
  }

  const avgPredictedScore = analytics.length > 0
    ? analytics.reduce((sum, a) => sum + a.predicted_score, 0) / analytics.length
    : 0

  const avgEngagement = analytics.length > 0
    ? analytics.reduce((sum, a) => sum + a.engagement_index, 0) / analytics.length
    : 0

  const riskPieData = [
    { name: 'Low Risk', value: riskDistribution.low, color: '#10b981' },
    { name: 'Medium Risk', value: riskDistribution.medium, color: '#f59e0b' },
    { name: 'High Risk', value: riskDistribution.high, color: '#ef4444' },
  ].filter(item => item.value > 0)

  const trendBarData = [
    { name: 'Improving', count: trendDistribution.improving, fill: '#10b981' },
    { name: 'Stable', count: trendDistribution.stable, fill: '#6b7280' },
    { name: 'Declining', count: trendDistribution.declining, fill: '#ef4444' },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center">
          <Brain className="w-7 h-7 mr-2 text-blue-600" />
          Class ML Analytics
        </h2>
        <button
          onClick={generateAnalytics}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Generating...' : 'Generate Analytics'}
        </button>
      </div>

      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {analytics.length === 0 && !loading && (
        <Card className="p-8 text-center">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Analytics Available</h3>
          <p className="text-gray-600 mb-4">Generate ML analytics for this class to see insights</p>
          <button
            onClick={generateAnalytics}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Generate Now
          </button>
        </Card>
      )}

      {analytics.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Students Analyzed</span>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600">{analytics.length}</div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Avg Predicted Score</span>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {avgPredictedScore.toFixed(1)}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Avg Engagement</span>
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-purple-600">
                {avgEngagement.toFixed(0)}%
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">High Risk</span>
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-600">
                {riskDistribution.high}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {((riskDistribution.high / analytics.length) * 100).toFixed(0)}% of class
              </div>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risk Distribution Pie Chart */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            {/* Trend Distribution Bar Chart */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Performance Trends</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={trendBarData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
