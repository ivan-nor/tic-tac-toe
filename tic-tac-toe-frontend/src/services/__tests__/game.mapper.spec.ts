import { describe, expect, it } from 'vitest'
import { Cell } from '@/model/board.model'
import { mapGameFromApi, mapGameToApi, type GameDto } from '@/services/game.mapper'

const baseDto: GameDto = {
  uuid: 'u1',
  board: [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ],
  creatorId: 'c',
  creatorLogin: 'alice',
  opponentId: null,
  opponentLogin: null,
  vsComputer: false,
}

describe('game.mapper (FU-08, FU-09)', () => {
  it('FU-08 mapGameFromApi: валидная доска', () => {
    const game = mapGameFromApi({
      ...baseDto,
      board: [
        [1, 0, 2],
        [0, 1, 0],
        [0, 0, 2],
      ],
    })
    expect(game.board[0]).toEqual([Cell.Player1, Cell.Empty, Cell.Player2])
  })

  it('FU-08 mapGameFromApi: неизвестная клетка → throw', () => {
    expect(() =>
      mapGameFromApi({
        ...baseDto,
        board: [[99]],
      }),
    ).toThrow(/Неизвестное значение ячейки/)
  })

  it('FU-09 mapGameToApi: только uuid и board', () => {
    const game = mapGameFromApi(baseDto)
    expect(mapGameToApi(game)).toEqual({ uuid: 'u1', board: game.board })
  })
})