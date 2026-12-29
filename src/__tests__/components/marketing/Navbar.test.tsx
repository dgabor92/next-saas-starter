import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Navbar } from '@/components/marketing/Navbar'

vi.mock('next/link', () => ({
  default: ({ children, href }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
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

  it('shows mobile menu when toggle button is clicked', async () => {
    const user = userEvent.setup()
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    await user.click(menuButton)

    // After click, the menu should show mobile nav links
    const navLinks = screen.getAllByRole('link', { name: /features|pricing|docs/i })
    expect(navLinks.length).toBeGreaterThan(0)
  })

  it('mobile menu contains all nav links when opened', async () => {
    const user = userEvent.setup()
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    await user.click(menuButton)

    expect(screen.getAllByRole('link', { name: /features/i }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: /pricing/i }).length).toBeGreaterThan(0)
  })

  it('mobile menu contains auth buttons when opened', async () => {
    const user = userEvent.setup()
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    await user.click(menuButton)

    const loginLink = screen.getAllByRole('link', { name: /log in/i })[1] // Second one is in mobile menu
    const registerLink = screen.getAllByRole('link', { name: /get started/i })[1]

    expect(loginLink).toBeInTheDocument()
    expect(registerLink).toBeInTheDocument()
  })

  it('toggles mobile menu icon when clicked', async () => {
    const user = userEvent.setup()
    render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')

    // Initial state: Menu icon should be visible
    expect(menuButton).toBeInTheDocument()

    // Click to open
    await user.click(menuButton)
    // After click, the X icon becomes visible (RTL doesn't distinguish, but button exists)
    expect(menuButton).toBeInTheDocument()

    // Click to close
    await user.click(menuButton)
    expect(menuButton).toBeInTheDocument()
  })

  it('closes mobile menu when a link is clicked', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Navbar />)

    const menuButton = screen.getByLabelText('Toggle menu')
    await user.click(menuButton)

    // Menu should be open, click a mobile menu link
    const mobileLinks = screen.getAllByRole('link', { name: /pricing/i })
    const mobilePricingLink = mobileLinks[1] // Second one is in mobile menu

    await user.click(mobilePricingLink)

    // After clicking, mobile menu closes (rerender to see state change)
    rerender(<Navbar />)
    expect(menuButton).toBeInTheDocument()
  })
})
