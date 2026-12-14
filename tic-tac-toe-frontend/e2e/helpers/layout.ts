import { expect, type Page } from '@playwright/test'

export async function expectNoHorizontalScroll(page: Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }))
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.clientWidth + 1)
}

export async function openMobileNav(page: Page) {
  await page.getByRole('button', { name: /меню|menu/i }).click()
}