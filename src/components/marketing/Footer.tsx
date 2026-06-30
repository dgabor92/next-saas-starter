import Link from 'next/link'
import { Zap } from 'lucide-react'

const footerLinks = {
  Product: [
    { label: 'Features', href: '/#features' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Changelog', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
  ],
  Legal: [
    { label: 'Privacy', href: '#' },
    { label: 'Terms', href: '#' },
  ],
}

export function Footer() {
  return (
    <footer className='border-t border-border bg-background'>
      <div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
        <div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-4'>
          <div>
            <Link href='/' className='flex items-center gap-2 font-semibold'>
              <Zap className='size-4 text-primary' />
              <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'}</span>
            </Link>
            <p className='mt-3 text-sm text-muted-foreground'>
              The modern SaaS starter kit for ambitious teams.
            </p>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className='text-sm font-semibold'>{category}</h3>
              <ul className='mt-3 space-y-2'>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className='text-sm text-muted-foreground transition-colors hover:text-foreground'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className='mt-10 border-t border-border pt-6 text-sm text-muted-foreground'>
          © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'}. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
