import { test, expect } from './fixtures'
import { registerAndLogin, uniqueLogin } from './helpers/auth-flow'
import { expectNoHorizontalScroll, openMobileNav } from './helpers/layout'
import { playOneMoveVsComputer } from './helpers/vs-bot'

const mobile = { width: 375, height: 667 }
const tablet = { width: 768, height: 1024 }

async function loggedInOnGames(page: import('@playwright/test').Page) {
  const login = uniqueLogin('resp')
  await registerAndLogin(page, login, 'secret123')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/игры/i)
  return login
}

test.describe('Responsive (авторизованный сценарий)', () => {
  test.describe.configure({ mode: 'serial' })

  test.describe('375×667', () => {
    test.use({ viewport: mobile })

    test('home: панель доступа без горизонтального скролла', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByText(/доступ ограничен/i)).toBeVisible()
      await expectNoHorizontalScroll(page)
    })

    test('login: форма входа видна', async ({ page }) => {
      await page.goto('/login')
      await expect(page.getByRole('heading', { name: /вход/i })).toBeVisible()
      await expect(page.getByLabel(/логин/i)).toBeVisible()
      await expectNoHorizontalScroll(page)
    })

    test('games без сессии: redirect на home', async ({ page }) => {
      await page.goto('/games')
      await expect(page).toHaveURL(/redirect=\/games/)
      await expect(page.getByText(/доступ ограничен/i)).toBeVisible()
    })

    test('header: burger → «Создать игру», create и игра с ботом', async ({ page }) => {
      test.setTimeout(60_000)
      await loggedInOnGames(page)
      await expectNoHorizontalScroll(page)

      await openMobileNav(page)
      await page.getByRole('link', { name: /создать игру/i }).click()
      await expect(page).toHaveURL(/\/create-game/)
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/создать игру/i)
      await expectNoHorizontalScroll(page)

      await page.getByRole('button', { name: /с компьютером/i }).click()
      await expect(page).toHaveURL(/\/game\//)
      await playOneMoveVsComputer(page)
      await expectNoHorizontalScroll(page)
    })

    test('locale EN на /games: заголовок без скачка скролла', async ({ page }) => {
      await loggedInOnGames(page)
      await page
        .getByRole('group', { name: /язык|language/i })
        .getByRole('button', { name: 'EN' })
        .click()
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Games')
      await expectNoHorizontalScroll(page)
    })
  })

  test.describe('768×1024', () => {
    test.use({ viewport: tablet })

    test('games: список и навигация через burger', async ({ page }) => {
      await loggedInOnGames(page)
      await expectNoHorizontalScroll(page)
      await openMobileNav(page)
      await page.getByRole('link', { name: /создать игру/i }).click()
      await expect(page.getByRole('button', { name: /с человеком/i })).toBeVisible()
      await expectNoHorizontalScroll(page)
    })
  })
})