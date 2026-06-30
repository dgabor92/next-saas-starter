import Link from 'next/link'
import { ArrowRight, CheckCircle, Zap, Shield, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description:
      'Built on Next.js 15 with React 19, optimized for performance and developer experience.',
  },
  {
    icon: Shield,
    title: 'Secure by Default',
    description:
      'NextAuth v5, row-level security, and Stripe-webhooks with signature verification.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Ready',
    description:
      'Pre-wired Sentry integration and extensible dashboard for your custom metrics.',
  },
]

const pricingPreview = [
  { plan: 'Free', price: '$0', highlight: false },
  { plan: 'Pro', price: '$29', highlight: true },
  { plan: 'Enterprise', price: 'Custom', highlight: false },
]

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className='relative overflow-hidden bg-background py-24 sm:py-32'>
        <div className='mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8'>
          <Badge variant='secondary' className='mb-6 gap-1.5'>
            <Zap className='size-3 text-primary' />
            Open-source SaaS starter
          </Badge>
          <h1 className='text-4xl font-bold tracking-tight sm:text-6xl'>
            Ship your SaaS{' '}
            <span className='text-primary'>10x faster</span>
          </h1>
          <p className='mx-auto mt-6 max-w-2xl text-lg text-muted-foreground'>
            Everything you need: auth, billing, database, email, and a beautiful dashboard.
            Stop building boilerplate, start building your product.
          </p>
          <div className='mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row'>
            <Button size='lg' asChild>
              <Link href='/register'>
                Get started for free <ArrowRight className='size-4' />
              </Link>
            </Button>
            <Button size='lg' variant='outline' asChild>
              <Link href='/pricing'>View pricing</Link>
            </Button>
          </div>
          <ul className='mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground'>
            {['No credit card required', 'Free tier forever', 'Deploy in minutes'].map((item) => (
              <li key={item} className='flex items-center gap-1.5'>
                <CheckCircle className='size-3.5 text-primary' />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section id='features' className='bg-muted/30 py-24'>
        <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
          <div className='text-center'>
            <h2 className='text-3xl font-bold tracking-tight'>Everything included</h2>
            <p className='mt-4 text-muted-foreground'>
              A complete stack so you can focus on what makes your product unique.
            </p>
          </div>
          <div className='mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {features.map((feature) => (
              <Card key={feature.title} className='border-border/60'>
                <CardHeader>
                  <div className='mb-3 flex size-10 items-center justify-center rounded-lg bg-primary/10'>
                    <feature.icon className='size-5 text-primary' />
                  </div>
                  <CardTitle className='text-base'>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing preview */}
      <section className='bg-background py-24'>
        <div className='mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8'>
          <h2 className='text-3xl font-bold tracking-tight'>Simple pricing</h2>
          <p className='mt-4 text-muted-foreground'>Start free, scale as you grow.</p>
          <div className='mt-10 flex flex-wrap justify-center gap-4'>
            {pricingPreview.map((p) => (
              <div
                key={p.plan}
                className={`rounded-xl border px-8 py-6 text-center ${
                  p.highlight
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-card'
                }`}
              >
                {p.highlight && (
                  <Badge className='mb-2' variant='default'>Most popular</Badge>
                )}
                <div className='text-sm font-medium text-muted-foreground'>{p.plan}</div>
                <div className='mt-1 text-3xl font-bold'>{p.price}</div>
              </div>
            ))}
          </div>
          <Button className='mt-10' asChild>
            <Link href='/pricing'>See full pricing <ArrowRight className='size-4' /></Link>
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className='bg-primary py-20'>
        <div className='mx-auto max-w-3xl px-4 text-center sm:px-6'>
          <h2 className='text-3xl font-bold text-primary-foreground'>
            Ready to ship your product?
          </h2>
          <p className='mt-4 text-primary-foreground/80'>
            Join hundreds of developers who ship faster with this starter kit.
          </p>
          <Button
            size='lg'
            variant='secondary'
            className='mt-8'
            asChild
          >
            <Link href='/register'>Start building today</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
