// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mocks = vi.hoisted(() => {
  const counts = new Map<string, number>()
  return {
    counts,
    consume: vi.fn(async (key: string, rule: { limit: number }) => {
      counts.set(key, (counts.get(key) ?? 0) + 1)
      return counts.get(key)! > rule.limit ? 60 : null
    }),
    get: vi.fn(async () => new Response('auth')),
    post: vi.fn(async (req: Request) => new Response(await req.text())),
  }
})

vi.mock('@/lib/rate-limit', () => ({ consumeRateLimit: mocks.consume }))
vi.mock('@/lib/auth', () => ({ handlers: { GET: mocks.get, POST: mocks.post } }))

import { GET, POST } from '@/app/api/auth/[...nextauth]/route'

const origin = 'http://localhost:3000'

function signIn(email: string, ip: string, path = '/api/auth/signin/resend') {
  return POST(
    new NextRequest(origin + path, {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'x-forwarded-for': ip,
      },
      body: new URLSearchParams({ email, csrfToken: 't' }).toString(),
    }),
  )
}

describe('auth route rate limiting', () => {
  beforeEach(() => {
    mocks.counts.clear()
    vi.clearAllMocks()
  })

  it('passes the untouched body to Auth.js', async () => {
    const res = await signIn('a@example.com', '203.0.113.1')
    expect(await res.text()).toContain('email=a%40example.com')
  })

  it('limits one mailbox across IPs and spelling variants', async () => {
    const variants = ['a@example.com', 'A@Example.com', ' a@example.com ', 'a@example.com,x']
    for (let i = 0; i < 5; i++) {
      expect((await signIn(variants[i % variants.length], `203.0.113.${i}`)).status).toBe(200)
    }
    const res = await signIn('a@example.com', '203.0.113.99')

    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('60')
    const body = await res.json()
    expect(new URL(body.url).searchParams.get('error')).toBe('RateLimit')
    expect(mocks.post).toHaveBeenCalledTimes(5)
  })

  it('limits one IP across mailboxes without spending the blocked mailbox quota', async () => {
    for (let i = 0; i < 10; i++) await signIn(`u${i}@example.com`, '203.0.113.1')
    expect((await signIn('victim@example.com', '203.0.113.1')).status).toBe(429)
    // 10 allowed requests count IP and email, the blocked one counts the IP only
    expect(mocks.consume).toHaveBeenCalledTimes(21)
  })

  it('cannot be bypassed with extra slashes', async () => {
    for (let i = 0; i < 5; i++) await signIn('a@example.com', `203.0.113.${i}`)
    const res = await signIn('a@example.com', '203.0.113.9', '/api/auth//signin//resend/')
    expect(res.status).toBe(429)
  })

  it.each([
    ['GET', GET, 302],
    ['POST', POST, 429],
  ] as const)('limits magic link redemption by IP on %s', async (method, handler, blocked) => {
    const call = () =>
      handler(
        new NextRequest(`${origin}/api/auth/callback/resend?token=x&email=a%40example.com`, {
          method,
          headers: { 'x-forwarded-for': '203.0.113.1' },
        }),
      )

    for (let i = 0; i < 10; i++) expect((await call()).status).toBe(200)
    expect((await call()).status).toBe(blocked)
    expect(mocks[method === 'GET' ? 'get' : 'post']).toHaveBeenCalledTimes(10)
  })

  it('leaves other auth routes alone', async () => {
    await GET(new NextRequest(`${origin}/api/auth/session`))
    await POST(new NextRequest(`${origin}/api/auth/signin/github`, { method: 'POST' }))
    await GET(new NextRequest(`${origin}/api/auth/callback/github?code=x`))

    expect(mocks.consume).not.toHaveBeenCalled()
  })
})
