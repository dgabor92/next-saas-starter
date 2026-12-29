'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle } from 'lucide-react'

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
})

type RegisterValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })

  async function onSubmit(data: RegisterValues) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.name, email: data.email }),
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      setError('root', { message: (body as { error?: string }).error ?? 'Registration failed. Please try again.' })
      return
    }
    const signInRes = await signIn('resend', {
      email: data.email,
      redirect: false,
      callbackUrl: '/dashboard',
    })
    if (signInRes?.error) {
      setError('root', {
        message:
          signInRes.status === 429
            ? 'Account created, but too many sign-in requests. Try signing in later.'
            : 'Account created but failed to send sign-in link. Try signing in.',
      })
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <Alert>
        <CheckCircle className='size-4 text-primary' />
        <AlertDescription>
          Check your email for a sign-in link to complete registration.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className='space-y-4'>
      <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
        {errors.root && (
          <Alert variant='destructive'>
            <AlertCircle className='size-4' />
            <AlertDescription>{errors.root.message}</AlertDescription>
          </Alert>
        )}

        <div className='space-y-1'>
          <Label htmlFor='name'>Full name</Label>
          <Input
            id='name'
            type='text'
            autoComplete='name'
            placeholder='Jane Doe'
            {...register('name')}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className='text-xs text-destructive'>{errors.name.message}</p>}
        </div>

        <div className='space-y-1'>
          <Label htmlFor='email'>Email</Label>
          <Input
            id='email'
            type='email'
            autoComplete='email'
            placeholder='you@example.com'
            {...register('email')}
            aria-invalid={!!errors.email}
          />
          {errors.email && <p className='text-xs text-destructive'>{errors.email.message}</p>}
        </div>

        <Button type='submit' className='w-full' disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <div className='relative'>
        <div className='absolute inset-0 flex items-center'>
          <span className='w-full border-t' />
        </div>
        <div className='relative flex justify-center text-xs uppercase'>
          <span className='bg-background px-2 text-muted-foreground'>Or</span>
        </div>
      </div>

      <Button
        type='button'
        variant='outline'
        className='w-full'
        onClick={() => signIn('github', { callbackUrl: '/dashboard' })}
      >
        <svg className='mr-2 size-4' viewBox='0 0 24 24' fill='currentColor' aria-hidden>
          <path d='M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z' />
        </svg>
        Continue with GitHub
      </Button>

      <p className='text-center text-sm text-muted-foreground'>
        Already have an account?{' '}
        <Link href='/login' className='text-primary hover:underline'>
          Sign in
        </Link>
      </p>
    </div>
  )
}
