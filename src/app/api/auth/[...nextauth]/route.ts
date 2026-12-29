import type { NextRequest } from 'next/server'
import { handlers } from '@/lib/auth'
import { limitAuthRequest } from '@/lib/auth-rate-limit'

export async function GET(req: NextRequest) {
  return (await limitAuthRequest(req)) ?? handlers.GET(req)
}

export async function POST(req: NextRequest) {
  return (await limitAuthRequest(req)) ?? handlers.POST(req)
}
