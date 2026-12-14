import { test, expect } from './fixtures'
import type { Page } from '@playwright/test'

function uniqueLogin(prefix: string) {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 7)}`.slice(0, 32)
}

async function fillLoginForm(page: Page, login: string, password: string) {
  await page.getByLabel(/логин/i).fill(login)
  await page.getByLabel(/^пароль$/i).fill(password)
}

async function registerUser(page: Page, login: string, password: string) {
  await page.goto('/register')
  await page.getByLabel(/логин/i).fill(login)
  await page.getByLabel(/^пароль$/i).fill(password)
  await page.getByLabel(/повтор пароля/i).fill(password)
  await page.getByRole('button', { name: /регистрация/i }).click()
  await expect(page).toHaveURL(/\/login/)
}

async function loginUser(page: Page, login: string, password: string) {
  await fillLoginForm(page, login, password)
  await page.locator('form').getByRole('button', { name: /войти/i }).click()
  await expect(page).toHaveURL(/\/games/)
}

async function submitLoginForm(page: Page, login: string, password: string) {
  await fillLoginForm(page, login, password)
  await page.locator('form').getByRole('button', { name: /войти/i }).click()
}

test.describe('Auth e2e (FE-01–FE-08)', () => {
  test.describe.configure({ mode: 'serial' })

  test('FE-01: гость на / видит панель входа и регистрации', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText(/доступ ограничен/i)).toBeVisible()
    const panel = page.locator('.card-body')
    await expect(panel.getByRole('link', { name: /войти/i })).toBeVisible()
    await expect(panel.getByRole('link', { name: /регистрация/i })).toBeVisible()
  })

  test('FE-02: регистрация → login → вход → /games', async ({ page }) => {
    const login = uniqueLogin('fe02')
    await registerUser(page, login, 'secret123')
    await loginUser(page, login, 'secret123')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Игры')
  })

  test('FI-01b: короткий пароль на login → toast валидации', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel(/логин/i).fill('alice')
    await page.getByLabel(/^пароль$/i).fill('short')
    await page.locator('form').getByRole('button', { name: /войти/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.locator('.Toastify__toast--error')).toContainText(
      /пароль не короче 6/i,
    )
  })

  test('FI-01: пустой submit login → toast, остаёмся на login', async ({ page }) => {
    await page.goto('/login')
    await page.locator('form').getByRole('button', { name: /войти/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.locator('.Toastify__toast--error')).toContainText(/укажите логин/i)
  })

  test('FI-06: register — пароли не совпали → toast', async ({ page }) => {
    await page.goto('/register')
    await page.getByLabel(/логин/i).fill('user123')
    await page.getByLabel(/^пароль$/i).fill('abcdef')
    await page.getByLabel(/повтор пароля/i).fill('ghijkl')
    await page.getByRole('button', { name: /регистрация/i }).click()
    await expect(page).toHaveURL(/\/register/)
    await expect(page.locator('.Toastify__toast--error')).toContainText(/пароли не совпадают/i)
  })

  test('FI-08: повторная регистрация → toast дубликата', async ({ page }) => {
    const login = uniqueLogin('fi08')
    const password = 'secret123'
    await registerUser(page, login, password)
    await page.goto('/register')
    await page.getByLabel(/логин/i).fill(login)
    await page.getByLabel(/^пароль$/i).fill(password)
    await page.getByLabel(/повтор пароля/i).fill(password)
    await page.getByRole('button', { name: /регистрация/i }).click()
    await expect(page).toHaveURL(/\/register/)
    await expect(page.locator('.Toastify__toast--error')).toContainText(
      /пользователь с таким логином уже существует/i,
    )
  })

  test('FE-03: неверный пароль → toast, остаёмся на login', async ({ page }) => {
    const login = uniqueLogin('fe03')
    await registerUser(page, login, 'right12')
    await fillLoginForm(page, login, 'wrong1')
    await page.locator('form').getByRole('button', { name: /войти/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await expect(page.locator('.Toastify__toast--error')).toContainText(
      /неверный логин или пароль/i,
    )
  })

  test('FE-04: logout → login → reload → повторный вход', async ({ page }) => {
    const login = uniqueLogin('fe04')
    const password = 'passw1'
    await registerUser(page, login, password)
    await loginUser(page, login, password)

    await page.getByRole('button', { name: /выйти/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await page.reload()
    await expect(page).toHaveURL(/\/login/)

    await loginUser(page, login, password)
  })

  test('FE-05: после входа reload сохраняет сессию', async ({ page }) => {
    const login = uniqueLogin('fe05')
    const password = 'passw1'
    await registerUser(page, login, password)
    await loginUser(page, login, password)
    await page.reload()
    await expect(page).toHaveURL(/\/games/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Игры', {
      timeout: 15_000,
    })
  })

  test('FE-06: /games без сессии → /?redirect=/games', async ({ page }) => {
    await page.goto('/games')
    await expect(page).toHaveURL(/redirect=\/games/)
    await expect(page.getByText(/доступ ограничен/i)).toBeVisible()
  })

  test('FE-07: /login при активной сессии → /games', async ({ page }) => {
    const login = uniqueLogin('fe07')
    const password = 'passw1'
    await registerUser(page, login, password)
    await loginUser(page, login, password)
    await page.goto('/login')
    await expect(page).toHaveURL(/\/games/)
  })

  test('FE-08: /game/:uuid без сессии → home с redirect', async ({ page }) => {
    await page.goto('/game/00000000-0000-0000-0000-000000000099')
    await expect(page).toHaveURL(/redirect=\/game\//)
    await expect(page.getByText(/доступ ограничен/i)).toBeVisible()
  })

  test('FI-04: login с ?redirect=/game/<uuid> → после входа на игру', async ({ page }) => {
    const login = uniqueLogin('fi04')
    const password = 'secret123'
    await registerUser(page, login, password)
    await loginUser(page, login, password)

    await page.goto('/create-game')
    await page.getByRole('button', { name: /с компьютером/i }).click()
    await expect(page).toHaveURL(/\/game\/([a-f0-9-]+)/)
    const uuid = page.url().match(/\/game\/([a-f0-9-]+)/)![1]

    await page.getByRole('button', { name: /выйти/i }).click()
    await expect(page).toHaveURL(/\/login/)

    await page.goto(`/login?redirect=${encodeURIComponent(`/game/${uuid}`)}`)
    await submitLoginForm(page, login, password)
    await expect(page).toHaveURL(new RegExp(`/game/${uuid}`))
  })

  test('FI-05: login с ?redirect=https://evil → после входа на /games', async ({ page }) => {
    const login = uniqueLogin('fi05')
    const password = 'secret123'
    await registerUser(page, login, password)
    await page.goto('/login?redirect=https://evil.example/phish')
    await submitLoginForm(page, login, password)
    await expect(page).toHaveURL(/\/games/)
    await expect(page).not.toHaveURL(/evil/)
  })
})
