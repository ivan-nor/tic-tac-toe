import { Board } from './board.model';

export const getCol = (index: number, board: Board) =>
  board.map((row) => row[index]);

export const getRow = (index: number, board: Board) => board[index];

export const getMainDiag = (board: Board) =>
  board.map((row, index) => row[index]);

export const getSideDiag = (board: Board) =>
  board.map((row, index) => row[row.length - 1 - index]);
