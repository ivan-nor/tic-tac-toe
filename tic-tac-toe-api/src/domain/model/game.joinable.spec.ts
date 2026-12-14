import { Cell } from './cell.enum';
import {
  isGameInProgress,
  isJoinableGame,
  isParticipant,
} from './game.joinable';
import type { Game } from './game.model';
import { GameResult } from './game-result.enum';
import type { Board } from './board.model';

const checkInProgress = (board: Board) =>
  board.flat().some((c) => c === Cell.Empty)
    ? GameResult.InProgress
    : GameResult.Draw;

function game(overrides: Partial<Game> = {}): Game {
  const empty: Board = [
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
  ];
  return {
    uuid: 'id',
    board: empty,
    creatorId: 'c-id',
    creatorLogin: 'alice',
    opponentId: null,
    opponentLogin: null,
    vsComputer: false,
    ...overrides,
  };
}

describe('game.joinable', () => {
  it('isGameInProgress: пустая доска', () => {
    expect(isGameInProgress(game().board, checkInProgress)).toBe(true);
  });

  it('isJoinableGame: открытая PvP-игра', () => {
    expect(isJoinableGame(game(), checkInProgress)).toBe(true);
  });

  it('isJoinableGame: vs computer → false', () => {
    expect(isJoinableGame(game({ vsComputer: true }), checkInProgress)).toBe(
      false,
    );
  });

  it('isParticipant: по login и id', () => {
    const g = game({
      opponentId: 'o-id',
      opponentLogin: 'bob',
    });
    expect(isParticipant(g, 'alice')).toBe(true);
    expect(isParticipant(g, 'c-id')).toBe(true);
    expect(isParticipant(g, 'bob')).toBe(true);
    expect(isParticipant(g, 'o-id')).toBe(true);
    expect(isParticipant(g, 'stranger')).toBe(false);
  });
});
