import { Cell, type Board } from './board.model'
import { GameResult } from './game-result.model'
import { getCol, getMainDiag, getRow, getSideDiag, lineWon } from './board.utils'

export function checkWinner(board: Board): GameResult {
  const hasEmpty = board.flat().some((cell) => cell === Cell.Empty)

  for (const player of [Cell.Player1, Cell.Player2]) {
    for (let i = 0; i < board.length; i += 1) {
      const row = getRow(i, board)
      if (!row) {
        continue
      }
      const col = getCol(i, board)
      const mainDiag = getMainDiag(board)
      const sideDiag = getSideDiag(board)
      if (
        lineWon(row, player) ||
        lineWon(col, player) ||
        lineWon(mainDiag, player) ||
        lineWon(sideDiag, player)
      ) {
        return player === Cell.Player1 ? GameResult.Player1Win : GameResult.Player2Win
      }
    }
  }

  return hasEmpty ? GameResult.InProgress : GameResult.Draw
}
