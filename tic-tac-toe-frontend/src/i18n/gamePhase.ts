import { GamePhase } from '@/model/game-phase.model'

const GAME_PHASE_KEYS: Record<GamePhase, string> = {
  [GamePhase.WaitingPlayers]: 'gameView.phase.waitingPlayers',
  [GamePhase.MyTurn]: 'gameView.phase.myTurn',
  [GamePhase.OpponentTurn]: 'gameView.phase.opponentTurn',
  [GamePhase.Draw]: 'gameView.phase.draw',
  [GamePhase.Victory]: 'gameView.phase.victory',
  [GamePhase.Defeat]: 'gameView.phase.defeat',
}

export function gamePhaseI18nKey(phase: GamePhase): string {
  return GAME_PHASE_KEYS[phase]
}
