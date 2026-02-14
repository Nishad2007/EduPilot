/**
 * API Security Middleware
 * Apply rate limiting, CORS, and validation to API routes
 */

import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit, checkAuthRateLimit, getClientIp } from './rate-limit'
import { addCorsHeaders, handleCorsPreflightRequest } from './cors'

interface MiddlewareOptions {
  requireAuth?: boolean
  rateLimit?: 'standard' | 'auth' | 'none'
}

export async function withApiMiddleware(
  request: NextRequest,
  handler: (req: NextRequest) => Promise<NextResponse>,
  options: MiddlewareOptions = {}
): Promise<NextResponse> {
  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return handleCorsPreflightRequest()
  }

  // Get client IP for rate limiting
  const ip = getClientIp(request)

  // Apply rate limiting
  if (options.rateLimit !== 'none') {
    const rateLimitFn = options.rateLimit === 'auth' ? checkAuthRateLimit : checkRateLimit
    const { success, limit, remaining, reset } = await rateLimitFn(ip)

    if (!success) {
      const response = NextResponse.json(
        {
          error: 'Too many requests. Please try again later.',
          retryAfter: Math.ceil((reset - Date.now()) / 1000),
        },
        { status: 429 }
      )

      response.headers.set('X-RateLimit-Limit', limit.toString())
      response.headers.set('X-RateLimit-Remaining', '0')
      response.headers.set('X-RateLimit-Reset', reset.toString())
      response.headers.set('Retry-After', Math.ceil((reset - Date.now()) / 1000).toString())

      return addCorsHeaders(response)
    }

    // Add rate limit headers to response
    const response = await handler(request)
    response.headers.set('X-RateLimit-Limit', limit.toString())
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    response.headers.set('X-RateLimit-Reset', reset.toString())

    return addCorsHeaders(response)
  }

  // Execute handler and add CORS headers
  const response = await handler(request)
  return addCorsHeaders(response)
}

/**
 * Verify Firebase Auth token from request
 */
export async function verifyAuthToken(request: NextRequest): Promise<{
  authenticated: boolean
  userId?: string
  error?: string
}> {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('Authorization')
    const token = authHeader?.replace('Bearer ', '') || 
                  request.cookies.get('firebase-token')?.value

    if (!token) {
      return { authenticated: false, error: 'No authentication token provided' }
    }

    // In production, verify with Firebase Admin SDK
    // For now, basic validation
    if (token.length < 10) {
      return { authenticated: false, error: 'Invalid token' }
    }

    // TODO: Implement proper Firebase Admin token verification
    // const decodedToken = await admin.auth().verifyIdToken(token)
    // return { authenticated: true, userId: decodedToken.uid }

    return { authenticated: true, userId: 'mock-user-id' }
  } catch (error) {
    console.error('Auth verification error:', error)
    return { authenticated: false, error: 'Token verification failed' }
  }
}

/**
 * Security headers for all responses
 */
export const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

export function addSecurityHeaders(response: NextResponse): NextResponse {
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}
