import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findMany: vi.fn() },
    subscription: { findMany: vi.fn() },
  },
}))

vi.mock('lucide-react', () => ({
  Users: () => <div data-testid="users-icon">👥</div>,
  DollarSign: () => <div data-testid="dollar-icon">💰</div>,
  TrendingUp: () => <div data-testid="trending-up-icon">📈</div>,
  TrendingDown: () => <div data-testid="trending-down-icon">📉</div>,
}))

vi.mock('@/components/ui/card', () => ({
  Card: ({ children, className }: any) => (
    <div data-slot="card" className={className}>
      {children}
    </div>
  ),
  CardHeader: ({ children, className }: any) => (
    <div data-slot="card-header" className={className}>
      {children}
    </div>
  ),
  CardTitle: ({ children, className }: any) => (
    <div data-slot="card-title" className={className}>
      {children}
    </div>
  ),
  CardContent: ({ children, className }: any) => (
    <div data-slot="card-content" className={className}>
      {children}
    </div>
  ),
}))

vi.mock('@/components/ui/table', () => ({
  Table: ({ children }: any) => <table data-slot="table">{children}</table>,
  TableHeader: ({ children }: any) => <thead data-slot="table-header">{children}</thead>,
  TableBody: ({ children }: any) => <tbody data-slot="table-body">{children}</tbody>,
  TableHead: ({ children }: any) => <th data-slot="table-head">{children}</th>,
  TableRow: ({ children }: any) => <tr data-slot="table-row">{children}</tr>,
  TableCell: ({ children }: any) => <td data-slot="table-cell">{children}</td>,
}))

vi.mock('@/components/ui/badge', () => ({
  Badge: ({ children, variant }: any) => (
    <div data-slot="badge" data-variant={variant}>
      {children}
    </div>
  ),
}))

vi.mock('@/components/ui/avatar', () => ({
  Avatar: ({ children }: any) => <div data-slot="avatar">{children}</div>,
  AvatarFallback: ({ children }: any) => (
    <div data-slot="avatar-fallback">{children}</div>
  ),
}))

import DashboardPage from '@/app/(dashboard)/dashboard/page'

describe('Dashboard Page', () => {
  it('renders the page heading', () => {
    render(<DashboardPage />)

    expect(screen.getByText('Overview')).toBeInTheDocument()
  })

  it('renders dashboard page structure', () => {
    const { container } = render(<DashboardPage />)

    const cards = container.querySelectorAll('[data-slot="card"]')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('renders stats cards', () => {
    render(<DashboardPage />)

    expect(screen.getByText('Total Users')).toBeInTheDocument()
    expect(screen.getByText('Monthly Revenue')).toBeInTheDocument()
    expect(screen.getByText('Active Subscriptions')).toBeInTheDocument()
  })

  it('renders stat values', () => {
    render(<DashboardPage />)

    expect(screen.getByText('4,231')).toBeInTheDocument()
    expect(screen.getByText('$18,420')).toBeInTheDocument()
  })

  it('renders percent change indicators', () => {
    render(<DashboardPage />)

    expect(screen.getByText('+12%')).toBeInTheDocument()
    expect(screen.getByText('+8.1%')).toBeInTheDocument()
  })

  it('renders table with recent activity', () => {
    const { container } = render(<DashboardPage />)

    const table = container.querySelector('[data-slot="table"]')
    expect(table).toBeInTheDocument()
  })

  it('renders user activity entries', () => {
    render(<DashboardPage />)

    expect(screen.getByText('Alice Martin')).toBeInTheDocument()
    expect(screen.getByText('Bob Chen')).toBeInTheDocument()
    expect(screen.getByText('alice@example.com')).toBeInTheDocument()
  })

  it('renders action badges', () => {
    const { container } = render(<DashboardPage />)

    const badges = container.querySelectorAll('[data-slot="badge"]')
    expect(badges.length).toBeGreaterThan(0)
  })

  it('renders user avatars in table', () => {
    const { container } = render(<DashboardPage />)

    const avatars = container.querySelectorAll('[data-slot="avatar"]')
    expect(avatars.length).toBeGreaterThan(0)
  })
})
