import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import GameBoardComponent from '../GameBoardComponent.vue'
import { Cell, type Board } from '@/model/board.model'

function board(rows: number[][]): Board {
  return rows as Board
}

const winningRow = board([
  [Cell.Player1, Cell.Player1, Cell.Player1],
  [Cell.Player2, Cell.Empty, Cell.Empty],
  [Cell.Empty, Cell.Player2, Cell.Empty],
])

describe('GameBoardComponent — линия победы', () => {
  it('без winLineTone — SVG не рендерится', () => {
    const wrapper = mount(GameBoardComponent, {
      props: { board: winningRow, winLineTone: null },
    })
    expect(wrapper.find('svg line').exists()).toBe(false)
  })

  it('success — SVG line и класс text-success', () => {
    const wrapper = mount(GameBoardComponent, {
      props: { board: winningRow, winLineTone: 'success' },
    })
    const svg = wrapper.find('svg')
    expect(svg.classes()).toContain('text-success')
    expect(wrapper.find('line').exists()).toBe(true)
  })

  it('error — SVG с text-error на поражении соперника', () => {
    const lostBoard = board([
      [Cell.Player2, Cell.Player2, Cell.Player2],
      [Cell.Player1, Cell.Player1, Cell.Empty],
      [Cell.Empty, Cell.Empty, Cell.Empty],
    ])
    const wrapper = mount(GameBoardComponent, {
      props: { board: lostBoard, winLineTone: 'error' },
    })
    expect(wrapper.find('svg').classes()).toContain('text-error')
    expect(wrapper.find('line').attributes('x1')).toBeTruthy()
  })
})