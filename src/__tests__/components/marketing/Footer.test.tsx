import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { Footer } from '@/components/marketing/Footer'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('lucide-react', () => ({
  Zap: () => <div data-testid="zap-icon">⚡</div>,
}))

describe('Footer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_APP_NAME = 'SaaS App'
  })

  it('renders footer element', () => {
    const { container } = render(<Footer />)
    const footer = container.querySelector('footer')

    expect(footer).toBeInTheDocument()
  })

  it('renders app name in logo', () => {
    render(<Footer />)

    expect(screen.getByText('SaaS App')).toBeInTheDocument()
  })

  it('renders Zap icon', () => {
    render(<Footer />)

    expect(screen.getByTestId('zap-icon')).toBeInTheDocument()
  })

  it('renders footer description', () => {
    render(<Footer />)

    expect(screen.getByText(/modern SaaS starter kit/i)).toBeInTheDocument()
  })

  it('renders Product category links', () => {
    render(<Footer />)

    expect(screen.getByText('Product')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /features/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /pricing/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /changelog/i })).toBeInTheDocument()
  })

  it('renders Company category links', () => {
    render(<Footer />)

    expect(screen.getByText('Company')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /blog/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /careers/i })).toBeInTheDocument()
  })

  it('renders Legal category links', () => {
    render(<Footer />)

    expect(screen.getByText('Legal')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /privacy/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /terms/i })).toBeInTheDocument()
  })

  it('logo links to home', () => {
    render(<Footer />)

    const logoLink = screen.getAllByRole('link')[0]
    expect(logoLink).toHaveAttribute('href', '/')
  })

  it('features link points to correct href', () => {
    render(<Footer />)

    const featuresLink = screen.getByRole('link', { name: /features/i })
    expect(featuresLink).toHaveAttribute('href', '/#features')
  })

  it('pricing link points to pricing page', () => {
    render(<Footer />)

    const pricingLink = screen.getByRole('link', { name: /pricing/i })
    expect(pricingLink).toHaveAttribute('href', '/pricing')
  })

  it('renders copyright year with current year', () => {
    render(<Footer />)

    const currentYear = new Date().getFullYear()
    expect(screen.getByText(new RegExp(`${currentYear}.*All rights reserved`))).toBeInTheDocument()
  })

  it('renders footer with correct structure', () => {
    const { container } = render(<Footer />)

    const footer = container.querySelector('footer')
    const grid = footer?.querySelector('[class*="grid"]')

    expect(footer).toBeInTheDocument()
    expect(grid).toBeInTheDocument()
  })

  it('uses default app name when env var not set', () => {
    delete process.env.NEXT_PUBLIC_APP_NAME
    render(<Footer />)

    expect(screen.getByText('SaaS App')).toBeInTheDocument()
  })
})
