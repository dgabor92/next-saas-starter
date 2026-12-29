import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/register/route'

vi.mock('@/lib/rate-limit', () => ({
  consumeRateLimit: vi.fn().mockResolvedValue(null),
}))

// In-memory stand-in for the unique email column, offering every write the route could use
const users = vi.hoisted(() => new Map<string, string>())

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: async () => [],
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        users.has(where.email) ? { email: where.email, name: users.get(where.email) } : null,
      createMany: vi.fn(
        async ({ data }: { data: { name: string; email: string }[]; skipDuplicates: boolean }) => {
          const fresh = data.filter(({ email }) => !users.has(email))
          fresh.forEach(({ email, name }) => users.set(email, name))
          return { count: fresh.length }
        },
      ),
      upsert: vi.fn(async ({ create, update }) => {
        const name = users.has(create.email) ? (update.name ?? users.get(create.email)) : create.name
        users.set(create.email, name)
        return create
      }),
    },
  },
}))

import { prisma } from '@/lib/prisma'

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    users.clear()
  })

  it('registers a new user with valid data', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'John Doe', email: 'john@example.com' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ ok: true })
    expect(prisma.user.createMany).toHaveBeenCalledWith({
      data: [{ name: 'John Doe', email: 'john@example.com' }],
      skipDuplicates: true,
    })
    expect(users.get('john@example.com')).toBe('John Doe')
  })

  it('returns 400 for invalid email', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'John Doe', email: 'invalid-email' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 for name shorter than 2 characters', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'J', email: 'john@example.com' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 for name longer than 100 characters', async () => {
    const longName = 'a'.repeat(101)
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: longName, email: 'john@example.com' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 for missing email', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'John Doe' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 for missing name', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'john@example.com' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('leaves an existing user unchanged and answers as for a new one', async () => {
    const register = (name: string, email: string) =>
      POST(
        new NextRequest('http://localhost:3000/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email }),
        }),
      )
    users.set('jane@example.com', 'Jane Doe')

    const existing = await register('Mallory', 'jane@example.com')
    const fresh = await register('Mallory', 'new@example.com')

    expect(users.get('jane@example.com')).toBe('Jane Doe')
    expect(existing.status).toBe(fresh.status)
    expect(await existing.json()).toEqual(await fresh.json())
  })

  it('returns 400 for empty JSON', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })
})
