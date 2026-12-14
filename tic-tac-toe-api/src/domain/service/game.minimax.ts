/**
 * @file Движок крестиков-ноликов: очередь хода, победа, minimax
 */

import { Board } from 'domain/model/board.model';
import { Cell } from 'domain/model/cell.enum';

/**
 * Координаты хода на квадратной доске
 * @typedef {object} Move
 * @property {number} x Номер ряда
 * @property {number} y Номер столбца
 */
type Move = { x: number; y: number };

/**
 * Определяет, чья очередь ходить, только по раскладке на доске
 *
 * @brief Очередь: Player1 при равных счетчиках, иначе Player2
 * @param {Board} board Текущая доска
 * @returns {Cell} Символ игрока, который должен сделать следующий ход
 */
export const whoseTurn = (board: Board): Cell => {
  const cells = board.flat();
  const p1 = cells.filter((c) => c === Cell.Player1).length;
  const p2 = cells.filter((c) => c === Cell.Player2).length;
  return p1 === p2 ? Cell.Player1 : Cell.Player2;
};

/**
 * Возвращает победителя, если заполнена целая линия (ряд, столбец или диагональ)
 *
 * @param {Board} board Доска для проверки
 * @returns {Cell | undefined} Player1, Player2 или undefined, если победителя нет
 */
export const getWinner = (board: Board): Cell | undefined => {
  const n = board.length;

  for (let i = 0; i < n; i++) {
    const row = board[i];
    if (row[0] !== Cell.Empty && row.every((cell) => cell === row[0])) {
      return row[0];
    }
  }

  for (let j = 0; j < n; j++) {
    const colStart = board[0][j];
    const columnAllSame = board.every((row) => row[j] === colStart);
    if (colStart !== Cell.Empty && columnAllSame) {
      return colStart;
    }
  }

  const mainDiagonalStart = board[0][0];
  let diagAllSame = mainDiagonalStart !== Cell.Empty;
  for (let i = 1; i < n; i++) {
    if (board[i][i] !== mainDiagonalStart) {
      diagAllSame = false;
      break;
    }
  }
  if (diagAllSame) {
    return mainDiagonalStart;
  }

  const sideDiagonalStart = board[0][n - 1];
  diagAllSame = sideDiagonalStart !== Cell.Empty;
  for (let i = 1; i < n; i++) {
    if (board[i][n - 1 - i] !== sideDiagonalStart) {
      diagAllSame = false;
      break;
    }
  }
  if (diagAllSame) {
    return sideDiagonalStart;
  }

  return undefined;
};

/**
 * @brief Ничья: нет победителя и нет пустых клеток
 * @param {Board} board Доска для проверки
 * @returns {boolean} true, если игра закончилась вничью
 */
export const isDraw = (board: Board): boolean => {
  if (getWinner(board) !== undefined) {
    return false;
  }
  return board.every((row) => row.every((cell) => cell !== Cell.Empty));
};

/**
 * @brief Список пустых клеток, куда можно поставить фишку
 * @param {Board} board Текущая доска
 * @returns {Move[]} Массив доступных ходов
 */
export const getAvailableMoves = (board: Board): Move[] => {
  const moves: Move[] = [];
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] === Cell.Empty) {
        moves.push({ x: i, y: j });
      }
    }
  }
  return moves;
};

/**
 * @brief Записывает ход в клетку (мутирует переданную доску)
 * @param {Board} board Доска для изменения
 * @param {Move} move Координаты хода
 * @param {Cell} player Player1 или Player2
 */
export const setMove = (board: Board, move: Move, player: Cell): void => {
  board[move.x][move.y] = player;
};

/**
 * @brief Второй игрок для пары Player1 / Player2
 * @param {Cell} player Текущий символ
 * @returns {Cell} Противоположный символ
 */
const opponent = (player: Cell): Cell =>
  player === Cell.Player1 ? Cell.Player2 : Cell.Player1;

/**
 * Рекурсивная оценка позиции: minimax с альфа-бета отсечением
 *
 * Параметр player задает сторону, для которой максимизируем оценку на всем дереве
 * На каждом узле toMove = whoseTurn(board) определяет, max или min ветка
 *
 * @brief Оценка: победа player +10−depth, победа opponent −10+depth, ничья 0
 * @param {Board} board Позиция для оценки
 * @param {Cell} player Сторона, выгодный исход которой ищем
 * @param {number} depth Глубина от корня (быстрее выигрыш — выше оценка)
 * @param {number} alpha Нижняя граница для max-игрока
 * @param {number} beta Верхняя граница для min-игрока
 * @returns {number} Числовая оценка позиции
 */
const minimaxScore = (
  board: Board,
  player: Cell,
  depth: number,
  alpha: number,
  beta: number,
): number => {
  const winner = getWinner(board);

  if (winner === player) {
    return 10 - depth;
  }
  if (winner === opponent(player)) {
    return -10 + depth;
  }
  if (isDraw(board)) {
    return 0;
  }

  const toMove = whoseTurn(board);

  if (toMove === player) {
    let bestScore = Number.MIN_SAFE_INTEGER;
    for (const move of getAvailableMoves(board)) {
      const nextBoard = structuredClone(board);
      setMove(nextBoard, move, toMove);
      const score = minimaxScore(nextBoard, player, depth + 1, alpha, beta);
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
      if (beta <= alpha) {
        return bestScore;
      }
    }
    return bestScore;
  }

  let bestScore = Number.MAX_SAFE_INTEGER;
  for (const move of getAvailableMoves(board)) {
    const nextBoard = structuredClone(board);
    setMove(nextBoard, move, toMove);
    const score = minimaxScore(nextBoard, player, depth + 1, alpha, beta);
    bestScore = Math.min(bestScore, score);
    beta = Math.min(beta, bestScore);
    if (beta <= alpha) {
      return bestScore;
    }
  }
  return bestScore;
};

/**
 * Выбирает лучший ход для игрока, чья очередь на доске
 *
 * @brief Перебирает доступные ходы и берет максимум minimaxScore
 * @param {Board} board Текущая доска
 * @returns {Move} Координаты рекомендуемого хода
 */
const pickMove = (board: Board): Move => {
  const player = whoseTurn(board);
  const moves = getAvailableMoves(board);
  let bestMove: Move = moves[0] ?? { x: 0, y: 0 };
  let bestScore = Number.MIN_SAFE_INTEGER;

  for (const move of moves) {
    const nextBoard = structuredClone(board);
    setMove(nextBoard, move, player);
    const score = minimaxScore(
      nextBoard,
      player,
      1,
      Number.MIN_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    );
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  return bestMove;
};

export default pickMove;
