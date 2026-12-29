import { createHmac } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getClientIp } from '@/lib/client-ip'
import { consumeRateLimit, type RateLimitRule } from '@/lib/rate-limit'
import { normalizeEmail } from '@/lib/user-email'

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
function toMailboxKey(email: string): string {
  const [local, domain = ''] = normalizeEmail(email).split('@')
  return `${local}@${domain.split(',')[0]}`
}

// The address Auth.js would mail, or null if the input is anything but a plain address
// (a display name or padding would otherwise create a new key for the same mailbox)
function toPlainEmail(email: string): string | null {
  if (email.split('@').length !== 2) return null
  const normalized = toMailboxKey(email)
  return z.email().safeParse(normalized).success ? normalized : null
}

export function checkIpLimit(action: Action, headers: Headers): Promise<number | null> {
  return consumeRateLimit(buildKey(action, 'ip', getClientIp(headers)), AUTH_RATE_LIMITS[action].ip)
}

export async function checkEmailLimit(action: Action, email: string): Promise<number | null> {
  const rule = AUTH_RATE_LIMITS[action].email
  if (!rule) return null
  return consumeRateLimit(buildKey(action, 'email', toMailboxKey(email)), rule)
}

export function tooManyRequests(retryAfter: number, extra?: Record<string, string>) {
  return NextResponse.json(
    { error: ERROR_MESSAGE, ...extra },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } },
  )
}

// Reads a copy of the body the way Auth.js does. With a repeated field Auth.js keeps the last
// value, so anything but exactly one plain address is refused rather than interpreted.
async function readEmail(req: NextRequest): Promise<string | null> {
  const contentType = req.headers.get('content-type') ?? ''
  let values: unknown[] = []
  try {
    if (contentType.includes('application/json')) {
      values = [(await req.clone().json())?.email]
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      values = new URLSearchParams(await req.clone().text()).getAll('email')
    }
  } catch {
    return null
  }
  const [email] = values
  return values.length === 1 && typeof email === 'string' ? toPlainEmail(email) : null
}

// next-auth/react parses `url` from every signIn response, including errors
function errorUrl(req: NextRequest, error: 'RateLimit' | 'InvalidEmail'): string {
  const baseUrl = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? req.nextUrl.origin
  return new URL(`/api/auth/error?error=${error}`, baseUrl).toString()
}

/** Guards the Auth.js email provider routes. Returns a response to send, or null to continue. */
export async function limitAuthRequest(req: NextRequest): Promise<NextResponse | null> {
  // /api/auth/<action>/<provider>, split like Auth.js does so extra slashes cannot slip past
  const [, , action, provider] = req.nextUrl.pathname.split('/').filter(Boolean)
  if (provider !== 'resend') return null

  if (action === 'callback') {
    const retryAfter = await checkIpLimit('verify', req.headers)
    if (retryAfter === null) return null
    // Someone following the emailed link should land on a page, not on raw JSON
    return req.method === 'GET'
      ? NextResponse.redirect(errorUrl(req, 'RateLimit'), 302)
      : tooManyRequests(retryAfter)
  }

  if (action !== 'signin' || req.method !== 'POST') return null

  // IP first: an already blocked client must not use up the mailbox owner's quota
  let retryAfter = await checkIpLimit('magic-link', req.headers)
  if (retryAfter === null) {
    const email = await readEmail(req)
    if (!email) {
      return NextResponse.json(
        { error: 'Invalid input', url: errorUrl(req, 'InvalidEmail') },
        { status: 400 },
      )
    }
    retryAfter = await checkEmailLimit('magic-link', email)
    if (retryAfter === null) return null
  }

  return tooManyRequests(retryAfter, { url: errorUrl(req, 'RateLimit') })
}
