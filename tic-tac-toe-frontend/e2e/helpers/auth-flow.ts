import { expect, type Page } from '@playwright/test'

export function uniqueLogin(prefix: string) {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 7)}`.slice(0, 32)
}

export async function registerUser(page: Page, login: string, password: string) {
  await page.goto('/register')
  await page.getByLabel(/логин|login/i).fill(login)
  await page.getByLabel(/^пароль$|^password$/i).fill(password)
  await page.getByLabel(/повтор пароля|confirm password/i).fill(password)
  await page.getByRole('button', { name: /регистрация|sign up/i }).click()
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 })
}

export async function registerAndLogin(page: Page, login: string, password: string) {
  await registerUser(page, login, password)
  await page.goto('/games')
  await expect(page).toHaveURL(/\/games/, { timeout: 15_000 })
}

export async function logoutToLogin(page: Page) {
  await page.getByRole('button', { name: /выйти|logout/i }).first().click()
  await expect(page).toHaveURL(/\/login/, { timeout: 15_000 })
}

export async function loginUser(
  page: Page,
  login: string,
  password: string,
  expectUrl: RegExp = /\/games/,
) {
  await page.getByLabel(/логин|login/i).fill(login)
  await page.getByLabel(/^пароль$|^password$/i).fill(password)
  await page.locator('form').getByRole('button', { name: /войти|sign in/i }).click()
  await expect(page).toHaveURL(expectUrl, { timeout: 15_000 })
}