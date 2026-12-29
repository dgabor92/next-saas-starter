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

const schema = z.object({
  email: z.string().email('Invalid email address'),
})

type Values = z.infer<typeof schema>

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  async function onSubmit(data: Values) {
    const res = await signIn('resend', { email: data.email, redirect: false })
    if (res?.error) {
      setError('root', {
        message:
          res.status === 429
            ? 'Too many attempts. Please try again later.'
            : 'Failed to send link. Please try again.',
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
          If that email exists, we sent a sign-in link. Check your inbox.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
      {errors.root && (
        <Alert variant='destructive'>
          <AlertCircle className='size-4' />
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}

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
        {isSubmitting ? 'Sending...' : 'Send sign-in link'}
      </Button>

      <p className='text-center text-sm text-muted-foreground'>
        <Link href='/login' className='text-primary hover:underline'>
          Back to sign in
        </Link>
      </p>
    </form>
  )
}
