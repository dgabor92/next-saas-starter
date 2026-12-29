import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar'

vi.mock('@base-ui/react/avatar', () => {
  return {
    Avatar: {
      Root: ({ children, className, ...props }: ComponentProps<'div'>) => (
        <div data-slot="avatar" className={className} {...props}>
          {children}
        </div>
      ),
      Image: ({ className, ...props }: ComponentProps<'img'>) => (
        <img data-slot="avatar-image" className={className} {...props} alt="avatar" />
      ),
      Fallback: ({ children, className, ...props }: ComponentProps<'div'>) => (
        <div data-slot="avatar-fallback" className={className} {...props}>
          {children}
        </div>
      ),
    },
  }
})

describe('Avatar', () => {
  it('renders avatar with default size', () => {
    const { container } = render(<Avatar>Avatar</Avatar>)
    const avatar = container.querySelector('[data-slot="avatar"]')

    expect(avatar).toBeInTheDocument()
    expect(avatar).toHaveAttribute('data-size', 'default')
  })

  it('renders avatar with sm size', () => {
    const { container } = render(<Avatar size="sm">Avatar</Avatar>)
    const avatar = container.querySelector('[data-slot="avatar"]')

    expect(avatar).toHaveAttribute('data-size', 'sm')
  })

  it('renders avatar with lg size', () => {
    const { container } = render(<Avatar size="lg">Avatar</Avatar>)
    const avatar = container.querySelector('[data-slot="avatar"]')

    expect(avatar).toHaveAttribute('data-size', 'lg')
  })

  it('renders avatar with custom className', () => {
    const { container } = render(<Avatar className="custom-avatar">Avatar</Avatar>)
    const avatar = container.querySelector('[data-slot="avatar"]')

    expect(avatar).toHaveClass('custom-avatar')
  })
})

describe('AvatarImage', () => {
  it('renders avatar image', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="https://example.com/avatar.jpg" />
      </Avatar>
    )
    const image = container.querySelector('[data-slot="avatar-image"]')

    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', 'https://example.com/avatar.jpg')
  })

  it('renders avatar image with custom className', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="test.jpg" className="custom-image" />
      </Avatar>
    )
    const image = container.querySelector('[data-slot="avatar-image"]')

    expect(image).toHaveClass('custom-image')
  })
})

describe('AvatarFallback', () => {
  it('renders avatar fallback', () => {
    const { container } = render(
      <Avatar>
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )
    const fallback = container.querySelector('[data-slot="avatar-fallback"]')

    expect(fallback).toBeInTheDocument()
    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('renders avatar fallback with custom className', () => {
    const { container } = render(
      <Avatar>
        <AvatarFallback className="custom-fallback">AB</AvatarFallback>
      </Avatar>
    )
    const fallback = container.querySelector('[data-slot="avatar-fallback"]')

    expect(fallback).toHaveClass('custom-fallback')
  })
})

describe('AvatarBadge', () => {
  it('renders avatar badge', () => {
    render(
      <Avatar>
        <AvatarBadge data-testid="badge" />
      </Avatar>
    )
    const badge = screen.getByTestId('badge')

    expect(badge).toBeInTheDocument()
  })

  it('renders avatar badge with custom className', () => {
    render(
      <Avatar>
        <AvatarBadge className="custom-badge" data-testid="badge" />
      </Avatar>
    )
    const badge = screen.getByTestId('badge')

    expect(badge).toHaveClass('custom-badge')
  })
})

describe('AvatarGroup', () => {
  it('renders avatar group', () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar><AvatarFallback>A</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>B</AvatarFallback></Avatar>
      </AvatarGroup>
    )
    const group = container.querySelector('[data-slot="avatar-group"]')

    expect(group).toBeInTheDocument()
  })

  it('renders avatar group with custom className', () => {
    const { container } = render(
      <AvatarGroup className="custom-group">
        <Avatar><AvatarFallback>C</AvatarFallback></Avatar>
      </AvatarGroup>
    )
    const group = container.querySelector('[data-slot="avatar-group"]')

    expect(group).toHaveClass('custom-group')
  })
})

describe('AvatarGroupCount', () => {
  it('renders avatar group count', () => {
    const { container } = render(
      <AvatarGroup>
        <AvatarGroupCount>+5</AvatarGroupCount>
      </AvatarGroup>
    )
    const count = container.querySelector('[data-slot="avatar-group-count"]')

    expect(count).toBeInTheDocument()
    expect(screen.getByText('+5')).toBeInTheDocument()
  })

  it('renders avatar group count with custom className', () => {
    const { container } = render(
      <AvatarGroup>
        <AvatarGroupCount className="custom-count">+10</AvatarGroupCount>
      </AvatarGroup>
    )
    const count = container.querySelector('[data-slot="avatar-group-count"]')

    expect(count).toHaveClass('custom-count')
  })
})

describe('Avatar composition', () => {
  it('renders complete avatar with image and fallback', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="avatar.jpg" />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
    )

    const avatar = container.querySelector('[data-slot="avatar"]')
    const image = container.querySelector('[data-slot="avatar-image"]')
    const fallback = container.querySelector('[data-slot="avatar-fallback"]')

    expect(avatar).toBeInTheDocument()
    expect(image).toBeInTheDocument()
    expect(fallback).toBeInTheDocument()
  })

  it('renders avatar group with multiple avatars', () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarImage src="user1.jpg" />
          <AvatarFallback>U1</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarImage src="user2.jpg" />
          <AvatarFallback>U2</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    )

    const group = container.querySelector('[data-slot="avatar-group"]')
    const avatars = container.querySelectorAll('[data-slot="avatar"]')
    const count = container.querySelector('[data-slot="avatar-group-count"]')

    expect(group).toBeInTheDocument()
    expect(avatars.length).toBe(2)
    expect(count).toBeInTheDocument()
  })

  it('renders avatar with badge', () => {
    const { container } = render(
      <Avatar>
        <AvatarImage src="avatar.jpg" />
        <AvatarFallback>JD</AvatarFallback>
        <AvatarBadge data-testid="badge" />
      </Avatar>
    )

    const avatar = container.querySelector('[data-slot="avatar"]')
    const badge = screen.getByTestId('badge')

    expect(avatar).toBeInTheDocument()
    expect(badge).toBeInTheDocument()
  })
})
