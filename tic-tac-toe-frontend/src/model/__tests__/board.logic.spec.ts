import { describe, expect, it } from 'vitest'
import { checkWinner } from '@/model/board.logic'
import { Cell, type Board } from '@/model/board.model'
import { GameResult } from '@/model/game-result.model'

const E = Cell.Empty
const P1 = Cell.Player1
const P2 = Cell.Player2

function board(rows: number[][]): Board {
  return rows as Board
}

function emptyBoard(): Board {
  return board([
    [E, E, E],
    [E, E, E],
    [E, E, E],
  ])
}

/** FU-01 — согласованность checkWinner с backend BU-01…BU-03 */
describe('checkWinner (FU-01)', () => {
  it.each<[string, Board, GameResult]>([
    [
      'row 0 P1',
      board([
        [P1, P1, P1],
        [E, E, E],
        [E, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 1 P1',
      board([
        [E, E, E],
        [P1, P1, P1],
        [E, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 2 P1',
      board([
        [E, E, E],
        [E, E, E],
        [P1, P1, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 0 P1',
      board([
        [P1, E, E],
        [P1, E, E],
        [P1, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 1 P1',
      board([
        [E, P1, E],
        [E, P1, E],
        [E, P1, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 2 P1',
      board([
        [E, E, P1],
        [E, E, P1],
        [E, E, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'main diag P1',
      board([
        [P1, E, E],
        [E, P1, E],
        [E, E, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'side diag P1',
      board([
        [E, E, P1],
        [E, P1, E],
        [P1, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 0 P2',
      board([
        [P2, P2, P2],
        [E, E, E],
        [E, E, E],
      ]),
      GameResult.Player2Win,
    ],
    [
      'col 1 P2',
      board([
        [E, P2, E],
        [E, P2, E],
        [E, P2, E],
      ]),
      GameResult.Player2Win,
    ],
    [
      'main diag P2',
      board([
        [P2, E, E],
        [E, P2, E],
        [E, E, P2],
      ]),
      GameResult.Player2Win,
    ],
    [
      'side diag P2',
      board([
        [E, E, P2],
        [E, P2, E],
        [P2, E, E],
      ]),
      GameResult.Player2Win,
    ],
  ])('%s', (_name, b, expected) => {
    expect(checkWinner(b)).toBe(expected)
  })

  it('пустая доска → InProgress', () => {
    expect(checkWinner(emptyBoard())).toBe(GameResult.InProgress)
  })

  it('частично заполненная без линии → InProgress', () => {
    expect(
      checkWinner(
        board([
          [P1, E, E],
          [E, P2, E],
          [E, E, E],
        ]),
      ),
    ).toBe(GameResult.InProgress)
  })

  it('полная доска без линии → Draw', () => {
    expect(
      checkWinner(
        board([
          [P1, P2, P1],
          [P1, P2, P2],
          [P2, P1, P1],
        ]),
      ),
    ).toBe(GameResult.Draw)
  })
})