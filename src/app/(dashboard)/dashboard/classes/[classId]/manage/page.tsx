'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter, useParams } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function ManageClassPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const classId = params.classId as string
  const [students, setStudents] = useState<any[]>([])
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    // Fetch students from API
    if (user && classId) {
      fetchStudents()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, router, classId])

  const fetchStudents = async () => {
    try {
      const response = await fetch(`/api/classes/${classId}/students`)
      const data = await response.json()
      
      if (data.success) {
        setStudents(data.students || [])
      } else {
        console.error('Failed to fetch students:', data.error)
        // Fallback to mock data for demo
        setStudents([
          { id: '1', first_name: 'John', last_name: 'Doe', email: 'john@example.com' },
          { id: '2', first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com' },
        ])
      }
    } catch (error) {
      console.error('Error fetching students:', error)
      // Fallback to mock data
      setStudents([
        { id: '1', first_name: 'John', last_name: 'Doe', email: 'john@example.com' },
        { id: '2', first_name: 'Jane', last_name: 'Smith', email: 'jane@example.com' },
      ])
    }
  }

  const handleAddStudent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      
      const studentData = {
        name: formData.get('name') as string,
        email: formData.get('email') as string || null,
        rollNumber: formData.get('rollNumber') as string,
        attendance: formData.get('attendance') ? Number(formData.get('attendance')) : 100,
        initialPerformance: formData.get('initialPerformance') ? Number(formData.get('initialPerformance')) : null,
        notes: formData.get('notes') as string || null,
      }

      const response = await fetch(`/api/classes/${classId}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(studentData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        // Refresh the student list
        await fetchStudents()
        setShowAddStudent(false)
        // Reset form is handled by closing modal
      } else {
        setError(data.error || 'Failed to add student')
      }
    } catch (error: any) {
      console.error('Error adding student:', error)
      setError(error.message || 'Failed to add student')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return <div className="p-8">Loading...</div>
  }

  if (!user) {
    return null
  }

  return (
    <div className="p-8">
      <Button 
        variant="secondary" 
        onClick={() => router.push(`/dashboard/classes/${classId}`)}
        className="mb-6"
      >
        ← Back to Class Details
      </Button>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Manage Students</h1>
          <p className="text-slate-400 mt-2">{students.length} students enrolled</p>
        </div>
        <Button onClick={() => setShowAddStudent(true)}>+ Add Student</Button>
      </div>

      <Card className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Name</th>
                <th className="text-left py-3 px-4 text-slate-300">Roll Number</th>
                <th className="text-left py-3 px-4 text-slate-300">Email</th>
                <th className="text-left py-3 px-4 text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-4 text-center text-slate-400">
                    No students enrolled yet. Click &quot;Add Student&quot; to get started.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="border-b border-slate-700">
                    <td className="py-3 px-4 text-slate-100">
                      {student.first_name} {student.last_name}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{student.roll_number || 'N/A'}</td>
                    <td className="py-3 px-4 text-slate-400">{student.email || 'N/A'}</td>
                    <td className="py-3 px-4">
                      <Button variant="secondary" className="text-sm">
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Student Modal */}
      {showAddStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-2xl my-8">
            <h2 className="text-2xl font-bold text-slate-100 mb-4">Add Student</h2>
            
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-md">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleAddStudent}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Basic Information */}
                <div className="md:col-span-2">
                  <h3 className="text-lg font-semibold text-slate-200 mb-3 border-b border-slate-700 pb-2">
                    Basic Information
                  </h3>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Student Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Roll Number <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="rollNumber"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 2024-001"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., john@example.com (optional)"
                  />
                </div>

                {/* Initial Progress Data */}
                <div className="md:col-span-2 mt-4">
                  <h3 className="text-lg font-semibold text-slate-200 mb-3 border-b border-slate-700 pb-2">
                    Initial Progress Data
                  </h3>
                  <p className="text-sm text-slate-400 mb-3">
                    Optional: Add initial attendance and performance data if transferring from another system
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Initial Attendance (%)
                  </label>
                  <input
                    type="number"
                    name="attendance"
                    min="0"
                    max="100"
                    step="0.1"
                    defaultValue="100"
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 95.5"
                  />
                  <p className="text-xs text-slate-500 mt-1">Default: 100% if not specified</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Initial Performance Score (%)
                  </label>
                  <input
                    type="number"
                    name="initialPerformance"
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 85.0"
                  />
                  <p className="text-xs text-slate-500 mt-1">Leave empty if not available</p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Any additional information about the student (e.g., learning preferences, special requirements, previous achievements)"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <Button type="submit" className="flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Adding Student...' : 'Add Student'}
                </Button>
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="flex-1"
                  onClick={() => {
                    setShowAddStudent(false)
                    setError(null)
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
