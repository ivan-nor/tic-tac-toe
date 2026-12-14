import { Cell, type Board } from './board.model'

export const getCol = (index: number, board: Board): Cell[] =>
  board.map((row) => row[index] ?? Cell.Empty)

export const getRow = (index: number, board: Board): Cell[] | undefined => board[index]

export const getMainDiag = (board: Board): Cell[] =>
  board.map((row, index) => row[index] ?? Cell.Empty)

export const getSideDiag = (board: Board): Cell[] =>
  board.map((row, index) => row[row.length - 1 - index] ?? Cell.Empty)

export function lineWon(line: Cell[], player: Cell): boolean {
  return line.length > 0 && line.every((cell) => cell === player)
}

export function findWinLine(board: Board): [[number, number], [number, number]] | null {
  const n = board.length
  for (const player of [Cell.Player1, Cell.Player2]) {
    for (let i = 0; i < n; i += 1) {
      const row = getRow(i, board)
      if (row && lineWon(row, player)) {
        return [
          [i, 0],
          [i, n - 1],
        ]
      }
      const col = getCol(i, board)
      if (lineWon(col, player)) {
        return [
          [0, i],
          [n - 1, i],
        ]
      }
      if (lineWon(getMainDiag(board), player)) {
        return [
          [0, 0],
          [n - 1, n - 1],
        ]
      }
      if (lineWon(getSideDiag(board), player)) {
        return [
          [0, n - 1],
          [n - 1, 0],
        ]
      }
    }
  }
  return null
}

// сдвиг только по X для вертикальной победной линии
const BOARD_GAP_TO_CELL = (0.375 / 3.5 + 0.5 / 4) / 2

export type WinLineSvg = { x1: number; y1: number; x2: number; y2: number }

export function findWinLineSvg(board: Board): WinLineSvg | null {
  const ends = findWinLine(board)
  if (!ends) {
    return null
  }
  const n = board.length
  const [[r0, c0], [r1, c1]] = ends
  if (c0 === c1) {
    const stride = 1 + BOARD_GAP_TO_CELL
    const span = n + (n - 1) * BOARD_GAP_TO_CELL
    const x = ((c0 * stride + 0.5) / span) * n
    return { x1: x, y1: r0 + 0.5, x2: x, y2: r1 + 0.5 }
  }
  return {
    x1: c0 + 0.5,
    y1: r0 + 0.5,
    x2: c1 + 0.5,
    y2: r1 + 0.5,
  }
}
