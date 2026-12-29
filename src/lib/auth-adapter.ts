import { PrismaAdapter } from '@auth/prisma-adapter'
import type { PrismaClient } from '@prisma/client'
import type { Adapter } from 'next-auth/adapters'
import { findUserByEmail, normalizeEmail } from '@/lib/user-email'

/** Prisma adapter that looks up and stores email addresses case-insensitively. */
export function createAuthAdapter(prisma: PrismaClient): Adapter {
  const adapter = PrismaAdapter(prisma)

  return {
    ...adapter,
    createUser: (user) => adapter.createUser!({ ...user, email: normalizeEmail(user.email) }),
    getUserByEmail: (email) => findUserByEmail(prisma, email),
  }
}
