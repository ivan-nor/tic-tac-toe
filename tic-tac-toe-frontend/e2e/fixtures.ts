import { test as base, expect, type Page } from '@playwright/test'

/** Перед каждой загрузкой документа — фиксированный ru (не трогаем sessionStorage). */
export const test = base.extend({
  page: async ({ page }: { page: Page }, use: (page: Page) => Promise<void>) => {
    await page.addInitScript(() => {
      localStorage.setItem('locale', 'ru')
    })
    await use(page)
  },
})

export { expect }