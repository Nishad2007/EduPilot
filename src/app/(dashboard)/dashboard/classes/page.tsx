'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function ClassesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    // TODO: Fetch classes from Firestore
    // For now, using mock data
    if (user) {
      setClasses([
        {
          id: '1',
          name: 'Mathematics 101',
          subject: 'Mathematics',
          grade: '10th Grade',
          students: 25,
          schedule: 'Mon, Wed, Fri - 9:00 AM',
        },
        {
          id: '2',
          name: 'Physics Advanced',
          subject: 'Physics',
          grade: '11th Grade',
          students: 20,
          schedule: 'Tue, Thu - 10:30 AM',
        },
        {
          id: '3',
          name: 'English Literature',
          subject: 'English',
          grade: '9th Grade',
          students: 30,
          schedule: 'Mon, Wed - 2:00 PM',
        },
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
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">My Classes</h1>
          <p className="text-slate-400 mt-2">Manage your classes and students</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>+ Add New Class</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((classItem) => (
          <Card key={classItem.id} className="p-6">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-slate-100">
                {classItem.name}
              </h3>
              <p className="text-sm text-slate-400">{classItem.subject}</p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Grade:</span>
                <span className="text-slate-200">{classItem.grade}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Students:</span>
                <span className="text-slate-200">{classItem.students}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Schedule:</span>
                <span className="text-slate-200">{classItem.schedule}</span>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <Button 
                className="flex-1" 
                variant="secondary"
                onClick={() => router.push(`/dashboard/classes/${classItem.id}`)}
              >
                View Details
              </Button>
              <Button 
                className="flex-1" 
                variant="secondary"
                onClick={() => router.push(`/dashboard/classes/${classItem.id}/manage`)}
              >
                Manage
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {classes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-400 mb-4">No classes yet</p>
          <Button onClick={() => setShowAddModal(true)}>Create Your First Class</Button>
        </div>
      )}

      {/* Add New Class Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-slate-100 mb-4">Add New Class</h2>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              const newClass = {
                id: String(classes.length + 1),
                name: formData.get('name') as string,
                subject: formData.get('subject') as string,
                grade: formData.get('grade') as string,
                students: 0,
                schedule: formData.get('schedule') as string,
              }
              setClasses([...classes, newClass])
              setShowAddModal(false)
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Class Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., Mathematics 101"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., Mathematics"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Grade
                  </label>
                  <input
                    type="text"
                    name="grade"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., 10th Grade"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Schedule
                  </label>
                  <input
                    type="text"
                    name="schedule"
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., Mon, Wed, Fri - 9:00 AM"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button type="submit" className="flex-1">
                  Add Class
                </Button>
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="flex-1"
                  onClick={() => setShowAddModal(false)}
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
