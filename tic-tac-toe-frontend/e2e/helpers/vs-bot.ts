import { expect, type Page } from '@playwright/test'

function boardCells(page: Page) {
  return page.locator('.grid-cols-3 button')
}

function gameStatusLine(page: Page) {
  return page.locator('p.font-semibold')
}

function boardSpinner(page: Page) {
  return page.locator('.card-body .loading-spinner')
}

export async function waitForBoardReady(page: Page, timeout = 25_000) {
  await expect(boardSpinner(page)).toBeHidden({ timeout })
}

export async function waitForMyTurn(page: Page, timeout = 25_000) {
  await expect(gameStatusLine(page)).toContainText(/ваш ход|your turn/i, { timeout })
  await waitForBoardReady(page)
}

export async function clickFirstEnabledCell(page: Page) {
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

/** Один ход против бота: после клика на доске появляется O. */
export async function playOneMoveVsComputer(page: Page) {
  await waitForMyTurn(page)
  await clickFirstEnabledCell(page)
  await waitForBoardReady(page)
  await expect(boardCells(page).filter({ hasText: 'O' })).toHaveCount(1, { timeout: 25_000 })
  expect(await boardCells(page).count()).toBe(9)
}