import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

export const metadata: Metadata = { title: 'Pricing' }

const plans = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for side projects and experiments.',
    cta: 'Get started',
    href: '/register',
    highlight: false,
    features: [
      '1 project',
      'Up to 3 team members',
      '1 GB storage',
      'Community support',
    ],
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    description: 'For growing teams that need more power.',
    cta: 'Start free trial',
    href: '/register?plan=pro',
    highlight: true,
    features: [
      'Unlimited projects',
      'Up to 20 team members',
      '20 GB storage',
      'Priority support',
      'Custom domains',
      'Analytics dashboard',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For large organizations with advanced needs.',
    cta: 'Contact sales',
    href: 'mailto:sales@example.com',
    highlight: false,
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Unlimited storage',
      'Dedicated support',
      'SLA guarantee',
      'SSO / SAML',
      'Audit logs',
    ],
  },
]

export default function PricingPage() {
  return (
    <div className='py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='text-center'>
          <h1 className='text-4xl font-bold tracking-tight'>Pricing</h1>
          <p className='mt-4 text-lg text-muted-foreground'>
            Transparent pricing. No hidden fees. Cancel anytime.
          </p>
        </div>

        <div className='mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`flex flex-col ${
                plan.highlight ? 'border-primary ring-1 ring-primary shadow-lg' : ''
              }`}
            >
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-lg'>{plan.name}</CardTitle>
                  {plan.highlight && <Badge>Most popular</Badge>}
                </div>
                <div className='flex items-baseline gap-1'>
                  <span className='text-4xl font-bold'>{plan.price}</span>
                  {plan.period && (
                    <span className='text-sm text-muted-foreground'>{plan.period}</span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className='flex-1'>
                <ul className='space-y-2.5'>
                  {plan.features.map((f) => (
                    <li key={f} className='flex items-center gap-2 text-sm'>
                      <CheckCircle className='size-4 shrink-0 text-primary' />
                      {f}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className='w-full'
                  variant={plan.highlight ? 'default' : 'outline'}
                  asChild
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <p className='mt-12 text-center text-sm text-muted-foreground'>
          All plans include a 14-day free trial. No credit card required.{' '}
          <Link href='#' className='text-primary hover:underline'>
            Compare all features
          </Link>
        </p>
      </div>
    </div>
  )
}
