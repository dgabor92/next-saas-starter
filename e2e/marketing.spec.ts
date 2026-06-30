import { test, expect } from '@playwright/test'

test.describe('Landing page', () => {
  test('hero section renders with CTA buttons', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /ship your saas/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /get started for free/i })).toBeVisible()
    await expect(page.getByRole('link', { name: /view pricing/i })).toBeVisible()
  })

  test('hero CTA navigates to register', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /get started for free/i }).click()
    await expect(page).toHaveURL('/register')
  })

  test('features section is visible', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Lightning Fast')).toBeVisible()
    await expect(page.getByText('Secure by Default')).toBeVisible()
    await expect(page.getByText('Analytics Ready')).toBeVisible()
  })

  test('navbar links work', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Pricing' }).first().click()
    await expect(page).toHaveURL('/pricing')
  })
})

test.describe('Pricing page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pricing')
  })

  test('all three plan cards are visible', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Free' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Pro' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Enterprise' })).toBeVisible()
  })

  test('plan prices are displayed', async ({ page }) => {
    await expect(page.getByText('$0')).toBeVisible()
    await expect(page.getByText('$29')).toBeVisible()
    await expect(page.getByText('Custom')).toBeVisible()
  })

  test('Free plan CTA navigates to register', async ({ page }) => {
    await page.getByRole('link', { name: 'Get started' }).click()
    await expect(page).toHaveURL('/register')
  })

  test('Pro plan CTA navigates to register with plan param', async ({ page }) => {
    await page.getByRole('link', { name: 'Start free trial' }).click()
    await expect(page).toHaveURL(/\/register\?plan=pro/)
  })

  test('Pro plan card has "Most popular" badge', async ({ page }) => {
    await expect(page.getByText('Most popular')).toBeVisible()
  })

  test('feature lists are visible on all cards', async ({ page }) => {
    await expect(page.getByText('1 project')).toBeVisible()
    await expect(page.getByText('Unlimited projects')).toBeVisible()
    await expect(page.getByText('SSO / SAML')).toBeVisible()
  })
})
