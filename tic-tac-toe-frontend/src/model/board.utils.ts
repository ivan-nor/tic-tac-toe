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

/** gap/cell для сетки доски (Figma: gap-2 и min-height клетки 4.5rem). */
const BOARD_GAP_TO_CELL = 0.5 / 4.5

export type WinLineSvg = { x1: number; y1: number; x2: number; y2: number }

function cellCenterInViewBox(n: number, index: number, gapToCell: number): number {
  const stride = 1 + gapToCell
  const span = n + (n - 1) * gapToCell
  return ((index * stride + 0.5) / span) * n
}

export function findWinLineSvg(
  board: Board,
  gapToCell: number = BOARD_GAP_TO_CELL,
): WinLineSvg | null {
  const ends = findWinLine(board)
  if (!ends) {
    return null
  }
  const n = board.length
  const [[r0, c0], [r1, c1]] = ends
  return {
    x1: cellCenterInViewBox(n, c0, gapToCell),
    y1: cellCenterInViewBox(n, r0, gapToCell),
    x2: cellCenterInViewBox(n, c1, gapToCell),
    y2: cellCenterInViewBox(n, r1, gapToCell),
  }
}
