'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from 'firebase/auth'
import { onAuthChange } from './auth'

interface AuthContextType {
  user: User | null
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (initialized) return

    try {
      const unsubscribe = onAuthChange((user) => {
        setUser(user)
        setLoading(false)
        setInitialized(true)
      })

      // Set a timeout to prevent infinite loading
      const timeout = setTimeout(() => {
        setLoading(false)
        setInitialized(true)
      }, 2000)

      return () => {
        clearTimeout(timeout)
        if (unsubscribe) {
          unsubscribe()
        }
      }
    } catch (error) {
      console.error('Auth context error:', error)
      setLoading(false)
      setInitialized(true)
    }
  }, [])

  // Always render children, but with loading state
  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}