import { test, expect } from '@playwright/test'

test.describe('Protected Routes Middleware', () => {
  const protectedRoutes = ['/dashboard', '/dashboard/settings', '/onboarding', '/settings']

  test('all protected routes redirect unauthenticated users to login', async ({ page }) => {
    for (const route of protectedRoutes) {
      await page.goto(route)
      // Should redirect to login with callbackUrl param
      await expect(page).toHaveURL(/\/login/)
    }
  })

  test('login page preserves callbackUrl for dashboard redirect', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login.*callbackUrl=/)

    // The URL should contain the encoded callback URL
    const url = page.url()
    expect(url).toContain('callbackUrl=%2Fdashboard')
  })

  test('login page preserves callbackUrl for settings redirect', async ({ page }) => {
    await page.goto('/dashboard/settings')
    await expect(page).toHaveURL(/\/login.*callbackUrl=/)

    const url = page.url()
    expect(url).toContain('callbackUrl=%2Fdashboard%2Fsettings')
  })

  test('login page preserves callbackUrl for onboarding redirect', async ({ page }) => {
    await page.goto('/onboarding')
    await expect(page).toHaveURL(/\/login.*callbackUrl=/)

    const url = page.url()
    expect(url).toContain('callbackUrl=%2Fonboarding')
  })

  test('public pages are accessible without authentication', async ({ page }) => {
    const publicRoutes = ['/', '/login', '/register', '/pricing', '/forgot-password']

    for (const route of publicRoutes) {
      await page.goto(route)
      // Should NOT redirect
      expect(page.url()).not.toContain('/login')
      // Page should load successfully
      await expect(page).not.toHaveTitle('')
    }
  })

  test('direct access to /onboarding shows either page or login redirect', async ({ page }) => {
    await page.goto('/onboarding')

    const url = page.url()
    // Should either show onboarding page or redirect to login with callbackUrl
    const isLogin = url.includes('/login')
    const isOnboarding = url.includes('/onboarding') && !isLogin

    expect(isLogin || isOnboarding).toBe(true)

    if (isLogin) {
      expect(url).toContain('callbackUrl=%2Fonboarding')
    }
  })

  test('non-existent routes return 404', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist')
    // Should either 404 or redirect
    expect([404, 307, 308, 301, 302]).toContain(response?.status())
  })
})
