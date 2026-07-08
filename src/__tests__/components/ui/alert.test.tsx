import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Alert, AlertTitle, AlertDescription, AlertAction } from '@/components/ui/alert'

describe('Alert', () => {
  it('renders alert with default variant', () => {
    const { container } = render(<Alert>Alert content</Alert>)
    const alert = container.querySelector('[data-slot="alert"]')

    expect(alert).toBeInTheDocument()
    expect(alert).toHaveAttribute('role', 'alert')
  })

  it('renders alert with destructive variant', () => {
    const { container } = render(<Alert variant="destructive">Destructive alert</Alert>)
    const alert = container.querySelector('[data-slot="alert"]')

    expect(alert).toBeInTheDocument()
  })

  it('renders alert with custom className', () => {
    const { container } = render(<Alert className="custom-class">Alert</Alert>)
    const alert = container.querySelector('[data-slot="alert"]')

    expect(alert).toHaveClass('custom-class')
  })
})

describe('AlertTitle', () => {
  it('renders alert title', () => {
    const { container } = render(<AlertTitle>Error</AlertTitle>)
    const title = container.querySelector('[data-slot="alert-title"]')

    expect(title).toBeInTheDocument()
    expect(screen.getByText('Error')).toBeInTheDocument()
  })

  it('renders alert title with custom className', () => {
    const { container } = render(<AlertTitle className="custom-title">Title</AlertTitle>)
    const title = container.querySelector('[data-slot="alert-title"]')

    expect(title).toHaveClass('custom-title')
  })
})

describe('AlertDescription', () => {
  it('renders alert description', () => {
    const { container } = render(<AlertDescription>Something went wrong</AlertDescription>)
    const description = container.querySelector('[data-slot="alert-description"]')

    expect(description).toBeInTheDocument()
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('renders alert description with custom className', () => {
    const { container } = render(<AlertDescription className="custom-desc">Description</AlertDescription>)
    const description = container.querySelector('[data-slot="alert-description"]')

    expect(description).toHaveClass('custom-desc')
  })
})

describe('AlertAction', () => {
  it('renders alert action', () => {
    const { container } = render(<AlertAction><button>Retry</button></AlertAction>)
    const action = container.querySelector('[data-slot="alert-action"]')

    expect(action).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })

  it('renders alert action with custom className', () => {
    const { container } = render(<AlertAction className="custom-action"><button>Undo</button></AlertAction>)
    const action = container.querySelector('[data-slot="alert-action"]')

    expect(action).toHaveClass('custom-action')
  })
})

describe('Alert composition', () => {
  it('renders complete alert with title, description and action', () => {
    const { container } = render(
      <Alert>
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>Failed to load data</AlertDescription>
        <AlertAction><button>Retry</button></AlertAction>
      </Alert>
    )

    const alert = container.querySelector('[data-slot="alert"]')
    const title = container.querySelector('[data-slot="alert-title"]')
    const description = container.querySelector('[data-slot="alert-description"]')
    const action = container.querySelector('[data-slot="alert-action"]')

    expect(alert).toBeInTheDocument()
    expect(title).toBeInTheDocument()
    expect(description).toBeInTheDocument()
    expect(action).toBeInTheDocument()
  })
})
