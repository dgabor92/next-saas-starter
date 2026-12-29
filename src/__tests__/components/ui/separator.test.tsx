import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { render } from '@testing-library/react'
import { Separator } from '@/components/ui/separator'

vi.mock('@base-ui/react/separator', () => {
  return {
    Separator: ({ orientation = 'horizontal', className, ...props }: ComponentProps<'div'> & { orientation?: string }) => (
      <div
        data-slot="separator"
        data-orientation={orientation}
        className={className}
        {...props}
        role="separator"
      />
    ),
  }
})

describe('Separator', () => {
  it('renders separator element', () => {
    const { container } = render(<Separator />)
    const separator = container.querySelector('[data-slot="separator"]')

    expect(separator).toBeInTheDocument()
    expect(separator).toHaveAttribute('role', 'separator')
  })

  it('renders separator with horizontal orientation by default', () => {
    const { container } = render(<Separator />)
    const separator = container.querySelector('[data-slot="separator"]')

    expect(separator).toHaveAttribute('data-orientation', 'horizontal')
  })

  it('renders separator with vertical orientation', () => {
    const { container } = render(<Separator orientation="vertical" />)
    const separator = container.querySelector('[data-slot="separator"]')

    expect(separator).toHaveAttribute('data-orientation', 'vertical')
  })

  it('renders separator with custom className', () => {
    const { container } = render(<Separator className="custom-separator" />)
    const separator = container.querySelector('[data-slot="separator"]')

    expect(separator).toHaveClass('custom-separator')
  })

  it('renders separator with both orientation and custom className', () => {
    const { container } = render(
      <Separator orientation="vertical" className="my-separator" />
    )
    const separator = container.querySelector('[data-slot="separator"]')

    expect(separator).toHaveAttribute('data-orientation', 'vertical')
    expect(separator).toHaveClass('my-separator')
  })
})
