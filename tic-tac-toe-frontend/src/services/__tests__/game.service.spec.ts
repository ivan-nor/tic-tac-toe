import { describe, expect, it } from 'vitest'
import { Cell, type Board } from '@/model/board.model'
import { GamePhase } from '@/model/game-phase.model'
import type { Game } from '@/model/game.model'
import {
  applyPlayerMove,
  canPlayOnBoard,
  createBoard,
  gameStatusLabel,
  isJoinable,
  isParticipant,
  resolveGamePhase,
  whoseTurn,
} from '@/services/game.service'

const E = Cell.Empty
const P1 = Cell.Player1
const P2 = Cell.Player2

function board(rows: Cell[][]): Board {
  return rows
}

function game(overrides: Partial<Game> = {}): Game {
  return {
    uuid: 'test-uuid',
    board: createBoard(),
    creatorId: 'c-id',
    creatorLogin: 'alice',
    opponentId: 'o-id',
    opponentLogin: 'bob',
    vsComputer: false,
    ...overrides,
  }
}

describe('game.service (FU-02…FU-07)', () => {
  describe('FU-02', () => {
    it('isJoinable только для человеческой открытой партии', () => {
      expect(isJoinable({ vsComputer: false, opponentId: null })).toBe(true)
      expect(isJoinable({ vsComputer: false, opponentId: 'x' })).toBe(false)
      expect(isJoinable({ vsComputer: true, opponentId: null })).toBe(false)
    })

    it('whoseTurn по счётчику фишек', () => {
      expect(whoseTurn(createBoard())).toBe(P1)
      expect(
        whoseTurn(
          board([
            [P1, E, E],
            [E, E, E],
            [E, E, E],
          ]),
        ),
      ).toBe(P2)
    })

    it('isParticipant только по login', () => {
      const g = game()
      expect(isParticipant(g, 'alice')).toBe(true)
      expect(isParticipant(g, 'bob')).toBe(true)
      expect(isParticipant(g, 'carol')).toBe(false)
    })
  })

  describe('FU-03 resolveGamePhase', () => {
    it('WaitingPlayers для joinable', () => {
      const g = game({ vsComputer: false, opponentId: null, opponentLogin: null })
      expect(resolveGamePhase(g, 'alice')).toBe(GamePhase.WaitingPlayers)
      expect(resolveGamePhase(g, null)).toBe(GamePhase.WaitingPlayers)
    })

    it('MyTurn / OpponentTurn в процессе', () => {
      const g = game({
        board: board([
          [E, E, E],
          [E, E, E],
          [E, E, E],
        ]),
      })
      expect(resolveGamePhase(g, 'alice')).toBe(GamePhase.MyTurn)
      expect(resolveGamePhase(g, 'bob')).toBe(GamePhase.OpponentTurn)
      expect(resolveGamePhase(g, null)).toBe(GamePhase.OpponentTurn)
    })

    it('Draw / Victory / Defeat', () => {
      const drawBoard = board([
        [P1, P2, P1],
        [P1, P2, P2],
        [P2, P1, P1],
      ])
      expect(resolveGamePhase(game({ board: drawBoard }), 'alice')).toBe(GamePhase.Draw)

      const p1Win = board([
        [P1, P1, P1],
        [P2, E, E],
        [E, E, P2],
      ])
      expect(resolveGamePhase(game({ board: p1Win }), 'alice')).toBe(GamePhase.Victory)
      expect(resolveGamePhase(game({ board: p1Win }), 'bob')).toBe(GamePhase.Defeat)
    })
  })

  describe('FU-04 vsComputer', () => {
    it('не даёт WaitingPlayers при игре с ботом', () => {
      const g = game({
        vsComputer: true,
        opponentId: 'bot',
        opponentLogin: 'Computer',
        board: createBoard(),
      })
      expect(resolveGamePhase(g, 'alice')).not.toBe(GamePhase.WaitingPlayers)
    })
  })

  describe('FU-05 canPlayOnBoard', () => {
    it('true только в MyTurn', () => {
      const g = game()
      expect(canPlayOnBoard(g, 'alice')).toBe(true)
      expect(canPlayOnBoard(g, 'bob')).toBe(false)
    })
  })

  describe('FU-06 applyPlayerMove', () => {
    const start = createBoard()

    it('валидный ход P1', () => {
      const next = applyPlayerMove(start, 0, 0, P1)
      expect(next?.[0]?.[0]).toBe(P1)
    })

    it('занятая клетка → null', () => {
      const withP1 = applyPlayerMove(start, 0, 0, P1)
      expect(applyPlayerMove(withP1!, 0, 0, P2)).toBeNull()
    })

    it('неверный mark → null', () => {
      expect(applyPlayerMove(start, 0, 0, E)).toBeNull()
    })

    it('координаты вне поля → null', () => {
      expect(applyPlayerMove(start, 3, 0, P1)).toBeNull()
    })
  })

  describe('FU-07 gameStatusLabel', () => {
    it('возвращает русский текст фазы, не имя enum', () => {
      const g = game()
      expect(gameStatusLabel(g, 'alice')).toBe('Ваш ход')
      expect(gameStatusLabel(g, 'bob')).toBe('Ход соперника')
      expect(gameStatusLabel(g, 'alice')).not.toMatch(/MyTurn/)
    })
  })
})