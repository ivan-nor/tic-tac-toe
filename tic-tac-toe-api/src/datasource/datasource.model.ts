enum Cell {
  Empty,
  Player1,
  Player2,
}

type Board = Cell[][];

export interface StorageUser {
  uuid: string;
  login: string;
  password: string | null;
  isBot: boolean;
}

export interface StorageGame {
  uuid: string;
  board: Board;
  creatorId: string;
  creatorLogin: string;
  opponentId: string | null;
  opponentLogin: string | null;
  vsComputer: boolean;
}
