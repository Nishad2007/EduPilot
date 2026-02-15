'use client'

import { Card } from '@/components/ui/Card'
import { AlertTriangleIcon, CheckCircleIcon, AlertCircleIcon } from 'lucide-react'

interface StudentRiskData {
  student_id: string
  first_name: string
  last_name: string
  risk_level: 'low' | 'medium' | 'high'
  predicted_score: number | null
  engagement_index: number | null
  trend: 'improving' | 'stable' | 'declining' | null
  risk_factors?: string[]
}

interface StudentRiskDashboardProps {
  students: StudentRiskData[]
  onStudentClick?: (studentId: string) => void
}

export function StudentRiskDashboard({ students, onStudentClick }: StudentRiskDashboardProps) {
  const highRisk = students.filter(s => s.risk_level === 'high')
  const mediumRisk = students.filter(s => s.risk_level === 'medium')
  const lowRisk = students.filter(s => s.risk_level === 'low')

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return <AlertTriangleIcon className="w-5 h-5 text-red-600" />
      case 'medium':
        return <AlertCircleIcon className="w-5 h-5 text-yellow-600" />
      default:
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-50 border-red-200'
      case 'medium':
        return 'bg-yellow-50 border-yellow-200'
      default:
        return 'bg-green-50 border-green-200'
    }
  }

  const RiskSection = ({ title, students, level }: { title: string; students: StudentRiskData[]; level: string }) => (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        {getRiskIcon(level)}
        <span className="ml-2">{title}</span>
        <span className="ml-2 text-sm text-gray-500">({students.length})</span>
      </h3>
      {students.length === 0 ? (
        <p className="text-gray-500 text-sm">No students in this category</p>
      ) : (
        <div className="space-y-3">
          {students.map(student => (
            <div
              key={student.student_id}
              className={`p-4 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${getRiskColor(level)}`}
              onClick={() => onStudentClick?.(student.student_id)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium">
                    {student.first_name} {student.last_name}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Predicted Score: {student.predicted_score?.toFixed(1) || 'N/A'}
                    {' • '}
                    Engagement: {student.engagement_index?.toFixed(0) || 'N/A'}%
                  </div>
                  {student.risk_factors && student.risk_factors.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {student.risk_factors.slice(0, 3).map((factor, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-1 bg-white rounded-full border"
                        >
                          {factor}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {student.trend && (
                  <div className={`text-xs px-2 py-1 rounded ${
                    student.trend === 'improving' ? 'bg-green-200 text-green-800' :
                    student.trend === 'declining' ? 'bg-red-200 text-red-800' :
                    'bg-gray-200 text-gray-800'
                  }`}>
                    {student.trend}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-red-600">High Risk</div>
              <div className="text-3xl font-bold text-red-700">{highRisk.length}</div>
            </div>
            <AlertTriangleIcon className="w-12 h-12 text-red-400" />
          </div>
        </Card>

        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-yellow-600">Medium Risk</div>
              <div className="text-3xl font-bold text-yellow-700">{mediumRisk.length}</div>
            </div>
            <AlertCircleIcon className="w-12 h-12 text-yellow-400" />
          </div>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-green-600">Low Risk</div>
              <div className="text-3xl font-bold text-green-700">{lowRisk.length}</div>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-400" />
          </div>
        </Card>
      </div>

      {/* Risk Sections */}
      {highRisk.length > 0 && (
        <RiskSection title="High Risk - Immediate Attention Required" students={highRisk} level="high" />
      )}
      
      {mediumRisk.length > 0 && (
        <RiskSection title="Medium Risk - Monitor Closely" students={mediumRisk} level="medium" />
      )}
      
      <RiskSection title="Low Risk - On Track" students={lowRisk} level="low" />
    </div>
  )
}
