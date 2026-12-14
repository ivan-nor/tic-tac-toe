import { Injectable } from '@nestjs/common';
import { Game } from 'domain/model/game.model';
import { IDatasource } from './datasource.interface';
import { DatasourceMapper } from './datasource.mapper';
import { GameStorage } from './datasource.storage';

@Injectable()
export class GameRepository implements IDatasource {
  storage: GameStorage;
  mapper: DatasourceMapper;

  constructor(storage: GameStorage, mapper: DatasourceMapper) {
    this.storage = storage;
    this.mapper = mapper;
  }

  set(game: Game): void {
    this.storage.set(this.mapper.toStorage(game));
  }

  get(uuid: string): Game | undefined {
    const stored = this.storage.get(uuid);

    if (!stored) {
      return;
    }

    return this.mapper.toDomain(stored);
  }

  getAll(): Game[] {
    return this.storage
      .getAll()
      .map((storageGame) => this.mapper.toDomain(storageGame));
  }
}
