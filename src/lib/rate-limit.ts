import { prisma } from '@/lib/prisma'

export type RateLimitRule = { limit: number; windowMs: number }

type Window = { count: number; resetAt: number }

const MEMORY_MAX_KEYS = 10_000
const CLEANUP_PROBABILITY = 0.01

const memory = new Map<string, Window>()

// Atomic fixed-window increment, so concurrent requests and multiple instances share one counter.
async function hitDatabase(key: string, windowMs: number, now: number): Promise<Window> {
  const nextReset = now + windowMs

  const [row] = await prisma.$queryRaw<{ count: number; resetAt: bigint }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, ${nextReset})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${nextReset} ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"
  `

  if (Math.random() < CLEANUP_PROBABILITY) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: now } } }).catch(() => {})
  }

  return { count: row.count, resetAt: Number(row.resetAt) }
}

// Per-process fallback: weaker than the database, but the limit never silently turns off.
function hitMemory(key: string, windowMs: number, now: number): Window {
  const existing = memory.get(key)
  if (existing && existing.resetAt > now) {
    existing.count += 1
    return existing
  }

  if (memory.size >= MEMORY_MAX_KEYS) {
    for (const [entryKey, entry] of memory) {
      if (entry.resetAt <= now) memory.delete(entryKey)
    }
    if (memory.size >= MEMORY_MAX_KEYS) memory.delete(memory.keys().next().value!)
  }

  const fresh = { count: 1, resetAt: now + windowMs }
  memory.set(key, fresh)
  return fresh
}

/** Counts one attempt. Returns null if allowed, otherwise the seconds until the window resets. */
export async function consumeRateLimit(key: string, rule: RateLimitRule): Promise<number | null> {
  const now = Date.now()
  let window: Window

  try {
    window = await hitDatabase(key, rule.windowMs, now)
  } catch (error) {
    console.error('Rate limit store unavailable, using in-memory fallback:', error)
    window = hitMemory(key, rule.windowMs, now)
  }

  if (window.count <= rule.limit) return null
  return Math.max(1, Math.ceil((window.resetAt - now) / 1000))
}
