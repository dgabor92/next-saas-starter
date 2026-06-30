'use client'

import Link from 'next/link'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Info } from 'lucide-react'

// This project uses passwordless authentication (magic links + OAuth).
// Password-based reset is not applicable -- users sign in via email link or GitHub.
export function ResetPasswordForm() {
  return (
    <div className='space-y-4'>
      <Alert>
        <Info className='size-4' />
        <AlertDescription>
          This app uses passwordless sign-in. No password to reset -- just{' '}
          <Link href='/login' className='text-primary underline'>
            request a sign-in link
          </Link>{' '}
          from your email address.
        </AlertDescription>
      </Alert>
    </div>
  )
}
