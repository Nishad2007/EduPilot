'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

export default function ClassesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [newClass, setNewClass] = useState({
    name: '',
    subject: '',
    grade: '',
    schedule: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    if (user) {
      fetchClasses()
    }
  }, [user, loading, router])

  const fetchClasses = async () => {
    if (!user) return

    try {
      const classesRef = collection(db, 'classes')
      // Standardize to teacher_id as per firestore.rules and rest of app
      const q = query(classesRef, where('teacher_id', '==', user.uid))
      const querySnapshot = await getDocs(q)
      
      const fetchedClasses = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      
      setClasses(fetchedClasses)
      console.log(`✅ Loaded ${fetchedClasses.length} classes from Firestore`)
    } catch (error) {
      console.error('❌ Error fetching classes:', error)
      setClasses([])
    }
  }

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSaving(true)
    
    // Create a promise that rejects after 10 seconds
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timed out after 10 seconds')), 10000)
    })

    try {
      const classData = {
        name: newClass.name,
        subject: newClass.subject,
        grade: newClass.grade,
        schedule: newClass.schedule,
        teacher_id: user.uid, // Changed from teacherId to teacher_id
        students: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }

      console.log('📤 Adding class to Firestore:', classData)
      
      // Race the Firestore operation against the timeout
      await Promise.race([
        addDoc(collection(db, 'classes'), classData),
        timeoutPromise
      ])
      
      console.log('✅ Class added successfully')
      
      // Reset form and close modal
      setNewClass({ name: '', subject: '', grade: '', schedule: '' })
      setShowAddModal(false)
      
      // Refresh classes list
      await fetchClasses()
    } catch (error: any) {
      console.error('❌ Error adding class:', error)
      alert(`Failed to add class: ${error.message || 'Please check your permissions and connection.'}`)
    } finally {
      setSaving(false)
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
            <form onSubmit={handleAddClass}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Class Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newClass.name}
                    onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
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
                    value={newClass.subject}
                    onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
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
                    value={newClass.grade}
                    onChange={(e) => setNewClass({ ...newClass, grade: e.target.value })}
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
                    value={newClass.schedule}
                    onChange={(e) => setNewClass({ ...newClass, schedule: e.target.value })}
                    required
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-slate-100"
                    placeholder="e.g., Mon, Wed, Fri - 9:00 AM"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving ? 'Adding...' : 'Add Class'}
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
