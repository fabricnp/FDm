import {
  enUS,
  sq,
  hy,
  ms,
  bs,
  ca,
  cs,
  da,
  et,
  fr,
  it,
  pt,
  ptBR,
  ru,
  uk,
  pl,
  nl,
  sv,
  nb,
  fi,
  el,
  tr,
  ko,
  id,
  vi,
  th,
  bn,
  ta,
  te,
  faIR,
  he,
  ro,
  hu,
  bg,
  hr,
  sr,
  sk,
  sl,
  lt,
  lv,
  gu,
  kn,
  zhTW
} from 'react-day-picker/locale'
import type { Locale } from 'react-day-picker'
import type { AppLanguage } from '@shared/types'
import { localeDateData } from '@shared/localeDateData'
import { formatAppDate, translateText } from '@shared/i18n'

const locales: Partial<Record<AppLanguage, Partial<Locale>>> = {
  sq: sq,
  hy: hy,
  ms: ms,
  bs: bs,
  ca: ca,
  cs: cs,
  da: da,
  et: et,
  fr: fr,
  it: it,
  pt: pt,
  'pt-BR': ptBR,
  ru: ru,
  uk: uk,
  pl: pl,
  nl: nl,
  sv: sv,
  nb: nb,
  fi: fi,
  el: el,
  tr: tr,
  ko: ko,
  id: id,
  vi: vi,
  th: th,
  bn: bn,
  ta: ta,
  te: te,
  fa: faIR,
  he: he,
  ro: ro,
  hu: hu,
  bg: bg,
  hr: hr,
  sr: sr,
  sk: sk,
  sl: sl,
  lt: lt,
  lv: lv,
  gu: gu,
  kn: kn,
  'zh-TW': zhTW
}

export function additionalCalendarLocale(language: AppLanguage): Partial<Locale> | undefined {
  if (locales[language]) return locales[language]
  const data = localeDateData[language]
  if (!data) return undefined
  const shortDays: Partial<Record<AppLanguage, string[]>> = {
    my: ['နွေ', 'လာ', 'ဂါ', 'ဟူး', 'တေး', 'ကြာ', 'နေ'],
    ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
    sw: ['Jpl', 'Jtt', 'Jnn', 'Jtn', 'Alh', 'Iju', 'Jmo'],
    fil: ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'],
    mr: ['रवि', 'सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    pa: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ']
  }
  return (locales[language] = {
    ...enUS,
    code: language,
    localize: {
      ...enUS.localize,
      month: (index) => data.months[index],
      day: (index, options) =>
        options?.width === 'wide'
          ? data.weekdays[index]
          : (shortDays[language]?.[index] ?? data.weekdays[index])
    },
    labels: {
      ...enUS.labels,
      labelNav: () => translateText('Choose end date', language),
      labelNext: () => data.next,
      labelPrevious: () => data.previous,
      labelDayButton: (date) =>
        formatAppDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    }
  })
}
