import { test, expect } from '@playwright/test'

test.describe('Error pages', () => {
  test('404 page shows for unknown route', async ({ page }) => {
    await page.goto('/this-page-does-not-exist-xyz')
    await expect(page.getByText('404')).toBeVisible()
    await expect(page.getByText(/page not found/i)).toBeVisible()
    await expect(page.getByRole('link', { name: /go home/i })).toBeVisible()
  })

  test('404 go home link navigates to landing', async ({ page }) => {
    await page.goto('/nonexistent-route')
    await page.getByRole('link', { name: /go home/i }).click()
    await expect(page).toHaveURL('/')
  })
})
