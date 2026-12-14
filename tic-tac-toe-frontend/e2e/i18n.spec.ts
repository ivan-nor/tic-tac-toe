import { test as base, expect } from '@playwright/test'

const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      localStorage.setItem('locale', 'en')
    })
    await use(page)
  },
})

test('FE-00 EN: home welcome heading', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/welcome/i)
})

test('login form EN legend', async ({ page }) => {
  await page.goto('/login')
  await expect(page.locator('legend')).toContainText(/sign in/i)
})