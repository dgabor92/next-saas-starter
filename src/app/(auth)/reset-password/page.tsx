import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

export const metadata: Metadata = { title: 'Set new password' }

export default function ResetPasswordPage() {
  return (
    <>
      <div className='mb-6 text-center'>
        <h1 className='text-2xl font-bold tracking-tight'>Set new password</h1>
        <p className='mt-1 text-sm text-muted-foreground'>
          Choose a strong password for your account.
        </p>
      </div>
      <ResetPasswordForm />
    </>
  )
}
