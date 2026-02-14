/**
 * Rate Limiting with Upstash Redis
 * For production, set up Upstash Redis: https://upstash.com/
 */

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

// Initialize Redis connection (only in production with Upstash)
let redis: Redis | null = null
let ratelimit: Ratelimit | null = null

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  })

  // Create rate limiter
  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '10 s'), // 10 requests per 10 seconds
    analytics: true,
  })
}

/**
 * Rate limit check for API routes
 */
export async function checkRateLimit(identifier: string): Promise<{
  success: boolean
  limit: number
  remaining: number
  reset: number
}> {
  // In development or if Redis not configured, allow all requests
  if (!ratelimit) {
    return {
      success: true,
      limit: 10,
      remaining: 10,
      reset: Date.now() + 10000,
    }
  }

  try {
    const { success, limit, remaining, reset } = await ratelimit.limit(identifier)
    return { success, limit, remaining, reset }
  } catch (error) {
    console.error('Rate limit error:', error)
    // On error, allow request but log it
    return {
      success: true,
      limit: 10,
      remaining: 10,
      reset: Date.now() + 10000,
    }
  }
}

/**
 * Stricter rate limit for authentication endpoints
 */
export async function checkAuthRateLimit(identifier: string): Promise<{
  success: boolean
  limit: number
  remaining: number
  reset: number
}> {
  if (!redis) {
    return {
      success: true,
      limit: 5,
      remaining: 5,
      reset: Date.now() + 60000,
    }
  }

  try {
    const authRatelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, '60 s'), // 5 requests per minute
      analytics: true,
    })

    const { success, limit, remaining, reset } = await authRatelimit.limit(identifier)
    return { success, limit, remaining, reset }
  } catch (error) {
    console.error('Auth rate limit error:', error)
    return {
      success: true,
      limit: 5,
      remaining: 5,
      reset: Date.now() + 60000,
    }
  }
}

/**
 * Get client IP address
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : 'unknown'
  return ip
}
