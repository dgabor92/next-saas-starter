import type { Metadata } from 'next'
import { Users, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export const metadata: Metadata = { title: 'Dashboard' }

const stats = [
  {
    label: 'Total Users',
    value: '4,231',
    change: '+12%',
    trend: 'up',
    icon: Users,
  },
  {
    label: 'Monthly Revenue',
    value: '$18,420',
    change: '+8.1%',
    trend: 'up',
    icon: DollarSign,
  },
  {
    label: 'Active Subscriptions',
    value: '1,893',
    change: '+5.4%',
    trend: 'up',
    icon: TrendingUp,
  },
  {
    label: 'Churn Rate',
    value: '2.3%',
    change: '-0.4%',
    trend: 'down',
    icon: TrendingDown,
  },
]

const recentActivity = [
  { user: 'Alice Martin', email: 'alice@example.com', action: 'Upgraded to Pro', date: 'Just now' },
  { user: 'Bob Chen', email: 'bob@example.com', action: 'New signup', date: '2 min ago' },
  { user: 'Carol White', email: 'carol@example.com', action: 'Cancelled subscription', date: '15 min ago' },
  { user: 'David Kim', email: 'david@example.com', action: 'Upgraded to Enterprise', date: '1 hour ago' },
  { user: 'Eva Green', email: 'eva@example.com', action: 'New signup', date: '3 hours ago' },
]

export default function DashboardPage() {
  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Overview</h1>
        <p className='text-sm text-muted-foreground'>Your business at a glance.</p>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className='flex flex-row items-center justify-between pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                {stat.label}
              </CardTitle>
              <stat.icon className='size-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{stat.value}</div>
              <div className='mt-1 flex items-center gap-1 text-xs'>
                <Badge
                  variant={stat.trend === 'up' ? 'default' : 'secondary'}
                  className='px-1.5 py-0 text-xs'
                >
                  {stat.change}
                </Badge>
                <span className='text-muted-foreground'>vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className='p-0'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className='text-right'>When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivity.map((row) => (
                <TableRow key={row.email}>
                  <TableCell>
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-8'>
                        <AvatarFallback className='bg-primary/10 text-primary text-xs'>
                          {row.user.split(' ').map((n) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className='text-sm font-medium'>{row.user}</div>
                        <div className='text-xs text-muted-foreground'>{row.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className='text-sm'>{row.action}</TableCell>
                  <TableCell className='text-right text-xs text-muted-foreground'>
                    {row.date}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
