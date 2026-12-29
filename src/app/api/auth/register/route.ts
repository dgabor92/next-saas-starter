import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { checkEmailLimit, checkIpLimit, tooManyRequests } from '@/lib/auth-rate-limit'
import { prisma } from '@/lib/prisma'
import { findUserByEmail, normalizeEmail } from '@/lib/user-email'

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().transform(normalizeEmail).pipe(z.string().email()),
})

export async function POST(req: NextRequest) {
  const ipRetryAfter = await checkIpLimit('register', req.headers)
  if (ipRetryAfter !== null) return tooManyRequests(ipRetryAfter)

  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const { name, email } = parsed.data

  // Applied to every address alike, so the response does not reveal whether an account exists
  const emailRetryAfter = await checkEmailLimit('register', email)
  if (emailRetryAfter !== null) return tooManyRequests(emailRetryAfter)

  // The request is unauthenticated, so an existing account must never be modified
  // The lookup also catches mixed case rows, which the unique index treats as different
  if (!(await findUserByEmail(prisma, email))) {
    await prisma.user.createMany({ data: [{ name, email }], skipDuplicates: true })
  }

  return NextResponse.json({ ok: true })
}
