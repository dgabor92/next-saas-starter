import Link from 'next/link'
import { Zap } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4'>
      <div className='mb-8'>
        <Link href='/' className='flex items-center gap-2 font-semibold text-foreground'>
          <Zap className='size-5 text-primary' />
          <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'}</span>
        </Link>
      </div>
      <div className='w-full max-w-sm rounded-xl border border-border bg-background p-8 shadow-sm'>
        {children}
      </div>
    </div>
  )
}
