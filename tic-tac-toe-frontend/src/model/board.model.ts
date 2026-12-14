export enum Cell {
  Empty = 0,
  Player1 = 1,
  Player2 = 2,
}

export type Board = Cell[][]

export function cellSymbol(cell: Cell): string {
  switch (cell) {
    case Cell.Player1:
      return 'X'
    case Cell.Player2:
      return 'O'
    default:
      return ''
  }
}