import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { checkEmailLimit, checkIpLimit, tooManyRequests } from '@/lib/auth-rate-limit'
import { prisma } from '@/lib/prisma'

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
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

  await prisma.user.upsert({
    where: { email },
    create: { name, email },
    update: { name },
  })

  return NextResponse.json({ ok: true })
}
