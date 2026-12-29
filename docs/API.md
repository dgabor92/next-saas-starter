# API Documentation

## Overview

This SaaS application provides REST API endpoints for authentication, subscription management, and webhooks. All responses are JSON-formatted.

## Authentication

Requests to protected endpoints require an active session. Use NextAuth for authentication:

```typescript
import { auth } from '@/lib/auth';

const session = await auth();
if (!session?.user?.id) {
  // Unauthorized
}
```

## Response Format

### Success Response

```json
{
  "data": { /* endpoint-specific data */ }
}
```

### Error Response

```json
{
  "error": "Error description",
  "details": { /* validation errors (optional) */ }
}
```

## Status Codes

- `200 OK` – Request succeeded
- `201 Created` – Resource created successfully
- `400 Bad Request` – Invalid request body or parameters
- `401 Unauthorized` – Missing or invalid authentication
- `404 Not Found` – Resource not found
- `500 Internal Server Error` – Server error

## Endpoints

### Authentication

#### POST /api/auth/signin

Sign in with email/password or OAuth provider.

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "session": { /* NextAuth session token */ }
}
```

**Error (401 Unauthorized):**
```json
{
  "error": "Invalid email or password"
}
```

---

#### POST /api/auth/signup

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error (400 Bad Request):**
```json
{
  "error": "Email already in use"
}
```

---

#### GET /api/auth/session

Get the current user's session.

**Response (200 OK):**
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "expires": "2025-06-30T10:00:00Z"
}
```

---

### Billing

#### GET /api/billing/subscription

Get the current user's subscription.

**Required:** Authenticated user

**Response (200 OK):**
```json
{
  "subscription": {
    "id": "sub_123",
    "status": "active",
    "plan": "pro",
    "priceId": "price_pro_123",
    "currentPeriodEnd": "2025-06-30T00:00:00Z",
    "cancelAtPeriodEnd": false
  }
}
```

**Response (404 Not Found):**
```json
{
  "error": "No active subscription"
}
```

---

#### POST /api/billing/checkout

Create a Stripe checkout session for subscription purchase.

**Required:** Authenticated user

**Request Body:**
```json
{
  "priceId": "price_pro_123"
}
```

**Response (200 OK):**
```json
{
  "sessionUrl": "https://checkout.stripe.com/session/..."
}
```

**Error (400 Bad Request):**
```json
{
  "error": "Invalid price ID"
}
```

---

#### POST /api/billing/cancel-subscription

Cancel the current user's subscription.

**Required:** Authenticated user

**Response (200 OK):**
```json
{
  "subscription": {
    "id": "sub_123",
    "status": "canceled",
    "cancelAtPeriodEnd": true
  }
}
```

---

### Webhooks

#### POST /api/webhooks/stripe

Stripe webhook endpoint for subscription events.

**Security:** Signature verification using `STRIPE_WEBHOOK_SECRET`

**Supported Events:**

**checkout.session.completed**
- Triggered after successful payment
- Creates subscription record in database
- Updates user subscription status

**customer.subscription.updated**
- Triggered on plan changes or renewals
- Updates subscription details (plan, period end)
- Syncs with database

**customer.subscription.deleted**
- Triggered on subscription cancellation
- Marks subscription as canceled in database

**Request Headers:**
```
Stripe-Signature: t=<timestamp>,v1=<signature>
Content-Type: application/json
```

**Request Body:**
```json
{
  "type": "checkout.session.completed",
  "data": {
    "object": { /* Stripe event object */ }
  }
}
```

**Response (200 OK):**
```json
{
  "received": true
}
```

**Error (400 Bad Request):**
```json
{
  "error": "Webhook Error: Invalid signature"
}
```

---

## Testing

### Local Webhook Testing

Use Stripe CLI to forward webhook events to your local machine:

```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli

# Forward events to localhost
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Trigger test events
stripe trigger checkout.session.completed
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted
```

### cURL Examples

**Sign In:**
```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Get Session:**
```bash
curl -X GET http://localhost:3000/api/auth/session \
  -H "Cookie: __Secure-authjs.session-token=..."
```

**Get Subscription:**
```bash
curl -X GET http://localhost:3000/api/billing/subscription \
  -H "Cookie: __Secure-authjs.session-token=..."
```

**Create Checkout:**
```bash
curl -X POST http://localhost:3000/api/billing/checkout \
  -H "Content-Type: application/json" \
  -H "Cookie: __Secure-authjs.session-token=..." \
  -d '{
    "priceId": "price_pro_123"
  }'
```

---

## Rate Limiting

The authentication endpoints are rate-limited with fixed windows (up to twice the limit can pass around a window boundary). Other endpoints are not limited.

| Endpoint | Per IP | Per email |
|----------|--------|-----------|
| `POST /api/auth/register` | 10 / hour | 5 / hour |
| `POST /api/auth/signin/resend` (login, registration, forgot password) | 10 / 15 min | 5 / 15 min |
| `GET`, `POST /api/auth/callback/resend` (magic link redemption) | 10 / 15 min | none |

A blocked request gets `429 Too Many Requests` with a `Retry-After` header; a `GET` on the magic link callback is redirected to `/api/auth/error?error=RateLimit` instead. The response is the same whether or not an account exists.

`POST /api/auth/signin/resend` must carry exactly one `email` value holding a plain address (no display name); anything else gets `400 Bad Request`.

**Keys.** `<action>:<ip|email>:<HMAC-SHA256>`, so the table stores no addresses. Emails are normalized like Auth.js does (lowercase, trimmed). IPv6 addresses are grouped by /64.

**Client IP.** Taken from `X-Forwarded-For`, counting `TRUSTED_PROXY_COUNT` (default 1) entries from the right. Without a proxy that sets this header, a client can spoof it and evade the IP limits; the per-email limits still apply. If the proxy does not set it at all, all users may share one bucket.

**Known trade-off.** Because of the per-email limit, someone can deliberately use up another address's quota and delay their sign-in link for one window. GitHub sign-in is not affected.

**Storage.** The `RateLimit` table in the application database. If it is unreachable, a per-process in-memory counter takes over.

## Errors & Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| `401 Unauthorized` | Missing or expired session | Sign in again |
| `400 Bad Request` | Invalid request body | Check JSON syntax and required fields |
| `500 Internal Server Error` | Server error (check logs) | Check server logs; contact support |
| Webhook signature invalid | Mismatched Stripe webhook secret | Verify `STRIPE_WEBHOOK_SECRET` in .env |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-06-30 | Initial API documentation |

---

## Support

For API questions or issues, check the [README](../README.md) or [CONTRIBUTING.md](../CONTRIBUTING.md).
