import { Cell, cellSymbol } from './board.model'
import type { Game } from './game.model'

export interface PlayerMarker {
  login: string
  symbol: string
}

export interface GamePlayerMarkers {
  creator: PlayerMarker
  opponent: PlayerMarker | null
}

export function playerMarkers(game: Game): GamePlayerMarkers {
  const opponentLogin = game.vsComputer ? 'BOT' : (game.opponentLogin ?? null)
  return {
    creator: {
      login: game.creatorLogin,
      symbol: cellSymbol(Cell.Player1),
    },
    opponent: opponentLogin
      ? { login: opponentLogin, symbol: cellSymbol(Cell.Player2) }
      : null,
  }
}