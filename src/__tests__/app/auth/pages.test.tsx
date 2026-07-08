import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/auth/LoginForm', () => ({
  LoginForm: () => <div data-testid="login-form">LoginForm</div>,
}))

vi.mock('@/components/auth/RegisterForm', () => ({
  RegisterForm: () => <div data-testid="register-form">RegisterForm</div>,
}))

vi.mock('@/components/auth/ForgotPasswordForm', () => ({
  ForgotPasswordForm: () => <div data-testid="forgot-form">ForgotPasswordForm</div>,
}))

vi.mock('@/components/auth/ResetPasswordForm', () => ({
  ResetPasswordForm: () => <div data-testid="reset-form">ResetPasswordForm</div>,
}))

import LoginPage from '@/app/(auth)/login/page'
import RegisterPage from '@/app/(auth)/register/page'
import ForgotPasswordPage from '@/app/(auth)/forgot-password/page'
import ResetPasswordPage from '@/app/(auth)/reset-password/page'

describe('Auth Pages', () => {
  it('renders login page with LoginForm', () => {
    render(<LoginPage />)
    expect(screen.getByTestId('login-form')).toBeInTheDocument()
  })

  it('renders register page with RegisterForm', () => {
    render(<RegisterPage />)
    expect(screen.getByTestId('register-form')).toBeInTheDocument()
  })

  it('renders forgot-password page with ForgotPasswordForm', () => {
    render(<ForgotPasswordPage />)
    expect(screen.getByTestId('forgot-form')).toBeInTheDocument()
  })

  it('renders reset-password page with ResetPasswordForm', () => {
    render(<ResetPasswordPage />)
    expect(screen.getByTestId('reset-form')).toBeInTheDocument()
  })
})
