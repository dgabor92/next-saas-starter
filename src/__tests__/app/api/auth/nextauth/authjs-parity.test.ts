// @vitest-environment node
// Runs the real Auth.js core behind the route, so the limiter's reading of a request is compared
// with the address Auth.js actually mails.
import { createHmac } from 'node:crypto'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

const mocks = vi.hoisted(() => ({
  counts: new Map<string, number>(),
  sent: [] as string[],
}))

vi.mock('@/lib/rate-limit', () => ({
  consumeRateLimit: async (key: string, rule: { limit: number }) => {
    const count = (mocks.counts.get(key) ?? 0) + 1
    mocks.counts.set(key, count)
    return count > rule.limit ? 60 : null
  },
}))

vi.mock('@/lib/auth', async () => {
  // Not destructured: that would widen the `skipCSRFCheck` unique symbol type
  const core = await import('@auth/core')
  const { default: Resend } = await import('@auth/core/providers/resend')
  const unused = async () => null
  const handler = (req: Request) =>
    core.Auth(req, {
      basePath: '/api/auth',
      secret: 'test-secret',
      trustHost: true,
      skipCSRFCheck: core.skipCSRFCheck,
      pages: { signIn: '/login' },
      providers: [
        Resend({
          apiKey: 'test',
          sendVerificationRequest: async ({ identifier }) => {
            mocks.sent.push(identifier)
          },
        }),
      ],
      adapter: {
        createVerificationToken: async (token) => token,
        useVerificationToken: unused,
        getUserByEmail: unused,
        getUser: unused,
        getUserByAccount: unused,
        getSessionAndUser: unused,
        createUser: async (user) => user,
        updateUser: async (user) => ({ email: '', emailVerified: null, ...user }),
        linkAccount: async () => {},
        createSession: async (session) => session,
        updateSession: unused,
        deleteSession: async () => {},
      },
    })
  return { handlers: { GET: handler, POST: handler } }
})

import { GET, POST } from '@/app/api/auth/[...nextauth]/route'

const origin = 'http://localhost:3000'
const victim = 'victim@example.com'
let client = 0

function post(body: string, contentType = 'application/x-www-form-urlencoded') {
  client += 1
  return POST(
    new NextRequest(`${origin}/api/auth/signin/resend`, {
      method: 'POST',
      headers: {
        'content-type': contentType,
        'x-auth-return-redirect': '1',
        // A new client every time: only the per-email limit can stop these
        'x-forwarded-for': `198.51.${Math.floor(client / 250)}.${client % 250}`,
      },
      body,
    }),
  )
}

const form = (...emails: string[]) =>
  new URLSearchParams(emails.map((email) => ['email', email])).toString()
const json = (email: unknown) => JSON.stringify({ email })

const emailKey = (email: string) =>
  `magic-link:email:${createHmac('sha256', 'test-secret').update(email).digest('hex')}`

async function exhaust(email: string) {
  for (let i = 0; i < 5; i++) await post(form(email))
  mocks.sent.length = 0
}

describe('magic link limit against real Auth.js', () => {
  beforeEach(() => {
    vi.stubEnv('AUTH_SECRET', 'test-secret')
    mocks.counts.clear()
    mocks.sent.length = 0
  })

  afterEach(() => vi.unstubAllEnvs())

  it.each([
    ['plain form', form(victim), undefined],
    ['upper case and padding', form('  Victim@Example.COM '), undefined],
    ['comma in the domain', form(`${victim},other.test`), undefined],
    ['JSON', json(victim), 'application/json'],
    ['JSON with a repeated key', `{"email":"decoy@example.com","email":"${victim}"}`, 'application/json'],
  ])('counts the address Auth.js mails: %s', async (_name, body, contentType) => {
    const res = await post(body, contentType)

    expect(res.status).toBe(200)
    expect(mocks.sent).toEqual([victim])
    expect(mocks.counts.get(emailKey(victim))).toBe(1)
  })

  it.each([
    ['decoy first', form('decoy@example.com', victim), undefined],
    ['empty first', form('', victim), undefined],
    ['same address twice', form(victim, victim), undefined],
    ['no email field', 'callbackUrl=%2Fdashboard', undefined],
    ['display name', form(`n0 <${victim}>`), undefined],
    ['spaces before a comma', form(`${victim}   ,x`), undefined],
    ['display name in JSON', json(`n0 <${victim}>`), 'application/json'],
    ['array in JSON', json([victim]), 'application/json'],
    ['broken JSON', '{', 'application/json'],
    ['other content type', form(victim), 'text/plain'],
  ])('rejects with 400 and mails nothing: %s', async (_name, body, contentType) => {
    await exhaust(victim)

    const res = await post(body, contentType)

    expect(res.status).toBe(400)
    expect(mocks.sent).toEqual([])
    const { url } = await res.json()
    expect(new URL(url).searchParams.get('error')).toBe('InvalidEmail')
  })

  it.each([
    ['form', form(victim), undefined],
    ['JSON', json(victim), 'application/json'],
  ])('blocks an exhausted mailbox: %s', async (_name, body, contentType) => {
    await exhaust(victim)

    expect((await post(body, contentType)).status).toBe(429)
    expect(mocks.sent).toEqual([])
  })

  it('sends a browser that follows a blocked magic link to the error page', async () => {
    const follow = () =>
      GET(
        new NextRequest(`${origin}/api/auth/callback/resend?token=x&email=a%40example.com`, {
          headers: { 'x-forwarded-for': '203.0.113.1' },
        }),
      )
    for (let i = 0; i < 10; i++) await follow()

    const blocked = await follow()

    expect(blocked.status).toBe(302)
    const location = blocked.headers.get('location')!
    expect(location).toBe(`${origin}/api/auth/error?error=RateLimit`)

    const page = await GET(new NextRequest(location))
    expect(page.headers.get('content-type')).toContain('text/html')
  })
})
