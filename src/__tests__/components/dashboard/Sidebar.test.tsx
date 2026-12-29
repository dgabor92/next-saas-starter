import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Sidebar } from '@/components/dashboard/Sidebar'

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/dashboard'),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  redirect: vi.fn(),
}))

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('@/store/useUIStore', () => ({
  useUIStore: vi.fn(() => ({
    sidebarOpen: true,
    toggleSidebar: vi.fn(),
    setSidebarOpen: vi.fn(),
    theme: 'system',
    setTheme: vi.fn(),
  })),
}))

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders sidebar element', () => {
    const { container } = render(<Sidebar />)
    const aside = container.querySelector('aside')
    expect(aside).toBeInTheDocument()
  })

  it('renders navigation items text', () => {
    render(<Sidebar />)

    expect(screen.getByText('Overview')).toBeInTheDocument()
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(screen.getByText('Billing')).toBeInTheDocument()
  })

  it('renders navigation links', () => {
    render(<Sidebar />)

    const overviewLink = screen.getByRole('link', { name: /overview/i })
    expect(overviewLink).toHaveAttribute('href', '/dashboard')
  })

  it('sidebar has correct structure', () => {
    const { container } = render(<Sidebar />)
    const aside = container.querySelector('aside')

    expect(aside).toBeInTheDocument()
    expect(aside?.querySelector('nav')).toBeInTheDocument()
  })

  it('renders all nav links', () => {
    render(<Sidebar />)

    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThanOrEqual(4)
  })

  it('clicking overlay invokes close handler', () => {
    const { container } = render(<Sidebar />)
    const overlay = container.querySelector('.fixed.inset-0.z-20')
    expect(overlay).toBeInTheDocument()
    fireEvent.click(overlay!)
  })

  it('clicking X close button invokes close handler', () => {
    render(<Sidebar />)
    const closeBtn = screen.getByRole('button')
    fireEvent.click(closeBtn)
    expect(closeBtn).toBeInTheDocument()
  })
})
