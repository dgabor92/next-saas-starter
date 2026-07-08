import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('@/components/marketing/Navbar', () => ({
  Navbar: () => <nav data-testid="navbar">Navbar</nav>,
}))

vi.mock('@/components/marketing/Footer', () => ({
  Footer: () => <footer data-testid="footer">Footer</footer>,
}))

import MarketingLayout from '@/app/(marketing)/layout'

describe('MarketingLayout', () => {
  it('renders layout wrapper', () => {
    const { container } = render(
      <MarketingLayout>
        <div>Content</div>
      </MarketingLayout>
    )

    const wrapper = container.querySelector('[class*="flex"][class*="min-h-screen"]')
    expect(wrapper).toBeInTheDocument()
  })

  it('renders Navbar', () => {
    render(
      <MarketingLayout>
        <div>Content</div>
      </MarketingLayout>
    )

    expect(screen.getByTestId('navbar')).toBeInTheDocument()
  })

  it('renders Footer', () => {
    render(
      <MarketingLayout>
        <div>Content</div>
      </MarketingLayout>
    )

    expect(screen.getByTestId('footer')).toBeInTheDocument()
  })

  it('renders children as main content', () => {
    render(
      <MarketingLayout>
        <main data-testid="main-content">Main Content</main>
      </MarketingLayout>
    )

    expect(screen.getByTestId('main-content')).toBeInTheDocument()
  })

  it('renders navbar before main content', () => {
    const { container } = render(
      <MarketingLayout>
        <div>Content</div>
      </MarketingLayout>
    )

    const navbar = container.querySelector('[data-testid="navbar"]')
    const mainContent = container.querySelector('main')

    const navbarPos = navbar ? container.innerHTML.indexOf(navbar.outerHTML) : -1
    const mainPos = mainContent ? container.innerHTML.indexOf(mainContent.outerHTML) : -1

    expect(navbarPos).toBeLessThan(mainPos)
  })

  it('renders footer after main content', () => {
    const { container } = render(
      <MarketingLayout>
        <div>Content</div>
      </MarketingLayout>
    )

    const mainContent = container.querySelector('main')
    const footer = container.querySelector('[data-testid="footer"]')

    const mainPos = mainContent ? container.innerHTML.indexOf(mainContent.outerHTML) : -1
    const footerPos = footer ? container.innerHTML.indexOf(footer.outerHTML) : -1

    expect(mainPos).toBeLessThan(footerPos)
  })
})
