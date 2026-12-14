import { expect, type Page } from '@playwright/test'

export function uniqueLogin(prefix: string) {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 7)}`.slice(0, 32)
}

export async function registerAndLogin(page: Page, login: string, password: string) {
  await page.goto('/register')
  await page.getByLabel(/логин|login/i).fill(login)
  await page.getByLabel(/^пароль$|^password$/i).fill(password)
  await page.getByLabel(/повтор пароля|confirm password/i).fill(password)
  await page.getByRole('button', { name: /регистрация|sign up/i }).click()
  await expect(page).toHaveURL(/\/login/)
  await page.getByLabel(/логин|login/i).fill(login)
  await page.getByLabel(/^пароль$|^password$/i).fill(password)
  await page.locator('form').getByRole('button', { name: /войти|sign in/i }).click()
  await expect(page).toHaveURL(/\/games/)
}