// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const db = vi.hoisted(() => ({ queryRaw: vi.fn(), deleteMany: vi.fn() }))

vi.mock('@/lib/prisma', () => ({
  prisma: { $queryRaw: db.queryRaw, rateLimit: { deleteMany: db.deleteMany } },
}))

import { consumeRateLimit } from '@/lib/rate-limit'

const rule = { limit: 2, windowMs: 60_000 }

describe('consumeRateLimit', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    db.deleteMany.mockResolvedValue({ count: 0 })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('allows up to the limit and then reports the seconds left', async () => {
    const resetAt = BigInt(Date.now() + 30_000)
    db.queryRaw.mockResolvedValueOnce([{ count: 2, resetAt }])
    expect(await consumeRateLimit('k', rule)).toBeNull()

    db.queryRaw.mockResolvedValueOnce([{ count: 3, resetAt }])
    expect(await consumeRateLimit('k', rule)).toBe(30)
  })

  it('occasionally deletes expired rows', async () => {
    vi.mocked(Math.random).mockReturnValue(0)
    db.queryRaw.mockResolvedValueOnce([{ count: 1, resetAt: BigInt(Date.now()) }])
    await consumeRateLimit('k', rule)
    expect(db.deleteMany).toHaveBeenCalledWith({ where: { resetAt: { lte: Date.now() } } })
  })

  it('keeps limiting in memory when the database fails, and resets after the window', async () => {
    db.queryRaw.mockRejectedValue(new Error('relation "RateLimit" does not exist'))

    expect(await consumeRateLimit('fallback', rule)).toBeNull()
    expect(await consumeRateLimit('fallback', rule)).toBeNull()
    expect(await consumeRateLimit('fallback', rule)).toBe(60)
    expect(await consumeRateLimit('other', rule)).toBeNull()

    vi.advanceTimersByTime(60_000)
    expect(await consumeRateLimit('fallback', rule)).toBeNull()
  })
})
