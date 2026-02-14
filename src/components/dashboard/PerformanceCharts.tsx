'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import LineChart from '@/components/charts/LineChart'
import BarChart from '@/components/charts/BarChart'
import PieChart from '@/components/charts/PieChart'
import { TrendingUp, Users, BookOpen, Target } from 'lucide-react'

interface PerformanceChartsProps {
  classes: any[]
}

export default function PerformanceCharts({ classes }: PerformanceChartsProps) {
  // Provide default class if none provided
  const defaultClasses = [{ id: 'demo', name: 'Demo Class' }]
  const displayClasses = classes && classes.length > 0 ? classes : defaultClasses
  
  const [selectedClass, setSelectedClass] = useState(displayClasses[0]?.id || '')
  const [performanceData, setPerformanceData] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedClass) {
      loadPerformanceData()
    }
  }, [selectedClass])

  const loadPerformanceData = async () => {
    setLoading(true)
    try {
      // Fetch multiple analytics endpoints
      const [assessmentRes, attendanceRes, engagementRes] = await Promise.all([
        fetch('/api/performance/assessments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: selectedClass }),
        }),
        fetch('/api/attendance/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: selectedClass }),
        }),
        fetch('/api/engagement/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ classId: selectedClass, days: 30 }),
        }),
      ])

      const assessments = await assessmentRes.json()
      const attendance = await attendanceRes.json()
      const engagement = await engagementRes.json()

      setPerformanceData({
        assessments: assessments.data || [],
        attendance: attendance.analytics || {},
        engagement: engagement.analysis || {},
      })
    } catch (error) {
      console.error('Failed to load performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-600">Loading analytics...</p>
        </CardContent>
      </Card>
    )
  }

  // Mock data for demonstration
  const mockAssessmentTrends = [
    { name: 'Week 1', average: 75 },
    { name: 'Week 2', average: 78 },
    { name: 'Week 3', average: 82 },
    { name: 'Week 4', average: 85 },
    { name: 'Week 5', average: 88 },
  ]

  const mockStudentPerformance = [
    { name: 'Student A', score: 92 },
    { name: 'Student B', score: 88 },
    { name: 'Student C', score: 85 },
    { name: 'Student D', score: 78 },
    { name: 'Student E', score: 95 },
  ]

  const mockGradeDistribution = [
    { name: 'A (90-100)', value: 5 },
    { name: 'B (80-89)', value: 8 },
    { name: 'C (70-79)', value: 6 },
    { name: 'D (60-69)', value: 2 },
    { name: 'F (0-59)', value: 1 },
  ]

  return (
    <div className="space-y-6">
      {/* Class Selector */}
      <Card>
        <CardContent className="p-6">
          <Select
            label="Select Class"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            options={displayClasses.map(c => ({ value: c.id, label: `${c.name}${c.subject ? ' - ' + c.subject : ''}` }))}
          />
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-4">
        <MetricCard
          icon={<Target className="h-6 w-6" />}
          label="Class Average"
          value="85%"
          trend="+3.2%"
          color="bg-blue-100 text-blue-600"
        />
        <MetricCard
          icon={<TrendingUp className="h-6 w-6" />}
          label="Attendance Rate"
          value={performanceData?.attendance?.overall?.attendance_rate 
            ? `${Math.round(performanceData.attendance.overall.attendance_rate * 100)}%`
            : '94%'}
          trend="+1.5%"
          color="bg-green-100 text-green-600"
        />
        <MetricCard
          icon={<Users className="h-6 w-6" />}
          label="Engagement Score"
          value={performanceData?.engagement?.overall_engagement_score
            ? `${Math.round(performanceData.engagement.overall_engagement_score * 100)}%`
            : '88%'}
          trend="+2.1%"
          color="bg-purple-100 text-purple-600"
        />
        <MetricCard
          icon={<BookOpen className="h-6 w-6" />}
          label="Assessments Completed"
          value="12"
          trend="+4"
          color="bg-orange-100 text-orange-600"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Assessment Score Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <LineChart
              data={mockAssessmentTrends}
              xKey="name"
              yKey="average"
              color="#0ea5e9"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Grade Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <PieChart
              data={mockGradeDistribution}
              dataKey="value"
              nameKey="name"
              colors={['#10b981', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6']}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Student Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              data={mockStudentPerformance}
              xKey="name"
              yKey="score"
              color="#a855f7"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engagement Trends</CardTitle>
          </CardHeader>
          <CardContent>
            {performanceData?.attendance?.trends?.slice(-7).length > 0 ? (
              <LineChart
                data={performanceData.attendance.trends.slice(-7)}
                xKey="date"
                yKey="attendance_rate"
                color="#10b981"
              />
            ) : (
              <div className="flex h-[300px] items-center justify-center">
                <p className="text-gray-500">No engagement data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights Panel */}
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {performanceData?.engagement?.insights?.map((insight: string, index: number) => (
              <div key={index} className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <p className="text-sm text-gray-700">{insight}</p>
              </div>
            )) || (
              <>
                <InsightCard
                  insight="Class performance has improved by 5% over the last month"
                  type="positive"
                />
                <InsightCard
                  insight="3 students showing declining engagement - consider intervention"
                  type="warning"
                />
                <InsightCard
                  insight="Strong performance in recent assessments indicates good comprehension"
                  type="positive"
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({
  icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  trend: string
  color: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className={`rounded-lg p-3 ${color}`}>{icon}</div>
          <span className="text-sm font-medium text-green-600">{trend}</span>
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function InsightCard({ insight, type }: { insight: string; type: 'positive' | 'warning' }) {
  const colors = type === 'positive' 
    ? 'border-green-200 bg-green-50 text-green-600'
    : 'border-orange-200 bg-orange-50 text-orange-600'

  return (
    <div className={`flex items-start gap-3 rounded-lg border p-4 ${colors}`}>
      <TrendingUp className="h-5 w-5 mt-0.5" />
      <p className="text-sm text-gray-700">{insight}</p>
    </div>
  )
}
