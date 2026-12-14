import { WebMapper } from './web.mapper';
import { Game } from 'domain/model/game.model';
import { Cell } from 'domain/model/cell.enum';
import type { Board } from 'domain/model/board.model';

function makeBoard(): Board {
  return [
    [Cell.Player1, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Player2, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
  ];
}

function makeGame(): Game {
  return {
    uuid: 'web-uuid',
    board: makeBoard(),
    creatorId: 'creator-id',
    creatorLogin: 'alice',
    opponentId: null,
    opponentLogin: null,
    vsComputer: true,
  };
}

describe('WebMapper (BU-25)', () => {
  const mapper = new WebMapper();

  it('toWeb → toDomain: round-trip сохраняет все поля', () => {
    const original = makeGame();
    const roundTripped = mapper.toDomain(mapper.toWeb(original));
    expect(roundTripped).toEqual(original);
  });

  it('toWeb не мутирует входную game и её board', () => {
    const original = makeGame();
    const snapshot = original.board.map((r) => [...r]);
    mapper.toWeb(original);
    expect(original.board).toEqual(snapshot);
  });

  it('toWeb возвращает копию board: изменение в WebGame не влияет на game', () => {
    const original = makeGame();
    const web = mapper.toWeb(original);
    web.board[0][0] = Cell.Player2;
    expect(original.board[0][0]).toBe(Cell.Player1);
  });

  it('toDomain не мутирует входную game', () => {
    const original = makeGame();
    const snapshot = original.board.map((r) => [...r]);
    mapper.toDomain(original);
    expect(original.board).toEqual(snapshot);
  });
});
