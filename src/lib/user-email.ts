import type { PrismaClient, User } from '@prisma/client'

/** The only form an address may be stored in. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/**
 * Finds the account for an address regardless of letter case. A lower case row wins; otherwise
 * rows stored before normalisation are searched, verified ones first.
 */
export async function findUserByEmail(db: PrismaClient, email: string): Promise<User | null> {
  const normalized = normalizeEmail(email)
  const exact = await db.user.findUnique({ where: { email: normalized } })
  if (exact) return exact

  // Not Prisma's `mode: 'insensitive'`: it uses ILIKE, where `_` in an address is a wildcard
  const [match] = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User"
    WHERE lower(btrim("email")) = ${normalized}
    ORDER BY ("emailVerified" IS NULL), "createdAt", "id"
    LIMIT 1`
  return match ? db.user.findUnique({ where: { id: match.id } }) : null
}
