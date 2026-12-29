import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('lucide-react', () => ({
  ArrowRight: () => <span data-testid="arrow-icon">→</span>,
  CheckCircle: () => <span data-testid="check-icon">✓</span>,
  Zap: () => <span data-testid="zap-icon">⚡</span>,
  Shield: () => <span data-testid="shield-icon">🛡️</span>,
  BarChart3: () => <span data-testid="chart-icon">📊</span>,
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: ComponentProps<'button'>) => <button {...props}>{children}</button>,
}))

vi.mock('@/components/ui/badge', () => ({
  Badge: ({ children, variant }: ComponentProps<'div'> & { variant?: string }) => (
    <div data-slot="badge" data-variant={variant}>
      {children}
    </div>
  ),
}))

vi.mock('@/components/ui/card', () => ({
  Card: ({ children }: ComponentProps<'div'>) => <div data-slot="card">{children}</div>,
  CardHeader: ({ children }: ComponentProps<'div'>) => <div data-slot="card-header">{children}</div>,
  CardTitle: ({ children }: ComponentProps<'div'>) => <div data-slot="card-title">{children}</div>,
  CardDescription: ({ children }: ComponentProps<'div'>) => <div data-slot="card-description">{children}</div>,
}))

import LandingPage from '@/app/(marketing)/page'

describe('Marketing Landing Page', () => {
  it('renders the page heading', () => {
    render(<LandingPage />)

    expect(screen.getByText(/Ship your SaaS/i)).toBeInTheDocument()
  })

  it('renders the tagline', () => {
    render(<LandingPage />)

    expect(screen.getByText(/10x faster/i)).toBeInTheDocument()
  })

  it('renders the hero description', () => {
    render(<LandingPage />)

    expect(screen.getByText(/Everything you need/i)).toBeInTheDocument()
    expect(screen.getByText(/auth, billing, database/i)).toBeInTheDocument()
  })

  it('renders feature section', () => {
    render(<LandingPage />)

    expect(screen.getByText('Lightning Fast')).toBeInTheDocument()
    expect(screen.getByText('Secure by Default')).toBeInTheDocument()
    expect(screen.getByText('Analytics Ready')).toBeInTheDocument()
  })

  it('renders feature descriptions', () => {
    render(<LandingPage />)

    expect(screen.getByText(/Next.js 15/i)).toBeInTheDocument()
    expect(screen.getByText(/NextAuth v5/i)).toBeInTheDocument()
    expect(screen.getByText(/Sentry integration/i)).toBeInTheDocument()
  })

  it('renders CTA buttons', () => {
    render(<LandingPage />)

    expect(screen.getByText(/Get started for free/i)).toBeInTheDocument()
    expect(screen.getByText(/View pricing/i)).toBeInTheDocument()
  })

  it('renders "Get started" button link', () => {
    render(<LandingPage />)

    const getStartedLink = screen.getAllByRole('link').find(link =>
      link.textContent?.includes('Get started')
    )

    expect(getStartedLink).toHaveAttribute('href', '/register')
  })

  it('renders "View pricing" button link', () => {
    render(<LandingPage />)

    const pricingLink = screen.getAllByRole('link').find(link =>
      link.textContent?.includes('View pricing')
    )

    expect(pricingLink).toHaveAttribute('href', '/pricing')
  })

  it('renders open-source badge', () => {
    render(<LandingPage />)

    expect(screen.getByText(/Open-source SaaS starter/i)).toBeInTheDocument()
  })

  it('renders main navigation links', () => {
    render(<LandingPage />)

    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThanOrEqual(4)
  })
})
