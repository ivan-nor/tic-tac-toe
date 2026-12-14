import { expect, type Page } from '@playwright/test'

export function boardCells(page: Page) {
  return page.locator('.grid-cols-3 button')
}

export function gameStatusLine(page: Page) {
  return page.locator('.ttt-turn-banner')
}

export function boardSpinner(page: Page) {
  return page.locator('.game-panel .loading-spinner').first()
}

export async function waitForBoardReady(page: Page, timeout = 25_000) {
  const spinner = boardSpinner(page)
  if ((await spinner.count()) === 0) {
    return
  }
  await expect(spinner).toBeHidden({ timeout })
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