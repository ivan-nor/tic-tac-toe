import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Param,
  Post,
  Get,
  Query,
} from '@nestjs/common';
import { type WebGame } from './web.model';
import { WebMapper } from './web.mapper';
import { GameServiceImpl } from 'domain/service/game.service';
import { GameRepository } from 'datasource/datasource.repository';
import { UserRepository } from 'datasource/user.repository';
import { GameErrorCode } from 'domain/model/game-errors';
import { GameResult } from 'domain/model/game-result.enum';
import { Game as DomainGame } from 'domain/model/game.model';
import { type Board } from 'domain/model/board.model';
import { isParticipant } from 'domain/model/game.joinable';

@Controller('game')
export class WebController {
  constructor(
    private mapper: WebMapper,
    private gameService: GameServiceImpl,
    private gameRepository: GameRepository,
    private userRepository: UserRepository,
  ) {}

  throwGameError(code: GameErrorCode): never {
    const message = GameErrorCode[code] ?? 'Unknown';

    if (code === GameErrorCode.GameNotFound) {
      throw new NotFoundException(message);
    }
    throw new BadRequestException(message);
  }

  @Post()
  create(@Body() body: { login?: string; vsComputer?: boolean }): WebGame {
    const login = body.login?.trim();
    if (!login) {
      this.throwGameError(GameErrorCode.LoginRequired);
    }
    if (typeof body.vsComputer !== 'boolean') {
      this.throwGameError(GameErrorCode.VsComputerRequired);
    }

    const bot = body.vsComputer ? this.userRepository.getBot() : null;
    const game = this.gameService.createGame(login, body.vsComputer, bot);
    this.gameRepository.set(game);
    return this.mapper.toWeb(game);
  }

  @Post(':uuid/join')
  join(@Param('uuid') uuid: string, @Body() body: { login?: string }): WebGame {
    const game = this.gameRepository.get(uuid);

    if (!game) {
      this.throwGameError(GameErrorCode.GameNotFound);
    }

    const login = body.login?.trim();
    if (!login) {
      this.throwGameError(GameErrorCode.LoginRequired);
    }
    if (login === game.creatorLogin) {
      this.throwGameError(GameErrorCode.CannotJoinOwnGame);
    }
    if (!this.gameService.isJoinable(game)) {
      this.throwGameError(GameErrorCode.GameNotJoinable);
    }

    const next = {
      ...game,
      opponentId: randomUUID(),
      opponentLogin: login,
    };
    this.gameRepository.set(next);
    return this.mapper.toWeb(next);
  }

  // TODO T05: валидация входного body через DTO
  @Post(':uuid')
  playTurn(
    @Param('uuid') uuid: string,
    @Body() body: { board: Board; login?: string },
  ): WebGame {
    const prevGame = this.gameRepository.get(uuid);

    if (!prevGame) {
      this.throwGameError(GameErrorCode.GameNotFound);
    }

    const login = body.login?.trim();
    if (!login) {
      this.throwGameError(GameErrorCode.LoginRequired);
    }
    const turnCode = this.gameService.canPlay(prevGame, login);
    if (turnCode !== GameErrorCode.Success) {
      this.throwGameError(turnCode);
    }

    const domainGame: DomainGame = {
      ...prevGame,
      board: structuredClone(body.board),
    };

    const code = this.gameService.validateBoard(
      prevGame.board,
      domainGame.board,
    );
    if (code !== GameErrorCode.Success) {
      this.throwGameError(code);
    }

    this.gameRepository.set({ ...prevGame, board: domainGame.board });

    let nextBoard = domainGame.board;

    // проверяем победу; если игра кончилась или это не бот — без хода компьютера
    if (
      prevGame.vsComputer &&
      this.gameService.checkWinner(nextBoard) === GameResult.InProgress
    ) {
      // ход компьютера
      nextBoard = this.gameService.getNextTurn(nextBoard);
      // кладем в хранилище
      this.gameRepository.set({ ...prevGame, board: nextBoard });
    }

    return this.mapper.toWeb({ ...prevGame, board: nextBoard });
  }

  @Get(':uuid')
  getGame(
    @Param('uuid') uuid: string,
    @Query('login') login?: string,
  ): WebGame {
    const game = this.gameRepository.get(uuid);
    if (!game) {
      this.throwGameError(GameErrorCode.GameNotFound);
    }
    const actor = login?.trim();
    if (!actor) {
      this.throwGameError(GameErrorCode.LoginRequired);
    }
    if (!isParticipant(game, actor) && !this.gameService.isJoinable(game)) {
      this.throwGameError(GameErrorCode.GameNotJoinable);
    }
    return this.mapper.toWeb(game);
  }

  @Get()
  getGames(@Query('login') login?: string): WebGame[] {
    // TODO T05: требовать авторизацию
    const actor = login?.trim();
    return this.gameRepository
      .getAll()
      .filter((game) => {
        if (this.gameService.isJoinable(game)) {
          return true;
        }
        if (!actor) {
          return false;
        }
        return (
          this.gameService.isInProgress(game) && isParticipant(game, actor)
        );
      })
      .map((game) => this.mapper.toWeb(game));
  }
}
