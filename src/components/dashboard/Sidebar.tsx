'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Settings,
  Zap,
  X,
  Users,
  CreditCard,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/store/useUIStore'
import { Button } from '@/components/ui/button'

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Team', href: '/dashboard/team', icon: Users },
  { label: 'Billing', href: '/dashboard/settings', icon: CreditCard },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <>
      {sidebarOpen && (
        <div
          className='fixed inset-0 z-20 bg-black/40 lg:hidden'
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-sidebar-border bg-sidebar transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className='flex h-16 items-center justify-between border-b border-sidebar-border px-4'>
          <Link href='/' className='flex items-center gap-2 font-semibold text-sidebar-foreground'>
            <Zap className='size-5 text-sidebar-primary' />
            <span>{process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'}</span>
          </Link>
          <Button
            variant='ghost'
            size='icon'
            className='lg:hidden'
            onClick={() => setSidebarOpen(false)}
          >
            <X className='size-4' />
          </Button>
        </div>

        <nav className='flex-1 overflow-y-auto p-3'>
          <ul className='space-y-1'>
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={`${item.href}-${item.label}`}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                    )}
                  >
                    <item.icon className='size-4' />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className='border-t border-sidebar-border p-3'>
          <Link
            href='/dashboard/settings'
            className='flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
          >
            <Settings className='size-4' />
            Settings
          </Link>
        </div>
      </aside>
    </>
  )
}
