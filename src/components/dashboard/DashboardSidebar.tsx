'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar,
  BarChart3,
  TrendingUp,
  Brain,
  Settings,
  Sparkles
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Teaching Mode', href: '/dashboard/teaching-mode', icon: Brain, badge: 'AI' },
  { name: 'Classes', href: '/dashboard/classes', icon: Users },
  { name: 'Assessments', href: '/dashboard/assessments', icon: BookOpen },
  { name: 'Attendance', href: '/dashboard/attendance', icon: Calendar },
  { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { name: 'Learning Gaps', href: '/dashboard/gaps', icon: TrendingUp },
  { name: 'AI Recommendations', href: '/dashboard/recommendations', icon: Brain },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export default function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r border-white/10 glass min-h-screen">
      <nav className="space-y-1 p-4">
        {navigation.map((item, index) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 relative group',
                isActive
                  ? 'bg-gradient-to-r from-accent-blue/20 to-accent-purple/20 text-accent-blue neon-border shadow-glow-md'
                  : 'text-text-secondary hover:bg-white/5 hover:text-text-primary hover:shadow-glow-sm'
              )}
            >
              <Icon className={cn(
                "h-5 w-5 transition-all duration-300",
                isActive ? "scale-110 text-accent-blue" : "group-hover:scale-105"
              )} />
              <span className={isActive ? "font-semibold" : ""}>{item.name}</span>
              {item.badge && (
                <span className="ml-auto px-2 py-0.5 rounded-full bg-gradient-to-r from-accent-purple to-accent-cyan text-white text-xs font-bold shadow-glow-purple-sm">
                  {item.badge}
                </span>
              )}
              {isActive && !item.badge && (
                <Sparkles className="h-3 w-3 ml-auto text-accent-purple animate-pulse" />
              )}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
