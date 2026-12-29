import { createHmac } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getClientIp } from '@/lib/client-ip'
import { consumeRateLimit, type RateLimitRule } from '@/lib/rate-limit'

const MINUTE = 60_000

type Action = 'register' | 'magic-link' | 'verify'

export const AUTH_RATE_LIMITS: Record<Action, { ip: RateLimitRule; email?: RateLimitRule }> = {
  register: {
    ip: { limit: 10, windowMs: 60 * MINUTE },
    email: { limit: 5, windowMs: 60 * MINUTE },
  },
  'magic-link': {
    ip: { limit: 10, windowMs: 15 * MINUTE },
    email: { limit: 5, windowMs: 15 * MINUTE },
  },
  // No per-email limit: it would let anyone block a victim from redeeming their own link
  verify: {
    ip: { limit: 10, windowMs: 15 * MINUTE },
  },
}

const ERROR_MESSAGE = 'Too many requests. Please try again later.'

// Keys are hashed so the table holds no email addresses or IPs
function buildKey(action: Action, scope: 'ip' | 'email', value: string): string {
  const secret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? 'rate-limit'
  return `${action}:${scope}:${createHmac('sha256', secret).update(value).digest('hex')}`
}

// Mirrors the Auth.js email normalizer, so spelling variants cannot reach the same mailbox
function normalizeEmail(email: string): string {
  const [local, domain = ''] = email.toLowerCase().trim().split('@')
  return `${local}@${domain.split(',')[0]}`
}

export function checkIpLimit(action: Action, headers: Headers): Promise<number | null> {
  return consumeRateLimit(buildKey(action, 'ip', getClientIp(headers)), AUTH_RATE_LIMITS[action].ip)
}

export async function checkEmailLimit(action: Action, email: string): Promise<number | null> {
  const rule = AUTH_RATE_LIMITS[action].email
  if (!rule) return null
  return consumeRateLimit(buildKey(action, 'email', normalizeEmail(email)), rule)
}

export function tooManyRequests(retryAfter: number, extra?: Record<string, string>) {
  return NextResponse.json(
    { error: ERROR_MESSAGE, ...extra },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  )
}

// Reads a copy of the body the same way Auth.js does, leaving the original for its handler
async function readEmail(req: NextRequest): Promise<string | null> {
  const contentType = req.headers.get('content-type') ?? ''
  try {
    let email: unknown
    if (contentType.includes('application/json')) {
      email = (await req.clone().json())?.email
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      email = new URLSearchParams(await req.clone().text()).get('email')
    }
    return typeof email === 'string' && email ? email : null
  } catch {
    return null
  }
}

/** Guards the Auth.js email provider routes. Returns a 429 response, or null to continue. */
export async function limitAuthRequest(req: NextRequest): Promise<NextResponse | null> {
  // /api/auth/<action>/<provider>, split like Auth.js does so extra slashes cannot slip past
  const [, , action, provider] = req.nextUrl.pathname.split('/').filter(Boolean)
  if (provider !== 'resend') return null

  if (action === 'callback') {
    const retryAfter = await checkIpLimit('verify', req.headers)
    return retryAfter === null ? null : tooManyRequests(retryAfter)
  }

  if (action !== 'signin' || req.method !== 'POST') return null

  // IP first: an already blocked client must not use up the mailbox owner's quota
  let retryAfter = await checkIpLimit('magic-link', req.headers)
  if (retryAfter === null) {
    const email = await readEmail(req)
    if (email) retryAfter = await checkEmailLimit('magic-link', email)
  }
  if (retryAfter === null) return null

  // next-auth/react parses `url` from every signIn response, including errors
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? req.nextUrl.origin
  const url = new URL('/api/auth/error?error=RateLimit', baseUrl).toString()
  return tooManyRequests(retryAfter, { url })
}
