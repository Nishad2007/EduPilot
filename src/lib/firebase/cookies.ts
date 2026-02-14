/**
 * Client-side cookie management for Firebase auth tokens
 */

export function setAuthCookie(token: string) {
  if (typeof window !== 'undefined') {
    document.cookie = `firebase-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
  }
}

export function removeAuthCookie() {
  if (typeof window !== 'undefined') {
    document.cookie = 'firebase-token=; path=/; max-age=0'
  }
}

export function getAuthCookie(): string | null {
  if (typeof window === 'undefined') return null
  
  const cookies = document.cookie.split(';')
  const tokenCookie = cookies.find(c => c.trim().startsWith('firebase-token='))
  
  if (tokenCookie) {
    return tokenCookie.split('=')[1]
  }
  
  return null
}
