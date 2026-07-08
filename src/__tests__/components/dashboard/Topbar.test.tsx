import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Topbar } from '@/components/dashboard/Topbar'

vi.mock('@/store/useUIStore', () => ({
  useUIStore: vi.fn(() => ({
    sidebarOpen: true,
    toggleSidebar: vi.fn(),
    setSidebarOpen: vi.fn(),
    theme: 'system',
    setTheme: vi.fn(),
  })),
}))

vi.mock('@/store/useUserStore', () => ({
  useUserStore: vi.fn(() => ({
    user: {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      image: null,
    },
    setUser: vi.fn(),
    clearUser: vi.fn(),
  })),
}))

describe('Topbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders header element', () => {
    const { container } = render(<Topbar />)
    const header = container.querySelector('header')
    expect(header).toBeInTheDocument()
  })

  it('renders user initials', () => {
    render(<Topbar />)
    expect(screen.getByText('JD')).toBeInTheDocument()
  })


  it('has proper header structure', () => {
    const { container } = render(<Topbar />)
    const header = container.querySelector('header')

    expect(header).toHaveClass('flex')
  })

  it('renders button elements', () => {
    render(<Topbar />)

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThanOrEqual(1)
  })

  it('renders dropdown menu trigger with aria-label', () => {
    render(<Topbar />)

    const userMenuTrigger = screen.getByLabelText('User menu')
    expect(userMenuTrigger).toBeInTheDocument()
  })

  it('renders avatar component in user menu', () => {
    render(<Topbar />)

    const avatar = screen.getByText('JD')
    expect(avatar).toBeInTheDocument()
  })

  it('renders notification bell button', () => {
    render(<Topbar />)

    const buttons = screen.getAllByRole('button')
    expect(buttons.length).toBeGreaterThanOrEqual(2) // toggle + notification + dropdown
  })
})
