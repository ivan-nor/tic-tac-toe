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
  const cellCenter = (n: number, index: number) => {
    const gapToCell = 0.5 / 4.5
    const stride = 1 + gapToCell
    const span = n + (n - 1) * gapToCell
    return ((index * stride + 0.5) / span) * n
  }

  it('нет победы → null', () => {
    expect(findWinLineSvg(board([[E, E, E], [E, E, E], [E, E, E]]))).toBeNull()
  })

  it('горизонталь — центры клеток с учётом gap', () => {
    const b = board([
      [P1, P1, P1],
      [E, E, E],
      [E, E, E],
    ])
    const svg = findWinLineSvg(b)!
    expect(svg.y1).toBeCloseTo(svg.y2, 10)
    expect(svg.x1).toBeCloseTo(cellCenter(3, 0), 10)
    expect(svg.x2).toBeCloseTo(cellCenter(3, 2), 10)
    expect(svg.y1).toBeCloseTo(cellCenter(3, 0), 10)
  })

  it('диагональ — центры угловых клеток с учётом gap', () => {
    const b = board([
      [P1, E, E],
      [E, P1, E],
      [E, E, P1],
    ])
    const svg = findWinLineSvg(b)!
    expect(svg.x1).toBeCloseTo(cellCenter(3, 0), 10)
    expect(svg.y1).toBeCloseTo(cellCenter(3, 0), 10)
    expect(svg.x2).toBeCloseTo(cellCenter(3, 2), 10)
    expect(svg.y2).toBeCloseTo(cellCenter(3, 2), 10)
  })

  it('вертикаль — X одинаковый, Y по краям ряда', () => {
    const b = board([
      [P1, E, E],
      [P1, E, E],
      [P1, E, E],
    ])
    const svg = findWinLineSvg(b)!
    expect(svg.x1).toBeCloseTo(svg.x2, 10)
    expect(svg.x1).toBeCloseTo(cellCenter(3, 0), 10)
    expect(svg.y1).toBeCloseTo(cellCenter(3, 0), 10)
    expect(svg.y2).toBeCloseTo(cellCenter(3, 2), 10)
  })
})