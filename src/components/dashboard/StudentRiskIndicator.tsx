'use client'

import { useState, useEffect } from 'react'
import { AlertTriangle, CheckCircle, AlertCircle, User } from 'lucide-react'

interface Student {
  id: string
  name: string
  riskLevel: 'low' | 'medium' | 'high'
  attendanceRate: number
  averageScore: number
  issues: string[]
}

interface StudentRiskIndicatorProps {
  classId?: string
}

export default function StudentRiskIndicator({ classId }: StudentRiskIndicatorProps) {
  const [students, setStudents] = useState<Student[]>([])
  const [filter, setFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStudentData()
  }, [classId])

  const loadStudentData = async () => {
    setLoading(true)
    try {
      // Mock data - replace with actual API call
      const mockStudents: Student[] = [
        {
          id: '1',
          name: 'Emma Johnson',
          riskLevel: 'low',
          attendanceRate: 96,
          averageScore: 92,
          issues: [],
        },
        {
          id: '2',
          name: 'Michael Chen',
          riskLevel: 'low',
          attendanceRate: 94,
          averageScore: 88,
          issues: [],
        },
        {
          id: '3',
          name: 'Sarah Williams',
          riskLevel: 'medium',
          attendanceRate: 78,
          averageScore: 75,
          issues: ['Low attendance', 'Declining performance'],
        },
        {
          id: '4',
          name: 'David Martinez',
          riskLevel: 'high',
          attendanceRate: 65,
          averageScore: 58,
          issues: ['Poor attendance', 'Failing assessments', 'No recent submissions'],
        },
        {
          id: '5',
          name: 'Lisa Anderson',
          riskLevel: 'low',
          attendanceRate: 98,
          averageScore: 95,
          issues: [],
        },
        {
          id: '6',
          name: 'James Taylor',
          riskLevel: 'medium',
          attendanceRate: 82,
          averageScore: 72,
          issues: ['Inconsistent performance'],
        },
        {
          id: '7',
          name: 'Emily Davis',
          riskLevel: 'high',
          attendanceRate: 70,
          averageScore: 62,
          issues: ['Multiple absences', 'Low engagement'],
        },
        {
          id: '8',
          name: 'Ryan Brown',
          riskLevel: 'low',
          attendanceRate: 92,
          averageScore: 86,
          issues: [],
        },
      ]
      setStudents(mockStudents)
    } catch (error) {
      console.error('Failed to load student data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-400" />
      case 'medium':
        return <AlertCircle className="h-5 w-5 text-yellow-400" />
      default:
        return <CheckCircle className="h-5 w-5 text-green-400" />
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'border-red-500/50 bg-red-500/10'
      case 'medium':
        return 'border-yellow-500/50 bg-yellow-500/10'
      default:
        return 'border-green-500/50 bg-green-500/10'
    }
  }

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-500/20 text-red-300 border-red-500/50'
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50'
      default:
        return 'bg-green-500/20 text-green-300 border-green-500/50'
    }
  }

  const filteredStudents = filter === 'all' 
    ? students 
    : students.filter(s => s.riskLevel === filter)

  const riskCounts = {
    low: students.filter(s => s.riskLevel === 'low').length,
    medium: students.filter(s => s.riskLevel === 'medium').length,
    high: students.filter(s => s.riskLevel === 'high').length,
  }

  if (loading) {
    return (
      <div className="glass-card animate-pulse">
        <div className="h-96 bg-slate-700/50 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass-card fade-in">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2 mb-4">
          <User className="h-5 w-5 text-pink-400" />
          Student Risk Indicators
        </h3>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <button
            onClick={() => setFilter(filter === 'low' ? 'all' : 'low')}
            className={`glass-card-hover p-4 text-center ${filter === 'low' ? 'ring-2 ring-green-500' : ''}`}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="status-indicator status-green"></span>
              <span className="text-xs text-slate-400">Low Risk</span>
            </div>
            <div className="text-3xl font-bold text-green-400">{riskCounts.low}</div>
          </button>

          <button
            onClick={() => setFilter(filter === 'medium' ? 'all' : 'medium')}
            className={`glass-card-hover p-4 text-center ${filter === 'medium' ? 'ring-2 ring-yellow-500' : ''}`}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="status-indicator status-yellow"></span>
              <span className="text-xs text-slate-400">Medium Risk</span>
            </div>
            <div className="text-3xl font-bold text-yellow-400">{riskCounts.medium}</div>
          </button>

          <button
            onClick={() => setFilter(filter === 'high' ? 'all' : 'high')}
            className={`glass-card-hover p-4 text-center ${filter === 'high' ? 'ring-2 ring-red-500' : ''}`}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="status-indicator status-red"></span>
              <span className="text-xs text-slate-400">High Risk</span>
            </div>
            <div className="text-3xl font-bold text-red-400">{riskCounts.high}</div>
          </button>
        </div>
      </div>

      {/* Student List */}
      <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
        {filteredStudents.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            No students in this category
          </div>
        ) : (
          filteredStudents.map((student, index) => (
            <div
              key={student.id}
              className={`slide-in rounded-lg border p-4 transition-all hover:scale-[1.02] ${getRiskColor(student.riskLevel)}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  {getRiskIcon(student.riskLevel)}
                  <div>
                    <h4 className="font-semibold text-slate-100">{student.name}</h4>
                    <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium border ${getRiskBadgeColor(student.riskLevel)}`}>
                      {student.riskLevel.toUpperCase()} RISK
                    </span>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="flex gap-4">
                    <div>
                      <div className="text-xs text-slate-400">Attendance</div>
                      <div className={`text-lg font-bold ${
                        student.attendanceRate >= 90 ? 'text-green-400' : 
                        student.attendanceRate >= 80 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {student.attendanceRate}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400">Avg Score</div>
                      <div className={`text-lg font-bold ${
                        student.averageScore >= 80 ? 'text-green-400' : 
                        student.averageScore >= 70 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {student.averageScore}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {student.issues.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <div className="text-xs text-slate-400 mb-1">Issues:</div>
                  <div className="flex flex-wrap gap-2">
                    {student.issues.map((issue, idx) => (
                      <span
                        key={idx}
                        className="inline-block px-2 py-1 rounded bg-white/5 text-xs text-slate-300"
                      >
                        {issue}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
