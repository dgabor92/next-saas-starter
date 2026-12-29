import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterForm } from '@/components/auth/RegisterForm'

vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
}))

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
}))

import { signIn } from 'next-auth/react'

describe('RegisterForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  it('renders name and email inputs', () => {
    render(<RegisterForm />)

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
  })

  it('renders create account button', () => {
    render(<RegisterForm />)

    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })

  it('renders github sign-up button', () => {
    render(<RegisterForm />)

    expect(screen.getByRole('button', { name: /continue with github/i })).toBeInTheDocument()
  })

  it('validates name length requirement', async () => {
    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    await user.type(nameInput, 'J')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/at least 2 characters/i)).toBeInTheDocument()
    })
  })


  it('submits form with valid data', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }))
    vi.mocked(signIn).mockResolvedValueOnce({ error: undefined, code: undefined, status: 200, ok: true, url: '/dashboard' })

    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email/i)

    await user.type(nameInput, 'John Doe')
    await user.type(emailInput, 'john@example.com')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'John Doe', email: 'john@example.com' }),
      })
    })
  })

  it('shows success message after successful registration', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }))
    vi.mocked(signIn).mockResolvedValueOnce({ error: undefined, code: undefined, status: 200, ok: true, url: '/dashboard' })

    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email/i)

    await user.type(nameInput, 'Jane Smith')
    await user.type(emailInput, 'jane@example.com')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/check your email for a sign-in link/i)).toBeInTheDocument()
    })
  })

  it('shows error when API registration fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'Email already exists' }), { status: 400 })
    )

    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email/i)

    await user.type(nameInput, 'John Doe')
    await user.type(emailInput, 'john@example.com')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/email already exists/i)).toBeInTheDocument()
    })
  })

  it('shows error when signIn fails', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }))
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'SignInError', code: undefined, status: 401, ok: false, url: null })

    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email/i)

    await user.type(nameInput, 'John Doe')
    await user.type(emailInput, 'john@example.com')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/failed to send sign-in link/i)).toBeInTheDocument()
    })
  })

  it('tells the user to wait when the sign-in link is rate limited', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }))
    vi.mocked(signIn).mockResolvedValueOnce({ error: 'RateLimit', code: undefined, status: 429, ok: false, url: null })

    const user = userEvent.setup()
    render(<RegisterForm />)

    await user.type(screen.getByLabelText(/full name/i), 'John Doe')
    await user.type(screen.getByLabelText(/email/i), 'john@example.com')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await waitFor(() => {
      expect(screen.getByText(/too many sign-in requests/i)).toBeInTheDocument()
    })
  })

  it('disables submit button while submitting', async () => {
    vi.mocked(fetch).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve(new Response(JSON.stringify({}), { status: 200 })), 100))
    )
    vi.mocked(signIn).mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve({ error: undefined, code: undefined, status: 200, ok: true, url: '/dashboard' }), 100))
    )

    const user = userEvent.setup()
    render(<RegisterForm />)

    const nameInput = screen.getByLabelText(/full name/i)
    const emailInput = screen.getByLabelText(/email/i)

    await user.type(nameInput, 'John Doe')
    await user.type(emailInput, 'john@example.com')

    const submitButton = screen.getByRole('button', { name: /create account/i })
    await user.click(submitButton)

    expect(submitButton).toBeDisabled()
  })

  it('github sign-up calls signIn with github provider', async () => {
    const user = userEvent.setup()
    render(<RegisterForm />)

    const githubButton = screen.getByRole('button', { name: /continue with github/i })
    await user.click(githubButton)

    expect(signIn).toHaveBeenCalledWith('github', { callbackUrl: '/dashboard' })
  })

  it('renders sign in link for existing users', () => {
    render(<RegisterForm />)

    expect(screen.getByText(/already have an account/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()
  })

  it('sign in link points to login page', () => {
    render(<RegisterForm />)

    const signInLink = screen.getByRole('link', { name: /sign in/i })
    expect(signInLink).toHaveAttribute('href', '/login')
  })
})
