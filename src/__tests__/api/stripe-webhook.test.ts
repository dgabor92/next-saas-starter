import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: {
      upsert: vi.fn().mockResolvedValue({
        id: '1',
        userId: 'user_123',
        stripeCustomerId: 'cus_123',
        stripeSubscriptionId: 'sub_123',
        stripePriceId: 'price_123',
        status: 'active',
        currentPeriodEnd: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
  },
}))

import { POST } from '@/app/api/webhooks/stripe/route'

describe('POST /api/webhooks/stripe', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test123'
    process.env.STRIPE_SECRET_KEY = 'sk_test_123'
  })

  it('returns 400 when stripe-signature header is missing', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: JSON.stringify({}),
    })

    const response = await POST(mockRequest)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Missing stripe-signature header' })
  })

  it('returns 400 on invalid request body', async () => {
    const mockRequest = new NextRequest('http://localhost:3000/api/webhooks/stripe', {
      method: 'POST',
      body: 'invalid-json',
      headers: {
        'stripe-signature': 'test-sig',
      },
    })

    const response = await POST(mockRequest)

    expect(response.status).toBe(400)
  })
})
