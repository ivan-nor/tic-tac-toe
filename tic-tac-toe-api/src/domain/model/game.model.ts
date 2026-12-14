import { Board } from './board.model';

export interface Game {
  uuid: string;
  board: Board;
  creatorId: string;
  creatorLogin: string;
  opponentId: string | null;
  opponentLogin: string | null;
  vsComputer: boolean;
}
