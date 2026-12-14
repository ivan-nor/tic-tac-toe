import { test as base, expect } from '@playwright/test'

const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      localStorage.setItem('locale', 'en')
    })
    await use(page)
  },
})

test('FE-00 EN: guest home restricted heading', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: /access restricted/i }),
  ).toBeVisible()
})

test('login form EN heading', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
})