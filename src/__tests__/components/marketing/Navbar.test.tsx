import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Navbar } from '@/components/marketing/Navbar'

vi.mock('next/link', () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}))

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_APP_NAME = 'SaaS App'
  })

  it('renders logo with app name', () => {
    render(<Navbar />)

    expect(screen.getByText('SaaS App')).toBeInTheDocument()
  })

  it('renders navigation links', () => {
    render(<Navbar />)

    expect(screen.getByRole('link', { name: /features/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /pricing/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /docs/i })).toBeInTheDocument()
  })

  it('renders authentication buttons', () => {
    render(<Navbar />)

    expect(screen.getByRole('link', { name: /log in/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument()
  })

  it('log in button links to /login', () => {
    render(<Navbar />)

    const loginLink = screen.getByRole('link', { name: /log in/i })
    expect(loginLink).toHaveAttribute('href', '/login')
  })

  it('get started button links to /register', () => {
    render(<Navbar />)

    const registerLink = screen.getByRole('link', { name: /get started/i })
    expect(registerLink).toHaveAttribute('href', '/register')
  })

  it('logo links to home page', () => {
    render(<Navbar />)

    const homeLink = screen.getByRole('link', { name: /saas app/i })
    expect(homeLink).toHaveAttribute('href', '/')
  })

  it('renders mobile menu toggle button', () => {
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    expect(menuButton).toBeInTheDocument()
  })

  it('mobile menu toggle is clickable', async () => {
    const user = userEvent.setup()
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    await user.click(menuButton)

    expect(menuButton).toBeInTheDocument()
  })

  it('features link points to correct href', () => {
    render(<Navbar />)

    const featuresLink = screen.getByRole('link', { name: /features/i })
    expect(featuresLink).toHaveAttribute('href', '/#features')
  })

  it('pricing link points to /pricing', () => {
    render(<Navbar />)

    const pricingLink = screen.getByRole('link', { name: /pricing/i })
    expect(pricingLink).toHaveAttribute('href', '/pricing')
  })
})
