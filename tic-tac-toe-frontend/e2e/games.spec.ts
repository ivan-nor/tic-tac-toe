import { test, expect } from './fixtures'
import type { Page, Route } from '@playwright/test'

const CellEmpty = 0
const CellP1 = 1
const CellP2 = 2

type GameDto = {
  uuid: string
  board: number[][]
  creatorId: string
  creatorLogin: string
  opponentId: string | null
  opponentLogin: string | null
  vsComputer: boolean
}

function emptyBoard(): number[][] {
  return [
    [CellEmpty, CellEmpty, CellEmpty],
    [CellEmpty, CellEmpty, CellEmpty],
    [CellEmpty, CellEmpty, CellEmpty],
  ]
}

function gameDto(partial: Partial<GameDto> & { uuid: string }): GameDto {
  return {
    board: emptyBoard(),
    creatorId: 'creator-id',
    creatorLogin: 'alice',
    opponentId: 'opponent-id',
    opponentLogin: 'bob',
    vsComputer: false,
    ...partial,
  }
}

async function fulfillJson(route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  })
}

function isApiRequest(route: Route): boolean {
  const type = route.request().resourceType()
  return type === 'xhr' || type === 'fetch'
}

function uniqueLogin(prefix: string) {
  return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 7)}`.slice(0, 32)
}

async function registerAndLogin(page: Page, login: string, password: string) {
  await page.goto('/register')
  await page.getByLabel(/логин/i).fill(login)
  await page.getByLabel(/^пароль$/i).fill(password)
  await page.getByLabel(/повтор пароля/i).fill(password)
  await page.getByRole('button', { name: /регистрация/i }).click()
  await expect(page).toHaveURL(/\/login/)
  await page.getByLabel(/логин/i).fill(login)
  await page.getByLabel(/^пароль$/i).fill(password)
  await page.locator('form').getByRole('button', { name: /войти/i }).click()
  await expect(page).toHaveURL(/\/games/)
}

function boardCells(page: Page) {
  return page.locator('.grid-cols-3 button')
}

function gameStatusLine(page: Page) {
  return page.locator('p.font-semibold')
}

function boardSpinner(page: Page) {
  return page.locator('.card-body .loading-spinner')
}

async function waitForBoardReady(page: Page, timeout = 25_000) {
  await expect(boardSpinner(page)).toBeHidden({ timeout })
}

async function waitForMyTurn(page: Page, timeout = 25_000) {
  await expect(gameStatusLine(page)).toContainText(/ваш ход/i, { timeout })
  await waitForBoardReady(page)
}

async function clickFirstEnabledCell(page: Page) {
  const cells = boardCells(page)
  const count = await cells.count()
  for (let i = 0; i < count; i += 1) {
    const cell = cells.nth(i)
    if (await cell.isEnabled()) {
      await cell.click()
      return true
    }
  }
  return false
}

/** Ходы против бота: ждём «Ваш ход», клик, ответ API; до модалки конца партии. */
async function playVsComputerUntilModal(page: Page, maxMoves = 12) {
  const endModal = page.locator('dialog.modal-open')
  for (let i = 0; i < maxMoves; i += 1) {
    if (await endModal.isVisible()) {
      return
    }
    await waitForMyTurn(page)
    const clicked = await clickFirstEnabledCell(page)
    expect(clicked).toBe(true)
    await waitForBoardReady(page)
  }
}

test.describe('Games e2e (FE-09…FE-13)', () => {
  test.describe.configure({ mode: 'serial' })

  test('FE-09: неизвестный путь → NotFound', async ({ page }) => {
    await page.goto('/no-such-route-xyz')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/страница не найдена/i)
  })

  test('FE-10: бот — ход игрока и ответ O', async ({ page }) => {
    const login = uniqueLogin('fe10')
    await registerAndLogin(page, login, 'secret123')
    await page.goto('/create-game')
    await page.getByRole('button', { name: /с компьютером/i }).click()
    await expect(page).toHaveURL(/\/game\//)
    await waitForMyTurn(page)
    await clickFirstEnabledCell(page)
    await waitForBoardReady(page)
    await expect(boardCells(page).filter({ hasText: 'O' })).toHaveCount(1, { timeout: 25_000 })
  })

  test('FE-11: игра с ботом до модалки конца', async ({ page }) => {
    test.setTimeout(90_000)
    const login = uniqueLogin('fe11')
    await registerAndLogin(page, login, 'secret123')
    await page.goto('/create-game')
    await page.getByRole('button', { name: /с компьютером/i }).click()
    await expect(page).toHaveURL(/\/game\//)

    await playVsComputerUntilModal(page)

    const endModal = page.locator('dialog.modal-open')
    await expect(endModal).toBeVisible({ timeout: 15_000 })
    await expect(endModal).toContainText(/победа|поражение|ничья/i)
  })

  test('FE-12: два контекста — create и join', async ({ browser }) => {
    const userA = uniqueLogin('fe12a')
    const userB = uniqueLogin('fe12b')
    const password = 'secret123'

    const ctxA = await browser.newContext()
    const ctxB = await browser.newContext()
    const pageA = await ctxA.newPage()
    const pageB = await ctxB.newPage()

  try {
      await registerAndLogin(pageA, userA, password)
      await pageA.goto('/create-game')
      await pageA.getByRole('button', { name: /с человеком/i }).click()
      await expect(pageA).toHaveURL(/\/game\/[a-f0-9-]+/)
      const uuid = pageA.url().match(/\/game\/([a-f0-9-]+)/)![1]

      await registerAndLogin(pageB, userB, password)
      await expect(
        pageB.locator('button.game-list-item').filter({ hasText: uuid }),
      ).toBeVisible({ timeout: 15_000 })
      await pageB.locator('button.game-list-item').filter({ hasText: uuid }).click()
      await expect(pageB).toHaveURL(new RegExp(`/game/${uuid}`))
    } finally {
      await ctxA.close()
      await ctxB.close()
    }
  })

  test('FE-13: два контекста — ход по очереди', async ({ browser }) => {
    const userA = uniqueLogin('fe13a')
    const userB = uniqueLogin('fe13b')
    const password = 'secret123'

    const ctxA = await browser.newContext()
    const ctxB = await browser.newContext()
    const pageA = await ctxA.newPage()
    const pageB = await ctxB.newPage()

    try {
      await registerAndLogin(pageA, userA, password)
      await pageA.goto('/create-game')
      await pageA.getByRole('button', { name: /с человеком/i }).click()
      await expect(pageA).toHaveURL(/\/game\/[a-f0-9-]+/)
      const uuid = pageA.url().match(/\/game\/([a-f0-9-]+)/)![1]

      await registerAndLogin(pageB, userB, password)
      await expect(
        pageB.locator('button.game-list-item').filter({ hasText: uuid }),
      ).toBeVisible({ timeout: 15_000 })
      await pageB.locator('button.game-list-item').filter({ hasText: uuid }).click()
      await expect(pageB).toHaveURL(new RegExp(`/game/${uuid}`))

      await expect(pageA.locator('p.font-semibold')).toContainText(/ваш ход/i, {
        timeout: 15_000,
      })
      await clickFirstEnabledCell(pageA)
      await expect(boardCells(pageA).filter({ hasText: 'X' })).toHaveCount(1)
      await expect(pageA.locator('p.font-semibold')).toContainText(/ход соперника/i, {
        timeout: 10_000,
      })
      await expect(pageB.locator('p.font-semibold')).toContainText(/ваш ход/i, {
        timeout: 10_000,
      })
      await clickFirstEnabledCell(pageB)
      await expect(boardCells(pageB).filter({ hasText: 'O' })).toHaveCount(1)
    } finally {
      await ctxA.close()
      await ctxB.close()
    }
  })
})

test.describe('Games e2e (FE-14…FE-18)', () => {
  test.describe.configure({ mode: 'serial' })

  test('FE-14: polling — второй контекст видит ход без reload', async ({ browser }) => {
    test.setTimeout(60_000)
    const userA = uniqueLogin('fe14a')
    const userB = uniqueLogin('fe14b')
    const password = 'secret123'

    const ctxA = await browser.newContext()
    const ctxB = await browser.newContext()
    const pageA = await ctxA.newPage()
    const pageB = await ctxB.newPage()

    try {
      await registerAndLogin(pageA, userA, password)
      await pageA.goto('/create-game')
      await pageA.getByRole('button', { name: /с человеком/i }).click()
      await expect(pageA).toHaveURL(/\/game\/[a-f0-9-]+/)
      const uuid = pageA.url().match(/\/game\/([a-f0-9-]+)/)![1]

      await registerAndLogin(pageB, userB, password)
      await expect(
        pageB.locator('button.game-list-item').filter({ hasText: uuid }),
      ).toBeVisible({ timeout: 15_000 })
      await pageB.locator('button.game-list-item').filter({ hasText: uuid }).click()
      await expect(pageB).toHaveURL(new RegExp(`/game/${uuid}`))

      await expect(pageA.locator('p.font-semibold')).toContainText(/ваш ход/i, {
        timeout: 20_000,
      })
      await clickFirstEnabledCell(pageA)

      await expect
        .poll(async () => boardCells(pageB).filter({ hasText: 'X' }).count(), {
          timeout: 10_000,
        })
        .toBe(1)
      expect(pageB.url()).toMatch(new RegExp(`/game/${uuid}`))
    } finally {
      await ctxA.close()
      await ctxB.close()
    }
  })

  test('FE-15: игра с человеком без соперника — ожидание, доска disabled', async ({
    page,
  }) => {
    const login = uniqueLogin('fe15')
    const uuid = '00000000-0000-0000-0000-00000000fe15'
    await registerAndLogin(page, login, 'secret123')

    await page.route(/\/game$/, async (route) => {
      if (!isApiRequest(route)) {
        await route.continue()
        return
      }
      if (route.request().method() === 'POST') {
        await fulfillJson(
          route,
          201,
          gameDto({
            uuid,
            creatorLogin: login,
            opponentId: null,
            opponentLogin: null,
            vsComputer: false,
          }),
        )
        return
      }
      await route.continue()
    })

    await page.route(`**/game/${uuid}*`, async (route) => {
      if (!isApiRequest(route)) {
        await route.continue()
        return
      }
      if (route.request().method() !== 'GET') {
        await route.continue()
        return
      }
      await fulfillJson(
        route,
        200,
        gameDto({
          uuid,
          creatorLogin: login,
          opponentId: null,
          opponentLogin: null,
          vsComputer: false,
        }),
      )
    })

    await page.goto('/create-game')
    await page.getByRole('button', { name: /с человеком/i }).click()
    await expect(page).toHaveURL(new RegExp(`/game/${uuid}`))
    await expect(page.locator('p.font-semibold')).toContainText(/ожидание второго/i)

    const cells = boardCells(page)
    const count = await cells.count()
    for (let i = 0; i < count; i += 1) {
      await expect(cells.nth(i)).toBeDisabled()
    }
  })

  test('FE-16: toast при ошибке join (GameNotJoinable)', async ({ page }) => {
    const login = uniqueLogin('fe16')
    const listUuid = '00000000-0000-0000-0000-00000000fe16'
    await registerAndLogin(page, login, 'secret123')

    await page.route(/\/game(?:\?.*)?$/, async (route) => {
      if (!isApiRequest(route)) {
        await route.continue()
        return
      }
      const url = route.request().url()
      if (route.request().method() !== 'GET' || url.includes('/join')) {
        await route.continue()
        return
      }
      await fulfillJson(route, 200, [
        gameDto({
          uuid: listUuid,
          creatorLogin: 'other-player',
          opponentId: null,
          opponentLogin: null,
        }),
      ])
    })

    await page.route(`**/game/${listUuid}/join`, async (route) => {
      if (!isApiRequest(route)) {
        await route.continue()
        return
      }
      await fulfillJson(route, 400, { message: 'GameNotJoinable' })
    })

    await page.goto('/games')
    await expect(page.locator('button.game-list-item').first()).toBeVisible({
      timeout: 10_000,
    })
    await page.locator('button.game-list-item').first().click()

    await expect(page.locator('.Toastify__toast--error')).toContainText(
      /в эту партию нельзя войти/i,
      { timeout: 10_000 },
    )
  })

  test('FE-17: loading при задержке GET /game', async ({ page }) => {
    const login = uniqueLogin('fe17')
    const uuid = '00000000-0000-0000-0000-00000000fe17'
    await registerAndLogin(page, login, 'secret123')

    await page.route(`**/game/${uuid}*`, async (route) => {
      if (!isApiRequest(route)) {
        await route.continue()
        return
      }
      if (route.request().method() !== 'GET') {
        await route.continue()
        return
      }
      await new Promise((r) => setTimeout(r, 900))
      await fulfillJson(
        route,
        200,
        gameDto({
          uuid,
          creatorLogin: login,
          vsComputer: true,
          opponentId: 'bot',
          opponentLogin: 'Computer',
        }),
      )
    })

    const navigation = page.goto(`/game/${uuid}`)
    await expect(page.locator('.loading-spinner').first()).toBeVisible({ timeout: 10_000 })
    await navigation
    await expect(page.locator('.loading-spinner').first()).toBeHidden({ timeout: 10_000 })
  })

  test('FE-18: все 6 фаз в статусе (ru)', async ({ page }) => {
    const login = uniqueLogin('fe18')
    const uuid = '00000000-0000-0000-0000-00000000fe18'
    await registerAndLogin(page, login, 'secret123')

    const cases: { name: RegExp; dto: GameDto }[] = [
      {
        name: /ожидание второго/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: null,
          opponentLogin: null,
          vsComputer: false,
        }),
      },
      {
        name: /ваш ход/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: 'o1',
          opponentLogin: 'rival',
          vsComputer: false,
        }),
      },
      {
        name: /ход соперника/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: 'o1',
          opponentLogin: 'rival',
          board: [
            [CellP1, CellEmpty, CellEmpty],
            [CellEmpty, CellEmpty, CellEmpty],
            [CellEmpty, CellEmpty, CellEmpty],
          ],
        }),
      },
      {
        name: /победа/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: 'o1',
          opponentLogin: 'rival',
          board: [
            [CellP1, CellP1, CellP1],
            [CellP2, CellP2, CellEmpty],
            [CellEmpty, CellEmpty, CellEmpty],
          ],
        }),
      },
      {
        name: /поражение/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: 'o1',
          opponentLogin: 'rival',
          board: [
            [CellP2, CellP2, CellP2],
            [CellP1, CellP1, CellEmpty],
            [CellEmpty, CellEmpty, CellEmpty],
          ],
        }),
      },
      {
        name: /ничья/i,
        dto: gameDto({
          uuid,
          creatorLogin: login,
          opponentId: 'o1',
          opponentLogin: 'rival',
          board: [
            [CellP1, CellP2, CellP1],
            [CellP1, CellP2, CellP2],
            [CellP2, CellP1, CellP2],
          ],
        }),
      },
    ]

    for (const { name, dto } of cases) {
      await page.route(`**/game/${uuid}*`, async (route) => {
        if (!isApiRequest(route)) {
          await route.continue()
          return
        }
        if (route.request().method() !== 'GET') {
          await route.continue()
          return
        }
        await fulfillJson(route, 200, dto)
      })
      await page.goto(`/game/${uuid}`)
      await expect(page.locator('p.font-semibold')).toContainText(name, { timeout: 10_000 })
      await page.unroute(`**/game/${uuid}*`)
    }
  })
})