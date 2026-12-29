import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('lucide-react', () => ({
  CheckCircle: () => <div>✓</div>,
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, ...props }: ComponentProps<'button'>) => (
    <button {...props} onClick={onClick}>{children}</button>
  ),
}))

vi.mock('@/components/ui/badge', () => ({
  Badge: ({ children }: ComponentProps<'div'>) => <div>{children}</div>,
}))

vi.mock('@/components/ui/card', () => ({
  Card: ({ children }: ComponentProps<'div'>) => <div>{children}</div>,
  CardHeader: ({ children }: ComponentProps<'div'>) => <div>{children}</div>,
  CardTitle: ({ children }: ComponentProps<'h3'>) => <h3>{children}</h3>,
  CardDescription: ({ children }: ComponentProps<'p'>) => <p>{children}</p>,
  CardContent: ({ children }: ComponentProps<'div'>) => <div>{children}</div>,
  CardFooter: ({ children }: ComponentProps<'div'>) => <div>{children}</div>,
}))

vi.mock('@/components/ui/input', () => ({
  Input: (props: ComponentProps<'input'>) => <input {...props} />,
}))

vi.mock('@/components/ui/label', () => ({
  Label: ({ children, htmlFor }: ComponentProps<'label'>) => <label htmlFor={htmlFor}>{children}</label>,
}))

vi.mock('@/components/ui/separator', () => ({
  Separator: () => <hr />,
}))

import PricingPage from '@/app/(marketing)/pricing/page'
import SettingsPage from '@/app/(dashboard)/dashboard/settings/page'
import ErrorPage from '@/app/error'

describe('Pricing Page', () => {
  it('renders pricing plans', () => {
    render(<PricingPage />)

    expect(screen.getByText('Free')).toBeInTheDocument()
    expect(screen.getByText('Pro')).toBeInTheDocument()
    expect(screen.getByText('Enterprise')).toBeInTheDocument()
  })

  it('renders pricing page with plans and prices', () => {
    render(<PricingPage />)

    expect(screen.getByText('$0')).toBeInTheDocument()
    expect(screen.getByText('$29')).toBeInTheDocument()
    expect(screen.getByText('Custom')).toBeInTheDocument()
  })

  it('renders CTA buttons', () => {
    render(<PricingPage />)

    const buttons = screen.getAllByRole('link')
    expect(buttons.length).toBeGreaterThan(0)
  })
})

describe('Settings Page', () => {
  it('renders settings heading', () => {
    render(<SettingsPage />)

    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('renders profile and billing sections', () => {
    render(<SettingsPage />)

    expect(screen.getByText('Profile')).toBeInTheDocument()
    expect(screen.getByText('Billing')).toBeInTheDocument()
  })

  it('renders form inputs', () => {
    render(<SettingsPage />)

    const inputs = screen.getAllByRole('textbox')
    expect(inputs.length).toBeGreaterThan(0)
  })

  it('renders plan information', () => {
    render(<SettingsPage />)

    expect(screen.getByText('Pro Plan')).toBeInTheDocument()
  })
})

describe('Error Page', () => {
  let consoleSpy: MockInstance<typeof console.error>

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleSpy.mockRestore()
  })

  it('renders error status code', () => {
    const mockReset = vi.fn()
    const err = Object.assign(new globalThis.Error('test'), {})
    render(<ErrorPage error={err} reset={mockReset} />)

    expect(screen.getByText('500')).toBeInTheDocument()
  })

  it('renders error heading', () => {
    const mockReset = vi.fn()
    const err = Object.assign(new globalThis.Error('test'), {})
    render(<ErrorPage error={err} reset={mockReset} />)

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('calls reset when Try again button clicked', async () => {
    const mockReset = vi.fn()
    const user = userEvent.setup()
    const err = Object.assign(new globalThis.Error('test'), {})
    render(<ErrorPage error={err} reset={mockReset} />)

    const tryAgainButton = screen.getByRole('button', { name: /try again/i })
    await user.click(tryAgainButton)

    expect(mockReset).toHaveBeenCalled()
  })

  it('renders home link', () => {
    const mockReset = vi.fn()
    const err = Object.assign(new globalThis.Error('test'), {})
    render(<ErrorPage error={err} reset={mockReset} />)

    const homeLink = screen.getByRole('link', { name: /go home/i })
    expect(homeLink).toHaveAttribute('href', '/')
  })
})
