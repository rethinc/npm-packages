import type { App } from 'vue'
import { createI18n, useI18n as useVueI18n } from 'vue-i18n'

import { deCH } from './locales/de-CH'

type MessageKey = keyof typeof deCH

const defaultLocale = 'de-CH'

const i18n = createI18n({
  legacy: false,
  globalInjection: false,
  locale: defaultLocale,
  fallbackLocale: defaultLocale,
  messages: { [defaultLocale]: deCH },
})

export const initI18n = (app: App) => {
  app.use(i18n)
  document.documentElement.lang = i18n.global.locale.value
}

// vue-i18n's `t` also accepts any string, so unknown keys would pass the type check.
export const useI18n = () => {
  const { t } = useVueI18n()
  return {
    t: (key: MessageKey, named: Record<string, unknown> = {}) => t(key, named),
  }
}
