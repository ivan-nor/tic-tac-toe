export enum Cell {
  Empty,
  Player1,
  Player2,
}

export type Board = Cell[][];

export interface WebGame {
  uuid: string;
  board: Board;
  creatorId: string;
  creatorLogin: string;
  opponentId: string | null;
  opponentLogin: string | null;
  vsComputer: boolean;
}
