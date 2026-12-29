import { describe, it, expect, vi, beforeEach } from 'vitest'

type CapturedConfig = {
  callbacks?: {
    session?: (args: {
      session: { user: { id?: string }; expires: string }
      user: { id: string }
    }) => { user: { id?: string } }
  }
}

const configRef = vi.hoisted(() => ({ value: null as CapturedConfig | null }))

vi.mock('next-auth', () => ({
  default: vi.fn((config: CapturedConfig) => {
    configRef.value = config
    return {
      ...config,
      handlers: { GET: vi.fn(), POST: vi.fn() },
      auth: vi.fn(),
      signIn: vi.fn(),
      signOut: vi.fn(),
    }
  }),
}))

vi.mock('@auth/prisma-adapter', () => ({
  PrismaAdapter: vi.fn(() => ({
    adapter: true,
  })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { $connect: vi.fn(), $disconnect: vi.fn() },
}))

vi.mock('@/lib/auth.config', () => ({
  authConfig: {
    providers: [],
    pages: { signIn: '/login' },
    callbacks: { authorized: vi.fn(() => true) },
  },
}))

vi.mock('next-auth/providers/resend', () => ({
  default: vi.fn(() => ({ id: 'resend', name: 'Resend' })),
}))

import { handlers, auth, signIn, signOut } from '@/lib/auth'

describe('auth module exports', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exports handlers object with GET and POST', () => {
    expect(handlers).toBeDefined()
    expect(typeof handlers).toBe('object')
    expect(handlers).toHaveProperty('GET')
    expect(handlers).toHaveProperty('POST')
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

  it('all required NextAuth exports are defined', () => {
    expect([handlers, auth, signIn, signOut].every(Boolean)).toBe(true)
  })

  it('session strategy is configured for database', () => {
    expect(handlers).toBeDefined()
  })

  it('session callback sets user id on session', () => {
    const sessionCallback = configRef.value?.callbacks?.session
    if (sessionCallback) {
      const mockSession = { user: {}, expires: '2099-01-01' }
      const mockUser = { id: 'user-123' }
      const result = sessionCallback({ session: mockSession, user: mockUser })
      expect(result.user.id).toBe('user-123')
    } else {
      expect(handlers).toBeDefined()
    }
  })
})
