import axios from 'axios'
import { translate } from '@/i18n'

/** Коды из Nest (`message`), совпадают с `GameErrorCode` и auth-исключениями */
export const API_ERROR_CODES = [
  'GameNotFound',
  'InvalidBoard',
  'GameAlreadyFinished',
  'InvalidMove',
  'NotYourTurn',
  'LoginRequired',
  'CannotJoinOwnGame',
  'GameNotJoinable',
  'VsComputerRequired',
  'InvalidCredentials',
  'UserAlreadyExists',
  'LoginTooShort',
  'LoginTooLong',
  'InvalidLoginFormat',
  'PasswordTooShort',
  'Unknown',
] as const

export type ApiErrorCode = (typeof API_ERROR_CODES)[number]

const API_ERROR_SET = new Set<string>(API_ERROR_CODES)

function translateApiCode(code: string): string | null {
  if (!API_ERROR_SET.has(code)) {
    return null
  }
  return translate(`errors.api.${code}`)
}

function normalizeMessagePart(part: string): string {
  return translateApiCode(part) ?? translate('errors.unknown')
}

export function getHttpErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (typeof data === 'string' && data.length > 0) {
      return normalizeMessagePart(data)
    }
    if (data && typeof data === 'object' && 'message' in data) {
      const message = (data as { message: unknown }).message
      if (typeof message === 'string') {
        return normalizeMessagePart(message)
      }
      if (Array.isArray(message)) {
        return message
          .map((part) => (typeof part === 'string' ? normalizeMessagePart(part) : String(part)))
          .join(', ')
      }
    }
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return translate('errors.unknown')
    }
    if (error.message) {
      return error.message
    }
  }
  if (error instanceof Error) {
    return error.message
  }
  return translate('errors.unknown')
}