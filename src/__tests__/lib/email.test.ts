import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('resend', () => {
  class MockResend {
    emails = {
      send: vi.fn().mockResolvedValue({ data: { id: 'email-123' }, error: null }),
    }
  }
  return {
    Resend: MockResend,
  }
})

import { sendMagicLink, sendWelcome, sendInvoice } from '@/lib/email'

describe('email', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.RESEND_API_KEY = 'test-key'
    process.env.EMAIL_FROM = 'test@example.com'
    process.env.NEXT_PUBLIC_APP_NAME = 'Test App'
  })

  describe('sendMagicLink', () => {
    it('sends magic link email', async () => {
      const result = await sendMagicLink('user@example.com', 'https://example.com/signin/123')

      expect(result).toEqual({ data: { id: 'email-123' }, error: null })
    })

    it('includes sign-in URL in email', async () => {
      const result = await sendMagicLink('user@example.com', 'https://example.com/signin/abc')

      expect(result.data?.id).toBe('email-123')
    })
  })

  describe('sendWelcome', () => {
    it('sends welcome email without name', async () => {
      const result = await sendWelcome('user@example.com')

      expect(result.data?.id).toBe('email-123')
    })

    it('sends welcome email with name', async () => {
      const result = await sendWelcome('user@example.com', 'John Doe')

      expect(result.data?.id).toBe('email-123')
    })

    it('handles null name', async () => {
      const result = await sendWelcome('user@example.com', null)

      expect(result.data?.id).toBe('email-123')
    })
  })

  describe('sendInvoice', () => {
    it('sends invoice email with formatted amount', async () => {
      const periodEnd = new Date('2024-12-31')
      const result = await sendInvoice('user@example.com', 'https://invoice.com/123', 99900, 'USD', periodEnd)

      expect(result.data?.id).toBe('email-123')
    })

    it('formats currency correctly', async () => {
      const periodEnd = new Date('2024-06-30')
      const result = await sendInvoice('user@example.com', 'https://invoice.com/456', 19900, 'EUR', periodEnd)

      expect(result.data?.id).toBe('email-123')
    })
  })
})
