// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mocks = vi.hoisted(() => ({ consume: vi.fn(), createMany: vi.fn() }))

vi.mock('@/lib/rate-limit', () => ({ consumeRateLimit: mocks.consume }))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: async () => [],
    user: { createMany: mocks.createMany, findUnique: async () => null },
  },
}))

import { POST } from '@/app/api/auth/register/route'

const register = (body: string) =>
  POST(new NextRequest('http://localhost:3000/api/auth/register', { method: 'POST', body }))

const valid = JSON.stringify({ name: 'John', email: 'john@example.com' })

describe('register rate limiting', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.consume.mockResolvedValue(null)
  })

  it('blocks by IP before reading the body', async () => {
    mocks.consume.mockResolvedValueOnce(120)
    const res = await register(valid)

    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('120')
    expect(mocks.createMany).not.toHaveBeenCalled()
  })

  it('blocks by email', async () => {
    mocks.consume.mockResolvedValueOnce(null).mockResolvedValueOnce(60)

    expect((await register(valid)).status).toBe(429)
    expect(mocks.createMany).not.toHaveBeenCalled()
  })

  it('never puts the email or IP into the storage key', async () => {
    await register(valid)

    expect(mocks.consume).toHaveBeenCalledTimes(2)
    for (const [key] of mocks.consume.mock.calls) {
      expect(key).toMatch(/^register:(ip|email):[0-9a-f]{64}$/)
    }
  })

  it('returns 400 for a body that is not JSON', async () => {
    expect((await register('nope')).status).toBe(400)
  })
})
