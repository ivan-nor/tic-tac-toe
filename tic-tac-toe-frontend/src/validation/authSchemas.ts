import { object, ref as yupRef, string } from 'yup'
import { translate } from '@/i18n'
import {
  LOGIN_ALPHANUMERIC_PATTERN,
  MAX_LOGIN_LENGTH,
  MIN_LOGIN_LENGTH,
  MIN_PASSWORD_LENGTH,
} from './auth.constants'

export {
  MIN_LOGIN_LENGTH,
  MAX_LOGIN_LENGTH,
  MIN_PASSWORD_LENGTH,
} from './auth.constants'

const loginField = () =>
  string()
    .trim()
    .required(() => translate('validation.loginRequired'))
    .min(MIN_LOGIN_LENGTH, () => translate('validation.loginMin'))
    .max(MAX_LOGIN_LENGTH, () =>
      translate('validation.loginMax', { max: MAX_LOGIN_LENGTH }),
    )
    .matches(LOGIN_ALPHANUMERIC_PATTERN, () => translate('validation.loginFormat'))

const passwordField = () =>
  string()
    .required(() => translate('validation.passwordRequired'))
    .min(MIN_PASSWORD_LENGTH, () => translate('validation.passwordMin'))

export const loginSchema = object({
  login: loginField(),
  password: passwordField(),
})

export const registerSchema = object({
  login: loginField(),
  password: passwordField(),
  passwordConfirm: string()
    .required(() => translate('validation.passwordConfirmRequired'))
    .oneOf([yupRef('password')], () => translate('validation.passwordsMismatch')),
})

export type LoginFormValues = {
  login: string
  password: string
}

export type RegisterFormValues = LoginFormValues & {
  passwordConfirm: string
}