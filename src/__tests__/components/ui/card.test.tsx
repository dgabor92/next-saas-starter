import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
} from '@/components/ui/card'

describe('Card', () => {
  it('renders card with default size', () => {
    const { container } = render(<Card>Card content</Card>)
    const card = container.querySelector('[data-slot="card"]')

    expect(card).toBeInTheDocument()
    expect(card).toHaveAttribute('data-size', 'default')
  })

  it('renders card with sm size', () => {
    const { container } = render(<Card size="sm">Small card</Card>)
    const card = container.querySelector('[data-slot="card"]')

    expect(card).toHaveAttribute('data-size', 'sm')
  })

  it('renders card with custom className', () => {
    const { container } = render(<Card className="custom-card">Card</Card>)
    const card = container.querySelector('[data-slot="card"]')

    expect(card).toHaveClass('custom-card')
  })
})

describe('CardHeader', () => {
  it('renders card header', () => {
    const { container } = render(<CardHeader>Header content</CardHeader>)
    const header = container.querySelector('[data-slot="card-header"]')

    expect(header).toBeInTheDocument()
    expect(screen.getByText('Header content')).toBeInTheDocument()
  })

  it('renders card header with custom className', () => {
    const { container } = render(<CardHeader className="custom-header">Header</CardHeader>)
    const header = container.querySelector('[data-slot="card-header"]')

    expect(header).toHaveClass('custom-header')
  })
})

describe('CardTitle', () => {
  it('renders card title', () => {
    const { container } = render(<CardTitle>My Title</CardTitle>)
    const title = container.querySelector('[data-slot="card-title"]')

    expect(title).toBeInTheDocument()
    expect(screen.getByText('My Title')).toBeInTheDocument()
  })

  it('renders card title with custom className', () => {
    const { container } = render(<CardTitle className="custom-title">Title</CardTitle>)
    const title = container.querySelector('[data-slot="card-title"]')

    expect(title).toHaveClass('custom-title')
  })
})

describe('CardDescription', () => {
  it('renders card description', () => {
    const { container } = render(<CardDescription>Description text</CardDescription>)
    const description = container.querySelector('[data-slot="card-description"]')

    expect(description).toBeInTheDocument()
    expect(screen.getByText('Description text')).toBeInTheDocument()
  })

  it('renders card description with custom className', () => {
    const { container } = render(<CardDescription className="custom-desc">Desc</CardDescription>)
    const description = container.querySelector('[data-slot="card-description"]')

    expect(description).toHaveClass('custom-desc')
  })
})

describe('CardAction', () => {
  it('renders card action', () => {
    const { container } = render(<CardAction><button>Action</button></CardAction>)
    const action = container.querySelector('[data-slot="card-action"]')

    expect(action).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument()
  })

  it('renders card action with custom className', () => {
    const { container } = render(<CardAction className="custom-action"><span>Action</span></CardAction>)
    const action = container.querySelector('[data-slot="card-action"]')

    expect(action).toHaveClass('custom-action')
  })
})

describe('CardContent', () => {
  it('renders card content', () => {
    const { container } = render(<CardContent>Main content</CardContent>)
    const content = container.querySelector('[data-slot="card-content"]')

    expect(content).toBeInTheDocument()
    expect(screen.getByText('Main content')).toBeInTheDocument()
  })

  it('renders card content with custom className', () => {
    const { container } = render(<CardContent className="custom-content">Content</CardContent>)
    const content = container.querySelector('[data-slot="card-content"]')

    expect(content).toHaveClass('custom-content')
  })
})

describe('CardFooter', () => {
  it('renders card footer', () => {
    const { container } = render(<CardFooter>Footer text</CardFooter>)
    const footer = container.querySelector('[data-slot="card-footer"]')

    expect(footer).toBeInTheDocument()
    expect(screen.getByText('Footer text')).toBeInTheDocument()
  })

  it('renders card footer with custom className', () => {
    const { container } = render(<CardFooter className="custom-footer">Footer</CardFooter>)
    const footer = container.querySelector('[data-slot="card-footer"]')

    expect(footer).toHaveClass('custom-footer')
  })
})

describe('Card composition', () => {
  it('renders complete card structure', () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card description</CardDescription>
        </CardHeader>
        <CardContent>Main content here</CardContent>
        <CardFooter>Footer content</CardFooter>
      </Card>
    )

    const card = container.querySelector('[data-slot="card"]')
    const header = container.querySelector('[data-slot="card-header"]')
    const title = container.querySelector('[data-slot="card-title"]')
    const description = container.querySelector('[data-slot="card-description"]')
    const content = container.querySelector('[data-slot="card-content"]')
    const footer = container.querySelector('[data-slot="card-footer"]')

    expect(card).toBeInTheDocument()
    expect(header).toBeInTheDocument()
    expect(title).toBeInTheDocument()
    expect(description).toBeInTheDocument()
    expect(content).toBeInTheDocument()
    expect(footer).toBeInTheDocument()
  })

  it('renders card with action', () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardAction><button>Edit</button></CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>
    )

    const action = container.querySelector('[data-slot="card-action"]')
    expect(action).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })
})
