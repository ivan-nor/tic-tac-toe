import { GameRepository } from './datasource.repository';
import { GameStorage } from './datasource.storage';
import { DatasourceMapper } from './datasource.mapper';
import { Game } from 'domain/model/game.model';
import { Cell } from 'domain/model/cell.enum';

function makeGame(uuid = 'game-uuid'): Game {
  return {
    uuid,
    board: [
      [Cell.Empty, Cell.Empty, Cell.Empty],
      [Cell.Empty, Cell.Empty, Cell.Empty],
      [Cell.Empty, Cell.Empty, Cell.Empty],
    ],
    creatorId: 'creator-id',
    creatorLogin: 'alice',
    opponentId: null,
    opponentLogin: null,
    vsComputer: false,
  };
}

function makeRepo(): GameRepository {
  return new GameRepository(new GameStorage(), new DatasourceMapper());
}

describe('GameRepository (BU-26)', () => {
  it('get несуществующей игры → undefined', () => {
    expect(makeRepo().get('missing')).toBeUndefined();
  });

  it('set затем get возвращает игру с теми же полями', () => {
    const repo = makeRepo();
    const game = makeGame();
    repo.set(game);
    expect(repo.get(game.uuid)).toEqual(game);
  });

  it('getAll на пустом хранилище → []', () => {
    expect(makeRepo().getAll()).toEqual([]);
  });

  it('getAll возвращает все сохранённые игры', () => {
    const repo = makeRepo();
    repo.set(makeGame('a'));
    repo.set(makeGame('b'));
    repo.set(makeGame('c'));
    const all = repo.getAll();
    expect(all).toHaveLength(3);
    expect(all.map((g) => g.uuid).sort()).toEqual(['a', 'b', 'c']);
  });

  it('set с существующим uuid перезаписывает игру', () => {
    const repo = makeRepo();
    repo.set(makeGame('x'));
    const updated = makeGame('x');
    updated.board[0][0] = Cell.Player1;
    repo.set(updated);
    expect(repo.get('x')?.board[0][0]).toBe(Cell.Player1);
  });

  it('get возвращает копию: изменение не влияет на хранилище', () => {
    const repo = makeRepo();
    repo.set(makeGame('x'));
    const g = repo.get('x');
    if (g) g.board[0][0] = Cell.Player2;
    expect(repo.get('x')?.board[0][0]).toBe(Cell.Empty);
  });
});
