import { createI18n } from 'vue-i18n'
import en from './locales/en'
import ru from './locales/ru'

export const LOCALE_STORAGE_KEY = 'locale'

export type AppLocale = 'ru' | 'en'

export const appLocales: AppLocale[] = ['ru', 'en']

function readStoredLocale(): AppLocale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored === 'en' || stored === 'ru') {
      return stored
    }
  } catch {
    // localStorage may be unavailable
  }
  return 'ru'
}

export const i18n = createI18n({
  legacy: false,
  locale: readStoredLocale(),
  fallbackLocale: 'ru',
  messages: { ru, en },
})

function syncDocumentTitle() {
  if (typeof document === 'undefined') {
    return
  }
  document.title = i18n.global.t('app.title')
}

export function setAppLocale(locale: AppLocale) {
  i18n.global.locale.value = locale
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // ignore
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
    syncDocumentTitle()
  }
}

export function translate(key: string, params?: Record<string, unknown>): string {
  return i18n.global.t(key, params ?? {})
}
