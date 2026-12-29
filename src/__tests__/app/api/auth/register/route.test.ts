import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/auth/register/route'

vi.mock('@/lib/rate-limit', () => ({
  consumeRateLimit: vi.fn().mockResolvedValue(null),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      upsert: vi.fn().mockResolvedValue({ id: '1', name: 'John Doe', email: 'john@example.com' }),
    },
  },
}))

import { prisma } from '@/lib/prisma'

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks()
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
    expect(prisma.user.upsert).toHaveBeenCalledWith({
      where: { email: 'john@example.com' },
      create: { name: 'John Doe', email: 'john@example.com' },
      update: { name: 'John Doe' },
    })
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

  it('upserts existing user with same email', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Jane Doe', email: 'jane@example.com' }),
    })

    const response = await POST(request)

    expect(response.status).toBe(200)
    expect(prisma.user.upsert).toHaveBeenCalledWith({
      where: { email: 'jane@example.com' },
      create: { name: 'Jane Doe', email: 'jane@example.com' },
      update: { name: 'Jane Doe' },
    })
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
