import { describe, it, expect, beforeEach } from 'vitest'
import { useUserStore } from '@/store/useUserStore'

const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', image: null }

describe('useUserStore', () => {
  beforeEach(() => {
    useUserStore.getState().clear()
  })

  it('sets and clears user', () => {
    useUserStore.getState().setUser(mockUser)
    expect(useUserStore.getState().user).toEqual(mockUser)
    useUserStore.getState().clear()
    expect(useUserStore.getState().user).toBeNull()
  })

  it('sets subscription', () => {
    const sub = { plan: 'pro' as const, status: 'active' as const, currentPeriodEnd: null }
    useUserStore.getState().setSubscription(sub)
    expect(useUserStore.getState().subscription?.plan).toBe('pro')
  })
})
