import { Injectable } from '@nestjs/common';
import { StorageGame } from './datasource.model';

@Injectable()
export class GameStorage {
  games = new Map<string, StorageGame>();

  set(game: StorageGame): void {
    this.games.set(game.uuid, game);
  }

  get(uuid: string): StorageGame | undefined {
    return this.games.get(uuid);
  }

  getAll(): StorageGame[] {
    return [...this.games.values()];
  }
}
