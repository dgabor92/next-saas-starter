import { describe, it, expect } from 'vitest'
import { authConfig } from '@/lib/auth.config'

describe('authConfig', () => {
  it('has signIn page set to /login', () => {
    expect(authConfig.pages?.signIn).toBe('/login')
  })

  it('has providers configured', () => {
    expect(authConfig.providers).toBeDefined()
    expect(authConfig.providers.length).toBeGreaterThan(0)
  })

  it('has callbacks defined', () => {
    expect(authConfig.callbacks).toBeDefined()
  })

  describe('authorized callback', () => {
    const authorized = authConfig.callbacks?.authorized

    const createMockRequest = (pathname: string) => ({
      nextUrl: new URL(`http://localhost:3000${pathname}`),
    })

    it('allows public routes when not logged in', () => {
      if (!authorized) throw new Error('authorized callback not defined')

      const result = authorized({
        auth: null,
        request: createMockRequest('/') as any,
      })

      expect(result).toBe(true)
    })

    it('allows marketing pages when not logged in', () => {
      if (!authorized) throw new Error('authorized callback not defined')

      const result = authorized({
        auth: null,
        request: createMockRequest('/pricing') as any,
      })

      expect(result).toBe(true)
    })

    it('redirects to login for protected dashboard route when not logged in', () => {
      if (!authorized) throw new Error('authorized callback not defined')

      const result = authorized({
        auth: null,
        request: createMockRequest('/dashboard') as any,
      })

      expect(result).toBeInstanceOf(Response)
      if (result instanceof Response) {
        expect([302, 307]).toContain(result.status)
        expect(result.headers.get('location')).toContain('/login')
      }
    })

    it('redirects to login for protected onboarding route when not logged in', () => {
      if (!authorized) throw new Error('authorized callback not defined')

      const result = authorized({
        auth: null,
        request: createMockRequest('/onboarding') as any,
      })

      expect(result).toBeInstanceOf(Response)
    })

    it('allows access to protected routes when logged in', () => {
      if (!authorized) throw new Error('authorized callback not defined')

      const result = authorized({
        auth: { user: { id: '1', email: 'user@example.com', name: 'User' } },
        request: createMockRequest('/dashboard') as any,
      })

      expect(result).toBe(true)
    })
  })
})
