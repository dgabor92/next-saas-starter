import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center text-center px-4'>
      <div className='text-8xl font-bold text-primary/20'>404</div>
      <h1 className='mt-4 text-2xl font-bold'>Page not found</h1>
      <p className='mt-2 text-muted-foreground'>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Button className='mt-8' asChild>
        <Link href='/'>Go home</Link>
      </Button>
    </div>
  )
}
