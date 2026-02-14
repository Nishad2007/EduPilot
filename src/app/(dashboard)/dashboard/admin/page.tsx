'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Users, ShieldCheck, BarChart3, Settings, AlertTriangle } from 'lucide-react'

export default function AdminPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeTeachers: 0,
    totalClasses: 0,
    systemHealth: 'healthy',
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    // TODO: Fetch admin stats from Firestore
    // For now, mock data
    setStats({
      totalUsers: 156,
      activeTeachers: 42,
      totalClasses: 89,
      systemHealth: 'healthy',
    })
  }, [user, loading, router])

  if (loading) return <div className="p-8">Loading...</div>
  if (!user) return null

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">
              Admin Dashboard
            </h1>
            <p className="text-text-secondary">
              Manage users, monitor system, and configure settings
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 glass rounded-xl">
            <div className={`w-2 h-2 rounded-full ${
              stats.systemHealth === 'healthy' ? 'bg-semantic-success' : 'bg-semantic-danger'
            } animate-pulse`} />
            <span className="text-sm text-text-secondary">System {stats.systemHealth}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">Total Users</p>
                <p className="text-3xl font-bold gradient-text">{stats.totalUsers}</p>
              </div>
              <div className="p-4 bg-accent-purple/10 rounded-xl">
                <Users className="w-8 h-8 text-accent-purple" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">Active Teachers</p>
                <p className="text-3xl font-bold gradient-text">{stats.activeTeachers}</p>
              </div>
              <div className="p-4 bg-accent-blue/10 rounded-xl">
                <ShieldCheck className="w-8 h-8 text-accent-blue" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">Total Classes</p>
                <p className="text-3xl font-bold gradient-text">{stats.totalClasses}</p>
              </div>
              <div className="p-4 bg-accent-cyan/10 rounded-xl">
                <BarChart3 className="w-8 h-8 text-accent-cyan" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary mb-1">System Status</p>
                <p className="text-lg font-semibold text-semantic-success">Healthy</p>
              </div>
              <div className="p-4 bg-semantic-success/10 rounded-xl">
                <Settings className="w-8 h-8 text-semantic-success" />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="py-6 flex items-center gap-3 justify-center">
              <Users className="w-5 h-5" />
              Manage Users
            </Button>
            <Button className="py-6 flex items-center gap-3 justify-center" variant="secondary">
              <BarChart3 className="w-5 h-5" />
              View Analytics
            </Button>
            <Button className="py-6 flex items-center gap-3 justify-center" variant="secondary">
              <Settings className="w-5 h-5" />
              System Settings
            </Button>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {[
              { user: 'John Doe', action: 'Created new class', time: '2 minutes ago' },
              { user: 'Jane Smith', action: 'Generated assessment', time: '15 minutes ago' },
              { user: 'Mike Johnson', action: 'Signed up', time: '1 hour ago' },
            ].map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-4 glass rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-purple to-accent-cyan flex items-center justify-center text-white font-semibold">
                    {activity.user.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{activity.user}</p>
                    <p className="text-sm text-text-secondary">{activity.action}</p>
                  </div>
                </div>
                <span className="text-sm text-text-secondary">{activity.time}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Admin Notice */}
        <div className="mt-8 p-4 glass rounded-xl border border-accent-purple/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-accent-purple flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-text-primary mb-1">Admin Access</p>
            <p className="text-sm text-text-secondary">
              You have full administrative privileges. Use these powers responsibly and ensure user data privacy.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
