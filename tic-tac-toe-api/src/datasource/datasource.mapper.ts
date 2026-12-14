import { Injectable } from '@nestjs/common';
import { Game as DomainGame } from 'domain/model/game.model';
import { StorageGame } from './datasource.model';

@Injectable()
export class DatasourceMapper {
  toStorage({
    uuid,
    board,
    creatorId,
    creatorLogin,
    opponentId,
    opponentLogin,
    vsComputer,
  }: DomainGame): StorageGame {
    return {
      uuid,
      board: structuredClone(board),
      creatorId,
      creatorLogin,
      opponentId,
      opponentLogin,
      vsComputer,
    };
  }

  toDomain({
    uuid,
    board,
    creatorId,
    creatorLogin,
    opponentId,
    opponentLogin,
    vsComputer,
  }: StorageGame): DomainGame {
    return {
      uuid,
      board: structuredClone(board),
      creatorId,
      creatorLogin,
      opponentId,
      opponentLogin,
      vsComputer,
    };
  }
}
