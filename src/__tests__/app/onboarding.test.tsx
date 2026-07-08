import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mockPush = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

vi.mock('lucide-react', () => ({
  Building2: () => <span data-testid="building-icon">🏢</span>,
  Users: () => <span data-testid="users-icon">👥</span>,
  Rocket: () => <span data-testid="rocket-icon">🚀</span>,
  CheckCircle: () => <span data-testid="check-icon">✓</span>,
}))

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, type, variant, ...props }: any) => (
    <button {...props} type={type} onClick={onClick} data-variant={variant}>
      {children}
    </button>
  ),
}))

vi.mock('@/components/ui/input', () => ({
  Input: (props: any) => <input {...props} />,
}))

vi.mock('@/components/ui/label', () => ({
  Label: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
}))

vi.mock('@/lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}))

import OnboardingPage from '@/app/onboarding/page'

describe('OnboardingPage', () => {
  beforeEach(() => {
    mockPush.mockClear()
  })

  it('renders initial step (Workspace)', () => {
    render(<OnboardingPage />)

    expect(screen.getByText('Name your workspace')).toBeInTheDocument()
    expect(screen.getByText(/This will be the name of your team/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Acme Inc.')).toBeInTheDocument()
  })

  it('renders progress indicators with all steps', () => {
    render(<OnboardingPage />)

    expect(screen.getByText('Workspace')).toBeInTheDocument()
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(screen.getByText('Launch')).toBeInTheDocument()
  })

  it('validates workspace name (min 2 chars)', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    const continueBtn = screen.getByRole('button', { name: /continue/i })

    await user.type(nameInput, 'A')
    await user.click(continueBtn)

    // Error message should appear for name < 2 chars
    await waitFor(() => {
      expect(screen.getByText(/workspace name must be at least 2 characters/i)).toBeInTheDocument()
    })
  })

  it('progresses from Step1 to Step2 with valid workspace name', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    const continueBtn = screen.getByRole('button', { name: /continue/i })

    await user.type(nameInput, 'My Workspace')
    await user.click(continueBtn)

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
      expect(screen.getByText(/Collaborate better together/i)).toBeInTheDocument()
    })
  })

  it('accepts optional email invite or skips', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1: enter workspace name
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
    })

    // Step2: verify skip button exists
    const skipBtn = screen.getByRole('button', { name: /skip for now/i })
    expect(skipBtn).toBeInTheDocument()
  })

  it('validates email format in team invite', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
    })

    // Step2: enter invalid email
    const emailInput = screen.getByPlaceholderText('colleague@example.com')
    const continueBtn = screen.getAllByRole('button', { name: /continue/i })[0]

    await user.type(emailInput, 'invalid-email')
    await user.click(continueBtn)

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument()
    })
  })

  it('progresses to Step3 (success) when skipping team invite', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
    })

    // Step2: skip
    const skipBtn = screen.getByRole('button', { name: /skip for now/i })
    await user.click(skipBtn)

    await waitFor(() => {
      expect(screen.getByText(/You're all set!/i)).toBeInTheDocument()
      expect(screen.getByText(/Your workspace is ready/i)).toBeInTheDocument()
    })
  })

  it('renders success state with go to dashboard button', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
    })

    // Step2: skip
    const skipBtn = screen.getByRole('button', { name: /skip for now/i })
    await user.click(skipBtn)

    await waitFor(() => {
      expect(screen.getByText(/You're all set!/i)).toBeInTheDocument()
    })

    // Step3: verify dashboard button
    const dashboardBtn = screen.getByRole('button', { name: /go to dashboard/i })
    expect(dashboardBtn).toBeInTheDocument()
  })

  it('calls router.push when completing onboarding', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    await waitFor(() => {
      expect(screen.getByText('Invite your team')).toBeInTheDocument()
    })

    // Step2: skip
    const skipBtn = screen.getByRole('button', { name: /skip for now/i })
    await user.click(skipBtn)

    await waitFor(() => {
      expect(screen.getByText(/You're all set!/i)).toBeInTheDocument()
    })

    // Step3: click dashboard button
    const dashboardBtn = screen.getByRole('button', { name: /go to dashboard/i })
    await user.click(dashboardBtn)

    expect(mockPush).toHaveBeenCalledWith('/dashboard')
  })

  it('renders check icon when step is completed', async () => {
    const user = userEvent.setup()
    render(<OnboardingPage />)

    // Step1
    const nameInput = screen.getByPlaceholderText('Acme Inc.')
    await user.type(nameInput, 'My Workspace')
    await user.click(screen.getAllByRole('button', { name: /continue/i })[0])

    // After Step1, step 1 should show checkmark
    await waitFor(() => {
      expect(screen.getAllByTestId('check-icon').length).toBeGreaterThan(0)
    })
  })
})
