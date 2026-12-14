import { Game } from 'domain/model/game.model';

export interface IDatasource {
  set(game: Game): void;

  get(uuid: string): Game | undefined;

  getAll(): Game[];
}
