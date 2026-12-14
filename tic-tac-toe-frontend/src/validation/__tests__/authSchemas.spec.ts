import { describe, it, expect } from 'vitest'
import {
  loginSchema,
  registerSchema,
  MIN_LOGIN_LENGTH,
  MAX_LOGIN_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../authSchemas'

describe('authSchemas (FU-15)', () => {
  it('loginSchema: пустой логин → ошибка', async () => {
    await expect(loginSchema.validate({ login: '', password: 'abcdef' })).rejects.toBeTruthy()
  })

  it('loginSchema: короткий логин → ошибка', async () => {
    await expect(
      loginSchema.validate({ login: 'ab', password: 'abcdef' }),
    ).rejects.toBeTruthy()
  })

  it('loginSchema: короткий пароль → ошибка', async () => {
    await expect(
      loginSchema.validate({ login: 'alice', password: 'short' }),
    ).rejects.toBeTruthy()
  })

  it('loginSchema: валид', async () => {
    const password = 'a'.repeat(MIN_PASSWORD_LENGTH)
    await expect(
      loginSchema.validate({ login: 'alice', password }),
    ).resolves.toEqual({ login: 'alice', password })
  })

  it('loginSchema: недопустимые символы → ошибка', async () => {
    await expect(
      loginSchema.validate({ login: 'user-name', password: 'abcdef' }),
    ).rejects.toBeTruthy()
  })

  it('loginSchema: слишком длинный логин → ошибка', async () => {
    await expect(
      loginSchema.validate({
        login: 'a'.repeat(MAX_LOGIN_LENGTH + 1),
        password: 'abcdef',
      }),
    ).rejects.toBeTruthy()
  })

  it('loginSchema: trim логина', async () => {
    const password = 'a'.repeat(MIN_PASSWORD_LENGTH)
    await expect(
      loginSchema.validate({ login: '  alice  ', password }),
    ).resolves.toEqual({ login: 'alice', password })
  })

  it('registerSchema: пароли не совпадают', async () => {
    await expect(
      registerSchema.validate({
        login: 'a'.repeat(MIN_LOGIN_LENGTH),
        password: 'abcdef',
        passwordConfirm: 'ghijkl',
      }),
    ).rejects.toBeTruthy()
  })

  it('registerSchema: валид', async () => {
    await expect(
      registerSchema.validate({
        login: 'bob',
        password: 'secret',
        passwordConfirm: 'secret',
      }),
    ).resolves.toMatchObject({ login: 'bob', password: 'secret' })
  })
})