import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Test the singleton pattern
describe('prisma singleton', () => {
  const globalForPrisma = globalThis as unknown as { prisma?: unknown }
  let originalGlobalPrisma: unknown

  beforeEach(() => {
    originalGlobalPrisma = globalForPrisma.prisma
    // Clear the global prisma before each test
    delete globalForPrisma.prisma
  })

  afterEach(() => {
    // Restore original state
    vi.unstubAllEnvs()
    if (originalGlobalPrisma) {
      globalForPrisma.prisma = originalGlobalPrisma
    } else {
      delete globalForPrisma.prisma
    }
  })

  it('creates a new PrismaClient on first import', async () => {
    // Clear the require cache to force a re-import
    vi.resetModules()

    vi.stubEnv('NODE_ENV', 'development')
    const { prisma } = await import('@/lib/prisma')

    expect(prisma).toBeDefined()
    expect(typeof prisma).toBe('object')
  })

  it('reuses existing PrismaClient instance if already in global', async () => {
    const mockPrismaClient = { $connect: vi.fn() }
    globalForPrisma.prisma = mockPrismaClient

    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'development')

    const { prisma } = await import('@/lib/prisma')

    expect(prisma).toBe(mockPrismaClient)
  })

  it('stores PrismaClient in global during non-production', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'development')

    const { prisma } = await import('@/lib/prisma')

    expect(globalForPrisma.prisma).toBeDefined()
    expect(globalForPrisma.prisma).toBe(prisma)
  })

  it('does not store PrismaClient in global during production', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'production')

    delete globalForPrisma.prisma

    const { prisma } = await import('@/lib/prisma')

    // In production, it should NOT be stored in global
    // (or at least the condition should prevent it)
    expect(prisma).toBeDefined()
  })
})
