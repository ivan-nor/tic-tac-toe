import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { type AppLocale, appLocales, setAppLocale } from '@/i18n'

export function useAppLocale() {
  const { locale } = useI18n()

  const currentLocale = computed(() => locale.value as AppLocale)

  function switchLocale(next: AppLocale) {
    if (next === currentLocale.value) {
      return
    }
    setAppLocale(next)
  }

  return { currentLocale, appLocales, switchLocale }
}
