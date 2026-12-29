'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className='flex min-h-screen flex-col items-center justify-center text-center px-4'>
      <div className='text-8xl font-bold text-destructive/20'>500</div>
      <h1 className='mt-4 text-2xl font-bold'>Something went wrong</h1>
      <p className='mt-2 text-muted-foreground'>
        An unexpected error occurred. Our team has been notified.
      </p>
      <div className='mt-8 flex gap-3'>
        <Button onClick={reset}>Try again</Button>
        <Button variant='outline' asChild>
          <Link href='/' onClick={reset}>
            Go home
          </Link>
        </Button>
      </div>
      {error.digest && (
        <p className='mt-4 text-xs text-muted-foreground'>Error ID: {error.digest}</p>
      )}
    </div>
  )
}
