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

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    // TODO: Fetch students from Firestore
    // For now, using mock data
    if (user) {
      setStudents([
        { id: '1', name: 'John Doe', email: 'john@example.com', attendance: 95 },
        { id: '2', name: 'Jane Smith', email: 'jane@example.com', attendance: 88 },
        { id: '3', name: 'Bob Johnson', email: 'bob@example.com', attendance: 92 },
      ])
    }
  }, [user, loading, router])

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
                <th className="text-left py-3 px-4 text-slate-300">Email</th>
                <th className="text-left py-3 px-4 text-slate-300">Attendance</th>
                <th className="text-left py-3 px-4 text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b border-slate-700">
                  <td className="py-3 px-4 text-slate-100">{student.name}</td>
                  <td className="py-3 px-4 text-slate-400">{student.email}</td>
                  <td className="py-3 px-4 text-slate-100">{student.attendance}%</td>
                  <td className="py-3 px-4">
                    <Button variant="secondary" className="text-sm">
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Student Modal */}
      {showAddStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-slate-100 mb-4">Add Student</h2>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              const newStudent = {
                id: String(students.length + 1),
                name: formData.get('name') as string,
                email: formData.get('email') as string,
                attendance: 100,
              }
              setStudents([...students, newStudent])
              setShowAddStudent(false)
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Student Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., john@example.com"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button type="submit" className="flex-1">
                  Add Student
                </Button>
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="flex-1"
                  onClick={() => setShowAddStudent(false)}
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
