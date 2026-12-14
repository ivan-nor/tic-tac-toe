import type { Game } from '@/model/game.model'

export type AuthState = {
  currentLogin: string | null
}

export type GamesState = {
  items: Game[]
  listLoading: boolean
  joiningUuid: string | null
  error: string | null
}

export type RootState = {
  auth: AuthState
  games: GamesState
}
