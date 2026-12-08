import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript'
import { catalogs as allCatalogs } from '../src/shared/locales'
import { LANGUAGE_OPTIONS, RTL_LANGUAGES } from '../src/shared/languages'
import { expect, test } from '@playwright/test'
import {
  addBikramSambatMonths,
  bikramSambatMonthLength,
  BS_MIN_YEAR,
  BS_MAX_YEAR,
  formatBikramSambat,
  fromBikramSambat,
  toBikramSambat
} from '../src/shared/nepaliCalendar'
import { APP_LANGUAGES } from '../src/shared/types'
import {
  appLocale,
  formatAppDate,
  formatAppTime,
  languageDirection,
  onLanguageChanged,
  setLanguage,
  translateText
} from '../src/shared/i18n'
import { describeLocalizedError } from '../src/shared/errors'
import {
  describeFileCount,
  describeChosenFileCount,
  formatEta,
  formatSpeed,
  speedTicks,
  formatBytes,
  formatDataUsage,
  formatSpeedLimit,
  formatWhen
} from '../src/renderer/src/utils/format'
import {
  DEFAULT_DOWNLOAD_SCHEDULE,
  scheduleMessage,
  scheduleTime
} from '../src/shared/downloadSchedule'

const catalogs = Object.entries(allCatalogs) as [
  Exclude<(typeof APP_LANGUAGES)[number], 'en'>,
  Record<string, string>
][]
const spanish = allCatalogs.es

test.afterEach(() => setLanguage('en'))

test('Spanish formats numbers, dates, plural counts and schedules @smoke', () => {
  setLanguage('es')
  expect(appLocale()).toBe('es-ES')
  expect(formatBytes(1536)).toBe('1,5 KB')
  expect(formatSpeedLimit(1536, 'bytes')).toBe('1,5 KB/s')
  expect(formatDataUsage(1.5 * 1024 ** 3, 5 * 1024 ** 3)).toBe('1,5 de 5 GB')
  expect(describeFileCount(1, 1)).toBe('1 archivo')
  expect(describeFileCount(2, 4)).toBe('2 de 4 archivos')
  const now = new Date(2026, 11, 4, 12).getTime()
  expect(formatWhen(now - 5 * 60_000, now)).toBe('hace 5 min')
  expect(formatWhen(now - 24 * 60 * 60_000, now)).toMatch(/^Ayer /)
  expect(formatWhen(new Date(2026, 0, 2).getTime(), now)).toContain('ene')
  expect(
    scheduleMessage(
      { ...DEFAULT_DOWNLOAD_SCHEDULE, enabled: true },
      new Date(2026, 11, 4, 1).getTime()
    )
  ).toMatch(/^Las descargas se detienen/)
})

test('Simplified Chinese formats numbers, dates and schedules', () => {
  setLanguage('zh')
  expect(appLocale()).toBe('zh-CN')
  expect(formatBytes(1536)).toBe('1.5 KB')
  expect(formatSpeedLimit(1536, 'bytes')).toBe('1.5 KB/s')
  expect(formatDataUsage(1.5 * 1024 ** 3, 5 * 1024 ** 3)).toBe('1.5 / 5 GB')
  expect(describeFileCount(2, 4)).toBe('已选 2 / 4 个文件')
  const now = new Date(2026, 11, 4, 12).getTime()
  expect(formatWhen(now - 5 * 60_000, now)).toBe('5 分钟前')
  expect(formatWhen(now - 24 * 60 * 60_000, now)).toMatch(/^昨天 /)
  expect(formatWhen(new Date(2026, 0, 2).getTime(), now)).toContain('1月')
  expect(
    scheduleMessage(
      { ...DEFAULT_DOWNLOAD_SCHEDULE, enabled: true },
      new Date(2026, 11, 4, 1).getTime()
    )
  ).toContain('下载')
})

test('translated messages preserve filenames, URLs and diagnostic parameters', () => {
  setLanguage('es')
  expect(translateText('Select Paused.zip')).toBe('Seleccionar Paused.zip')
  expect(
    describeLocalizedError('That link is to a different file: Report of 2026.zip, not Done.zip')
  ).toBe('Ese enlace apunta a un archivo diferente: Report of 2026.zip, en lugar de Done.zip')
  expect(translateText('https://example.com/Downloads/Paused.zip')).toBe(
    'https://example.com/Downloads/Paused.zip'
  )
  expect(
    describeLocalizedError(new Error("Error invoking remote method 'probe': Error: Invalid URL"))
  ).toBe('No parece un enlace válido.')
  expect(describeLocalizedError('unknown library diagnostic')).toBe(
    'La operación falló. Inténtalo de nuevo.'
  )
  expect(
    translateText(
      'FDm needs at\n least one active network. Join a Wi-Fi network, plug in Ethernet, or connect your phone using USB tethering.'
    )
  ).not.toContain('needs')
})

test('Chinese errors preserve filenames and use a localized fallback', () => {
  setLanguage('zh')
  expect(translateText('Select Paused.zip')).toBe('选择Paused.zip')
  expect(translateText('https://example.com/Downloads/Paused.zip')).toBe(
    'https://example.com/Downloads/Paused.zip'
  )
  const mismatch = describeLocalizedError(
    'That link is to a different file: Report of 2026.zip, not Done.zip'
  )
  expect(mismatch).toContain('Report of 2026.zip')
  expect(mismatch).toContain('Done.zip')
  expect(mismatch).not.toContain('That link')
  expect(describeLocalizedError('unknown library diagnostic')).toBe('操作失败。再试一次。')
})

test('native language listeners update only when the saved language changes', () => {
  let updates = 0
  const stop = onLanguageChanged(() => updates++)
  setLanguage('es')
  setLanguage('es')
  expect(updates).toBe(1)
  stop()
  setLanguage('en')
  expect(updates).toBe(1)
})

test('every catalog translation retains its interpolation parameters', () => {
  const failures: string[] = []
  for (const [locale, catalog] of catalogs) {
    for (const [key, value] of Object.entries(catalog)) {
      if (!value.trim()) failures.push(`${locale}: empty translation: ${key}`)
      const parameters = (text: string): string =>
        [...new Set(text.match(/\{\d+\}/g))].sort().join(',')
      if (parameters(value) !== parameters(key))
        failures.push(`${locale}: altered parameters: ${key}`)
      for (const token of key.match(
        /\b(?:FDm|Telegram|YouTube|Sentry|api_id|api_hash|SOCKS[45]|HTTPS?|TLS|NZB|USB|VPN|Wi-Fi|Ethernet)\b/g
      ) ?? []) {
        if (!value.includes(token)) failures.push(`${locale}: missing ${token}: ${key}`)
      }
    }
  }
  expect(failures).toEqual([])
})

test('catalog templates translate complete messages with their values intact', () => {
  for (const [locale, catalog] of catalogs) {
    setLanguage(locale)
    for (const [key, value] of Object.entries(catalog)) {
      if (!/\{\d+\}/.test(key)) continue
      const filled = (text: string): string =>
        text.replace(/\{(\d+)\}/g, (_, index) => `VALUE_${index}`)
      expect(translateText(filled(key)).trim(), key).toBe(filled(value).trim())
    }
  }
})

/** Covers shipped copy, rather than a manually maintained list that misses new dialogs. */
test('shipped desktop copy is translated into every supported language', () => {
  const root = join(__dirname, '..')
  const technical = new Set([
    'FDm',
    'Telegram',
    'YouTube',
    'Usenet',
    'Sentry',
    'Wi-Fi',
    'Ethernet',
    'USB',
    'VPN',
    'HTTP',
    'SOCKS4',
    'SOCKS5',
    'SSL',
    'TLS',
    'NZB',
    'TORRENT',
    'USENET',
    'Torrent',
    'NZB · Usenet',
    'api_id',
    'api_hash',
    'GB',
    'MB',
    'KB',
    'B',
    'TB',
    '24h',
    's',
    'ms',
    'news.example.com',
    'user@example.com',
    '—',
    '▲',
    '▼',
    '⌘F',
    'Ctrl+F'
  ])
  const missing: string[] = []
  const missingTranslations: string[] = []
  const check = (value: string, source: ts.SourceFile, node: ts.Node): void => {
    const key = value.trim().replace(/\s+/g, ' ')
    if (
      !/[a-zA-Z]/.test(key) ||
      /^(?:https?|udp|chrome):\/\/\S+$/.test(key) ||
      technical.has(key) ||
      LANGUAGE_OPTIONS.some((option) => option.label === key) ||
      [
        'chrome://extensions',
        'MB/s',
        'Mbps',
        'HTTPS',
        'p',
        'English',
        'Español',
        'Deutsch',
        'udp://tracker.opentrackr.org:1337/announce http://tracker.example.com/announce'
      ].includes(key)
    )
      return
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1
    for (const [locale, catalog] of catalogs) {
      if (!catalog[key])
        missingTranslations.push(`${locale}: ${relative(root, source.fileName)}:${line}: ${key}`)
    }
  }
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? files(join(dir, entry.name))
        : /\.tsx?$/.test(entry.name)
          ? [join(dir, entry.name)]
          : []
    )
  for (const file of [
    ...files(join(root, 'src/renderer/src')),
    join(root, 'src/shared/errors.ts'),
    join(root, 'src/main/updater.ts'),
    join(root, 'src/main/index.ts')
  ]) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true
    )
    const visit = (node: ts.Node): void => {
      if (
        ts.isJsxAttribute(node) &&
        /^(aria-label|aria-description|placeholder|title|alt|label)$/.test(
          node.name.getText(source)
        ) &&
        node.initializer &&
        ts.isStringLiteral(node.initializer)
      ) {
        check(node.initializer.text, source, node)
      }
      if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
        const display = (expression: ts.Expression): void => {
          if (ts.isParenthesizedExpression(expression)) display(expression.expression)
          else if (ts.isStringLiteralLike(expression) && /[a-zA-Z]/.test(expression.text)) {
            missing.push(`${relative(root, file)}: untranslated JSX branch: ${expression.text}`)
          } else if (ts.isConditionalExpression(expression)) {
            display(expression.whenTrue)
            display(expression.whenFalse)
          } else if (
            ts.isBinaryExpression(expression) &&
            [
              ts.SyntaxKind.AmpersandAmpersandToken,
              ts.SyntaxKind.BarBarToken,
              ts.SyntaxKind.QuestionQuestionToken
            ].includes(expression.operatorToken.kind)
          ) {
            display(expression.right)
          }
        }
        display(node.expression)
      }
      if (
        ts.isCallExpression(node) &&
        /^(tr|t|translateText|answer)$/.test(node.expression.getText(source))
      ) {
        const inspect = (argument: ts.Node): void => {
          if (ts.isStringLiteralLike(argument)) check(argument.text, source, argument)
          else if (ts.isConditionalExpression(argument)) {
            inspect(argument.whenTrue)
            inspect(argument.whenFalse)
          }
        }
        if (node.arguments[0]) inspect(node.arguments[0])
      }
      if (
        ts.isPropertyAssignment(node) &&
        /^(label|nextLabel|failure|message|working|toolbar)$/.test(node.name.getText(source)) &&
        ts.isStringLiteralLike(node.initializer)
      )
        check(node.initializer.text, source, node)
      if (ts.isJsxText(node) && /[a-zA-Z]/.test(node.text)) check(node.text, source, node)
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  expect([...new Set(missing)]).toEqual([])
  expect([...new Set(missingTranslations)]).toEqual([])
})

test('all supported languages have complete catalogs and correct text direction', () => {
  expect(catalogs.map(([locale]) => locale)).toEqual(
    APP_LANGUAGES.filter((locale) => locale !== 'en')
  )
  for (const [locale, catalog] of catalogs) {
    expect(Object.keys(catalog).sort(), locale).toEqual(Object.keys(spanish).sort())
    expect(languageDirection(locale)).toBe(RTL_LANGUAGES.includes(locale) ? 'rtl' : 'ltr')
  }
})

for (const [language, locale] of [
  ['ja', 'ja-JP'],
  ['ar', 'ar-EG'],
  ['hi', 'hi-IN'],
  ['de', 'de-DE'],
  ['ne', 'ne-NP']
] as const) {
  test(language + ' localizes numbers, dates, durations and diagnostic messages', () => {
    setLanguage(language)
    const number = (value: number, digits = 0): string =>
      value.toLocaleString(locale, {
        useGrouping: false,
        ...(language === 'ne' ? { numberingSystem: 'deva' } : {}),
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      })
    expect(appLocale()).toBe(locale)
    expect(formatBytes(0)).toBe(number(0) + ' B')
    expect(formatBytes(1536)).toBe(number(1.5, 1) + ' KB')
    expect(formatSpeedLimit(1536, 'bytes')).toBe(number(1.5, 1) + ' KB/s')
    expect(formatSpeedLimit(15.6 * 1024, 'bytes')).toBe(number(16) + ' KB/s')
    expect(formatSpeedLimit(125000, 'bits')).toBe(number(1) + ' Mbps')
    expect(formatSpeed(125000, 'bits')).toBe(number(1, 1) + ' Mbps')
    expect(formatDataUsage(1.5 * 1024 ** 3, 5 * 1024 ** 3)).toBe(
      number(1.5, 1) + ' ' + translateText('of') + ' ' + number(5) + ' GB'
    )
    expect(formatDataUsage(4.96 * 1024 ** 3, 5 * 1024 ** 3)).toContain(number(4.9, 1))
    expect(speedTicks(20000, 'bytes').ticks.every((tick) => !tick.label.includes('NaN'))).toBe(true)
    const duration = (value: number, unit: 'minute' | 'second'): string =>
      language === 'ne'
        ? `${number(value)} ${{ minute: 'मिनेट', second: 'सेकेन्ड' }[unit]}`
        : new Intl.NumberFormat(locale, {
            style: 'unit',
            unit,
            unitDisplay: 'short',
            useGrouping: false
          }).format(value)
    expect(formatEta(65)).toBe(`${duration(1, 'minute')} ${duration(5, 'second')}`)
    const now = new Date(2026, 11, 4, 12).getTime()
    const date = new Date(2026, 0, 2)
    expect(formatWhen(date.getTime(), now)).toBe(
      language === 'ne'
        ? formatBikramSambat(date)
        : date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    )
    expect(translateText('Select Paused.zip')).toContain('Paused.zip')
    expect(translateText('Select Paused.zip')).not.toContain('Select ')
    expect(translateText('https://example.com/Paused.zip')).toBe('https://example.com/Paused.zip')
    const mismatch = describeLocalizedError(
      'That link is to a different file: Report of 2026.zip, not Done.zip'
    )
    expect(mismatch).toContain('Report of 2026.zip')
    expect(mismatch).toContain('Done.zip')
    expect(mismatch).not.toContain('That link')
    expect(describeLocalizedError('unknown library diagnostic')).toBe(
      translateText('The operation failed. Try again.')
    )
  })
}

test('Japanese, Hindi and Arabic file counts use complete phrases and Arabic plural forms', () => {
  setLanguage('ja')
  expect(describeFileCount(2, 4)).toBe('4 個中 2 個のファイルを選択')
  setLanguage('hi')
  expect(describeFileCount(1, 1)).toBe('1 फ़ाइल')
  expect(describeFileCount(2, 2)).toBe('2 फ़ाइलें')
  expect(describeChosenFileCount(2, 4)).toBe('4 में से 2 फ़ाइलें चयनित')
  setLanguage('ar')
  expect(describeFileCount(0, 0)).toBe('لا ملفات')
  expect(describeFileCount(1, 1)).toBe('ملف واحد')
  expect(describeFileCount(2, 2)).toBe('ملفان')
  expect(describeFileCount(3, 3)).toBe('٣ ملفات')
  expect(describeFileCount(11, 11)).toBe('١١ ملفًا')
  expect(describeFileCount(100, 100)).toBe('١٠٠ ملف')
  expect(describeChosenFileCount(2, 4)).toBe('الملفات المحددة: ٢ من ٤')
})

test('Bikram Sambat dates convert without shifting local dates and reject unsupported dates', () => {
  expect(toBikramSambat(new Date(2024, 3, 13, 0))).toEqual({ year: 2081, month: 1, day: 1 })
  expect(toBikramSambat(new Date(2024, 3, 13, 23))).toEqual({ year: 2081, month: 1, day: 1 })
  expect(toBikramSambat(new Date(2024, 1, 29))).toEqual({ year: 2080, month: 11, day: 17 })
  expect(toBikramSambat(new Date(2026, 11, 5))).toEqual({ year: 2083, month: 8, day: 19 })
  expect(formatBikramSambat(new Date(2026, 11, 5))).toBe('१९ मंसिर २०८३ वि.सं.')
  expect(fromBikramSambat(2081, 1, 32)).toBeNull()
  expect(fromBikramSambat(BS_MIN_YEAR - 1, 12, 1)).toBeNull()
  expect(fromBikramSambat(BS_MAX_YEAR + 1, 1, 1)).toBeNull()
  expect(toBikramSambat(new Date(2100, 0, 1))).toBeNull()
  expect(formatBikramSambat(new Date(2100, 0, 1))).toBe('१ जनवरी २१०० ई.सं.')
  for (const year of [1975, 2000, 2080, 2081, 2082, 2083, 2099])
    for (let month = 1; month <= 12; month++) {
      const length = bikramSambatMonthLength(year, month)
      expect(length).toBeGreaterThanOrEqual(29)
      expect(length).toBeLessThanOrEqual(32)
      for (const day of [1, 15, length]) {
        const date = fromBikramSambat(year, month, day)!
        expect(toBikramSambat(date)).toEqual({ year, month, day })
      }
    }
  const last = fromBikramSambat(2081, 12, 31)!
  expect(toBikramSambat(addBikramSambatMonths(last, 1)!)).toEqual({ year: 2082, month: 1, day: 31 })
  expect(toBikramSambat(addBikramSambatMonths(fromBikramSambat(2081, 1, 1)!, -1)!)).toEqual({
    year: 2080,
    month: 12,
    day: 1
  })
})

test('German and Nepali file counts use localized grammar and numerals', () => {
  setLanguage('de')
  expect(describeFileCount(1, 1)).toBe('1 Datei')
  expect(describeFileCount(2, 4)).toBe('2 von 4 Dateien')
  expect(describeChosenFileCount(2, 4)).toBe('2 von 4 Dateien ausgewählt')
  setLanguage('ne')
  expect(describeFileCount(2, 4)).toBe('४ मध्ये २ फाइल चयन गरियो')
  expect(describeChosenFileCount(2, 4)).toBe('४ मध्ये २ फाइल चयन गरियो')
})

test('Nepali dates, times and waiting schedules never fall back to English', () => {
  setLanguage('ne')
  const now = new Date(2026, 11, 5, 12).getTime()
  expect(formatWhen(now - 5 * 60_000, now)).toBe(translateText('५ min ago'))
  expect(formatAppDate(new Date(now), { weekday: 'short' })).toBe('शनिबार')
  expect(formatAppTime(new Date(now), { hour: '2-digit', minute: '2-digit' })).toBe('१२:००')
  expect(scheduleTime(7 * 60 + 30)).toBe('७:३०')
  expect(formatEta(65)).toBe('१ मिनेट ५ सेकेन्ड')
  const message = scheduleMessage({ ...DEFAULT_DOWNLOAD_SCHEDULE, enabled: true, days: [0] }, now)!
  expect(message).toContain('आइतबार')
  expect(message).toMatch(/[०-९]/)
  expect(message).not.toMatch(/Sunday|Sun|AM|PM/)
})

test('Burmese formatting stays local when the runtime omits its Intl locale', () => {
  setLanguage('my')
  const dates = Intl.DateTimeFormat.supportedLocalesOf
  const numbers = Intl.NumberFormat.supportedLocalesOf
  try {
    Intl.DateTimeFormat.supportedLocalesOf = () => []
    Intl.NumberFormat.supportedLocalesOf = () => []
    expect(
      formatAppDate(new Date(2026, 3, 13), { day: 'numeric', month: 'long', year: 'numeric' })
    ).toBe('၁၃ ဧပြီလ ၂၀၂၆')
    expect(formatEta(65)).toBe('၁ မိနစ် ၅ စက္ကန့်')
    expect(formatBytes(1536)).toBe('၁.၅ KB')
    expect(
      formatAppTime(new Date(2026, 3, 13, 13, 30), { hour: '2-digit', minute: '2-digit' })
    ).toBe('၁၃:၃၀')
  } finally {
    Intl.DateTimeFormat.supportedLocalesOf = dates
    Intl.NumberFormat.supportedLocalesOf = numbers
  }
})

test('expanded languages use their file-count plural forms', () => {
  for (const [language, counts] of [
    ['ru', ['1 файл', '2 файла', '5 файлов', '21 файл']],
    ['pl', ['1 plik', '2 pliki', '5 plików', '21 plików']],
    ['cs', ['1 soubor', '2 soubory', '5 souborů', '21 souborů']],
    ['sl', ['1 datoteka', '2 datoteki', '5 datotek', '21 datotek']]
  ] as const) {
    setLanguage(language)
    for (const [index, count] of [1, 2, 5, 21].entries())
      expect(describeFileCount(count, count)).toBe(counts[index])
  }
})
