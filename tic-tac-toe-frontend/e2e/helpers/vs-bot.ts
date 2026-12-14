import { expect, type Page } from '@playwright/test'
import {
  boardCells,
  clickFirstEnabledCell,
  waitForBoardReady,
  waitForMyTurn,
} from './game-ui'

export async function playOneMoveVsComputer(page: Page) {
  await waitForMyTurn(page)
  await clickFirstEnabledCell(page)
  await waitForBoardReady(page)
  await expect(boardCells(page).filter({ hasText: 'O' })).toHaveCount(1, { timeout: 25_000 })
  expect(await boardCells(page).count()).toBe(9)
}