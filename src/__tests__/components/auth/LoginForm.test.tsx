import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginForm } from '@/components/auth/LoginForm'

vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
}))

import { signIn } from 'next-auth/react'

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders email input and submit button', () => {
    render(<LoginForm />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send sign-in link/i })).toBeInTheDocument()
  })

  it('validates email on submit', async () => {
    const user = userEvent.setup()
    render(<LoginForm />)

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument()
    })
  })

  it('calls signIn with valid email', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: null, status: 200, ok: true, url: '/dashboard' })

    const user = userEvent.setup()
    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('resend', {
        email: 'user@example.com',
        redirect: false,
        callbackUrl: '/dashboard',
      })
    })
  })

  it('shows success message on successful sign-in', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: null, status: 200, ok: true, url: '/dashboard' })

    const user = userEvent.setup()
    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })
  })

  it('shows error message on failed sign-in', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'SignInError', status: 401, ok: false, url: null })

    const user = userEvent.setup()
    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/failed to send sign-in link/i)).toBeInTheDocument()
    })
  })

  it('tells the user to wait when rate limited', async () => {
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'RateLimit', status: 429 } as never)

    const user = userEvent.setup()
    render(<LoginForm />)

    await user.type(screen.getByLabelText(/email/i), 'user@example.com')
    await user.click(screen.getByRole('button', { name: /send sign-in link/i }))

    await waitFor(() => {
      expect(screen.getByText(/too many attempts/i)).toBeInTheDocument()
    })
  })

  it('calls signIn with github when GitHub button clicked', async () => {
    vi.mocked(signIn).mockResolvedValue({ error: null, status: 200, ok: true, url: '/dashboard' } as any)
    const user = userEvent.setup()
    render(<LoginForm />)

    const githubBtn = screen.getByRole('button', { name: /github/i })
    await user.click(githubBtn)

    expect(signIn).toHaveBeenCalledWith('github', { callbackUrl: '/dashboard' })
  })

  it('disables submit button while submitting', async () => {
    vi.mocked(signIn).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve({ error: null, status: 200, ok: true, url: '/dashboard' }), 100))
    )

    const user = userEvent.setup()
    render(<LoginForm />)

    const emailInput = screen.getByLabelText(/email/i)
    await user.type(emailInput, 'user@example.com')

    const submitButton = screen.getByRole('button', { name: /send sign-in link/i })
    await user.click(submitButton)

    expect(submitButton).toBeDisabled()
  })
})
