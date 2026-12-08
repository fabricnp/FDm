import { youtubeVideoUrl } from '@shared/youtube'
import { describeLocalizedError, linkRefused } from '@shared/errors'
import {
  appLocale,
  appNumberOptions,
  formatAppUnit,
  formatAppDate,
  formatAppTime,
  translateText as tr,
  getLanguage
} from '@shared/i18n'
import type {
  DownloadNetwork,
  DownloadState,
  FinishedDownload,
  HttpDownloadNetwork,
  HttpDownloadState,
  SpeedUnit,
  TorrentDownloadNetwork,
  TorrentDownloadState
} from '@shared/types'

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

const FILE_NOUNS: Record<string, Partial<Record<Intl.LDMLPluralRule, string>>> = {
  ru: { one: 'файл', few: 'файла', many: 'файлов', other: 'файла' },
  uk: { one: 'файл', few: 'файли', many: 'файлів', other: 'файла' },
  pl: { one: 'plik', few: 'pliki', many: 'plików', other: 'pliku' },
  cs: { one: 'soubor', few: 'soubory', many: 'souboru', other: 'souborů' },
  sk: { one: 'súbor', few: 'súbory', many: 'súboru', other: 'súborov' },
  bs: { one: 'datoteka', few: 'datoteke', other: 'datoteka' },
  hr: { one: 'datoteka', few: 'datoteke', other: 'datoteka' },
  sr: { one: 'датотека', few: 'датотеке', other: 'датотека' },
  sl: { one: 'datoteka', two: 'datoteki', few: 'datoteke', other: 'datotek' },
  lt: { one: 'failas', few: 'failai', many: 'failo', other: 'failų' },
  lv: { one: 'fails', zero: 'failu', other: 'faili' },
  ro: { one: 'fișier', few: 'fișiere', other: 'de fișiere' }
}

/** Keep numeric values separate from localized text: Arabic digits cannot be parsed by Number. */
function byteParts(bytes: number): { value: number; label: string; digits: number } {
  if (!Number.isFinite(bytes) || bytes <= 0) return { value: 0, label: 'B', digits: 0 }
  let exponent = Math.max(
    0,
    Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), UNITS.length - 1)
  )
  let value = bytes / 1024 ** exponent
  if (exponent < UNITS.length - 1 && Number(value.toFixed(exponent === 0 ? 0 : 1)) >= 1024) {
    exponent += 1
    value = bytes / 1024 ** exponent
  }
  return { value, label: UNITS[exponent], digits: exponent === 0 ? 0 : 1 }
}

function localizedNumber(value: number, digits?: number): string {
  return value.toLocaleString(appLocale(), {
    useGrouping: false,
    ...appNumberOptions(),
    ...(digits === undefined
      ? {}
      : { minimumFractionDigits: digits, maximumFractionDigits: digits })
  })
}

export function formatBytes(bytes: number): string {
  const { value, label, digits } = byteParts(bytes)
  return localizedNumber(value, digits) + ' ' + label
}

const BIT_UNITS = ['bps', 'Kbps', 'Mbps', 'Gbps', 'Tbps']

/** Bits count in thousands, as internet plans and speed tests do — not the 1024s of formatBytes. */
function speedParts(
  bytesPerSec: number,
  unit: SpeedUnit
): { value: number; label: string; digits: number } {
  if (unit === 'bytes') {
    const parts = byteParts(bytesPerSec)
    return { ...parts, label: parts.label + '/s' }
  }
  const bits = Number.isFinite(bytesPerSec) && bytesPerSec > 0 ? bytesPerSec * 8 : 0
  let exponent = bits < 1 ? 0 : Math.min(Math.floor(Math.log10(bits) / 3), BIT_UNITS.length - 1)
  const digits = (value: number): number => (exponent === 0 || value >= 99.95 ? 0 : 1)
  let value = bits / 1000 ** exponent
  if (exponent < BIT_UNITS.length - 1 && Number(value.toFixed(digits(value))) >= 1000) {
    exponent += 1
    value = bits / 1000 ** exponent
  }
  return { value, label: BIT_UNITS[exponent], digits: digits(value) }
}

export function formatSpeed(bytesPerSec: number, unit: SpeedUnit): string {
  const { value, label, digits } = speedParts(bytesPerSec, unit)
  return localizedNumber(value, digits) + ' ' + label
}

// Bytes a second in each unit formatSpeed reads in.
const SPEED_UNIT_BYTES: Record<string, number> = {
  'B/s': 1,
  'KB/s': 1024,
  'MB/s': 1024 ** 2,
  'GB/s': 1024 ** 3,
  'TB/s': 1024 ** 4,
  bps: 1 / 8,
  Kbps: 1e3 / 8,
  Mbps: 1e6 / 8,
  Gbps: 1e9 / 8,
  Tbps: 1e12 / 8
}

/** A speed axis for speeds up to `max`: 2 or 3 gridlines at round steps (1, 2, 2.5 or 5 × 10ⁿ) in
 * the unit formatSpeed would read `max` in, the top one just clearing it, each labelled with it. */
export function speedTicks(
  max: number,
  unit: SpeedUnit
): { top: number; ticks: { value: number; label: string }[] } {
  if (!(max > 0)) return { top: 1, ticks: [] }
  const label = formatSpeed(max, unit).split(' ')[1]
  const size = SPEED_UNIT_BYTES[label]
  const third = max / size / 3
  const power = 10 ** Math.floor(Math.log10(third))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= third)!
  const count = Math.ceil(max / size / step)
  const ticks = Array.from({ length: count }, (_, i) => {
    const value = Number(((i + 1) * step).toFixed(2))
    return {
      value: value * size,
      label: `${localizedNumber(value)} ${label}`
    }
  })
  return { top: count * step * size, ticks }
}

/** A speed someone set, as a round figure: whole from 10 up, never a trailing ".0". 58.7 Mbps
 * reads as something measured; 59 Mbps as something chosen. */
export function formatSpeedLimit(bytesPerSec: number, unit: SpeedUnit): string {
  const { value, label, digits } = speedParts(bytesPerSec, unit)
  const rounded = Number(value.toFixed(digits))
  return localizedNumber(rounded >= 10 ? Math.round(rounded) : rounded) + ' ' + label
}

/** "11.7 of 50 GB": data used against a data limit, the unit said once when both share it. The
 * limit is a set figure, so no ".0" on it. */
export function formatDataUsage(used: number, limit: number): string {
  const maxParts = byteParts(limit)
  const max =
    localizedNumber(Number(maxParts.value.toFixed(maxParts.digits))) + ' ' + maxParts.label
  const { value, label, digits } = byteParts(used)
  // Down, so the display never claims the limit is reached while data remains.
  const amount = localizedNumber(digits === 0 ? value : Math.floor(value * 10) / 10, digits)
  return maxParts.label === label
    ? amount + ' ' + tr('of') + ' ' + max
    : amount + ' ' + label + ' ' + tr('of') + ' ' + max
}

/** A speed against its limit, ["8.0", "10 MB/s"] for "8.0 / 10 MB/s": the unit said once
 * when both share it. Split so the limit can be set in a quieter color. No speed reads "—". */
export function formatSpeedOfLimit(
  bytesPerSec: number,
  limit: number,
  unit: SpeedUnit
): [string, string] {
  const max = formatSpeedLimit(limit, unit)
  if (bytesPerSec <= 0) return ['—', max]
  const speed = formatSpeed(bytesPerSec, unit)
  const [value, speedUnit] = speed.split(' ')
  return [max.endsWith(` ${speedUnit}`) ? value : speed, max]
}

export function formatEta(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—'
  const duration = (value: number, unit: 'second' | 'minute' | 'hour'): string =>
    getLanguage() === 'en'
      ? `${value}${{ second: 's', minute: 'm', hour: 'h' }[unit]}`
      : getLanguage() === 'ne'
        ? `${localizedNumber(value)} ${{ second: 'सेकेन्ड', minute: 'मिनेट', hour: 'घण्टा' }[unit]}`
        : formatAppUnit(value, unit)
  // Seconds round up, so anything past 59s is a minute: "1m 0s", never "60s".
  if (Math.ceil(seconds) < 60) return duration(Math.max(1, Math.ceil(seconds)), 'second')
  const totalSec = Math.max(60, Math.round(seconds))
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  if (mins < 60) return `${duration(mins, 'minute')} ${duration(secs, 'second')}`
  const hrs = Math.floor(mins / 60)
  const remMins = mins % 60
  return `${duration(hrs, 'hour')} ${duration(remMins, 'minute')}`
}

export function describeChosenFileCount(chosen: number, total: number): string {
  const singular = getLanguage() === 'hi' || getLanguage() === 'ne' ? chosen === 1 : total === 1
  return tr(
    `${localizedNumber(chosen)} of ${localizedNumber(total)} ${singular ? 'file' : 'files'} chosen`
  )
}

/** "3 files", or "2 of 4 files" when only some were chosen. */
export function describeFileCount(chosen: number, total: number): string {
  const language = getLanguage()
  const count = localizedNumber(total)
  const selected = localizedNumber(chosen)
  if (language === 'ne')
    return chosen === total ? count + ' फाइल' : count + ' मध्ये ' + selected + ' फाइल चयन गरियो'
  if (language === 'zh')
    return chosen === total ? count + ' 个文件' : '已选 ' + selected + ' / ' + count + ' 个文件'
  if (language === 'zh-TW')
    return chosen === total ? count + ' 個檔案' : '已選 ' + selected + ' / ' + count + ' 個檔案'
  if (language === 'ja')
    return chosen === total
      ? count + ' 個のファイル'
      : count + ' 個中 ' + selected + ' 個のファイルを選択'
  if (language === 'hi')
    return chosen === total
      ? count + (total === 1 ? ' फ़ाइल' : ' फ़ाइलें')
      : count + ' में से ' + selected + (chosen === 1 ? ' फ़ाइल चयनित' : ' फ़ाइलें चयनित')
  if (language === 'ar') {
    if (chosen !== total) return 'الملفات المحددة: ' + selected + ' من ' + count
    const plural = new Intl.PluralRules(appLocale()).select(total)
    if (plural === 'zero') return 'لا ملفات'
    if (plural === 'one') return 'ملف واحد'
    if (plural === 'two') return 'ملفان'
    return count + (plural === 'few' ? ' ملفات' : plural === 'many' ? ' ملفًا' : ' ملف')
  }
  if (chosen === total && FILE_NOUNS[language]) {
    const nouns = FILE_NOUNS[language]
    return count + ' ' + (nouns[new Intl.PluralRules(appLocale()).select(total)] ?? nouns.other)
  }
  if (chosen === total && language === 'ko') return count + '개 파일'
  if (chosen === total && language === 'sw') return 'faili ' + count
  if (!['en', 'es', 'de'].includes(language)) {
    if (chosen !== total) return describeChosenFileCount(chosen, total)
  }
  const files = count + ' ' + tr(total === 1 ? 'file' : 'files')
  return chosen === total ? files : selected + ' ' + tr('of') + ' ' + files
}

/** What a download fetches: all of it, bar a torrent's pieces no chosen file needs and an NZB's
 * articles the server doesn't have. */
export function wantedBytes(download: DownloadState | FinishedDownload): number {
  return (
    download.totalBytes -
    (download.kind === 'torrent'
      ? download.skippedBytes
      : download.kind === 'nzb'
        ? download.missingBytes
        : 0)
  )
}

export function formatPercent(bytesDownloaded: number, totalBytes: number): number {
  if (totalBytes <= 0) return 0
  // 100% only once every byte is in: rounding 99.6% up would claim a 10 GB file was done with
  // 40 MB still to go.
  if (bytesDownloaded >= totalBytes) return 100
  return Math.min(99, Math.round((bytesDownloaded / totalBytes) * 100))
}

export function fileNameFromPath(path: string): string {
  return path.split(/[\\/]/).pop() ?? path
}

/** Short uppercase file-type badge from a name's extension, e.g. "Xcode_16.2.xip" -> "XIP", "photo.jpeg" -> "JPEG". */
/** A download that is a folder: a torrent's, or an NZB's, of its files. */
export function isFolder(download: DownloadState | FinishedDownload): boolean {
  return (download.kind === 'torrent' && download.folder) || download.kind === 'nzb'
}

export function fileExtensionBadge(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.')
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) return tr('FILE')
  return fileName.slice(dotIndex + 1, dotIndex + 5).toUpperCase()
}

/** When something happened, as a list shows it: "Just now", "12 min ago", "Today 08:55",
 * "Yesterday 21:10", or the date. */
export function formatWhen(time: number, now: number): string {
  const minutes = Math.floor((now - time) / 60_000)
  if (minutes < 1) return tr('Just now')
  if (minutes < 60) return tr(`${localizedNumber(minutes)} min ago`)
  const date = new Date(time)
  const clock = formatAppTime(date, { hour: '2-digit', minute: '2-digit' })
  const days = Math.round(
    (new Date(now).setHours(0, 0, 0, 0) - new Date(time).setHours(0, 0, 0, 0)) / 86_400_000
  )
  if (days === 0) return tr(`Today ${clock}`)
  if (days === 1) return tr(`Yesterday ${clock}`)
  return formatAppDate(date, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** What FDm can download: a web link, a magnet link, or a .torrent or .nzb file on this
 * computer. */
export function acceptedLink(text: string): string | null {
  const link = text.trim()
  if (/^(https?:\/\/|magnet:\?)/i.test(link)) return link
  const file = link.startsWith('"') && link.endsWith('"') ? link.slice(1, -1) : link
  if (/^(\/(?![\\/])|[a-z]:[\\/]).*\.(torrent|nzb)$/i.test(file)) return file
  return null
}

/** Where a link's download comes from, in a word: its host. */
export function sourceOf(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

/** m:ss, or h:mm:ss past an hour. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const total = Math.max(0, Math.round(seconds))
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export function dirnameOf(path: string): string {
  const index = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'))
  if (index < 0) return '.'
  if (index === 0 || (index === 2 && path[1] === ':')) return path.slice(0, index + 1)
  return path.slice(0, index)
}

export interface HttpNetworkGroup extends HttpDownloadNetwork {
  streams: HttpDownloadState['streams']
}

export interface TorrentNetworkGroup extends TorrentDownloadNetwork {
  peers: TorrentDownloadState['peers']
}

export type NetworkGroup = HttpNetworkGroup | TorrentNetworkGroup

export function groupByNetwork(download: DownloadState): NetworkGroup[] {
  if (download.kind === 'http' || download.kind === 'nzb') {
    return download.networks.map((network) => ({
      ...network,
      streams: download.streams.filter((stream) => stream.interfaceId === network.id)
    }))
  }
  if (download.kind === 'telegram') {
    // Telegram isn't reached through any one network the OS picks for it, so its readers are
    // shown as the rows a download's networks table knows (their bytes attributed per block).
    return download.networks.map((network) => ({
      ...network,
      transfer: 'http',
      streams: download.readers
        .filter((reader) => reader.interfaceId === network.id)
        .map((reader) => ({ ...reader, rangeStart: 0, rangeEnd: null }))
    }))
  }
  return download.networks.map((network) => ({
    ...network,
    peers: download.peers.filter((peer) => peer.interfaceId === network.id)
  }))
}

/** The networks worth drawing in a download's charts and legends: the ones in use, and any that
 * carried part of the file. */
export function networksInPlay<T extends DownloadNetwork>(networks: T[]): T[] {
  return networks.filter((network) => network.enabled || network.bytesDownloaded > 0)
}

/** Whether a network is carrying bytes right now: an HTTP stream fetching, or a torrent peer
 * receiving. Read from connection status rather than speed, so every view of a download agrees
 * on which networks are live even between speed samples. */
export function networkActive(group: NetworkGroup): boolean {
  return group.transfer === 'http'
    ? group.streams.some((stream) => stream.status === 'downloading')
    : group.peers.some((peer) => peer.status === 'receiving')
}

function canonicalPath(value: string): string {
  return value.normalize('NFC').replace(/\\/g, '/').replace(/\/$/, '')
}

function windowsPath(value: string): boolean {
  return /^[a-z]:/i.test(value) || value.startsWith('//')
}

/** Shortens an absolute path under the user's home directory to a "~/..." form for display. */
export function toDisplayPath(path: string, homeDir: string): string {
  const home = canonicalPath(homeDir)
  const target = canonicalPath(path)
  if (!home) return path
  const fold = (value: string): string => (windowsPath(value) ? value.toLowerCase() : value)
  const homeKey = fold(home)
  const targetKey = fold(target)
  if (targetKey !== homeKey && !targetKey.startsWith(`${homeKey}/`)) return path
  const suffix = target.slice(home.length)
  if (!suffix) return '~'
  const sep = path.includes('\\') ? '\\' : '/'
  return `~${suffix.replace(/\//g, sep)}`
}

export function describeError(error: unknown): string {
  return describeLocalizedError(error)
}

/** A download whose link the server now refuses: a fresh link to the same file picks it up.
 * 416 (Range Not Satisfiable) belongs here too: the server is saying the byte range this
 * download was resuming no longer exists, same as a 404/410 — retrying the same range would
 * just repeat the same 416 forever. */
export function linkExpired(download: DownloadState): boolean {
  return (
    download.kind === 'http' &&
    download.status === 'error' &&
    !youtubeVideoUrl(download.url) &&
    linkRefused(download.error)
  )
}
