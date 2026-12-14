import { describe, expect, it } from 'vitest'
import { AxiosError, type AxiosResponse } from 'axios'
import { getHttpErrorMessage } from '@/services/httpErrors'

function axiosErrorWithMessage(message: unknown, status = 400): AxiosError {
  const error = new AxiosError('request failed')
  error.response = {
    status,
    data: { message },
  } as AxiosResponse
  return error
}

describe('getHttpErrorMessage (FU-10)', () => {
  it('известный код в message → ru-текст errors.api', () => {
    expect(getHttpErrorMessage(axiosErrorWithMessage('NotYourTurn'))).toBe('Сейчас не ваш ход')
    expect(getHttpErrorMessage(axiosErrorWithMessage('GameNotFound', 404))).toBe('Игра не найдена')
  })

  it('неизвестный код → errors.unknown', () => {
    expect(getHttpErrorMessage(axiosErrorWithMessage('SomeWeirdCode'))).toBe('Неизвестная ошибка')
  })

  it('код Unknown с API → errors.api.Unknown', () => {
    expect(getHttpErrorMessage(axiosErrorWithMessage('Unknown'))).toBe('Неизвестная ошибка')
  })

  it('массив message → склейка переводов', () => {
    const msg = getHttpErrorMessage(axiosErrorWithMessage(['LoginRequired', 'NotYourTurn']))
    expect(msg).toBe('Требуется логин, Сейчас не ваш ход')
  })

  it('тело-строка с кодом', () => {
    const error = new AxiosError('bad')
    error.response = { status: 400, data: 'InvalidMove' } as AxiosResponse
    expect(getHttpErrorMessage(error)).toBe('Недопустимый ход')
  })

  it('сеть без response → errors.unknown', () => {
    const error = new AxiosError('Network Error')
    error.code = 'ERR_NETWORK'
    expect(getHttpErrorMessage(error)).toBe('Неизвестная ошибка')
  })

  it('обычный Error → message', () => {
    expect(getHttpErrorMessage(new Error('local fail'))).toBe('local fail')
  })
})