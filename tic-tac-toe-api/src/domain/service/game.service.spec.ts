import { GameServiceImpl } from './game.service';
import { Cell } from 'domain/model/cell.enum';
import { GameResult } from 'domain/model/game-result.enum';
import { GameErrorCode } from 'domain/model/game-errors';
import type { Board } from 'domain/model/board.model';
import type { Game } from 'domain/model/game.model';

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

function game(overrides: Partial<Game> = {}): Game {
  return {
    uuid: 'test-uuid',
    board: emptyBoard(),
    creatorId: 'creator-id',
    creatorLogin: 'alice',
    opponentId: null,
    opponentLogin: null,
    vsComputer: false,
    ...overrides,
  };
}

describe('GameServiceImpl.checkWinner (BU-01…BU-03)', () => {
  const service = new GameServiceImpl();

  it.each<[string, Board, GameResult]>([
    [
      'row 0 P1',
      board([
        [P1, P1, P1],
        [E, E, E],
        [E, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 1 P1',
      board([
        [E, E, E],
        [P1, P1, P1],
        [E, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 2 P1',
      board([
        [E, E, E],
        [E, E, E],
        [P1, P1, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 0 P1',
      board([
        [P1, E, E],
        [P1, E, E],
        [P1, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 1 P1',
      board([
        [E, P1, E],
        [E, P1, E],
        [E, P1, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'col 2 P1',
      board([
        [E, E, P1],
        [E, E, P1],
        [E, E, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'main diag P1',
      board([
        [P1, E, E],
        [E, P1, E],
        [E, E, P1],
      ]),
      GameResult.Player1Win,
    ],
    [
      'side diag P1',
      board([
        [E, E, P1],
        [E, P1, E],
        [P1, E, E],
      ]),
      GameResult.Player1Win,
    ],
    [
      'row 0 P2',
      board([
        [P2, P2, P2],
        [E, E, E],
        [E, E, E],
      ]),
      GameResult.Player2Win,
    ],
    [
      'col 1 P2',
      board([
        [E, P2, E],
        [E, P2, E],
        [E, P2, E],
      ]),
      GameResult.Player2Win,
    ],
    [
      'main diag P2',
      board([
        [P2, E, E],
        [E, P2, E],
        [E, E, P2],
      ]),
      GameResult.Player2Win,
    ],
    [
      'side diag P2',
      board([
        [E, E, P2],
        [E, P2, E],
        [P2, E, E],
      ]),
      GameResult.Player2Win,
    ],
  ])('%s', (_name, b, expected) => {
    expect(service.checkWinner(b)).toBe(expected);
  });

  it('пустая доска → InProgress', () => {
    expect(service.checkWinner(emptyBoard())).toBe(GameResult.InProgress);
  });

  it('частично заполненная без линии → InProgress', () => {
    expect(
      service.checkWinner(
        board([
          [P1, E, E],
          [E, P2, E],
          [E, E, E],
        ]),
      ),
    ).toBe(GameResult.InProgress);
  });

  it('полная доска без линии → Draw', () => {
    expect(
      service.checkWinner(
        board([
          [P1, P2, P1],
          [P1, P2, P2],
          [P2, P1, P1],
        ]),
      ),
    ).toBe(GameResult.Draw);
  });
});

describe('GameServiceImpl.validateBoard (BU-04…BU-12)', () => {
  const service = new GameServiceImpl();

  it('BU-04: разная длина prev/next → InvalidBoard', () => {
    const prev = emptyBoard();
    const next = board([
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidBoard);
  });

  it('BU-04: строки разной длины внутри доски → InvalidBoard', () => {
    const prev = board([
      [E, E, E],
      [E, E],
      [E, E, E],
    ]);
    const next = emptyBoard();
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidBoard);
  });

  it('BU-05: значение вне Cell → InvalidBoard', () => {
    const prev = emptyBoard();
    const next = board([
      [E, E, 5],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidBoard);
  });

  it('BU-06: prev уже завершён → GameAlreadyFinished', () => {
    const prev = board([
      [P1, P1, P1],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, P1, P1],
      [E, E, E],
      [E, P1, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(
      GameErrorCode.GameAlreadyFinished,
    );
  });

  it('BU-07: нет изменений → InvalidMove', () => {
    expect(service.validateBoard(emptyBoard(), emptyBoard())).toBe(
      GameErrorCode.InvalidMove,
    );
  });

  it('BU-07: больше одного изменения → InvalidMove', () => {
    const prev = emptyBoard();
    const next = board([
      [P1, E, E],
      [E, P1, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidMove);
  });

  it('BU-08: изменение непустой клетки → InvalidMove', () => {
    const prev = board([
      [P1, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P2, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidMove);
  });

  // BU-09 (now !== P1 && now !== P2) в текущей реализации недостижим:
  // значение вне CELL_VALUES ловится BU-05, а E ловится BU-07 (нет изменения).
  // Оставляем только как зафиксированное наблюдение.

  it('BU-10: нарушен счётчик P1 > P2+1 → InvalidBoard', () => {
    const prev = board([
      [P1, P1, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, P1, P1],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidBoard);
  });

  it('BU-10: нарушен счётчик P2 > P1 → InvalidBoard', () => {
    const prev = board([
      [E, P2, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, P2, E],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidBoard);
  });

  it('BU-11: ход не того игрока (P2 ходит, когда P1) → InvalidMove', () => {
    const prev = board([
      [P1, P2, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, P2, P2],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidMove);
  });

  it('BU-11: ход P1, когда очередь P2 → InvalidMove', () => {
    const prev = board([
      [P1, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, E, E],
      [E, P1, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.InvalidMove);
  });

  it('BU-12: корректный ход P1 → Success', () => {
    const prev = emptyBoard();
    const next = board([
      [P1, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.Success);
  });

  it('BU-12: корректный ход P2 → Success', () => {
    const prev = board([
      [P1, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = board([
      [P1, E, E],
      [E, P2, E],
      [E, E, E],
    ]);
    expect(service.validateBoard(prev, next)).toBe(GameErrorCode.Success);
  });
});

describe('GameServiceImpl.canPlay (BU-13…BU-15)', () => {
  const service = new GameServiceImpl();

  it('BU-13: создатель в свой ход → Success', () => {
    expect(service.canPlay(game(), 'alice')).toBe(GameErrorCode.Success);
  });

  it('BU-13: создатель не в свой ход → NotYourTurn', () => {
    const g = game({
      board: board([
        [P1, E, E],
        [E, E, E],
        [E, E, E],
      ]),
    });
    expect(service.canPlay(g, 'alice')).toBe(GameErrorCode.NotYourTurn);
  });

  it('BU-13: не участник → GameNotJoinable', () => {
    expect(service.canPlay(game(), 'bob')).toBe(GameErrorCode.GameNotJoinable);
  });

  it('BU-14: оппонент в свой ход → Success', () => {
    const g = game({
      board: board([
        [P1, E, E],
        [E, E, E],
        [E, E, E],
      ]),
      opponentId: 'opp-id',
      opponentLogin: 'bob',
    });
    expect(service.canPlay(g, 'bob')).toBe(GameErrorCode.Success);
  });

  it('BU-14: оппонент не в свой ход → NotYourTurn', () => {
    const g = game({
      opponentId: 'opp-id',
      opponentLogin: 'bob',
    });
    expect(service.canPlay(g, 'bob')).toBe(GameErrorCode.NotYourTurn);
  });

  it('BU-15: создатель vsComputer в свой ход → Success', () => {
    const g = game({
      vsComputer: true,
      opponentId: '00000000-0000-4000-8000-000000000001',
      opponentLogin: 'Computer',
    });
    expect(service.canPlay(g, 'alice')).toBe(GameErrorCode.Success);
  });

  it('BU-15: создатель vsComputer не в свой ход → NotYourTurn', () => {
    const g = game({
      vsComputer: true,
      board: board([
        [P1, E, E],
        [E, E, E],
        [E, E, E],
      ]),
      opponentId: '00000000-0000-4000-8000-000000000001',
      opponentLogin: 'Computer',
    });
    expect(service.canPlay(g, 'alice')).toBe(GameErrorCode.NotYourTurn);
  });
});

describe('GameServiceImpl.isJoinable / isInProgress (BU-16)', () => {
  const service = new GameServiceImpl();

  it('vsComputer → не joinable', () => {
    expect(service.isJoinable(game({ vsComputer: true }))).toBe(false);
  });

  it('opponentId задан → не joinable', () => {
    const g = game({ opponentId: 'opp-id', opponentLogin: 'bob' });
    expect(service.isJoinable(g)).toBe(false);
  });

  it('завершённая игра → не joinable', () => {
    const g = game({
      board: board([
        [P1, P1, P1],
        [E, E, E],
        [E, E, E],
      ]),
    });
    expect(service.isJoinable(g)).toBe(false);
  });

  it('открытая in-progress без оппонента → joinable', () => {
    expect(service.isJoinable(game())).toBe(true);
  });

  it('isInProgress: активная → true', () => {
    expect(service.isInProgress(game())).toBe(true);
  });

  it('isInProgress: завершённая → false', () => {
    const g = game({
      board: board([
        [P1, P1, P1],
        [E, E, E],
        [E, E, E],
      ]),
    });
    expect(service.isInProgress(g)).toBe(false);
  });

  it('isInProgress: ничья → false', () => {
    const g = game({
      board: board([
        [P1, P2, P1],
        [P1, P2, P2],
        [P2, P1, P1],
      ]),
    });
    expect(service.isInProgress(g)).toBe(false);
  });
});

describe('GameServiceImpl.getNextTurn (BU-23)', () => {
  const service = new GameServiceImpl();

  it('не мутирует исходную доску', () => {
    const original = emptyBoard();
    const snapshot = original.map((r) => [...r]);
    service.getNextTurn(original);
    expect(original).toEqual(snapshot);
  });

  it('добавляет ровно одну клетку', () => {
    const filled = (b: Board) =>
      b.flat().filter((c) => c !== Cell.Empty).length;
    const b1 = emptyBoard();
    const b2 = service.getNextTurn(b1);
    expect(filled(b2) - filled(b1)).toBe(1);
  });

  it('на пустой доске ходит P1', () => {
    const next = service.getNextTurn(emptyBoard());
    const cells = next.flat();
    expect(cells.filter((c) => c === P1)).toHaveLength(1);
    expect(cells.filter((c) => c === P2)).toHaveLength(0);
  });

  it('после хода P1 ходит P2', () => {
    const prev = board([
      [P1, E, E],
      [E, E, E],
      [E, E, E],
    ]);
    const next = service.getNextTurn(prev);
    expect(next.flat().filter((c) => c === P2)).toHaveLength(1);
  });
});

describe('GameServiceImpl.createGame (BU-24)', () => {
  const service = new GameServiceImpl();
  const bot = {
    uuid: '00000000-0000-4000-8000-000000000001',
    login: 'Computer',
    password: null,
    isBot: true,
  };

  it('игра с компьютером', () => {
    const g = service.createGame('alice', true, bot);
    expect(g.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(g.board).toHaveLength(3);
    expect(
      g.board.every((r) => r.length === 3 && r.every((c) => c === Cell.Empty)),
    ).toBe(true);
    expect(g.creatorLogin).toBe('alice');
    expect(g.creatorId).toBeTruthy();
    expect(g.vsComputer).toBe(true);
    expect(g.opponentId).toBe(bot.uuid);
    expect(g.opponentLogin).toBe('Computer');
  });

  it('игра с человеком (opponent = null)', () => {
    const g = service.createGame('alice', false, null);
    expect(g.vsComputer).toBe(false);
    expect(g.opponentId).toBeNull();
    expect(g.opponentLogin).toBeNull();
  });
});
