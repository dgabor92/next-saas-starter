import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

const mockRedirect = vi.fn()
const mockAuth = vi.fn()

vi.mock('next/navigation', () => ({
  redirect: mockRedirect,
}))

vi.mock('@/lib/auth', () => ({
  auth: mockAuth,
}))

vi.mock('@/components/dashboard/Sidebar', () => ({
  Sidebar: () => <div data-testid="sidebar">Sidebar</div>,
}))

vi.mock('@/components/dashboard/Topbar', () => ({
  Topbar: () => <div data-testid="topbar">Topbar</div>,
}))

describe('DashboardLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects to login if no session', async () => {
    mockAuth.mockResolvedValue(null)

    // Dynamically import to trigger the auth call
    const { default: DashboardLayout } = await import('@/app/(dashboard)/layout')

    try {
      await DashboardLayout({ children: <div /> })
    } catch (e) {
      // Expected: redirect throws an error or returns
    }

    expect(mockAuth).toHaveBeenCalled()
    expect(mockRedirect).toHaveBeenCalledWith('/login')
  })

  it('redirects if session exists but user is null', async () => {
    mockAuth.mockResolvedValue({ user: null })

    const { default: DashboardLayout } = await import('@/app/(dashboard)/layout')

    try {
      await DashboardLayout({ children: <div /> })
    } catch (e) {
      // Expected
    }

    expect(mockRedirect).toHaveBeenCalledWith('/login')
  })

  it('renders layout when session exists with user', async () => {
    mockAuth.mockResolvedValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com' },
    })

    const { default: DashboardLayout } = await import('@/app/(dashboard)/layout')

    const result = await DashboardLayout({
      children: <div data-testid="main-content">Main Content</div>,
    })

    const { container } = render(result)

    expect(screen.getByTestId('sidebar')).toBeInTheDocument()
    expect(screen.getByTestId('topbar')).toBeInTheDocument()
    expect(screen.getByTestId('main-content')).toBeInTheDocument()
  })

  it('renders flex container with correct structure', async () => {
    mockAuth.mockResolvedValue({
      user: { id: '1', name: 'Test User', email: 'test@example.com' },
    })

    const { default: DashboardLayout } = await import('@/app/(dashboard)/layout')

    const result = await DashboardLayout({
      children: <main role="main" />,
    })

    const { container } = render(result)

    const flexContainer = container.querySelector('[class*="flex"]')
    expect(flexContainer).toBeInTheDocument()
  })

  it('calls auth() function', async () => {
    mockAuth.mockResolvedValue({
      user: { id: '1', name: 'Test', email: 'test@example.com' },
    })

    const { default: DashboardLayout } = await import('@/app/(dashboard)/layout')

    await DashboardLayout({ children: <div /> })

    expect(mockAuth).toHaveBeenCalled()
  })
})
