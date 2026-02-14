'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'

interface AttendanceTrackerProps {
  classes: any[]
}

export default function AttendanceTracker({ classes }: AttendanceTrackerProps) {
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [students, setStudents] = useState<any[]>([])
  const [attendance, setAttendance] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const loadStudents = async () => {
    if (!selectedClass) return

    try {
      const response = await fetch(`/api/classes/${selectedClass}/students`)
      const data = await response.json()
      setStudents(data.students || [])
      
      // Initialize attendance as 'present' for all students
      const initialAttendance: Record<string, string> = {}
      data.students?.forEach((student: any) => {
        initialAttendance[student.id] = 'present'
      })
      setAttendance(initialAttendance)
    } catch (error) {
      console.error('Failed to load students:', error)
    }
  }

  const handleAttendanceChange = (studentId: string, status: string) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const records = Object.entries(attendance).map(([studentId, status]) => ({
        student_id: studentId,
        class_id: selectedClass,
        date: selectedDate,
        status,
      }))

      const response = await fetch('/api/attendance/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records }),
      })

      if (response.ok) {
        alert('Attendance recorded successfully!')
      }
    } catch (error) {
      console.error('Failed to record attendance:', error)
      alert('Failed to record attendance')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Record Attendance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Select
              label="Class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              options={classes.map(c => ({ value: c.id, label: `${c.name} - ${c.subject}` }))}
            />
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <Button onClick={loadStudents}>Load Students</Button>

          {students.length > 0 && (
            <>
              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900">Mark Attendance</h3>
                <div className="space-y-2">
                  {students.map((student) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <span className="font-medium text-gray-900">
                        {student.first_name} {student.last_name}
                      </span>
                      <div className="flex gap-2">
                        <AttendanceButton
                          status="present"
                          currentStatus={attendance[student.id]}
                          onClick={() => handleAttendanceChange(student.id, 'present')}
                          icon={<CheckCircle className="h-4 w-4" />}
                          label="Present"
                        />
                        <AttendanceButton
                          status="absent"
                          currentStatus={attendance[student.id]}
                          onClick={() => handleAttendanceChange(student.id, 'absent')}
                          icon={<XCircle className="h-4 w-4" />}
                          label="Absent"
                        />
                        <AttendanceButton
                          status="late"
                          currentStatus={attendance[student.id]}
                          onClick={() => handleAttendanceChange(student.id, 'late')}
                          icon={<Clock className="h-4 w-4" />}
                          label="Late"
                        />
                        <AttendanceButton
                          status="excused"
                          currentStatus={attendance[student.id]}
                          onClick={() => handleAttendanceChange(student.id, 'excused')}
                          icon={<AlertCircle className="h-4 w-4" />}
                          label="Excused"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={handleSubmit} disabled={loading} className="w-full">
                {loading ? 'Saving...' : 'Save Attendance'}
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function AttendanceButton({
  status,
  currentStatus,
  onClick,
  icon,
  label,
}: {
  status: string
  currentStatus: string
  onClick: () => void
  icon: React.ReactNode
  label: string
}) {
  const isActive = currentStatus === status
  const colorClasses = {
    present: 'bg-green-100 text-green-700 border-green-300',
    absent: 'bg-red-100 text-red-700 border-red-300',
    late: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    excused: 'bg-blue-100 text-blue-700 border-blue-300',
  }

  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 rounded border px-3 py-1 text-xs font-medium transition-all ${
        isActive ? colorClasses[status as keyof typeof colorClasses] : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}
