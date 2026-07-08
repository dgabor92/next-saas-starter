import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    const result = cn('px-2', 'py-1')
    expect(result).toContain('px-2')
    expect(result).toContain('py-1')
  })

  it('handles tailwind overrides', () => {
    const result = cn('px-2 py-1', 'py-2')
    expect(result).toContain('px-2')
    expect(result).toContain('py-2')
    expect(result).not.toContain('py-1')
  })

  it('handles conditional classes', () => {
    const result = cn('base-class', true && 'conditional-true')
    expect(result).toContain('base-class')
    expect(result).toContain('conditional-true')
  })

  it('handles undefined and null', () => {
    const result = cn('base-class', undefined, null, 'another-class')
    expect(result).toContain('base-class')
    expect(result).toContain('another-class')
  })
})
