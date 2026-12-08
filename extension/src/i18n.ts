import { LANGUAGE_OPTIONS, RTL_LANGUAGES, type SupportedLanguage } from '../../src/shared/languages'
import { messages } from './locales.generated'

export { LANGUAGE_OPTIONS }
export type ExtensionLanguage = SupportedLanguage | 'auto'
let language: SupportedLanguage = 'en'

export function resolveLanguage(
  preference: unknown,
  browserLanguages: readonly string[]
): SupportedLanguage {
  if (LANGUAGE_OPTIONS.some(({ value }) => value === preference))
    return preference as SupportedLanguage
  for (const candidate of browserLanguages) {
    const tag = candidate.replaceAll('_', '-').toLowerCase()
    if (/^zh(?:-|$)/.test(tag)) return /(?:tw|hk|mo|hant)/.test(tag) ? 'zh-TW' : 'zh'
    const exact = LANGUAGE_OPTIONS.find(
      ({ value, locale }) => value.toLowerCase() === tag || locale.toLowerCase() === tag
    )
    if (exact) return exact.value
    const base = tag.split('-')[0]
    const alias = ({ no: 'nb', tl: 'fil', iw: 'he' } as Record<string, string>)[base] ?? base
    const match = LANGUAGE_OPTIONS.find(({ value }) => value === alias)
    if (match) return match.value
  }
  return 'en'
}

export function setExtensionLanguage(preference: unknown): SupportedLanguage {
  language = resolveLanguage(
    preference,
    navigator.languages?.length ? navigator.languages : [navigator.language]
  )
  return language
}

export function extensionDirection(): 'ltr' | 'rtl' {
  return RTL_LANGUAGES.includes(language) ? 'rtl' : 'ltr'
}

export function t(key: string, ...values: (string | number)[]): string {
  const text = messages[language][key] ?? key
  return text.replace(/\{(\d+)\}/g, (token, index: string) =>
    String(values[Number(index)] ?? token)
  )
}

/** Only extension-owned elements are translated; page text, host names and links are untouched. */
export function localizeDocument(): void {
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language
  document.documentElement.dir = extensionDirection()
  for (const element of Array.from(document.querySelectorAll<HTMLElement>('[data-i18n]')))
    element.textContent = t(element.dataset.i18n!)
  for (const attribute of ['aria-label', 'title', 'placeholder'])
    for (const element of Array.from(
      document.querySelectorAll<HTMLElement>(`[data-i18n-${attribute}]`)
    ))
      element.setAttribute(attribute, t(element.getAttribute(`data-i18n-${attribute}`)!))
}
