import { test, expect } from '@playwright/test'

test.describe('Pricing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pricing')
  })

  test('renders all pricing plans', async ({ page }) => {
    // Verify pricing page title
    await expect(page.getByRole('heading', { name: /pricing/i })).toBeVisible()

    // Check for all three plan cards
    await expect(page.getByRole('heading', { name: /free/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /pro/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /enterprise/i })).toBeVisible()
  })

  test('displays plan features', async ({ page }) => {
    // Free plan features
    await expect(page.getByText(/1 project/i)).toBeVisible()
    await expect(page.getByText(/up to 3 team members/i)).toBeVisible()
    await expect(page.getByText(/1 gb storage/i)).toBeVisible()

    // Pro plan features
    await expect(page.getByText(/unlimited projects/i)).toBeVisible()
    await expect(page.getByText(/up to 20 team members/i)).toBeVisible()
    await expect(page.getByText(/20 gb storage/i)).toBeVisible()
    await expect(page.getByText(/priority support/i)).toBeVisible()

    // Enterprise features
    await expect(page.getByText(/dedicated support/i)).toBeVisible()
    await expect(page.getByText(/sso \/ saml/i)).toBeVisible()
  })

  test('displays pricing amounts correctly', async ({ page }) => {
    // Check prices
    await expect(page.getByText(/\$0/)).toBeVisible() // Free
    await expect(page.getByText(/\$29/)).toBeVisible() // Pro
    await expect(page.getByText(/custom/i)).toBeVisible() // Enterprise
  })

  test('free plan CTA links to register', async ({ page }) => {
    const freeCtaButton = page
      .locator('card')
      .filter({ has: page.getByRole('heading', { name: /free/i }) })
      .getByRole('link', { name: /get started/i })

    await freeCtaButton.click()
    await expect(page).toHaveURL('/register')
  })

  test('pro plan CTA links to register with plan parameter', async ({ page }) => {
    const proCtaButton = page
      .locator('card')
      .filter({ has: page.getByRole('heading', { name: /pro/i }) })
      .getByRole('link', { name: /start free trial/i })

    await proCtaButton.click()
    await expect(page).toHaveURL(/\/register\?plan=pro/)
  })

  test('displays pro plan as most popular', async ({ page }) => {
    // Pro plan should have a "Most popular" badge
    const proCard = page
      .locator('card')
      .filter({ has: page.getByRole('heading', { name: /pro/i }) })

    await expect(proCard.getByText(/most popular/i)).toBeVisible()
  })

  test('displays free trial notice', async ({ page }) => {
    await expect(page.getByText(/14-day free trial/i)).toBeVisible()
    await expect(page.getByText(/no credit card required/i)).toBeVisible()
  })

  test('displays comparison link', async ({ page }) => {
    const compareLink = page.getByRole('link', { name: /compare all features/i })
    await expect(compareLink).toBeVisible()
  })

  test('enterprise plan CTA opens email', async ({ page }) => {
    const enterpriseCtaLink = page
      .locator('card')
      .filter({ has: page.getByRole('heading', { name: /enterprise/i }) })
      .getByRole('link', { name: /contact sales/i })

    // Check href is mailto
    await expect(enterpriseCtaLink).toHaveAttribute('href', /^mailto:/)
  })
})
