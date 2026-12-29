# Next.js SaaS Starter

A production-ready SaaS boilerplate built with Next.js 16, TypeScript, PostgreSQL, Prisma, and NextAuth. Includes authentication, billing (Stripe), email notifications (Resend), and a responsive UI with TailwindCSS and shadcn/ui.

## Features

- **Authentication** – GitHub OAuth + email/password with NextAuth
- **Database** – PostgreSQL with Prisma ORM
- **Billing** – Stripe integration for subscriptions and webhooks
- **Email** – Resend for transactional emails
- **UI** – shadcn/ui components, TailwindCSS, responsive design
- **State Management** – Zustand for client-side state
- **Forms** – React Hook Form + Zod validation
- **Monitoring** – Sentry error tracking
- **Testing** – Playwright E2E, Vitest unit tests
- **Type Safety** – Full TypeScript coverage

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ (local or cloud)
- pnpm, npm, or yarn

## Quick Start

### 1. Clone & Install

```bash
git clone <repository-url>
cd next-saas-starter
pnpm install
```

### 2. Database Setup

Create a PostgreSQL database and configure the connection:

```bash
# Create database (if using local PostgreSQL)
createdb saas_starter

# Set DATABASE_URL in .env
echo 'DATABASE_URL="postgresql://user:password@localhost:5432/saas_starter"' >> .env

# Run migrations
pnpm exec prisma migrate dev --name init
```

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:
- **DATABASE_URL** – PostgreSQL connection string
- **NEXTAUTH_SECRET** – Generate with: `openssl rand -base64 32`
- **NEXTAUTH_URL** – http://localhost:3000 (dev), your domain (prod)
- **GITHUB_ID, GITHUB_SECRET** – From GitHub OAuth app settings
- **RESEND_API_KEY** – From Resend dashboard
- **EMAIL_FROM** – Your email address (e.g., noreply@yourdomain.com)
- **STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET** – From Stripe dashboard
- **NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY** – Public key for Stripe.js
- **SENTRY_DSN** – (Optional) From Sentry dashboard

### 4. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Auth pages (login, signup)
│   ├── (dashboard)/       # Protected dashboard pages
│   ├── (marketing)/       # Public marketing pages
│   ├── api/               # API routes
│   │   ├── auth/          # NextAuth configuration
│   │   └── webhooks/      # Stripe webhooks
│   └── layout.tsx         # Root layout
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utilities & configuration
│   ├── auth.ts          # Authentication helpers
│   ├── auth.config.ts   # NextAuth configuration
│   ├── email.ts         # Email sending (Resend)
│   └── prisma.ts        # Prisma client
├── store/               # Zustand stores
├── middleware.ts        # NextAuth middleware
└── prisma/
    └── schema.prisma    # Database schema
```

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Yes | Secret for NextAuth JWT signing |
| `NEXTAUTH_URL` | Yes | Application URL (http://localhost:3000 for dev) |
| `GITHUB_ID` | No | GitHub OAuth client ID |
| `GITHUB_SECRET` | No | GitHub OAuth client secret |
| `RESEND_API_KEY` | No | Resend API key for emails |
| `EMAIL_FROM` | No | Default sender email address |
| `STRIPE_SECRET_KEY` | No | Stripe secret API key |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key (client-side) |
| `SENTRY_DSN` | No | Sentry error tracking DSN |
| `NEXT_PUBLIC_APP_NAME` | No | Application name in UI |

## Development

Before pushing, `npm run verify` runs lint, type check, tests and build (Node 20+).

### Database Migrations

After schema changes, create and run migrations:

```bash
pnpm exec prisma migrate dev --name <migration-name>
```

### Database Studio

Inspect your database with Prisma Studio:

```bash
pnpm exec prisma studio
```

Opens at http://localhost:5555

### Linting

```bash
pnpm lint
```

### Building

```bash
pnpm build
```

### Production Server

```bash
pnpm start
```

## Authentication

This app uses [NextAuth](https://next-auth.js.org/) v5 with support for:

- **GitHub OAuth** – Configure in NextAuth config
- **Email/Password** – Requires custom provider setup
- **Middleware** – Protects dashboard routes via `src/middleware.ts`

Session data is stored in the database using Prisma adapter.

## Billing & Payments

[Stripe](https://stripe.com/) integration includes:

- Subscription management
- Webhook handling at `/api/webhooks/stripe`
- Webhook secret validation

To test locally, use [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Email Notifications

Transactional emails are sent via [Resend](https://resend.com/). Configure templates in `src/lib/email.ts`.

## API Routes

All API routes are located in `src/app/api/`. See [API Documentation](./docs/API.md) for endpoint details.

## Deployment

### Vercel

The easiest deployment option:

1. Push your repository to GitHub
2. Import project in Vercel dashboard
3. Add environment variables
4. Vercel auto-detects Next.js and deploys

### Docker

A `Dockerfile` is included:

```bash
docker build -t saas-starter .
docker run -p 127.0.0.1:3000:3000 saas-starter
```

A reverse proxy in front of the container is **required** in production, and it must set `X-Forwarded-For` (see [Auth rate limiting](#auth-rate-limiting)). Do not publish the port to the internet: clients could then forge the header and evade the IP limits.

### Manual (VPS/Cloud)

1. Push code to your server
2. Install dependencies: `pnpm install`
3. Build: `pnpm build`
4. Run: `pnpm start`
5. Use a process manager (PM2, systemd) to keep it running
6. Configure a reverse proxy (Nginx, Apache) in front

### Email lookup index

Run this once on every database, after the schema has been applied:

```bash
echo 'CREATE INDEX CONCURRENTLY IF NOT EXISTS "User_email_lower_idx" ON "User" (lower(btrim("email")));' \
  | npx prisma db execute --schema prisma/schema.prisma --stdin
```

- Without it, sign-up and magic link requests for an unknown address scan the whole `User` table. That costs database time, and on a large table the response time can reveal whether an account exists.
- Prisma cannot declare an expression index in `schema.prisma`; `prisma db push` leaves it in place.
- `CONCURRENTLY` does not block writes. If it fails it leaves an invalid index behind: drop `User_email_lower_idx` before running it again.

### Auth rate limiting

- Counters live in the `RateLimit` table: apply the schema (`npx prisma db push`, or your migration flow) when upgrading. Until then a weaker per-process in-memory limit is used.
- IP limits are only reliable behind a proxy that sets `X-Forwarded-For` (nginx: `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`). Set `TRUSTED_PROXY_COUNT` to the number of such proxies. Do not expose the app directly to the internet. A `client IP unknown` warning in the log means this is misconfigured.
- See [docs/API.md](./docs/API.md#rate-limiting) for the limits.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on reporting issues, making pull requests, and development setup.

## License

This project is licensed under the MIT License – see the LICENSE file for details.
