import { describe, it, expect } from 'vitest'
import { z } from 'zod'

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

describe('Register Schema', () => {
  it('validates valid registration data', () => {
    const data = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'securePassword123',
      confirmPassword: 'securePassword123',
    }
    expect(() => registerSchema.parse(data)).not.toThrow()
  })

  it('rejects name shorter than 2 characters', () => {
    const data = {
      name: 'J',
      email: 'john@example.com',
      password: 'securePassword123',
      confirmPassword: 'securePassword123',
    }
    expect(() => registerSchema.parse(data)).toThrow('Name must be at least 2 characters')
  })

  it('rejects invalid email', () => {
    const data = {
      name: 'John Doe',
      email: 'invalid-email',
      password: 'securePassword123',
      confirmPassword: 'securePassword123',
    }
    expect(() => registerSchema.parse(data)).toThrow('Invalid email address')
  })

  it('rejects password shorter than 8 characters', () => {
    const data = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'short',
      confirmPassword: 'short',
    }
    expect(() => registerSchema.parse(data)).toThrow('Password must be at least 8 characters')
  })

  it('rejects mismatched passwords', () => {
    const data = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'securePassword123',
      confirmPassword: 'differentPassword123',
    }
    expect(() => registerSchema.parse(data)).toThrow('Passwords do not match')
  })
})

describe('Login Schema', () => {
  it('validates valid login data', () => {
    const data = {
      email: 'john@example.com',
      password: 'anyPassword',
    }
    expect(() => loginSchema.parse(data)).not.toThrow()
  })

  it('rejects invalid email', () => {
    const data = {
      email: 'invalid-email',
      password: 'password',
    }
    expect(() => loginSchema.parse(data)).toThrow('Invalid email address')
  })

  it('rejects empty password', () => {
    const data = {
      email: 'john@example.com',
      password: '',
    }
    expect(() => loginSchema.parse(data)).toThrow('Password is required')
  })
})
