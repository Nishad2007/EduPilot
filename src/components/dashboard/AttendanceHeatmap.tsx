'use client'

import { useState, useEffect } from 'react'
import { Calendar } from 'lucide-react'

interface AttendanceData {
  date: string
  attendance_rate: number
  present: number
  total: number
}

interface AttendanceHeatmapProps {
  classId?: string
}

export default function AttendanceHeatmap({ classId }: AttendanceHeatmapProps) {
  const [heatmapData, setHeatmapData] = useState<AttendanceData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHeatmapData()
  }, [classId])

  const loadHeatmapData = async () => {
    setLoading(true)
    try {
      // TODO: Fetch real attendance data from Firestore
      // For now, show empty state
      setHeatmapData([])
    } catch (error) {
      console.error('Failed to load heatmap data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMockHeatmapData = (): AttendanceData[] => {
    const data: AttendanceData[] = []
    const today = new Date()
    
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue
      
      const total = Math.floor(Math.random() * 5) + 25
      const present = Math.floor(total * (0.7 + Math.random() * 0.3))
      
      data.push({
        date: date.toISOString().split('T')[0],
        attendance_rate: present / total,
        present,
        total,
      })
    }
    
    return data
  }

  const getColorForRate = (rate: number): string => {
    if (rate >= 0.9) return 'bg-green-500/80 hover:bg-green-400'
    if (rate >= 0.8) return 'bg-green-500/60 hover:bg-green-400/80'
    if (rate >= 0.7) return 'bg-yellow-500/60 hover:bg-yellow-400'
    if (rate >= 0.6) return 'bg-orange-500/60 hover:bg-orange-400'
    return 'bg-red-500/60 hover:bg-red-400'
  }

  const weeks = []
  for (let i = 0; i < heatmapData.length; i += 5) {
    weeks.push(heatmapData.slice(i, i + 5))
  }

  if (loading) {
    return (
      <div className="glass-card animate-pulse">
        <div className="h-48 bg-slate-700/50 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass-card fade-in">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-slate-100">Attendance Heatmap</h3>
        </div>
        {heatmapData.length > 0 && (
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Less</span>
              <div className="flex gap-1">
                <div className="h-3 w-3 rounded-sm bg-red-500/60"></div>
                <div className="h-3 w-3 rounded-sm bg-orange-500/60"></div>
                <div className="h-3 w-3 rounded-sm bg-yellow-500/60"></div>
                <div className="h-3 w-3 rounded-sm bg-green-500/60"></div>
                <div className="h-3 w-3 rounded-sm bg-green-500/80"></div>
              </div>
              <span className="text-slate-400">More</span>
            </div>
          </div>
        )}
      </div>

      {heatmapData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Calendar className="h-16 w-16 text-slate-600 mb-4" />
          <p className="text-slate-400 mb-2">No attendance data yet</p>
          <p className="text-sm text-slate-500">Start recording attendance to see the heatmap</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto custom-scrollbar">
            <div className="inline-flex gap-1">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="flex flex-col gap-1">
                  {week.map((day, dayIndex) => (
                    <div
                      key={day.date}
                      className={`heatmap-cell h-4 w-4 ${getColorForRate(day.attendance_rate)}`}
                      title={`${day.date}: ${Math.round(day.attendance_rate * 100)}% (${day.present}/${day.total})`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-400">
            Last 90 days • Hover over cells for details
          </div>
        </>
      )}
    </div>
  )
}
