'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

const navLinks = [
  { label: 'Features', href: '/#features' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Docs', href: '#' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className='sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-sm'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8'>
        <Link href='/' className='flex items-center gap-2 font-semibold text-foreground'>
          <Zap className='size-5 text-primary' />
          <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'}</span>
        </Link>

        <nav className='hidden gap-6 md:flex'>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className='text-sm text-muted-foreground transition-colors hover:text-foreground'
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className='hidden items-center gap-2 md:flex'>
          <Button variant='ghost' size='sm' asChild>
            <Link href='/login'>Log in</Link>
          </Button>
          <Button size='sm' asChild>
            <Link href='/register'>Get started</Link>
          </Button>
        </div>

        <button
          className='md:hidden'
          onClick={() => setMobileOpen((v) => !v)}
          aria-label='Toggle menu'
        >
          {mobileOpen ? <X className='size-5' /> : <Menu className='size-5' />}
        </button>
      </div>

      {mobileOpen && (
        <div className='border-t border-border bg-background px-4 pb-4 md:hidden'>
          <nav className='flex flex-col gap-3 pt-3'>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className='text-sm text-muted-foreground hover:text-foreground'
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className='mt-2 flex flex-col gap-2'>
              <Button variant='outline' size='sm' asChild>
                <Link href='/login'>Log in</Link>
              </Button>
              <Button size='sm' asChild>
                <Link href='/register'>Get started</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
