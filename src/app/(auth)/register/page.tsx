import type { Metadata } from 'next'
import { RegisterForm } from '@/components/auth/RegisterForm'

export const metadata: Metadata = { title: 'Create account' }

export default function RegisterPage() {
  return (
    <>
      <div className='mb-6 text-center'>
        <h1 className='text-2xl font-bold tracking-tight'>Create an account</h1>
        <p className='mt-1 text-sm text-muted-foreground'>
          Start your 14-day free trial today
        </p>
      </div>
      <RegisterForm />
    </>
  )
}
