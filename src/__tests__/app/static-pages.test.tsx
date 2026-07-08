import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import NotFoundPage from '@/app/not-found'

describe('Static Pages', () => {
  it('renders not-found (404) page', () => {
    render(<NotFoundPage />)

    expect(screen.getByText(/not found/i)).toBeInTheDocument()
  })

  it('404 page has home link', () => {
    render(<NotFoundPage />)

    const link = screen.getByRole('link', { name: /home/i })
    expect(link).toHaveAttribute('href', '/')
  })
})
