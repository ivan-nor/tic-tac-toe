import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const srcRoot = resolve(import.meta.dirname, '..')

function read(rel: string): string {
  return readFileSync(resolve(srcRoot, rel), 'utf8')
}

describe('README toast audit', () => {
  it('задание 2–3: Register / Login — валидация и ошибки API', () => {
    const auth = read('components/AuthFormComponent.vue')
    expect(auth).toMatch(/showError\(/)
    expect(auth).toMatch(/firstFormError/)
    expect(auth).toMatch(/getHttpErrorMessage/)
    expect(auth).toMatch(/t\('auth\.duplicateLogin'\)/)
    expect(auth).toMatch(/t\('auth\.invalidCredentials'\)/)
  })

  it('задание 6: Games — join и список', () => {
    const games = read('store/games.module.ts')
    expect(games).toMatch(/showError\(message\)/)
    expect(games).toMatch(/getHttpErrorMessage\(e\)/)
    expect(games).toMatch(/showError\(message, 'games-list'\)/)
  })

  it('задание 7: CreateGame — ошибка создания', () => {
    const create = read('views/CreateGameView.vue')
    expect(create).toMatch(/showError\(getHttpErrorMessage\(e\)\)/)
  })

  it('задание 8: ActiveGame — ход и polling', () => {
    const game = read('components/GameComponent.vue')
    expect(game).toMatch(/showError\(getHttpErrorMessage\(e\)\)/)
    expect(game).toMatch(/showError\(message, silent \? 'game-poll' : 'game-fetch'\)/)
  })
})