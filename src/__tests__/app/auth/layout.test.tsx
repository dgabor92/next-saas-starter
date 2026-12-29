import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('lucide-react', () => ({
  Zap: () => <span data-testid="zap-icon">⚡</span>,
}))

import AuthLayout from '@/app/(auth)/layout'

describe('AuthLayout', () => {
  it('renders auth layout wrapper', () => {
    const { container } = render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    const wrapper = container.querySelector('[class*="flex"][class*="min-h-screen"]')
    expect(wrapper).toBeInTheDocument()
  })

  it('renders app logo link', () => {
    render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    const logoLink = screen.getByRole('link', { name: /saas app/i })
    expect(logoLink).toHaveAttribute('href', '/')
  })

  it('renders zap icon', () => {
    render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    expect(screen.getByTestId('zap-icon')).toBeInTheDocument()
  })

  it('renders app name', () => {
    render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    expect(screen.getByText('SaaS App')).toBeInTheDocument()
  })

  it('renders children inside auth card', () => {
    render(
      <AuthLayout>
        <div data-testid="auth-child">Auth Form Content</div>
      </AuthLayout>
    )

    expect(screen.getByTestId('auth-child')).toBeInTheDocument()
  })

  it('renders auth card with border', () => {
    const { container } = render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    const card = container.querySelector('[class*="border"][class*="rounded"]')
    expect(card).toBeInTheDocument()
  })

  it('renders centered layout', () => {
    const { container } = render(
      <AuthLayout>
        <div>Auth Content</div>
      </AuthLayout>
    )

    const centerDiv = container.querySelector('[class*="items-center"][class*="justify-center"]')
    expect(centerDiv).toBeInTheDocument()
  })
})
