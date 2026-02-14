import { NextRequest, NextResponse } from 'next/server'

// Security headers for production
const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('firebase-token')?.value
  const { pathname } = req.nextUrl

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/signup', '/forgot-password', '/setup-error']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // Protect dashboard routes
  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Redirect to dashboard if already logged in and trying to access auth pages
  if (isPublicRoute && token && pathname !== '/setup-error') {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Create response with security headers
  const response = NextResponse.next()
  
  // Add security headers in production
  if (process.env.NODE_ENV === 'production') {
    Object.entries(securityHeaders).forEach(([key, value]) => {
      response.headers.set(key, value)
    })
  }

  return response
}

export const config = {
  matcher: [
    '/dashboard/:path*', 
    '/login', 
    '/signup',
    '/forgot-password',
  ],
}
