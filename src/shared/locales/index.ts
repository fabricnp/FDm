import { spanish as es } from './es'
import { chinese as zh } from './zh'
import { japanese as ja } from './ja'
import { arabic as ar } from './ar'
import { hindi as hi } from './hi'
import { german as de } from './de'
import { nepali as ne } from './ne'
import { messages as sq } from './sq'
import { messages as hy } from './hy'
import { messages as ms } from './ms'
import { messages as bs } from './bs'
import { messages as my } from './my'
import { messages as ca } from './ca'
import { messages as cs } from './cs'
import { messages as da } from './da'
import { messages as et } from './et'
import { messages as fr } from './fr'
import { messages as it } from './it'
import { messages as pt } from './pt'
import { messages as pt_BR } from './pt-BR'
import { messages as ru } from './ru'
import { messages as uk } from './uk'
import { messages as pl } from './pl'
import { messages as nl } from './nl'
import { messages as sv } from './sv'
import { messages as nb } from './nb'
import { messages as fi } from './fi'
import { messages as el } from './el'
import { messages as tr } from './tr'
import { messages as ko } from './ko'
import { messages as id } from './id'
import { messages as vi } from './vi'
import { messages as th } from './th'
import { messages as bn } from './bn'
import { messages as ta } from './ta'
import { messages as te } from './te'
import { messages as ur } from './ur'
import { messages as fa } from './fa'
import { messages as he } from './he'
import { messages as ro } from './ro'
import { messages as hu } from './hu'
import { messages as bg } from './bg'
import { messages as hr } from './hr'
import { messages as sr } from './sr'
import { messages as sk } from './sk'
import { messages as sl } from './sl'
import { messages as lt } from './lt'
import { messages as lv } from './lv'
import { messages as sw } from './sw'
import { messages as fil } from './fil'
import { messages as gu } from './gu'
import { messages as mr } from './mr'
import { messages as pa } from './pa'
import { messages as kn } from './kn'
import { messages as zh_TW } from './zh-TW'
import type { AppLanguage } from '../types'

export const catalogs: Record<Exclude<AppLanguage, 'en'>, Record<string, string>> = {
  es: es,
  zh: zh,
  ja: ja,
  ar: ar,
  hi: hi,
  de: de,
  ne: ne,
  sq: sq,
  hy: hy,
  ms: ms,
  bs: bs,
  my: my,
  ca: ca,
  cs: cs,
  da: da,
  et: et,
  fr: fr,
  it: it,
  pt: pt,
  'pt-BR': pt_BR,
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
  ur: ur,
  fa: fa,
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
  sw: sw,
  fil: fil,
  gu: gu,
  mr: mr,
  pa: pa,
  kn: kn,
  'zh-TW': zh_TW
}
