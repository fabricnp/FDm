import DateConverter from '@remotemerge/nepali-date-converter'

// The converter uses published month lengths, not a fixed offset from Gregorian dates.
export const BS_MIN_YEAR = 1975
export const BS_MAX_YEAR = 2099
export const BS_MONTHS = [
  'वैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कात्तिक',
  'मंसिर',
  'पुस',
  'माघ',
  'फागुन',
  'चैत'
]
export const NEPALI_WEEKDAYS = [
  'आइतबार',
  'सोमबार',
  'मंगलबार',
  'बुधबार',
  'बिहीबार',
  'शुक्रबार',
  'शनिबार'
]
export type BikramSambatDate = { year: number; month: number; day: number }

export function nepaliNumber(value: number): string {
  // Electron may omit Nepali locale data; an explicit numbering system still works.
  return value.toLocaleString('ne-NP', { useGrouping: false, numberingSystem: 'deva' })
}

function gregorianKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

export function toBikramSambat(date: Date): BikramSambatDate | null {
  try {
    const result = new DateConverter(gregorianKey(date)).toBs()
    return { year: result.year, month: result.month, day: result.date }
  } catch {
    return null
  }
}

export function fromBikramSambat(year: number, month: number, day: number): Date | null {
  try {
    const result = new DateConverter(`${year}-${month}-${day}`).toAd()
    // Calendar dates stay local: UTC parsing would shift the schedule in other time zones.
    return new Date(result.year, result.month - 1, result.date, 12)
  } catch {
    return null
  }
}

export function bikramSambatMonthLength(year: number, month: number): number {
  for (let day = 32; day >= 28; day--) if (fromBikramSambat(year, month, day)) return day
  return 0
}

export function addBikramSambatMonths(date: Date, months: number): Date | null {
  const bs = toBikramSambat(date)
  if (!bs || !Number.isInteger(months)) return null
  const index = bs.year * 12 + bs.month - 1 + months
  const year = Math.floor(index / 12),
    month = (((index % 12) + 12) % 12) + 1
  const length = bikramSambatMonthLength(year, month)
  return length ? fromBikramSambat(year, month, Math.min(bs.day, length)) : null
}

export function formatBikramSambat(date: Date, includeYear = true): string {
  const bs = toBikramSambat(date)
  if (!bs) {
    const months = [
      'जनवरी',
      'फेब्रुअरी',
      'मार्च',
      'अप्रिल',
      'मे',
      'जुन',
      'जुलाई',
      'अगस्ट',
      'सेप्टेम्बर',
      'अक्टोबर',
      'नोभेम्बर',
      'डिसेम्बर'
    ]
    return `${nepaliNumber(date.getDate())} ${months[date.getMonth()]}${includeYear ? ` ${nepaliNumber(date.getFullYear())}` : ''} ई.सं.`
  }
  return `${nepaliNumber(bs.day)} ${BS_MONTHS[bs.month - 1]}${includeYear ? ` ${nepaliNumber(bs.year)} वि.सं.` : ''}`
}
