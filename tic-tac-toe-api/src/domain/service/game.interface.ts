import { Game } from 'domain/model/game.model';
import { GameResult } from 'domain/model/game-result.enum';
import { Board } from 'domain/model/board.model';
import { GameErrorCode } from 'domain/model/game-errors';
import { User } from 'domain/model/user.model';

export interface GameService {
  createGame(
    creatorLogin: string,
    vsComputer: boolean,
    opponent: User | null,
  ): Game;
  getNextTurn(board: Board): Board;
  validateBoard(prevBoard: Board, nextBoard: Board): GameErrorCode;
  checkWinner(board: Board): GameResult;
  isInProgress(game: Game): boolean;
  isJoinable(game: Game): boolean;
  canPlay(game: Game, actor: string): GameErrorCode;
}
