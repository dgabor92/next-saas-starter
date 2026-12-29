import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
}))

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

import { signIn } from 'next-auth/react'

describe('ForgotPasswordForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders email input', () => {
    render(<ForgotPasswordForm />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('renders send link button', () => {
    render(<ForgotPasswordForm />)

    expect(screen.getByRole('button', { name: /send sign-in link/i })).toBeInTheDocument()
  })


  it('calls signIn with valid email', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: undefined, code: undefined, status: 200, ok: true, url: null })

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'test@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('resend', { email: 'test@example.com', redirect: false })
    })
  })

  it('shows success message after sending link', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: undefined, code: undefined, status: 200, ok: true, url: null })

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/if that email exists/i)).toBeInTheDocument()
      expect(screen.getByText(/check your inbox/i)).toBeInTheDocument()
    })
  })

  it('shows error when signIn fails', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'SignInError', code: undefined, status: 401, ok: false, url: null })

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/failed to send link/i)).toBeInTheDocument()
    })
  })

  it('tells the user to wait when rate limited', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'RateLimit', code: undefined, status: 429, ok: false, url: null })

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.click(screen.getByRole('button', { name: /send sign-in link/i }))

    await waitFor(() => {
      expect(screen.getByText(/too many attempts/i)).toBeInTheDocument()
    })
  })

  it('disables submit button while sending', async () => {
    vi.mocked(signIn).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve({ error: undefined, code: undefined, status: 200, ok: true, url: null }), 100))
    )

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    expect(submitButton).toBeDisabled()
  })

  it('shows button text "Sending..." while submitting', async () => {
    vi.mocked(signIn).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve({ error: undefined, code: undefined, status: 200, ok: true, url: null }), 100))
    )

    const user = userEvent.setup()
    render(<ForgotPasswordForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button')
    await user.click(submitButton)

    expect(screen.getByText(/sending/i)).toBeInTheDocument()
  })

  it('renders back to sign in link', () => {
    render(<ForgotPasswordForm />)

    expect(screen.getByRole('link', { name: /back to sign in/i })).toBeInTheDocument()
  })

  it('back to sign in link points to login page', () => {
    render(<ForgotPasswordForm />)

    const backLink = screen.getByRole('link', { name: /back to sign in/i })
    expect(backLink).toHaveAttribute('href', '/login')
  })
})
