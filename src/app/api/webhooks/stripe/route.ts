import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/prisma'

export const getStripe = () =>
  new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-06-24.dahlia',
  })

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

/**
 * POST /api/webhooks/stripe
 *
 * Handle Stripe webhook events for subscription management.
 *
 * Listens to:
 * - checkout.session.completed – Create subscription after successful checkout
 * - customer.subscription.updated – Update subscription details (plan change, renewal)
 * - customer.subscription.deleted – Mark subscription as canceled
 *
 * @security Verifies Stripe signature using STRIPE_WEBHOOK_SECRET
 * @returns JSON response with { received: true } on success
 */
export async function POST(req: NextRequest) {
  const stripe = getStripe()
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutSessionCompleted(stripe, session)
        break
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(stripe, subscription)
        break
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await handleSubscriptionDeleted(subscription)
        break
      }
      default:
        console.log(`Unhandled Stripe event: ${event.type}`)
    }
  } catch (err) {
    console.error(`Error handling webhook ${event.type}:`, err)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

async function handleCheckoutSessionCompleted(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
) {
  if (session.mode !== 'subscription') return

  const customerId = session.customer as string
  const subscriptionId = session.subscription as string
  const userId = session.metadata?.userId
  if (!userId) return

  const [stripeSubscription, invoice] = await Promise.all([
    stripe.subscriptions.retrieve(subscriptionId),
    session.invoice
      ? stripe.invoices.retrieve(session.invoice as string)
      : Promise.resolve(null),
  ])

  await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      stripePriceId: stripeSubscription.items.data[0]?.price.id,
      status: stripeSubscription.status,
      currentPeriodEnd: invoice ? new Date(invoice.period_end * 1000) : null,
    },
    update: {
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      stripePriceId: stripeSubscription.items.data[0]?.price.id,
      status: stripeSubscription.status,
      currentPeriodEnd: invoice ? new Date(invoice.period_end * 1000) : null,
    },
  })
}

async function handleSubscriptionUpdated(stripe: Stripe, subscription: Stripe.Subscription) {
  const latestInvoiceId =
    typeof subscription.latest_invoice === 'string'
      ? subscription.latest_invoice
      : subscription.latest_invoice?.id

  const invoice = latestInvoiceId
    ? await stripe.invoices.retrieve(latestInvoiceId)
    : null

  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      stripePriceId: subscription.items.data[0]?.price.id,
      status: subscription.status,
      currentPeriodEnd: invoice ? new Date(invoice.period_end * 1000) : undefined,
    },
  })
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  await prisma.subscription.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'canceled',
    },
  })
}
