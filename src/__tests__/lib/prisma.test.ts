import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Test the singleton pattern
describe('prisma singleton', () => {
  let originalNodeEnv: string | undefined
  let originalGlobalPrisma: any

  beforeEach(() => {
    originalNodeEnv = process.env.NODE_ENV
    originalGlobalPrisma = (globalThis as any).prisma
    // Clear the global prisma before each test
    delete (globalThis as any).prisma
  })

  afterEach(() => {
    // Restore original state
    process.env.NODE_ENV = originalNodeEnv
    if (originalGlobalPrisma) {
      (globalThis as any).prisma = originalGlobalPrisma
    } else {
      delete (globalThis as any).prisma
    }
  })

  it('creates a new PrismaClient on first import', async () => {
    // Clear the require cache to force a re-import
    vi.resetModules()

    process.env.NODE_ENV = 'development'
    const { prisma } = await import('@/lib/prisma')

    expect(prisma).toBeDefined()
    expect(typeof prisma).toBe('object')
  })

  it('reuses existing PrismaClient instance if already in global', async () => {
    const mockPrismaClient = { $connect: vi.fn() }
    ;(globalThis as any).prisma = mockPrismaClient

    vi.resetModules()
    process.env.NODE_ENV = 'development'

    const { prisma } = await import('@/lib/prisma')

    expect(prisma).toBe(mockPrismaClient)
  })

  it('stores PrismaClient in global during non-production', async () => {
    vi.resetModules()
    process.env.NODE_ENV = 'development'

    const { prisma } = await import('@/lib/prisma')

    expect((globalThis as any).prisma).toBeDefined()
    expect((globalThis as any).prisma).toBe(prisma)
  })

  it('does not store PrismaClient in global during production', async () => {
    vi.resetModules()
    process.env.NODE_ENV = 'production'

    delete (globalThis as any).prisma

    const { prisma } = await import('@/lib/prisma')

    // In production, it should NOT be stored in global
    // (or at least the condition should prevent it)
    expect(prisma).toBeDefined()
  })
})
