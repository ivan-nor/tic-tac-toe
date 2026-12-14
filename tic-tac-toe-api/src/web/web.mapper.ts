import { Injectable } from '@nestjs/common';
import { Game as DomainGame } from 'domain/model/game.model';
import { WebGame } from './web.model';

@Injectable()
export class WebMapper {
  toWeb(game: DomainGame): WebGame {
    return {
      uuid: game.uuid,
      board: structuredClone(game.board),
      creatorId: game.creatorId,
      creatorLogin: game.creatorLogin,
      opponentId: game.opponentId,
      opponentLogin: game.opponentLogin,
      vsComputer: game.vsComputer,
    };
  }

  toDomain(game: DomainGame): DomainGame {
    return {
      uuid: game.uuid,
      board: structuredClone(game.board),
      creatorId: game.creatorId,
      creatorLogin: game.creatorLogin,
      opponentId: game.opponentId,
      opponentLogin: game.opponentLogin,
      vsComputer: game.vsComputer,
    };
  }
}
