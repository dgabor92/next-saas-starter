import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/webhooks/stripe/route'
import { prisma } from '@/lib/prisma'
import Stripe from 'stripe'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: {
      upsert: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}))

vi.mock('stripe', () => {
  const MockStripe = vi.fn()
  return {
    default: MockStripe,
  }
})

describe('POST /api/webhooks/stripe', () => {
  const webhookSecret = 'whsec_test123'

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.STRIPE_WEBHOOK_SECRET = webhookSecret
    process.env.STRIPE_SECRET_KEY = 'sk_test_123'
  })

  it('returns 400 when stripe-signature header is missing', async () => {
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Missing stripe-signature header' })
  })

  it('returns 400 on invalid signature', async () => {
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: 'invalid-body',
      headers: {
        'stripe-signature': 'invalid-signature',
      },
    })

    // Mock Stripe to throw on invalid signature
    const mockStripe = vi.mocked(Stripe).getMockImplementation()
    if (mockStripe) {
      mockStripe.prototype.webhooks = {
        constructEvent: vi.fn(() => {
          throw new Error('No matching key found')
        }),
      } as any
    }

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toContain('Webhook Error')
  })

  it('handles checkout.session.completed event', async () => {
    const checkoutSession = {
      id: 'cs_test_123',
      mode: 'subscription',
      customer: 'cus_123',
      subscription: 'sub_123',
      metadata: { userId: 'user_123' },
      invoice: 'in_123',
    } as unknown as Stripe.Checkout.Session

    const event = {
      type: 'checkout.session.completed',
      data: { object: checkoutSession },
    } as unknown as Stripe.Event

    const body = JSON.stringify(event)
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': 'valid-signature',
      },
    })

    // Mock Stripe constructEvent to return the event
    vi.mocked(Stripe).mockImplementationOnce(
      () =>
        ({
          webhooks: {
            constructEvent: vi.fn(() => event),
          },
          subscriptions: {
            retrieve: vi.fn().mockResolvedValue({
              status: 'active',
              items: { data: [{ price: { id: 'price_123' } }] },
            }),
          },
          invoices: {
            retrieve: vi.fn().mockResolvedValue({
              period_end: Math.floor(Date.now() / 1000) + 86400 * 30,
            }),
          },
        }) as any,
    )

    vi.mocked(prisma.subscription.upsert).mockResolvedValueOnce({
      id: '1',
      userId: 'user_123',
      stripeCustomerId: 'cus_123',
      stripeSubscriptionId: 'sub_123',
      stripePriceId: 'price_123',
      status: 'active',
      currentPeriodEnd: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ received: true })
    expect(prisma.subscription.upsert).toHaveBeenCalled()
  })

  it('handles customer.subscription.updated event', async () => {
    const subscription = {
      id: 'sub_456',
      status: 'active',
      items: { data: [{ price: { id: 'price_456' } }] },
      latest_invoice: 'in_456',
    } as unknown as Stripe.Subscription

    const event = {
      type: 'customer.subscription.updated',
      data: { object: subscription },
    } as unknown as Stripe.Event

    const body = JSON.stringify(event)
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': 'valid-signature',
      },
    })

    vi.mocked(Stripe).mockImplementationOnce(
      () =>
        ({
          webhooks: {
            constructEvent: vi.fn(() => event),
          },
          invoices: {
            retrieve: vi.fn().mockResolvedValue({
              period_end: Math.floor(Date.now() / 1000) + 86400 * 30,
            }),
          },
        }) as any,
    )

    vi.mocked(prisma.subscription.updateMany).mockResolvedValueOnce({
      count: 1,
    } as any)

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ received: true })
    expect(prisma.subscription.updateMany).toHaveBeenCalled()
  })

  it('handles customer.subscription.deleted event', async () => {
    const subscription = {
      id: 'sub_789',
      status: 'canceled',
    } as unknown as Stripe.Subscription

    const event = {
      type: 'customer.subscription.deleted',
      data: { object: subscription },
    } as unknown as Stripe.Event

    const body = JSON.stringify(event)
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': 'valid-signature',
      },
    })

    vi.mocked(Stripe).mockImplementationOnce(
      () =>
        ({
          webhooks: {
            constructEvent: vi.fn(() => event),
          },
        }) as any,
    )

    vi.mocked(prisma.subscription.updateMany).mockResolvedValueOnce({
      count: 1,
    } as any)

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ received: true })
    expect(prisma.subscription.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: 'canceled' },
      }),
    )
  })

  it('returns 500 on handler error', async () => {
    const event = {
      type: 'checkout.session.completed',
      data: { object: {} },
    } as unknown as Stripe.Event

    const body = JSON.stringify(event)
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': 'valid-signature',
      },
    })

    vi.mocked(Stripe).mockImplementationOnce(
      () =>
        ({
          webhooks: {
            constructEvent: vi.fn(() => event),
          },
        }) as any,
    )

    vi.mocked(prisma.subscription.upsert).mockRejectedValueOnce(
      new Error('Database error'),
    )

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Webhook handler failed' })
  })

  it('ignores unhandled event types', async () => {
    const event = {
      type: 'payment_intent.succeeded',
      data: { object: {} },
    } as unknown as Stripe.Event

    const body = JSON.stringify(event)
    const mockRequest = new Request('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body,
      headers: {
        'stripe-signature': 'valid-signature',
      },
    })

    vi.mocked(Stripe).mockImplementationOnce(
      () =>
        ({
          webhooks: {
            constructEvent: vi.fn(() => event),
          },
        }) as any,
    )

    const response = await POST(mockRequest as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ received: true })
    expect(prisma.subscription.upsert).not.toHaveBeenCalled()
  })
})
