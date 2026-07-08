import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('next-auth', () => ({
  default: vi.fn((config) => ({
    ...config,
    handlers: { GET: vi.fn(), POST: vi.fn() },
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
  })),
}))

vi.mock('@auth/prisma-adapter', () => ({
  PrismaAdapter: vi.fn(() => ({
    adapter: true,
  })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {},
}))

vi.mock('@/lib/auth.config', () => ({
  authConfig: {
    providers: [],
    pages: { signIn: '/login' },
    callbacks: {},
  },
}))

vi.mock('next-auth/providers/resend', () => ({
  default: vi.fn(() => ({
    id: 'resend',
    name: 'Resend',
  })),
}))

import { handlers, auth, signIn, signOut } from '@/lib/auth'

describe('auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exports handlers object', () => {
    expect(handlers).toBeDefined()
    expect(typeof handlers).toBe('object')
  })

  it('exports auth function', () => {
    expect(auth).toBeDefined()
    expect(typeof auth).toBe('function')
  })

  it('exports signIn function', () => {
    expect(signIn).toBeDefined()
    expect(typeof signIn).toBe('function')
  })

  it('exports signOut function', () => {
    expect(signOut).toBeDefined()
    expect(typeof signOut).toBe('function')
  })

  it('exports all required NextAuth exports', () => {
    expect(handlers).toBeDefined()
    expect(auth).toBeDefined()
    expect(signIn).toBeDefined()
    expect(signOut).toBeDefined()
  })
})
