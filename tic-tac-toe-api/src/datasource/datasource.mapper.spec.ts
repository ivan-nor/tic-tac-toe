import { DatasourceMapper } from './datasource.mapper';
import { Game } from 'domain/model/game.model';
import { Cell } from 'domain/model/cell.enum';
import type { Board } from 'domain/model/board.model';

function makeBoard(): Board {
  return [
    [Cell.Empty, Cell.Player1, Cell.Empty],
    [Cell.Empty, Cell.Player2, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
  ];
}

function makeGame(): Game {
  return {
    uuid: 'game-uuid',
    board: makeBoard(),
    creatorId: 'creator-id',
    creatorLogin: 'alice',
    opponentId: 'opp-id',
    opponentLogin: 'bob',
    vsComputer: false,
  };
}

describe('DatasourceMapper (BU-25)', () => {
  const mapper = new DatasourceMapper();

  it('toStorage → toDomain: round-trip сохраняет все поля', () => {
    const original = makeGame();
    const roundTripped = mapper.toDomain(mapper.toStorage(original));
    expect(roundTripped).toEqual(original);
  });

  it('toStorage не мутирует входную game и её board', () => {
    const original = makeGame();
    const boardSnapshot = original.board.map((r) => [...r]);
    mapper.toStorage(original);
    expect(original.board).toEqual(boardSnapshot);
  });

  it('toStorage возвращает копию board: изменение в storage не влияет на game', () => {
    const original = makeGame();
    const stored = mapper.toStorage(original);
    stored.board[0][0] = Cell.Player2;
    expect(original.board[0][0]).toBe(Cell.Empty);
  });

  it('toDomain не мутирует входной StorageGame', () => {
    const stored = mapper.toStorage(makeGame());
    const boardSnapshot = stored.board.map((r) => [...r]);
    mapper.toDomain(stored);
    expect(stored.board).toEqual(boardSnapshot);
  });

  it('toDomain возвращает копию board: изменение в game не влияет на storage', () => {
    const stored = mapper.toStorage(makeGame());
    const domain = mapper.toDomain(stored);
    domain.board[0][0] = Cell.Player1;
    expect(stored.board[0][0]).toBe(Cell.Empty);
  });

  it('vsComputer=true сохраняется', () => {
    const game = {
      ...makeGame(),
      vsComputer: true,
      opponentId: null,
      opponentLogin: null,
    };
    expect(mapper.toDomain(mapper.toStorage(game)).vsComputer).toBe(true);
  });
});
