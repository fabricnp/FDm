import type { AppLanguage } from './types'
import { LANGUAGE_OPTIONS, RTL_LANGUAGES } from './languages'
import { catalogs } from './locales'
import { localeDateData } from './localeDateData'
import { formatBikramSambat, NEPALI_WEEKDAYS } from './nepaliCalendar'

let language: AppLanguage = 'en'
const listeners = new Set<() => void>()

export function setLanguage(value: AppLanguage): void {
  if (value === language) return
  language = value
  for (const listener of listeners) listener()
}

/** Native menus refresh when a saved preference changes, without restarting the app. */
export function onLanguageChanged(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getLanguage(): AppLanguage {
  return language
}

export function appLocale(): string {
  return LANGUAGE_OPTIONS.find((option) => option.value === language)!.locale
}

export function appNumberOptions(): Intl.NumberFormatOptions {
  const numberingSystems: Partial<Record<AppLanguage, string>> = {
    ar: 'arab',
    fa: 'arabext',
    ur: 'arabext',
    ne: 'deva',
    mr: 'deva',
    bn: 'beng',
    my: 'mymr'
  }
  const numberingSystem = numberingSystems[language]
  return numberingSystem ? { numberingSystem } : {}
}

export function formatAppDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  if (language === 'ne' && options.weekday && !options.day && !options.month && !options.year)
    return NEPALI_WEEKDAYS[date.getDay()]
  if (language === 'ne') return formatBikramSambat(date, options.year !== undefined)
  const fallback = localeDateData[language]
  if (fallback && !Intl.DateTimeFormat.supportedLocalesOf([appLocale()]).length) {
    const number = (value: number): string =>
      value.toLocaleString(appLocale(), { useGrouping: false, ...appNumberOptions() })
    return [
      options.weekday && fallback.weekdays[date.getDay()],
      options.day && number(date.getDate()),
      options.month && fallback.months[date.getMonth()],
      options.year && number(date.getFullYear())
    ]
      .filter(Boolean)
      .join(' ')
  }
  return date.toLocaleDateString(appLocale(), {
    calendar: 'gregory',
    ...appNumberOptions(),
    ...options
  })
}

export function formatAppTime(date: Date, options: Intl.DateTimeFormatOptions): string {
  return date.toLocaleTimeString(appLocale(), {
    ...options,
    ...appNumberOptions(),
    ...(language === 'ne' ? { numberingSystem: 'deva', hour12: false } : {}),
    ...(!Intl.DateTimeFormat.supportedLocalesOf([appLocale()]).length ? { hour12: false } : {})
  })
}

export function formatAppUnit(value: number, unit: 'second' | 'minute' | 'hour'): string {
  const fallback = localeDateData[language]
  if (fallback && !Intl.NumberFormat.supportedLocalesOf([appLocale()]).length)
    return `${value.toLocaleString(appLocale(), { useGrouping: false, ...appNumberOptions() })} ${fallback.units[unit]}`
  return new Intl.NumberFormat(appLocale(), {
    style: 'unit',
    unit,
    unitDisplay: 'short',
    useGrouping: false,
    ...appNumberOptions()
  }).format(value)
}

export function languageDirection(locale: AppLanguage = language): 'ltr' | 'rtl' {
  return RTL_LANGUAGES.includes(locale) ? 'rtl' : 'ltr'
}

const patternsByLanguage = Object.fromEntries(
  Object.entries(catalogs).map(([locale, catalog]) => [
    locale,
    Object.entries(catalog)
      .filter(([key]) => /\{\d+\}/.test(key))
      .sort(
        ([left], [right]) =>
          right.replace(/\{\d+\}/g, '').length - left.replace(/\{\d+\}/g, '').length
      )
      .map(([key, value]) => {
        const parameters: string[] = []
        const expression = key
          .split(/(\{\d+\})/)
          .map((part) => {
            if (/^\{\d+\}$/.test(part)) {
              parameters.push(part)
              return '([\\s\\S]*?)'
            }
            return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          })
          .join('')
        return { pattern: new RegExp(`^${expression}$`), parameters, value }
      })
  ])
) as Record<Exclude<AppLanguage, 'en'>, { pattern: RegExp; parameters: string[]; value: string }[]>

export function translateText(text: string, locale?: AppLanguage): string
export function translateText(text: string | null, locale?: AppLanguage): string | null
export function translateText(text: string | undefined, locale?: AppLanguage): string | undefined
export function translateText(
  text: string | null | undefined,
  locale: AppLanguage = language
): string | null | undefined {
  if (locale === 'en' || !text) return text
  const catalog = catalogs[locale]
  const key = text.trim()
  let translated = catalog[key] ?? catalog[key.replace(/\s+/g, ' ')]
  if (translated === undefined) {
    for (const { pattern, parameters, value } of patternsByLanguage[locale]) {
      const match = pattern.exec(key)
      if (!match) continue
      translated = value.replace(
        /\{\d+\}/g,
        (parameter) => match[parameters.indexOf(parameter) + 1] ?? parameter
      )
      break
    }
  }
  if (translated === undefined) return text
  return (
    text.slice(0, text.length - text.trimStart().length) +
    translated +
    text.slice(text.trimEnd().length)
  )
}
