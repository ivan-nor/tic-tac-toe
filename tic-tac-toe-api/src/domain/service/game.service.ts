import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { GameService } from './game.interface';
import { Game } from 'domain/model/game.model';
import { User } from 'domain/model/user.model';
import { isGameInProgress, isJoinableGame } from 'domain/model/game.joinable';
import { Board } from 'domain/model/board.model';
import { DEFAULT_BOARD_SIZE } from 'domain/model/game.defaults';
import { GameResult } from 'domain/model/game-result.enum';
import pickMove, { setMove, whoseTurn } from './game.minimax';
import {
  getRow,
  getCol,
  getMainDiag,
  getSideDiag,
} from 'domain/model/game.utils';
import { Cell, CELL_VALUES } from 'domain/model/cell.enum';
import { GameErrorCode } from 'domain/model/game-errors';

function createBoard(size = DEFAULT_BOARD_SIZE): Board {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => Cell.Empty),
  );
}

@Injectable()
export class GameServiceImpl implements GameService {
  constructor() {}

  createGame(
    creatorLogin: string,
    vsComputer: boolean,
    opponent: User | null,
  ): Game {
    return {
      uuid: randomUUID(),
      board: createBoard(),
      creatorId: randomUUID(),
      creatorLogin,
      opponentId: opponent?.uuid ?? null,
      opponentLogin: opponent?.login ?? null,
      vsComputer,
    };
  }

  getNextTurn(board: Board): Board {
    const player = whoseTurn(board);
    const move = pickMove(board);
    const next = structuredClone(board);
    setMove(next, move, player);
    return next;
  }

  validateBoard(prevBoard: Board, nextBoard: Board): GameErrorCode {
    const prevBoardLength = prevBoard.length;
    const nextBoardLength = nextBoard.length;
    // проверка на квадратное поле
    if (
      prevBoardLength !== nextBoardLength ||
      prevBoard.some((row) => row.length !== prevBoardLength) ||
      nextBoard.some((row) => row.length !== nextBoardLength)
    ) {
      return GameErrorCode.InvalidBoard;
    }
    // проверка на ячейки только из Cell
    if (
      prevBoard.flat().some((cell) => !CELL_VALUES.includes(cell)) ||
      nextBoard.flat().some((cell) => !CELL_VALUES.includes(cell))
    ) {
      return GameErrorCode.InvalidBoard;
    }
    // проверка на завершенность игры
    if (this.checkWinner(prevBoard) !== GameResult.InProgress) {
      return GameErrorCode.GameAlreadyFinished;
    }
    // проверка на изменение только одной ячейки
    const prevCells = prevBoard.flat();
    const nextCells = nextBoard.flat();

    let diffIndex: number | undefined;

    for (let i = 0; i < prevCells.length; i += 1) {
      if (prevCells[i] !== nextCells[i]) {
        if (diffIndex !== undefined) {
          return GameErrorCode.InvalidMove;
        }
        diffIndex = i;
      }
    }

    if (diffIndex === undefined) {
      return GameErrorCode.InvalidMove;
    }

    const was = prevCells[diffIndex];
    const now = nextCells[diffIndex];

    if (was !== Cell.Empty) {
      return GameErrorCode.InvalidMove;
    }
    if (now !== Cell.Player1 && now !== Cell.Player2) {
      return GameErrorCode.InvalidMove;
    }

    const countPlayer1 = prevCells.filter((c) => c === Cell.Player1).length;
    const countPlayer2 = prevCells.filter((c) => c === Cell.Player2).length;

    if (countPlayer2 > countPlayer1 || countPlayer1 > countPlayer2 + 1) {
      return GameErrorCode.InvalidBoard;
    }

    const expectedTurn =
      countPlayer1 === countPlayer2 ? Cell.Player1 : Cell.Player2;

    if (now !== expectedTurn) {
      return GameErrorCode.InvalidMove;
    }

    return GameErrorCode.Success;
  }

  checkWinner(board: Board): GameResult {
    const hasEmpty = board.flat().some((cell) => cell === Cell.Empty);

    const won = (line: Cell[], player: Cell) =>
      line.every((cell) => cell === player);
    for (const player of [Cell.Player1, Cell.Player2]) {
      for (let i = 0; i < board.length; i += 1) {
        if (
          won(getRow(i, board), player) ||
          won(getCol(i, board), player) ||
          won(getMainDiag(board), player) ||
          won(getSideDiag(board), player)
        ) {
          return player === Cell.Player1
            ? GameResult.Player1Win
            : GameResult.Player2Win;
        }
      }
    }

    return hasEmpty ? GameResult.InProgress : GameResult.Draw;
  }

  isInProgress(game: Game): boolean {
    return isGameInProgress(game.board, (board) => this.checkWinner(board));
  }

  isJoinable(game: Game): boolean {
    return isJoinableGame(game, (board) => this.checkWinner(board));
  }

  canPlay(game: Game, actor: string): GameErrorCode {
    const isCreator = game.creatorLogin === actor || game.creatorId === actor;
    const isOpponent =
      !game.vsComputer &&
      (game.opponentLogin === actor || game.opponentId === actor);
    if (!isCreator && !isOpponent) {
      return GameErrorCode.GameNotJoinable;
    }
    const creatorTurn = whoseTurn(game.board) === Cell.Player1;
    if (isCreator === creatorTurn) {
      return GameErrorCode.Success;
    }
    return GameErrorCode.NotYourTurn;
  }
}
