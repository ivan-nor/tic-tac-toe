import { test, expect } from './fixtures'

test('renders home page for guest', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: /доступ ограничен/i }),
  ).toBeVisible()
})