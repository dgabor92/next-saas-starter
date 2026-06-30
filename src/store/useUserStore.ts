import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Plan = 'free' | 'pro' | 'enterprise'

interface Subscription {
  plan: Plan
  status: 'active' | 'inactive' | 'past_due' | 'canceled'
  currentPeriodEnd: Date | null
}

interface User {
  id: string
  name: string | null
  email: string
  image: string | null
}

// Only non-sensitive UI hint persisted -- user data comes from NextAuth session
interface PersistedState {
  plan: Plan | null
}

interface UserStore {
  user: User | null
  subscription: Subscription | null
  setUser: (user: User | null) => void
  setSubscription: (sub: Subscription | null) => void
  clear: () => void
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      subscription: null,
      setUser: (user) => set({ user }),
      setSubscription: (subscription) => set({ subscription }),
      clear: () => set({ user: null, subscription: null }),
    }),
    {
      name: 'user-store',
      // Only persist the subscription plan as a UI hint (e.g. to show correct nav before session loads).
      // PII (id, email, name, image) is never written to localStorage.
      partialize: (state): PersistedState => ({
        plan: state.subscription?.plan ?? null,
      }),
    },
  ),
)
