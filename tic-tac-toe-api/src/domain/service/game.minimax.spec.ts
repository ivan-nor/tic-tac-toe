import pickMove, {
  whoseTurn,
  getWinner,
  isDraw,
  getAvailableMoves,
  setMove,
} from './game.minimax';
import { Cell } from 'domain/model/cell.enum';
import type { Board } from 'domain/model/board.model';
import { GameServiceImpl } from './game.service';
import { GameResult } from 'domain/model/game-result.enum';

const E = Cell.Empty;
const P1 = Cell.Player1;
const P2 = Cell.Player2;

function board(rows: number[][]): Board {
  return rows;
}

function emptyBoard(): Board {
  return board([
    [E, E, E],
    [E, E, E],
    [E, E, E],
  ]);
}

describe('game.minimax / whoseTurn (BU-17)', () => {
  it('пустая доска → P1', () => {
    expect(whoseTurn(emptyBoard())).toBe(P1);
  });

  it('P1 сходил, равных нет → P2', () => {
    expect(
      whoseTurn(
        board([
          [P1, E, E],
          [E, E, E],
          [E, E, E],
        ]),
      ),
    ).toBe(P2);
  });

  it('P1 = P2 → P1', () => {
    expect(
      whoseTurn(
        board([
          [P1, E, E],
          [P2, E, E],
          [E, E, E],
        ]),
      ),
    ).toBe(P1);
  });

  it('P1 > P2 → P2', () => {
    expect(
      whoseTurn(
        board([
          [P1, P1, E],
          [P2, E, E],
          [E, E, E],
        ]),
      ),
    ).toBe(P2);
  });
});

describe('game.minimax / getWinner (BU-18)', () => {
  it.each<[string, Board, Cell]>([
    [
      'row 0 P1',
      board([
        [P1, P1, P1],
        [E, E, E],
        [E, E, E],
      ]),
      P1,
    ],
    [
      'row 1 P1',
      board([
        [E, E, E],
        [P1, P1, P1],
        [E, E, E],
      ]),
      P1,
    ],
    [
      'row 2 P1',
      board([
        [E, E, E],
        [E, E, E],
        [P1, P1, P1],
      ]),
      P1,
    ],
    [
      'col 0 P1',
      board([
        [P1, E, E],
        [P1, E, E],
        [P1, E, E],
      ]),
      P1,
    ],
    [
      'col 1 P1',
      board([
        [E, P1, E],
        [E, P1, E],
        [E, P1, E],
      ]),
      P1,
    ],
    [
      'col 2 P1',
      board([
        [E, E, P1],
        [E, E, P1],
        [E, E, P1],
      ]),
      P1,
    ],
    [
      'main diag P1',
      board([
        [P1, E, E],
        [E, P1, E],
        [E, E, P1],
      ]),
      P1,
    ],
    [
      'side diag P1',
      board([
        [E, E, P1],
        [E, P1, E],
        [P1, E, E],
      ]),
      P1,
    ],
    [
      'row 0 P2',
      board([
        [P2, P2, P2],
        [E, E, E],
        [E, E, E],
      ]),
      P2,
    ],
    [
      'col 1 P2',
      board([
        [E, P2, E],
        [E, P2, E],
        [E, P2, E],
      ]),
      P2,
    ],
    [
      'main diag P2',
      board([
        [P2, E, E],
        [E, P2, E],
        [E, E, P2],
      ]),
      P2,
    ],
    [
      'side diag P2',
      board([
        [E, E, P2],
        [E, P2, E],
        [P2, E, E],
      ]),
      P2,
    ],
  ])('%s', (_name, b, expected) => {
    expect(getWinner(b)).toBe(expected);
  });

  it('пустая доска → undefined', () => {
    expect(getWinner(emptyBoard())).toBeUndefined();
  });

  it('частично заполненная без линии → undefined', () => {
    expect(
      getWinner(
        board([
          [P1, E, E],
          [E, P2, E],
          [E, E, E],
        ]),
      ),
    ).toBeUndefined();
  });
});

describe('game.minimax / isDraw (BU-19)', () => {
  it('полная без линии → true', () => {
    expect(
      isDraw(
        board([
          [P1, P2, P1],
          [P1, P2, P2],
          [P2, P1, P1],
        ]),
      ),
    ).toBe(true);
  });

  it('неполная без линии → false', () => {
    expect(
      isDraw(
        board([
          [P1, E, E],
          [E, P2, E],
          [E, E, E],
        ]),
      ),
    ).toBe(false);
  });

  it('полная с линией → false', () => {
    expect(
      isDraw(
        board([
          [P1, P1, P1],
          [P2, P2, E],
          [E, E, E],
        ]),
      ),
    ).toBe(false);
  });
});

describe('game.minimax / getAvailableMoves, setMove', () => {
  it('пустая доска → 9 ходов', () => {
    expect(getAvailableMoves(emptyBoard())).toHaveLength(9);
  });

  it('одна занятая клетка → 8 ходов, включая остальные', () => {
    const moves = getAvailableMoves(
      board([
        [P1, E, E],
        [E, E, E],
        [E, E, E],
      ]),
    );
    expect(moves).toHaveLength(8);
    expect(moves).not.toContainEqual({ x: 0, y: 0 });
  });

  it('setMove мутирует переданную доску', () => {
    const b = emptyBoard();
    setMove(b, { x: 1, y: 2 }, P1);
    expect(b[1][2]).toBe(P1);
  });
});

describe('game.minimax / pickMove (BU-20…BU-22)', () => {
  it('BU-20: выбирает выигрышный ход', () => {
    // P1 = 2, P2 = 2, ход P1. Победа на (0, 2).
    const b = board([
      [P1, P1, E],
      [P2, P2, E],
      [E, E, E],
    ]);
    expect(pickMove(b)).toEqual({ x: 0, y: 2 });
  });

  it('BU-21: блокирует немедленный выигрыш соперника', () => {
    // P1 = 2, P2 = 1, ход P2. Единственный спасающий ход — (0, 2).
    const b = board([
      [P1, P1, E],
      [P2, E, E],
      [E, E, E],
    ]);
    expect(pickMove(b)).toEqual({ x: 0, y: 2 });
  });

  it('BU-22: играет оптимально — полная партия против самой себя завершается ничьей', () => {
    const service = new GameServiceImpl();
    let b: Board = emptyBoard();
    let safety = 0;
    while (service.checkWinner(b) === GameResult.InProgress && safety < 10) {
      b = service.getNextTurn(b);
      safety += 1;
    }
    expect(service.checkWinner(b)).toBe(GameResult.Draw);
  });
});
