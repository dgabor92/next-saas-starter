import { Resend } from 'resend'

const getResend = () => new Resend(process.env.RESEND_API_KEY!)

const FROM = process.env.EMAIL_FROM ?? 'noreply@yourdomain.com'
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS App'

export async function sendMagicLink(to: string, url: string) {
  return getResend().emails.send({
    from: FROM,
    to,
    subject: `Sign in to ${APP_NAME}`,
    html: `
      <p>Click the link below to sign in:</p>
      <p><a href="${url}">Sign in to ${APP_NAME}</a></p>
      <p>This link expires in 24 hours. If you didn't request this, you can ignore this email.</p>
    `,
  })
}

export async function sendWelcome(to: string, name?: string | null) {
  return getResend().emails.send({
    from: FROM,
    to,
    subject: `Welcome to ${APP_NAME}`,
    html: `
      <p>Hi${name ? ` ${name}` : ''},</p>
      <p>Welcome to ${APP_NAME}! We're glad to have you.</p>
      <p>Get started by exploring your dashboard.</p>
    `,
  })
}

export async function sendInvoice(
  to: string,
  invoiceUrl: string,
  amount: number,
  currency: string,
  periodEnd: Date,
) {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount / 100)

  return getResend().emails.send({
    from: FROM,
    to,
    subject: `Your ${APP_NAME} invoice`,
    html: `
      <p>Thank you for your payment of <strong>${formatted}</strong>.</p>
      <p>Your subscription is active until ${periodEnd.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.</p>
      <p><a href="${invoiceUrl}">View invoice</a></p>
    `,
  })
}
