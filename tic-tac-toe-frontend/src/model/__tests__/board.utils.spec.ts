import { describe, expect, it } from 'vitest'
import { Cell, type Board } from '@/model/board.model'
import { findWinLine, findWinLineSvg, lineWon } from '@/model/board.utils'

const E = Cell.Empty
const P1 = Cell.Player1
const P2 = Cell.Player2

function board(rows: number[][]): Board {
  return rows as Board
}

describe('lineWon', () => {
  it('пустая линия — false', () => {
    expect(lineWon([], P1)).toBe(false)
  })

  it('все клетки игрока — true', () => {
    expect(lineWon([P1, P1, P1], P1)).toBe(true)
    expect(lineWon([P1, P2, P1], P1)).toBe(false)
  })
})

describe('findWinLine', () => {
  it('нет линии → null', () => {
    expect(findWinLine(board([[E, E, E], [E, E, E], [E, E, E]]))).toBeNull()
    expect(
      findWinLine(
        board([
          [P1, P2, P1],
          [P2, P1, P2],
          [P2, P1, P2],
        ]),
      ),
    ).toBeNull()
  })

  it.each([
    ['row 0 P1', board([[P1, P1, P1], [E, E, E], [E, E, E]]), [0, 0], [0, 2]],
    ['row 2 P2', board([[E, E, E], [E, E, E], [P2, P2, P2]]), [2, 0], [2, 2]],
    ['col 1 P1', board([[E, P1, E], [E, P1, E], [E, P1, E]]), [0, 1], [2, 1]],
    ['main diag P1', board([[P1, E, E], [E, P1, E], [E, E, P1]]), [0, 0], [2, 2]],
    ['side diag P2', board([[E, E, P2], [E, P2, E], [P2, E, E]]), [0, 2], [2, 0]],
  ] as const)('%s', (_label, b, start, end) => {
    expect(findWinLine(b)).toEqual([start, end])
  })

  it('приоритет P1 перед P2 на одной доске невозможен — берётся первая найденная линия P1', () => {
    const b = board([
      [P1, P1, P1],
      [P2, P2, P2],
      [E, E, E],
    ])
    expect(findWinLine(b)).toEqual([
      [0, 0],
      [0, 2],
    ])
  })
})

describe('findWinLineSvg', () => {
  it('нет победы → null', () => {
    expect(findWinLineSvg(board([[E, E, E], [E, E, E], [E, E, E]]))).toBeNull()
  })

  it('горизонталь — координаты по центру клеток', () => {
    const b = board([
      [P1, P1, P1],
      [E, E, E],
      [E, E, E],
    ])
    expect(findWinLineSvg(b)).toEqual({ x1: 0.5, y1: 0.5, x2: 2.5, y2: 0.5 })
  })

  it('диагональ — без поправки gap', () => {
    const b = board([
      [P1, E, E],
      [E, P1, E],
      [E, E, P1],
    ])
    expect(findWinLineSvg(b)).toEqual({ x1: 0.5, y1: 0.5, x2: 2.5, y2: 2.5 })
  })

  it('вертикаль — сдвиг X (gap между клетками); для крайней колонки x ≠ col+0.5', () => {
    const b = board([
      [P1, E, E],
      [P1, E, E],
      [P1, E, E],
    ])
    const svg = findWinLineSvg(b)!
    expect(svg.x1).toBeCloseTo(svg.x2, 10)
    expect(svg.x1).toBeCloseTo(0.46408839779005523, 10)
    expect(svg.x1).not.toBeCloseTo(0.5, 5)
    expect(svg.y1).toBe(0.5)
    expect(svg.y2).toBe(2.5)
  })
})