# Contributing to Next.js SaaS Starter

Thank you for your interest in contributing! This guide will help you get started.

## Getting Started

1. **Fork & Clone**
   ```bash
   git clone https://github.com/your-username/next-saas-starter.git
   cd next-saas-starter
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Setup Environment**
   ```bash
   cp .env.example .env
   # Fill in your database and service credentials
   pnpm exec prisma migrate dev
   ```

4. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running Tests

```bash
# Unit tests
pnpm test

# E2E tests (requires running dev server)
pnpm run dev &
pnpm exec playwright test
```

### Code Style

- Use TypeScript for all new code
- Follow ESLint configuration: `pnpm lint`
- Use single quotes in JavaScript/TypeScript
- Max line length: 100 characters (soft limit)

### Database Changes

After modifying `prisma/schema.prisma`:

```bash
pnpm exec prisma migrate dev --name describe-change
```

Commit both the schema and migration files.

### Commit Message Format

Use conventional commits for clarity:

```
feat(auth): add GitHub OAuth support
fix(api): handle webhook timeouts
docs(readme): update environment variables
style(ui): improve button padding
refactor(store): simplify state management
test(e2e): add login flow coverage
```

### Code Review Checklist

Before submitting a PR, ensure:

- [ ] Code is TypeScript with no `any` types (unless necessary)
- [ ] Tests pass: `pnpm test`
- [ ] Linting passes: `pnpm lint`
- [ ] Database schema is versioned (Prisma migration included)
- [ ] Environment variables documented in `.env.example`
- [ ] Commit messages follow conventional format
- [ ] No console logs or debug code left in
- [ ] PR description explains the "why"

## Architecture Guidelines

### Component Structure

- Page components in `src/app/`
- Reusable components in `src/components/`
- shadcn/ui components in `src/components/ui/`
- Avoid component nesting beyond 3 levels; extract to separate files

### API Routes

- Organize by feature: `src/app/api/feature/[id]/route.ts`
- Always validate input (use Zod for schemas)
- Return consistent error format
- Add JSDoc comments for public endpoints
- Document request/response in API.md

### Database

- One Prisma model per concept
- Use descriptive field names (avoid abbreviations)
- Always include timestamps: `createdAt`, `updatedAt`
- Use enums for fixed sets of values
- Document complex relationships with comments

### State Management

- Use Zustand for UI/client state
- Keep stores focused (one concern per store)
- Avoid storing server data in Zustand; use React Query

## Areas for Contribution

### High Priority

- [ ] Missing API endpoints documentation
- [ ] Email template examples
- [ ] Stripe webhook test scenarios
- [ ] Database seed script for development

### Good for Beginners

- [ ] UI component improvements
- [ ] Documentation updates
- [ ] Test coverage for utilities
- [ ] Error message clarity

### Discuss First

- Major architectural changes
- New dependencies
- Significant refactoring
- API design decisions

Open an issue first to discuss before implementing.

## Common Tasks

### Adding a New API Endpoint

1. Create route file: `src/app/api/feature/route.ts`
2. Add validation schema with Zod
3. Implement handler (GET, POST, etc.)
4. Add JSDoc comments
5. Update `docs/API.md`
6. Add E2E test in `e2e/`

Example:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';

const requestSchema = z.object({
  name: z.string().min(1),
});

/**
 * POST /api/items
 * 
 * Create a new item for the authenticated user.
 * 
 * @param name - Item name (required)
 * @returns Created item object
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name } = requestSchema.parse(body);

    // Create item in database
    const item = await prisma.item.create({
      data: {
        name,
        userId: session.user.id,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
```

### Adding a New Component

```typescript
import { ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Alert component for displaying messages.
 */
const alertVariants = cva(
  'rounded-lg border px-4 py-3 text-sm',
  {
    variants: {
      variant: {
        default: 'bg-blue-50 border-blue-200 text-blue-800',
        error: 'bg-red-50 border-red-200 text-red-800',
        success: 'bg-green-50 border-green-200 text-green-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  children: ReactNode;
}

export function Alert({ variant, className, children, ...props }: AlertProps) {
  return (
    <div className={cn(alertVariants({ variant }), className)} {...props}>
      {children}
    </div>
  );
}
```

### Adding a Database Migration

```bash
# Modify schema.prisma first
pnpm exec prisma migrate dev --name add-user-profile

# Review generated migration in prisma/migrations/
```

## Reporting Bugs

Include:

- OS and Node.js version
- Steps to reproduce
- Expected vs actual behavior
- Error message and stack trace
- Screenshots (if UI-related)

## Suggesting Features

Describe:

- Problem being solved
- Proposed solution
- Why it benefits the project
- Any alternatives considered

## Questions?

- Check existing issues and PRs
- Read the code comments
- Review the API documentation in `docs/`

Happy contributing!
