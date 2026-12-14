import { Game } from './game.model';
import { GameResult } from './game-result.enum';
import { Board } from './board.model';

export function isGameInProgress(
  board: Board,
  checkWinner: (board: Board) => GameResult,
): boolean {
  return checkWinner(board) === GameResult.InProgress;
}

export function isJoinableGame(
  game: Game,
  checkWinner: (board: Board) => GameResult,
): boolean {
  return (
    !game.vsComputer &&
    game.opponentId === null &&
    isGameInProgress(game.board, checkWinner)
  );
}

export function isParticipant(game: Game, actor: string): boolean {
  return (
    game.creatorLogin === actor ||
    game.creatorId === actor ||
    game.opponentLogin === actor ||
    game.opponentId === actor
  );
}
