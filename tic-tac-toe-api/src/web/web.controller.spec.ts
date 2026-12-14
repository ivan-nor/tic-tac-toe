import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { WebController } from './web.controller';
import { WebMapper } from './web.mapper';
import { GameServiceImpl } from 'domain/service/game.service';
import { GameRepository } from 'datasource/datasource.repository';
import { UserRepository } from 'datasource/user.repository';
import { Cell } from 'domain/model/cell.enum';
import type { Game } from 'domain/model/game.model';
import type { Board } from 'domain/model/board.model';
import { Cell as WebCell } from './web.model';
import { BOT_LOGIN, BOT_USER_ID } from 'domain/constants/bot.constants';

function emptyBoard(): Board {
  return [
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
    [Cell.Empty, Cell.Empty, Cell.Empty],
  ];
}

describe('WebController', () => {
  let controller: WebController;
  const games = new Map<string, Game>();

  const gameRepository = {
    get: jest.fn((uuid: string) => {
      const game = games.get(uuid);
      return game ? structuredClone(game) : undefined;
    }),
    set: jest.fn((game: Game) => {
      games.set(game.uuid, structuredClone(game));
    }),
    getAll: jest.fn(() =>
      Array.from(games.values()).map((g) => structuredClone(g)),
    ),
  };

  const userRepository = {
    getBot: jest.fn(() => ({
      uuid: BOT_USER_ID,
      login: BOT_LOGIN,
      isBot: true,
      password: null,
    })),
  };

  beforeEach(async () => {
    games.clear();
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WebController],
      providers: [
        WebMapper,
        GameServiceImpl,
        { provide: GameRepository, useValue: gameRepository },
        { provide: UserRepository, useValue: userRepository },
      ],
    }).compile();

    controller = module.get(WebController);
  });

  it('throwGameError: GameNotFound → NotFoundException', () => {
    expect(() =>
      controller.getGame('00000000-0000-0000-0000-000000000099', 'alice'),
    ).toThrow(NotFoundException);
  });

  it('throwGameError: LoginRequired → BadRequestException', () => {
    const created = controller.create({ login: 'alice', vsComputer: false });
    expect(() => controller.getGame(created.uuid, '   ')).toThrow(
      BadRequestException,
    );
  });

  it('create: без login → LoginRequired', () => {
    expect(() => controller.create({ vsComputer: true })).toThrow(
      BadRequestException,
    );
  });

  it('create: vsComputer не boolean → VsComputerRequired', () => {
    expect(() => controller.create({ login: 'alice' })).toThrow(
      BadRequestException,
    );
  });

  it('create: vsComputer=true → соперник бот', () => {
    const web = controller.create({ login: 'alice', vsComputer: true });
    expect(web.creatorLogin).toBe('alice');
    expect(web.opponentLogin).toBe(BOT_LOGIN);
    expect(web.opponentId).toBe(BOT_USER_ID);
  });

  it('create: vsComputer=false → без соперника', () => {
    const web = controller.create({ login: 'alice', vsComputer: false });
    expect(web.opponentId).toBeNull();
    expect(web.opponentLogin).toBeNull();
  });

  it('join: успешный', () => {
    const created = controller.create({ login: 'alice', vsComputer: false });
    const joined = controller.join(created.uuid, { login: 'bob' });
    expect(joined.opponentLogin).toBe('bob');
    expect(joined.opponentId).not.toBeNull();
  });

  it('join: свой login → CannotJoinOwnGame', () => {
    const created = controller.create({ login: 'alice', vsComputer: false });
    expect(() => controller.join(created.uuid, { login: 'alice' })).toThrow(
      BadRequestException,
    );
  });

  it('join: vsComputer → GameNotJoinable', () => {
    const created = controller.create({ login: 'alice', vsComputer: true });
    expect(() => controller.join(created.uuid, { login: 'bob' })).toThrow(
      BadRequestException,
    );
  });

  it('getGame: joinable доступна стороннему login', () => {
    const created = controller.create({ login: 'alice', vsComputer: false });
    const view = controller.getGame(created.uuid, 'bob');
    expect(view.uuid).toBe(created.uuid);
  });

  it('getGame: не участник и не joinable → GameNotJoinable', () => {
    const created = controller.create({ login: 'alice', vsComputer: true });
    expect(() => controller.getGame(created.uuid, 'bob')).toThrow(
      BadRequestException,
    );
  });

  it('getGames: без login — только joinable', () => {
    const open = controller.create({ login: 'alice', vsComputer: false });
    const vsBot = controller.create({ login: 'carol', vsComputer: true });
    const list = controller.getGames();
    expect(list.map((g) => g.uuid)).toEqual([open.uuid]);
    expect(list.some((g) => g.uuid === vsBot.uuid)).toBe(false);
  });

  it('getGames: с login — joinable и свои in-progress', () => {
    const mine = controller.create({ login: 'alice', vsComputer: true });
    controller.join(
      controller.create({ login: 'bob', vsComputer: false }).uuid,
      { login: 'alice' },
    );
    const list = controller.getGames('alice');
    expect(list.some((g) => g.uuid === mine.uuid)).toBe(true);
  });

  it('playTurn: несуществующая игра → GameNotFound', () => {
    expect(() =>
      controller.playTurn('00000000-0000-0000-0000-000000000099', {
        login: 'alice',
        board: emptyBoard(),
      }),
    ).toThrow(NotFoundException);
  });

  it('playTurn: ход создателя vsComputer — бот отвечает', () => {
    const created = controller.create({ login: 'alice', vsComputer: true });
    const board = emptyBoard();
    board[0][0] = Cell.Player1;
    const after = controller.playTurn(created.uuid, { login: 'alice', board });
    expect(after.board[0][0]).toBe(WebCell.Player1);
    const p2Count = after.board
      .flat()
      .filter((c) => c === WebCell.Player2).length;
    expect(p2Count).toBe(1);
  });

  it('playTurn: NotYourTurn', () => {
    const created = controller.create({ login: 'alice', vsComputer: false });
    controller.join(created.uuid, { login: 'bob' });
    const board = emptyBoard();
    board[0][0] = Cell.Player2;
    expect(() =>
      controller.playTurn(created.uuid, { login: 'alice', board }),
    ).toThrow(BadRequestException);
  });
});
