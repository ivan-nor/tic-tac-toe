import { checkWinner } from '@/model/board.logic'
import { Cell, type Board } from '@/model/board.model'
import { DEFAULT_BOARD_SIZE } from '@/model/game.defaults'
import { GamePhase } from '@/model/game-phase.model'
import { GameResult } from '@/model/game-result.model'
import type { Game } from '@/model/game.model'
import { gamePhaseI18nKey } from '@/i18n/gamePhase'
import { translate } from '@/i18n'
import { http } from './http'
import { mapGameFromApi, mapGameToApi, type GameDto } from './game.mapper'

export function createBoard(size = DEFAULT_BOARD_SIZE): Board {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Cell.Empty),
  )
}

export function isJoinable(
  game: Pick<Game, 'vsComputer' | 'opponentId'>,
): boolean {
  return !game.vsComputer && !game.opponentId
}

export function whoseTurn(board: Board): Cell {
  const cells = board.flat()
  const player1 = cells.filter((cell) => cell === Cell.Player1).length
  const player2 = cells.filter((cell) => cell === Cell.Player2).length
  return player1 === player2 ? Cell.Player1 : Cell.Player2
}

// TODO T05: серверные id пользователей; сейчас идентификация — по login
export function isParticipant(
  game: Pick<Game, 'creatorLogin' | 'opponentLogin'>,
  login: string,
): boolean {
  return game.creatorLogin === login || game.opponentLogin === login
}

function isCreatorLogin(
  game: Pick<Game, 'creatorLogin'>,
  login: string,
): boolean {
  return game.creatorLogin === login
}

function isOpponentLogin(
  game: Pick<Game, 'opponentLogin' | 'vsComputer'>,
  login: string,
): boolean {
  if (game.vsComputer) {
    return false
  }
  return game.opponentLogin === login
}

export function resolveGamePhase(game: Game, login: string | null): GamePhase {
  if (isJoinable(game)) {
    return GamePhase.WaitingPlayers
  }

  const result = checkWinner(game.board)
  if (result === GameResult.Draw) {
    return GamePhase.Draw
  }
  if (result === GameResult.Player1Win) {
    return login && isCreatorLogin(game, login) ? GamePhase.Victory : GamePhase.Defeat
  }
  if (result === GameResult.Player2Win) {
    return login && isOpponentLogin(game, login) ? GamePhase.Victory : GamePhase.Defeat
  }

  const turn = whoseTurn(game.board)
  if (login && turn === Cell.Player1 && isCreatorLogin(game, login)) {
    return GamePhase.MyTurn
  }
  if (login && turn === Cell.Player2 && isOpponentLogin(game, login)) {
    return GamePhase.MyTurn
  }
  return GamePhase.OpponentTurn
}

export function gameStatusLabel(game: Game, login: string | null): string {
  const phase = resolveGamePhase(game, login)
  return translate(gamePhaseI18nKey(phase))
}

export function canPlayOnBoard(game: Game, login: string | null): boolean {
  return resolveGamePhase(game, login) === GamePhase.MyTurn
}

export function turnLabel(game: Game, login: string | null): string {
  return gameStatusLabel(game, login)
}

export function opponentLabel(
  game: Pick<Game, 'vsComputer' | 'creatorLogin' | 'opponentLogin'>,
  login: string | null,
): string | null {
  if (game.vsComputer) {
    return translate('gameView.vsBot')
  }
  const other = login && game.creatorLogin === login ? game.opponentLogin : game.creatorLogin
  if (!other) {
    return null
  }
  return translate('gameView.vsPlayer', { name: other })
}

export function createLocalGame(uuid: string, size?: number): Game {
  return {
    uuid,
    board: createBoard(size),
    creatorId: '',
    opponentId: null,
    vsComputer: false,
    creatorLogin: '',
    opponentLogin: null,
  }
}

export function applyPlayerMove(
  board: Board,
  row: number,
  col: number,
  mark: Cell,
): Board | null {
  if (mark !== Cell.Player1 && mark !== Cell.Player2) {
    return null
  }
  if (board[row]?.[col] !== Cell.Empty) {
    return null
  }
  const next = board.map((r) => [...r])
  const targetRow = next[row]
  if (!targetRow || targetRow[col] !== Cell.Empty) {
    return null
  }
  targetRow[col] = mark
  return next
}

export async function playTurn(
  game: Pick<Game, 'uuid' | 'board'>,
  login: string,
): Promise<Game> {
  const { data } = await http.post<GameDto>(`/game/${game.uuid}`, {
    ...mapGameToApi(game),
    login,
  })
  return mapGameFromApi(data)
}

export async function fetchGame(uuid: string, login: string): Promise<Game> {
  const { data } = await http.get<GameDto>(`/game/${uuid}`, { params: { login } })
  return mapGameFromApi(data)
}

export async function fetchGames(login: string): Promise<Game[]> {
  const { data } = await http.get<GameDto[]>('/game', { params: { login } })
  return data.map(mapGameFromApi)
}

export async function joinGame(uuid: string, login: string): Promise<Game> {
  const { data } = await http.post<GameDto>(`/game/${uuid}/join`, { login })
  return mapGameFromApi(data)
}

export async function createGame(login: string, vsComputer: boolean): Promise<Game> {
  const { data } = await http.post<GameDto>('/game', { login, vsComputer })
  return mapGameFromApi(data)
}