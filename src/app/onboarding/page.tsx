'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Building2, Users, Rocket } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const steps = [
  { id: 1, label: 'Workspace', icon: Building2 },
  { id: 2, label: 'Team', icon: Users },
  { id: 3, label: 'Launch', icon: Rocket },
]

const workspaceSchema = z.object({
  name: z.string().min(2, 'Workspace name must be at least 2 characters'),
})
type WorkspaceValues = z.infer<typeof workspaceSchema>

const teamSchema = z.object({
  invite: z.string().email('Invalid email').optional().or(z.literal('')),
})
type TeamValues = z.infer<typeof teamSchema>

function Step1({ onNext }: { onNext: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<WorkspaceValues>({
    resolver: zodResolver(workspaceSchema),
  })
  return (
    <form onSubmit={handleSubmit(onNext)} className='space-y-4'>
      <div className='space-y-1'>
        <Label htmlFor='name'>Workspace name</Label>
        <Input id='name' placeholder='Acme Inc.' {...register('name')} aria-invalid={!!errors.name} />
        {errors.name && <p className='text-xs text-destructive'>{errors.name.message}</p>}
      </div>
      <Button type='submit' className='w-full'>Continue</Button>
    </form>
  )
}

function Step2({ onNext }: { onNext: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<TeamValues>({
    resolver: zodResolver(teamSchema),
  })
  return (
    <form onSubmit={handleSubmit(onNext)} className='space-y-4'>
      <div className='space-y-1'>
        <Label htmlFor='invite'>Invite a teammate (optional)</Label>
        <Input id='invite' type='email' placeholder='colleague@example.com' {...register('invite')} aria-invalid={!!errors.invite} />
        {errors.invite && <p className='text-xs text-destructive'>{errors.invite.message}</p>}
      </div>
      <Button type='submit' className='w-full'>Continue</Button>
      <Button type='button' variant='ghost' className='w-full' onClick={onNext}>
        Skip for now
      </Button>
    </form>
  )
}

function Step3({ onFinish }: { onFinish: () => void }) {
  return (
    <div className='space-y-6 text-center'>
      <div className='flex justify-center'>
        <div className='flex size-16 items-center justify-center rounded-full bg-primary/10'>
          <CheckCircle className='size-8 text-primary' />
        </div>
      </div>
      <div>
        <h3 className='font-semibold'>You&apos;re all set!</h3>
        <p className='mt-1 text-sm text-muted-foreground'>
          Your workspace is ready. Time to build something great.
        </p>
      </div>
      <Button className='w-full' onClick={onFinish}>Go to dashboard</Button>
    </div>
  )
}

export default function OnboardingPage() {
  const [current, setCurrent] = useState(1)
  const router = useRouter()

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4'>
      <div className='w-full max-w-md'>
        {/* Progress */}
        <div className='mb-8 flex items-center justify-center gap-0'>
          {steps.map((step, i) => (
            <div key={step.id} className='flex items-center'>
              <div className='flex flex-col items-center'>
                <div
                  className={cn(
                    'flex size-10 items-center justify-center rounded-full border-2 transition-colors',
                    current > step.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : current === step.id
                        ? 'border-primary bg-background text-primary'
                        : 'border-border bg-background text-muted-foreground',
                  )}
                >
                  {current > step.id ? (
                    <CheckCircle className='size-5' />
                  ) : (
                    <step.icon className='size-4' />
                  )}
                </div>
                <span className='mt-1 text-xs text-muted-foreground'>{step.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    'mb-4 h-px w-16 transition-colors',
                    current > step.id ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className='rounded-xl border border-border bg-background p-8 shadow-sm'>
          {current === 1 && (
            <>
              <h2 className='mb-1 text-xl font-bold'>Name your workspace</h2>
              <p className='mb-6 text-sm text-muted-foreground'>
                This will be the name of your team&apos;s space.
              </p>
              <Step1 onNext={() => setCurrent(2)} />
            </>
          )}
          {current === 2 && (
            <>
              <h2 className='mb-1 text-xl font-bold'>Invite your team</h2>
              <p className='mb-6 text-sm text-muted-foreground'>
                Collaborate better together.
              </p>
              <Step2 onNext={() => setCurrent(3)} />
            </>
          )}
          {current === 3 && (
            <Step3 onFinish={() => router.push('/dashboard')} />
          )}
        </div>
      </div>
    </div>
  )
}
