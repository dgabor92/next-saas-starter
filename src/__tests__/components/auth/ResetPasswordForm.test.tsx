import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

vi.mock('lucide-react', () => ({
  Info: () => <div data-testid="info-icon">ℹ️</div>,
}))


describe('ResetPasswordForm', () => {
  it('renders alert component', () => {
    const { container } = render(<ResetPasswordForm />)

    const alert = container.querySelector('[role="alert"]')
    expect(alert).toBeInTheDocument()
  })

  it('renders info icon', () => {
    render(<ResetPasswordForm />)

    expect(screen.getByTestId('info-icon')).toBeInTheDocument()
  })

  it('displays passwordless authentication message', () => {
    render(<ResetPasswordForm />)

    expect(screen.getByText(/passwordless sign-in/i)).toBeInTheDocument()
    expect(screen.getByText(/no password to reset/i)).toBeInTheDocument()
  })

  it('renders sign-in link', () => {
    render(<ResetPasswordForm />)

    const signInLink = screen.getByRole('link', { name: /request a sign-in link/i })
    expect(signInLink).toBeInTheDocument()
  })

  it('sign-in link points to login page', () => {
    render(<ResetPasswordForm />)

    const signInLink = screen.getByRole('link', { name: /request a sign-in link/i })
    expect(signInLink).toHaveAttribute('href', '/login')
  })

  it('displays full information text', () => {
    render(<ResetPasswordForm />)

    expect(screen.getByText(/from your email address/i)).toBeInTheDocument()
  })

  it('renders with proper structure', () => {
    const { container } = render(<ResetPasswordForm />)

    const wrapper = container.querySelector('[class*="space-y"]')
    expect(wrapper).toBeInTheDocument()
  })
})
