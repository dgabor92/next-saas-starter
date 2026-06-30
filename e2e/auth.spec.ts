import { test, expect } from '@playwright/test'

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('renders login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible()
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel(/password/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('shows validation errors on empty submit', async ({ page }) => {
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page.getByText(/invalid email/i)).toBeVisible()
  })

  test('shows validation error on invalid email', async ({ page }) => {
    await page.getByLabel(/email/i).fill('notanemail')
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page.getByText(/invalid email/i)).toBeVisible()
  })

  test('forgot password link navigates correctly', async ({ page }) => {
    await page.getByRole('link', { name: /forgot password/i }).click()
    await expect(page).toHaveURL('/forgot-password')
  })

  test('sign up link navigates to register', async ({ page }) => {
    await page.getByRole('link', { name: /sign up/i }).click()
    await expect(page).toHaveURL('/register')
  })
})

test.describe('Register page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register')
  })

  test('renders register form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /create an account/i })).toBeVisible()
    await expect(page.getByLabel(/full name/i)).toBeVisible()
    await expect(page.getByLabel(/email/i)).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByLabel(/confirm password/i)).toBeVisible()
  })

  test('shows validation error when passwords do not match', async ({ page }) => {
    await page.getByLabel(/full name/i).fill('Jane Doe')
    await page.getByLabel(/email/i).fill('jane@example.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByLabel(/confirm password/i).fill('different123')
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page.getByText(/passwords do not match/i)).toBeVisible()
  })

  test('shows error when name is too short', async ({ page }) => {
    await page.getByLabel(/full name/i).fill('A')
    await page.getByRole('button', { name: /create account/i }).click()
    await expect(page.getByText(/at least 2 characters/i)).toBeVisible()
  })

  test('sign in link navigates to login', async ({ page }) => {
    await page.getByRole('link', { name: /sign in/i }).click()
    await expect(page).toHaveURL('/login')
  })
})

test.describe('Auth redirect protection', () => {
  test('dashboard redirects unauthenticated users to login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })

  test('dashboard/settings redirects unauthenticated users', async ({ page }) => {
    await page.goto('/dashboard/settings')
    await expect(page).toHaveURL(/\/login/)
  })

  test('onboarding redirects unauthenticated users', async ({ page }) => {
    await page.goto('/onboarding')
    await expect(page).toHaveURL(/\/login/)
  })

  test('login URL preserves callbackUrl param', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/callbackUrl/)
  })
})

test.describe('Forgot password page', () => {
  test('renders form and shows success on submit', async ({ page }) => {
    await page.goto('/forgot-password')
    await expect(page.getByRole('heading', { name: /forgot/i })).toBeVisible()
    await page.getByLabel(/email/i).fill('test@example.com')
    await page.getByRole('button', { name: /send reset link/i }).click()
    await expect(page.getByText(/check your inbox/i)).toBeVisible()
  })
})
