import type { Metadata } from 'next'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Settings</h1>
        <p className='text-sm text-muted-foreground'>Manage your profile and billing.</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-1'>
                <Label htmlFor='name'>Full name</Label>
                <Input id='name' placeholder='Jane Doe' defaultValue='' />
              </div>
              <div className='space-y-1'>
                <Label htmlFor='email'>Email</Label>
                <Input id='email' type='email' placeholder='jane@example.com' defaultValue='' />
              </div>
            </div>
            <Button type='submit'>Save changes</Button>
          </form>
        </CardContent>
      </Card>

      <Separator />

      {/* Billing */}
      <Card>
        <CardHeader>
          <CardTitle>Billing</CardTitle>
          <CardDescription>Manage your subscription and payment method.</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between rounded-lg border border-border p-4'>
            <div>
              <div className='flex items-center gap-2 font-medium'>
                Pro Plan
                <Badge>Active</Badge>
              </div>
              <p className='text-sm text-muted-foreground'>$29/month. Renews on Aug 1, 2026.</p>
            </div>
            <Button variant='outline' size='sm'>
              Manage
            </Button>
          </div>

          <div className='flex items-center justify-between rounded-lg border border-border p-4'>
            <div>
              <div className='font-medium'>Payment method</div>
              <p className='text-sm text-muted-foreground'>Visa ending in 4242</p>
            </div>
            <Button variant='outline' size='sm'>
              Update
            </Button>
          </div>

          <div className='pt-2'>
            <Button variant='ghost' className='text-destructive hover:text-destructive'>
              Cancel subscription
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
