// @vitest-environment node
// Drives the app's own Auth.js setup (src/lib/auth.ts) end to end. Only the database and the
// outbound HTTP calls (Resend, GitHub) are faked.
import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { NextRequest } from 'next/server'

interface UserRow {
  id: string
  name: string | null
  email: string
  emailVerified: Date | null
  image?: string | null
  createdAt: Date
}

const db = vi.hoisted(() => {
  vi.stubEnv('AUTH_SECRET', 'test-secret')
  vi.stubEnv('AUTH_URL', 'http://localhost:3000')
  vi.stubEnv('RESEND_API_KEY', 'test-key')
  vi.stubEnv('GITHUB_ID', 'test-id')
  vi.stubEnv('GITHUB_SECRET', 'test-secret')
  return {
    users: [] as UserRow[],
    accounts: [] as { provider: string; providerAccountId: string; userId: string }[],
    sessions: [] as { sessionToken: string; userId: string; expires: Date }[],
    tokens: [] as { identifier: string; token: string; expires: Date }[],
  }
})

vi.mock('@/lib/rate-limit', () => ({ consumeRateLimit: async () => null }))

// Like PostgreSQL, the unique email and every equality lookup here are case sensitive
vi.mock('@/lib/prisma', () => {
  const insert = (data: Partial<UserRow> & { email: string }) => {
    if (db.users.some((u) => u.email === data.email)) throw new Error('Unique constraint: email')
    const row: UserRow = {
      id: `user-${db.users.length + 1}`,
      name: null,
      emailVerified: null,
      createdAt: new Date(),
      ...data,
    }
    db.users.push(row)
    return row
  }

  return {
    prisma: {
      user: {
        findUnique: async ({ where }: { where: { id?: string; email?: string } }) =>
          db.users.find((u) => (where.id ? u.id === where.id : u.email === where.email)) ?? null,
        create: async ({ data }: { data: Partial<UserRow> & { email: string } }) => insert(data),
        createMany: async ({ data }: { data: { name: string; email: string }[] }) => {
          const fresh = data.filter((d) => !db.users.some((u) => u.email === d.email))
          fresh.forEach(insert)
          return { count: fresh.length }
        },
        update: async ({ where, data }: { where: { id: string }; data: Partial<UserRow> }) =>
          Object.assign(db.users.find((u) => u.id === where.id)!, data),
      },
      // Stands in for the case-insensitive lookup; the SQL itself is checked against PostgreSQL
      $queryRaw: async (_sql: TemplateStringsArray, email: string) =>
        db.users
          .filter((u) => u.email.trim().toLowerCase() === email)
          .sort(
            (a, b) =>
              Number(!a.emailVerified) - Number(!b.emailVerified) ||
              a.createdAt.getTime() - b.createdAt.getTime(),
          )
          .slice(0, 1),
      account: {
        findUnique: async ({
          where,
        }: {
          where: { provider_providerAccountId: { provider: string; providerAccountId: string } }
        }) => {
          const { provider, providerAccountId } = where.provider_providerAccountId
          const account = db.accounts.find(
            (a) => a.provider === provider && a.providerAccountId === providerAccountId,
          )
          return account ? { ...account, user: db.users.find((u) => u.id === account.userId) } : null
        },
        create: async ({ data }: { data: (typeof db.accounts)[number] }) => {
          db.accounts.push(data)
          return data
        },
      },
      session: {
        create: async ({ data }: { data: (typeof db.sessions)[number] }) => {
          db.sessions.push(data)
          return data
        },
        findUnique: async () => null,
        delete: async () => null,
      },
      verificationToken: {
        create: async ({ data }: { data: (typeof db.tokens)[number] }) => {
          db.tokens.push(data)
          return data
        },
        delete: async ({
          where,
        }: {
          where: { identifier_token: { identifier: string; token: string } }
        }) => {
          const { identifier, token } = where.identifier_token
          const index = db.tokens.findIndex((t) => t.identifier === identifier && t.token === token)
          if (index < 0) throw Object.assign(new Error('Not found'), { code: 'P2025' })
          return db.tokens.splice(index, 1)[0]
        },
      },
    },
  }
})

import { GET, POST } from '@/app/api/auth/[...nextauth]/route'
import { POST as register } from '@/app/api/auth/register/route'

const origin = 'http://localhost:3000'
const mails: { to: string; link: string }[] = []
let githubEmail = ''

function json(body: unknown) {
  return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
}

vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input)
  if (url === 'https://api.resend.com/emails') {
    const { to, text } = JSON.parse(String(init?.body))
    mails.push({ to, link: text.match(/https?:\/\/\S+/)[0] })
    return json({ id: 'mail-1' })
  }
  if (url === 'https://github.com/login/oauth/access_token') {
    return json({ access_token: 'gh-token', token_type: 'bearer' })
  }
  if (url === 'https://api.github.com/user') {
    return json({ id: 42, login: 'octo', name: 'Octo', email: githubEmail, avatar_url: '' })
  }
  throw new Error(`Unexpected request: ${url}`)
})

afterAll(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

// Minimal browser: keeps cookies between requests
function browser() {
  const jar = new Map<string, string>()

  async function send(url: string, init: { method?: string; body?: URLSearchParams } = {}) {
    const req = new NextRequest(new URL(url, origin), {
      method: init.method,
      body: init.body?.toString(),
      headers: {
        cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
        ...(init.body && { 'content-type': 'application/x-www-form-urlencoded' }),
      },
    })
    const res = await (init.method === 'POST' ? POST(req) : GET(req))
    for (const cookie of res.headers.getSetCookie()) {
      const [pair] = cookie.split(';')
      const at = pair.indexOf('=')
      jar.set(pair.slice(0, at), pair.slice(at + 1))
    }
    return res
  }

  async function signIn(provider: string, fields: Record<string, string> = {}) {
    const { csrfToken } = await (await send('/api/auth/csrf')).json()
    return send(`/api/auth/signin/${provider}`, {
      method: 'POST',
      body: new URLSearchParams({ csrfToken, ...fields }),
    })
  }

  return {
    send,
    async requestMagicLink(email: string) {
      await signIn('resend', { email })
      return mails.at(-1)!
    },
    async signInWithGitHub(email: string) {
      githubEmail = email
      const authorize = new URL((await signIn('github')).headers.get('location')!)
      const state = authorize.searchParams.get('state')
      return send(`/api/auth/callback/github?code=abc${state ? `&state=${state}` : ''}`)
    },
  }
}

const signedInAs = () => db.sessions.map((s) => s.userId)

function seed(id: string, email: string, extra: Partial<UserRow> = {}) {
  db.users.push({ id, name: 'Old', email, emailVerified: null, createdAt: new Date(0), ...extra })
}

function registerUser(email: string) {
  return register(
    new NextRequest(`${origin}/api/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'New Name', email }),
    }),
  )
}

const emails = () => db.users.map((u) => u.email)

beforeEach(() => {
  db.users.length = 0
  db.accounts.length = 0
  db.sessions.length = 0
  db.tokens.length = 0
  mails.length = 0
})

describe('email case: registration', () => {
  it('stores the address trimmed and lower cased', async () => {
    const res = await registerUser('  Jane.Doe@Example.COM ')

    expect(res.status).toBe(200)
    expect(emails()).toEqual(['jane.doe@example.com'])
  })

  it.each(['jane@example.com', 'JANE@EXAMPLE.COM'])(
    'does not add a second account next to a mixed case one: %s',
    async (email) => {
      seed('old', 'Jane@Example.com')

      const res = await registerUser(email)

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ ok: true })
      expect(db.users).toEqual([expect.objectContaining({ name: 'Old', email: 'Jane@Example.com' })])
    },
  )
})

describe('email case: magic link', () => {
  it('registration and a differently cased magic link are the same account', async () => {
    await registerUser('Jane@Example.com')
    const client = browser()

    const mail = await client.requestMagicLink(' JANE@example.com ')
    await client.send(mail.link)

    expect(mail.to).toBe('jane@example.com')
    expect(db.users).toHaveLength(1)
    expect(signedInAs()).toEqual([db.users[0].id])
  })

  it('signs in to an existing mixed case account without rewriting its address', async () => {
    seed('old', 'Jane@Example.com')
    const client = browser()

    await client.send((await client.requestMagicLink('jane@example.com')).link)

    expect(signedInAs()).toEqual(['old'])
    expect(emails()).toEqual(['Jane@Example.com'])
  })

  it('prefers the lower case row when duplicates already exist', async () => {
    seed('mixed', 'Jane@Example.com', { emailVerified: new Date() })
    seed('lower', 'jane@example.com')
    const client = browser()

    await client.send((await client.requestMagicLink('Jane@Example.com')).link)

    expect(signedInAs()).toEqual(['lower'])
    expect(db.users).toHaveLength(2)
  })

  it('prefers the verified row when no duplicate is lower case', async () => {
    seed('unverified', 'JANE@example.com')
    seed('verified', 'Jane@Example.com', { emailVerified: new Date(), createdAt: new Date(1) })
    const client = browser()

    await client.send((await client.requestMagicLink('jane@example.com')).link)

    expect(signedInAs()).toEqual(['verified'])
  })
})

describe('email case: GitHub OAuth', () => {
  it('stores a new GitHub user lower cased, reachable by magic link', async () => {
    await browser().signInWithGitHub('Octo@Example.com')
    expect(emails()).toEqual(['octo@example.com'])

    const client = browser()
    await client.send((await client.requestMagicLink('OCTO@example.com')).link)

    expect(db.users).toHaveLength(1)
    expect(signedInAs()).toEqual([db.users[0].id, db.users[0].id])
  })

  it.each([
    ['jane@example.com', 'Jane@Example.com'],
    ['Jane@Example.com', 'jane@example.com'],
  ])('refuses to create a duplicate: GitHub %s, stored %s', async (fromGitHub, stored) => {
    seed('old', stored)

    const res = await browser().signInWithGitHub(fromGitHub)

    expect(res.headers.get('location')).toContain('OAuthAccountNotLinked')
    expect(emails()).toEqual([stored])
    expect(signedInAs()).toEqual([])
  })

  it('keeps signing in an already linked mixed case account', async () => {
    seed('old', 'Jane@Example.com')
    db.accounts.push({ provider: 'github', providerAccountId: '42', userId: 'old' })

    await browser().signInWithGitHub('Jane@Example.com')

    expect(signedInAs()).toEqual(['old'])
    expect(db.users).toHaveLength(1)
  })
})
