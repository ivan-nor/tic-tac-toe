import { test, expect } from './fixtures'

test('renders home page for guest', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Добро пожаловать')
})
