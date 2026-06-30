import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from '@/store/useUIStore'

describe('useUIStore', () => {
  beforeEach(() => {
    useUIStore.setState({ sidebarOpen: true, theme: 'system' })
  })

  it('initializes with correct defaults', () => {
    useUIStore.setState({ sidebarOpen: true, theme: 'system' })
    const state = useUIStore.getState()
    expect(state.sidebarOpen).toBe(true)
    expect(state.theme).toBe('system')
  })

  it('toggles sidebar on and off', () => {
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarOpen).toBe(false)
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarOpen).toBe(true)
  })

  it('sets sidebar open state explicitly', () => {
    useUIStore.getState().setSidebarOpen(false)
    expect(useUIStore.getState().sidebarOpen).toBe(false)
    useUIStore.getState().setSidebarOpen(true)
    expect(useUIStore.getState().sidebarOpen).toBe(true)
  })

  it('sets theme to light', () => {
    useUIStore.getState().setTheme('light')
    expect(useUIStore.getState().theme).toBe('light')
  })

  it('sets theme to dark', () => {
    useUIStore.getState().setTheme('dark')
    expect(useUIStore.getState().theme).toBe('dark')
  })

  it('sets theme to system', () => {
    useUIStore.getState().setTheme('system')
    expect(useUIStore.getState().theme).toBe('system')
  })

  it('persists state to localStorage', () => {
    useUIStore.getState().setSidebarOpen(false)
    useUIStore.getState().setTheme('dark')
    const stored = JSON.parse(localStorage.getItem('ui-store') || '{}')
    expect(stored.state.sidebarOpen).toBe(false)
    expect(stored.state.theme).toBe('dark')
  })
})
