import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/register/route'
import { prisma } from '@/lib/prisma'

vi.mock('@/lib/rate-limit', () => ({
  consumeRateLimit: vi.fn().mockResolvedValue(null),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      createMany: vi.fn(),
      findUnique: async () => null,
    },
    $queryRaw: async () => [],
  },
}))

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates user on valid input', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'John Doe',
        email: 'john@example.com',
      }),
    })

    vi.mocked(prisma.user.createMany).mockResolvedValueOnce({ count: 1 })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ ok: true })
    expect(prisma.user.createMany).toHaveBeenCalledWith({
      data: [{ name: 'John Doe', email: 'john@example.com' }],
      skipDuplicates: true,
    })
  })

  it('returns 400 on invalid email', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'John Doe',
        email: 'invalid-email',
      }),
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
    expect(prisma.user.createMany).not.toHaveBeenCalled()
  })

  it('returns 400 on missing name', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: 'john@example.com',
      }),
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 when name is too short', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'A',
        email: 'john@example.com',
      }),
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('returns 400 when name exceeds max length', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'A'.repeat(101),
        email: 'john@example.com',
      }),
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid input' })
  })

  it('answers the same for an existing user', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
      }),
    })

    vi.mocked(prisma.user.createMany).mockResolvedValueOnce({ count: 0 })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ ok: true })
    expect(prisma.user.createMany).toHaveBeenCalled()
  })
})
