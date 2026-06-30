'use client'

import { Menu, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useUIStore } from '@/store/useUIStore'
import { useUserStore } from '@/store/useUserStore'

export function Topbar() {
  const { toggleSidebar } = useUIStore()
  const { user } = useUserStore()

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U'

  return (
    <header className='flex h-16 items-center justify-between border-b border-border bg-background px-4'>
      <Button variant='ghost' size='icon' onClick={toggleSidebar}>
        <Menu className='size-5' />
      </Button>

      <div className='flex items-center gap-2'>
        <Button variant='ghost' size='icon'>
          <Bell className='size-5' />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            className='relative size-8 rounded-full outline-none ring-ring/50 focus-visible:ring-3'
            aria-label='User menu'
          >
            <Avatar className='size-8'>
              <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? 'User'} />
              <AvatarFallback className='bg-primary text-primary-foreground text-xs'>
                {initials}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-48'>
            <DropdownMenuLabel>
              <div className='font-medium'>{user?.name ?? 'User'}</div>
              <div className='text-xs text-muted-foreground'>{user?.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<a href='/dashboard/settings' />}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant='destructive'>
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
