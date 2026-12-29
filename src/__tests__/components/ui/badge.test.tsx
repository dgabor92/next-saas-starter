import { describe, it, expect, vi } from 'vitest'
import type { ElementType, ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { Badge } from '@/components/ui/badge'

vi.mock('@base-ui/react/merge-props', () => ({
  mergeProps: (base: object, props: object) => ({ ...base, ...props }),
}))

vi.mock('@base-ui/react/use-render', () => ({
  useRender: ({
    defaultTagName = 'span',
    props,
    render: customRender,
    state,
  }: {
    defaultTagName?: ElementType
    props: Record<string, unknown>
    render?: (props: Record<string, unknown>) => ReactNode
    state?: { slot?: string }
  }) => {
    if (customRender) return customRender(props)
    const Tag = defaultTagName
    return <Tag data-slot={state?.slot} {...props} />
  },
}))

describe('Badge', () => {
  it('renders badge with default variant', () => {
    const { container } = render(<Badge>New</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
    expect(screen.getByText('New')).toBeInTheDocument()
  })

  it('renders badge with secondary variant', () => {
    const { container } = render(<Badge variant="secondary">Secondary</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
  })

  it('renders badge with destructive variant', () => {
    const { container } = render(<Badge variant="destructive">Delete</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
  })

  it('renders badge with outline variant', () => {
    const { container } = render(<Badge variant="outline">Outline</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
  })

  it('renders badge with ghost variant', () => {
    const { container } = render(<Badge variant="ghost">Ghost</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
  })

  it('renders badge with link variant', () => {
    const { container } = render(<Badge variant="link">Link</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toBeInTheDocument()
  })

  it('renders badge with custom className', () => {
    const { container } = render(<Badge className="custom-badge">Badge</Badge>)
    const badge = container.querySelector('[data-slot="badge"]')

    expect(badge).toHaveClass('custom-badge')
  })

  it('renders badge with children content', () => {
    render(
      <Badge>
        <span>Icon</span> Badge Text
      </Badge>
    )

    expect(screen.getByText('Icon')).toBeInTheDocument()
    expect(screen.getByText(/Badge Text/)).toBeInTheDocument()
  })

  it('renders badge with custom element', () => {
    render(
      <Badge>
        <span data-testid="custom-element">Custom</span>
      </Badge>
    )

    expect(screen.getByTestId('custom-element')).toBeInTheDocument()
  })
})
