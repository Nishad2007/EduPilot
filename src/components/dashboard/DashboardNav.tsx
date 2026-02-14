'use client'

import { Brain, Bell, User, LogOut, Sparkles } from 'lucide-react'
import { logOut } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function DashboardNav() {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)

  const handleLogout = async () => {
    await logOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="glass border-b border-white/10 sticky top-0 z-50 backdrop-blur-xl">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative p-2 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple">
              <Brain className="h-7 w-7 text-white" />
              <Sparkles className="h-3 w-3 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-bold gradient-text">
                EduPilot AI
              </span>
              <div className="text-xs text-text-secondary">Intelligent Teaching Assistant</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative rounded-full p-3 glass-card hover:shadow-glow-sm transition-all">
              <Bell className="h-5 w-5 text-text-primary" />
              <span className="absolute top-2 right-2 h-2 w-2 bg-semantic-danger rounded-full animate-pulse-glow"></span>
            </button>
            
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-3 glass-card px-4 py-2 hover:shadow-glow-sm transition-all"
              >
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center shadow-glow-sm">
                  <User className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm font-medium text-text-primary">Account</span>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 glass-card rounded-lg shadow-glow-md overflow-hidden">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm text-text-primary hover:bg-accent-blue/10 hover:text-accent-blue transition-all"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
