import type { Game } from '@/model/game.model'
import { Cell, type Board } from '@/model/board.model'

export interface GameDto {
  uuid: string
  board: number[][]
  creatorId: string
  creatorLogin: string
  opponentId: string | null
  opponentLogin: string | null
  vsComputer: boolean
}

function parseBoard(raw: number[][]): Board {
  return raw.map((row) =>
    row.map((value) => {
      if (value === Cell.Empty || value === Cell.Player1 || value === Cell.Player2) {
        return value
      }
      throw new Error(`Неизвестное значение ячейки: ${value}`)
    }),
  )
}

export function mapGameFromApi(dto: GameDto): Game {
  return {
    uuid: dto.uuid,
    board: parseBoard(dto.board),
    creatorId: dto.creatorId,
    creatorLogin: dto.creatorLogin,
    opponentId: dto.opponentId,
    opponentLogin: dto.opponentLogin,
    vsComputer: dto.vsComputer,
  }
}

export function mapGameToApi(game: Pick<Game, 'uuid' | 'board'>): Pick<GameDto, 'uuid' | 'board'> {
  return {
    uuid: game.uuid,
    board: game.board,
  }
}