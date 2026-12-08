import { translateText as tr, useAppLanguage } from '../i18n'
import { DEFAULT_DOWNLOAD_SCHEDULE, scheduleTime, validSchedule } from '@shared/downloadSchedule'
import { PrivacyPage } from './ReportingPreference'
import { LANGUAGES, useTranslation } from '../i18n'
import { formatAppDate } from '@shared/i18n'
import type { AppLanguage } from '@shared/types'
import { ScheduleFields } from './ScheduleFields'
import { DATA_LIMIT_PERIODS, dataUsageLabel, nextDataReset } from '@shared/dataLimits'
import {
  DEFAULT_SLOW_MODE_SPEED,
  DOWNLOADS_AT_ONCE,
  type AppSettings,
  type DataLimitPeriod,
  type NetworkPreference,
  type UsenetServer
} from '@shared/types'
import { Minus, Plus } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNetworkUsage } from '../hooks/useNetworks'
import { useNetworkVisuals } from '../hooks/useNetworkVisuals'
import { ChromeSetup } from './ChromeSetup'
import { useAppStore } from '../store/useAppStore'
import { describeError, formatBytes, formatDataUsage, toDisplayPath } from '../utils/format'
import { useFormatSpeedLimit } from '../hooks/useFormatSpeed'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction
} from './ui/alert-dialog'
import { Alert, AlertDescription } from './ui/alert'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogTitle } from './ui/dialog'
import { Input } from './ui/input'
import { Switch } from './ui/switch'
import { ToggleGroup, ToggleGroupItem } from './ui/toggle-group'
import { UsenetServerDialog } from './UsenetServerDialog'

/** The page key for Usenet, beside networks' interface ids. */
const USENET_PAGE = 'usenet'

/** What the dialog edits: a copy taken when it opens, written back only on Save. */
type Draft = Pick<
  ReturnType<typeof useAppStore.getState>,
  | 'speedLimit'
  | 'slowMode'
  | 'slowModeSpeed'
  | 'downloadsAtOnce'
  | 'networkPreferences'
  | 'downloadSchedule'
  | 'defaultDestinationDir'
  | 'language'
>

/** All downloads as a fresh install has them. */
const GENERAL_DEFAULTS = {
  downloadSchedule: undefined,
  speedLimit: undefined,
  slowMode: false,
  slowModeSpeed: DEFAULT_SLOW_MODE_SPEED,
  downloadsAtOnce: DOWNLOADS_AT_ONCE.default,
  defaultDestinationDir: undefined
} satisfies Partial<Draft>

const MB = 1024 ** 2
const GB = 1024 ** 3

/** A speed is typed in the unit picked in the footer; anything under one is a decimal. */
const SPEED_UNITS = {
  bytes: { label: 'MB/s', bytes: MB },
  bits: { label: 'Mbps', bytes: 1000 ** 2 / 8 }
}

const sectionClass = 'flex flex-col gap-2.5 border-t-[0.5px] border-border py-3'
const headingClass = 'font-sans text-[14px] leading-none font-semibold'
const hintClass = 'text-[12.5px] leading-snug text-[var(--text-secondary)]'
const navLabelClass =
  'px-2.5 pt-3 pb-1.5 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase'

/** A number of `unit`s typed in, as bytes; anything that isn't a positive number is ignored. */
function NumberInput({
  bytes,
  unit,
  unitBytes,
  label,
  disabled = false,
  onChange
}: {
  bytes: number
  unit: string
  unitBytes: number
  label: string
  disabled?: boolean
  onChange: (bytes: number) => void
}): React.JSX.Element {
  useAppLanguage()
  // Keep the draft as typed; changing units remounts it using the same byte value. Rounded, as
  // bytes saved in one unit rarely come out whole in another (20 MB/s is 167.77216 Mbps) — but
  // under one by significant digits, not decimals: 1 KB/s is 0.000977 MB/s, and two decimals read
  // that as a 0 MB/s limit that still applies.
  const [text, setText] = useState(() => {
    const value = bytes / unitBytes
    return String(Number(value >= 1 ? value.toFixed(2) : value.toPrecision(3)))
  })
  return (
    <span className="flex items-center gap-2">
      <Input
        aria-label={tr(label)}
        inputMode="decimal"
        disabled={disabled}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          const value = Number(event.target.value)
          const converted = Math.round(value * unitBytes)
          if (Number.isSafeInteger(converted) && converted > 0) onChange(converted)
        }}
        className="w-20 text-end font-mono tabular-nums"
      />
      <span className="font-mono text-[12px] text-muted-foreground">{tr(unit)}</span>
    </span>
  )
}

function SpeedInput({
  bytes,
  label,
  disabled = false,
  onChange
}: {
  bytes: number
  label: string
  disabled?: boolean
  onChange: (bytes: number) => void
}): React.JSX.Element {
  useAppLanguage()
  const unit = SPEED_UNITS[useAppStore((store) => store.speedUnit)]
  return (
    <NumberInput
      key={unit.label}
      bytes={bytes}
      unit={unit.label}
      unitBytes={unit.bytes}
      label={tr(`${label}, in ${unit.label}`)}
      disabled={disabled}
      onChange={onChange}
    />
  )
}

/** No limit, or an editable limit: a speed when no unit is given. Turning it off retains the
 * last value while open. */
function LimitChoice({
  label,
  value,
  fallback,
  unit,
  unitBytes,
  onChange,
  children
}: {
  children?: React.ReactNode
  label: string
  value: number | undefined
  fallback: number
  unit?: string
  unitBytes?: number
  onChange: (bytes: number | undefined) => void
}): React.JSX.Element {
  const t = useTranslation()
  const name = useId()
  const [lastValue, setLastValue] = useState(value ?? fallback)
  const enabled = value !== undefined
  const changeValue = (bytes: number): void => {
    setLastValue(bytes)
    onChange(bytes)
  }
  return (
    <div role="radiogroup" aria-label={tr(label)} className="flex flex-col gap-2">
      <label className="flex w-fit items-center gap-2.5 text-[13px]">
        <input
          type="radio"
          name={name}
          checked={!enabled}
          onChange={() => {
            if (value !== undefined) setLastValue(value)
            onChange(undefined)
          }}
          className="size-4 accent-[var(--brand-accent)]"
        />
        {t('No limit')}
      </label>
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="flex items-center gap-2.5 text-[13px]">
          <input
            type="radio"
            name={name}
            checked={enabled}
            onChange={() => onChange(lastValue)}
            className="size-4 accent-[var(--brand-accent)]"
          />
          {t('Limit to')}
        </label>
        {unit === undefined || unitBytes === undefined ? (
          <SpeedInput
            key={enabled ? 'on' : 'off'}
            bytes={value ?? lastValue}
            label={tr(label)}
            disabled={!enabled}
            onChange={changeValue}
          />
        ) : (
          <NumberInput
            key={enabled ? 'on' : 'off'}
            bytes={value ?? lastValue}
            unit={unit}
            unitBytes={unitBytes}
            label={tr(`${label}, in ${unit}`)}
            disabled={!enabled}
            onChange={changeValue}
          />
        )}
        {children}
      </div>
    </div>
  )
}

function GeneralPage({
  running,
  draft,
  change
}: {
  running: number
  draft: Draft
  change: (patch: Partial<Draft>) => void
}): React.JSX.Element {
  const t = useTranslation()
  const homeDir = useAppStore((store) => store.homeDir)
  const downloadsDir = useAppStore((store) => store.downloadsDir)
  const destinationDir = useAppStore((store) => store.destinationDir)
  const effectiveDestinationDir = draft.defaultDestinationDir ?? (destinationDir || downloadsDir)
  const usesSystemDefault =
    draft.defaultDestinationDir === undefined && effectiveDestinationDir === downloadsDir
  const [missingPath, setMissingPath] = useState<string | null>(null)
  const pinnedFolderMissing = Boolean(
    draft.defaultDestinationDir && missingPath === draft.defaultDestinationDir
  )

  useEffect(() => {
    const dir = draft.defaultDestinationDir
    if (!dir) return
    let disposed = false
    void window.plexo
      .freeSpace(dir)
      .then((bytes) => {
        if (!disposed) setMissingPath(bytes === null ? dir : null)
      })
      .catch(() => {
        if (!disposed) setMissingPath(dir)
      })
    return () => {
      disposed = true
    }
  }, [draft.defaultDestinationDir])
  const { speedLimit, slowMode, slowModeSpeed, downloadsAtOnce } = draft
  const [confirmReset, setConfirmReset] = useState(false)
  const atDefaults = Object.entries(GENERAL_DEFAULTS).every(
    ([key, value]) => draft[key as keyof typeof GENERAL_DEFAULTS] === value
  )

  return (
    <>
      <div className="flex flex-col gap-1 pb-3">
        <h3 className="font-sans text-[18px] leading-none font-semibold">{t('All downloads')}</h3>
        <div className="font-mono text-[12px] text-muted-foreground">
          {tr(running === 0 ? t('No active downloads') : `${running} downloading right now`)}
        </div>
      </div>

      <ChromeSetup />
      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Default download folder')}</h4>
        <p className={hintClass}>
          {t('New downloads start here rather than remembering one-off folder changes.')}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 truncate font-mono text-[12.5px]">
            {toDisplayPath(effectiveDestinationDir, homeDir)}
            {usesSystemDefault && (
              <span className="ms-2 font-sans text-[11px] text-muted-foreground">
                {t('(system default)')}
              </span>
            )}
            {pinnedFolderMissing && (
              <span className="ms-2 font-sans text-[11px] text-[var(--color-danger)]">
                {t('(folder missing — falls back to system default)')}
              </span>
            )}
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={async () => {
              const chosen = await window.plexo.chooseDestinationFolder(effectiveDestinationDir)
              if (chosen) change({ defaultDestinationDir: chosen })
            }}
          >
            {t('Change')}
          </Button>
          {draft.defaultDestinationDir !== undefined && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => change({ defaultDestinationDir: undefined })}
            >
              {t('Reset to default')}
            </Button>
          )}
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Total speed')}</h4>
        <p className={hintClass}>{t('Limits the combined download speed across all networks.')}</p>
        <LimitChoice
          label={t('Total speed')}
          value={speedLimit}
          fallback={20 * MB}
          onChange={(speedLimit) => change({ speedLimit })}
        />
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Slow mode')}</h4>
        <p className={hintClass}>
          {t('Replaces the total speed limit while enabled. Useful during calls or streaming.')}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <SpeedInput
            bytes={slowModeSpeed}
            label={t('Slow mode speed')}
            onChange={(slowModeSpeed) => change({ slowModeSpeed })}
          />
          <label className="ms-auto flex items-center gap-2 text-[13px]">
            {t('Enabled')}
            <Switch checked={slowMode} onCheckedChange={(slowMode) => change({ slowMode })} />
          </label>
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Downloads at once')}</h4>
        <p className={hintClass}>
          {t('Other downloads wait in the queue and start automatically.')}
        </p>
        <div className="flex items-center gap-3 text-[13.5px]">
          <div className="flex items-center rounded-lg border border-input">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('Decrease simultaneous downloads')}
              disabled={downloadsAtOnce <= DOWNLOADS_AT_ONCE.min}
              onClick={() => change({ downloadsAtOnce: downloadsAtOnce - 1 })}
            >
              <Minus />
            </Button>
            <output
              aria-label={t('Downloads at once')}
              className="w-8 text-center font-mono tabular-nums"
            >
              {downloadsAtOnce}
            </output>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t('Increase simultaneous downloads')}
              disabled={downloadsAtOnce >= DOWNLOADS_AT_ONCE.max}
              onClick={() => change({ downloadsAtOnce: downloadsAtOnce + 1 })}
            >
              <Plus />
            </Button>
          </div>
          {t('at the same time')}
        </div>
      </section>
      <ScheduleFields
        schedule={draft.downloadSchedule ?? DEFAULT_DOWNLOAD_SCHEDULE}
        onChange={(downloadSchedule) => change({ downloadSchedule })}
      />
      <div className="flex flex-wrap items-center gap-2 border-t-[0.5px] border-border pt-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={atDefaults}
          onClick={() => setConfirmReset(true)}
        >
          {t('Reset to defaults')}
        </Button>
      </div>
      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Reset all downloads to defaults?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                'This resets total speed, slow mode, downloads at once, default download folder and the download schedule. Network limits stay unchanged.'
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => change(GENERAL_DEFAULTS)}>
              {t('Reset to defaults')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function NetworkPage({
  id,
  name,
  used,
  onUsageReset,
  preference,
  change
}: {
  id: string
  name: string
  used: number
  onUsageReset: () => void
  preference: NetworkPreference | undefined
  change: (patch: NetworkPreference) => void
}): React.JSX.Element {
  const t = useTranslation()
  const dataLimit = preference?.dataLimit
  const period = preference?.dataLimitPeriod ?? 'month'
  const [reset, setReset] = useState<'usage' | 'limits' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const confirmReset = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      if (reset === 'usage') {
        await window.plexo.resetNetworkUsage(id)
        onUsageReset()
      } else change({ speedLimit: undefined, dataLimit: undefined })
      setReset(null)
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setBusy(false)
    }
  }
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <>
      <div className="flex flex-col gap-1 pb-3">
        <h3 className="font-sans text-[18px] leading-none font-semibold">{tr(name)}</h3>
        <div className="font-mono text-[12px] text-muted-foreground">
          {tr(formatBytes(used))} {t('used by FDm')} {tr(dataUsageLabel(period))}
        </div>
      </div>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Speed')}</h4>
        <p className={hintClass}>
          {t('Limits the combined download speed on')} {tr(name)}.
        </p>
        <LimitChoice
          label={tr(`${name} speed`)}
          value={preference?.speedLimit}
          fallback={10 * MB}
          onChange={(speedLimit) => change({ speedLimit })}
        />
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Data limit')}</h4>
        <p className={hintClass}>
          {t('Stops downloads on')} {tr(name)}{' '}
          {t('at the limit. Uploads and other apps don’t count.')}
        </p>
        <LimitChoice
          label={tr(`${name} data limit`)}
          value={dataLimit}
          fallback={5 * GB}
          unit="GB"
          unitBytes={GB}
          onChange={(limit) => change({ dataLimit: limit })}
        >
          <span className="text-[12px] text-muted-foreground">{t('per')}</span>
          <ToggleGroup
            aria-label={tr(`${name} data limit period`)}
            value={[period]}
            disabled={dataLimit === undefined}
            onValueChange={(values) => {
              const next = values[0]
              if (next === 'day' || next === 'week' || next === 'month') {
                change({ dataLimitPeriod: next })
              }
            }}
            size="sm"
            spacing={0.5}
            className="bg-secondary p-0.5"
          >
            {DATA_LIMIT_PERIODS.map((entry) => (
              <ToggleGroupItem key={entry.value} value={entry.value}>
                {tr(entry.label)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </LimitChoice>
        {dataLimit !== undefined && (
          <>
            <UsageBar used={used} limit={dataLimit} period={period} />
            <p className="text-[11.5px] text-muted-foreground">
              {t('Resets')}{' '}
              {tr(
                period === 'day'
                  ? t('tomorrow at midnight')
                  : `on ${formatAppDate(nextDataReset(period, now), { day: 'numeric', month: 'long' })}`
              )}
              . {period === 'week' && tr('Weeks start Monday. ')}
              {t('Raise the limit or reset data usage to keep using this network sooner.')}
            </p>
          </>
        )}
      </section>
      <div className="flex flex-wrap items-center gap-2 border-t-[0.5px] border-border pt-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || used === 0}
          onClick={() => setReset('usage')}
        >
          {t('Reset data usage')}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || (preference?.speedLimit === undefined && dataLimit === undefined)}
          onClick={() => setReset('limits')}
        >
          {t('Remove limits')}
        </Button>
      </div>
      <AlertDialog open={reset !== null} onOpenChange={(open) => !open && !busy && setReset(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {tr(
                reset === 'usage' ? `Reset data usage for ${name}?` : `Remove limits for ${name}?`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {tr(
                reset === 'usage'
                  ? `This resets ${name}’s usage ${dataUsageLabel(period)} to zero. Its configured limits and usage for other periods stay unchanged. Downloads can use this network again if its data limit was reached.`
                  : `This removes ${name}’s speed and data limits. Its recorded data usage stays unchanged. The total speed limit and slow mode still apply.`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-[13px] text-destructive">
              {tr(error)}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void confirmReset()
              }}
            >
              {tr(reset === 'usage' ? t('Reset data usage') : t('Remove limits'))}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function UsenetPage({
  server,
  enabled,
  onEnabledChange,
  onServerSaved
}: {
  /** As saved; null when there's none, undefined until loaded. */
  server: UsenetServer | null | undefined
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  onServerSaved: (server: UsenetServer) => void
}): React.JSX.Element {
  const t = useTranslation()
  const [editing, setEditing] = useState<'server' | 'backup' | null>(null)
  const [removing, setRemoving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const removeBackup = async (): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      onServerSaved(await window.plexo.saveUsenetBackup(null))
      setRemoving(false)
    } catch (cause) {
      setError(describeError(cause))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <div className="flex flex-col gap-1 pb-3">
        <h3 className="font-sans text-[18px] leading-none font-semibold">{tr('Usenet')}</h3>
        <div className="font-mono text-[12px] text-muted-foreground">
          {tr(server ? server.host : t('No news server set up'))}
        </div>
      </div>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Usenet downloads')}</h4>
        <p className={hintClass}>
          {tr(
            server === null
              ? t('NZB links and files download from your news server, once it’s set up.')
              : t(
                  'NZB links and files download from your news server. When off, an NZB link downloads as a plain file.'
                )
          )}
        </p>
        <label className="flex w-fit items-center gap-2 text-[13px]">
          {t('Enabled')}
          <Switch
            aria-label={t('Usenet downloads')}
            checked={enabled}
            // Kept with the server: nothing to switch until there is one.
            disabled={!server}
            onCheckedChange={onEnabledChange}
          />
        </label>
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('News server')}</h4>
        <p className={hintClass}>
          {t(
            'Where NZB downloads come from, as your Usenet provider gives it. Changes to the server are saved in its own window, right away.'
          )}
        </p>
        {server && <ServerRows server={server} />}
        <div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={server === undefined}
            onClick={() => setEditing('server')}
          >
            {tr(server ? t('Change server') : t('Set up server'))}
          </Button>
        </div>
      </section>

      <section className={sectionClass}>
        <h4 className={headingClass}>{t('Backup server')}</h4>
        <p className={hintClass}>
          {t(
            'Optional, from another provider: articles your news server doesn’t have are fetched from it. It’s only connected to once one is missing.'
          )}
        </p>
        {server?.backup && <ServerRows server={server.backup} />}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            // It backs up the news server: nothing to back up until there is one.
            disabled={!server}
            onClick={() => setEditing('backup')}
          >
            {tr(server?.backup ? t('Change backup server') : t('Set up backup server'))}
          </Button>
          {server?.backup && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              // A failure from a remove that was then cancelled is old news.
              onClick={() => {
                setError(null)
                setRemoving(true)
              }}
            >
              {t('Remove')}
            </Button>
          )}
        </div>
      </section>
      <UsenetServerDialog
        open={editing === 'server'}
        server={server ?? null}
        onOpenChange={(open) => setEditing(open ? 'server' : null)}
        onSaved={onServerSaved}
      />
      <UsenetServerDialog
        backup
        open={editing === 'backup'}
        server={server?.backup ?? null}
        onOpenChange={(open) => setEditing(open ? 'backup' : null)}
        onSaved={onServerSaved}
      />
      <AlertDialog open={removing} onOpenChange={(open) => !open && !busy && setRemoving(false)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Remove the backup server?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                'Articles your news server doesn’t have will count as missing. Its settings and password are forgotten.'
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-[13px] text-destructive">
              {tr(error)}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('Cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault()
                void removeBackup()
              }}
            >
              {t('Remove')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/** A news server's settings, as saved. */
function ServerRows({
  server
}: {
  server: Omit<UsenetServer, 'enabled' | 'backup'>
}): React.JSX.Element {
  const t = useTranslation()
  const rows: [string, string][] = [
    [t('Server'), `${server.host}:${server.port}`],
    ['SSL', server.tls ? t('On') : t('Off')],
    [t('Username'), server.username || t('None')],
    [t('Connections'), String(server.connections)]
  ]
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-[var(--text-secondary)]">{tr(label)}</dt>
          <dd className="truncate font-mono">{tr(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

/** "5.00 of 5 GB this month", with a bar that turns red once the limit is reached. */
function UsageBar({
  used,
  limit,
  period = 'month'
}: {
  used: number
  limit: number
  period?: DataLimitPeriod
}): React.JSX.Element {
  useAppLanguage()
  const reached = used >= limit
  const color = reached ? 'var(--color-danger)' : 'var(--color-wifi)'
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.min(100, (used / limit) * 100)}%`, background: color }}
        />
      </div>
      <div
        className={`font-mono text-[11.5px] whitespace-nowrap ${reached ? 'text-[var(--color-danger)]' : 'text-muted-foreground'}`}
      >
        {tr(formatBytes(used))}
        {tr(' of ')}
        {tr(formatBytes(limit))} {tr(dataUsageLabel(period))}
      </div>
    </div>
  )
}

/** One line under a network's name: its limits, or that it has reached one. */
function describeLimits(
  preference: NetworkPreference | undefined,
  used: number,
  formatSpeedLimit: (bytesPerSec: number) => string
): string[] {
  if (preference?.dataLimit !== undefined && used >= preference.dataLimit) {
    return ['Data limit reached']
  }
  // A line each, said as the networks menu says them, so the two never read differently.
  const lines = [
    preference?.speedLimit !== undefined && `Limit ${formatSpeedLimit(preference.speedLimit)}`,
    preference?.dataLimit !== undefined && formatDataUsage(used, preference.dataLimit)
  ].filter((line): line is string => typeof line === 'string')
  return lines.length > 0 ? lines : ['No limit']
}

/** Speed & data limits: every download's together, Usenet's, and each network's. Nothing changes
 * until Save; Cancel (or Escape) leaves everything as it was. Resetting data usage and the news
 * server are the exceptions: each is saved once confirmed in its own dialog. */
export function LimitsDialog({
  showSchedule = false,
  open,
  onOpenChange,
  page,
  onPageChange
}: {
  showSchedule?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The network shown, by interface id; USENET_PAGE for Usenet, null for General. */
  page: string | null
  onPageChange: (page: string | null) => void
}): React.JSX.Element {
  const t = useTranslation()
  const contentRef = useRef<HTMLDivElement>(null)
  return (
    <Dialog open={open} disablePointerDismissal onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        initialFocus={
          showSchedule
            ? () => {
                contentRef.current
                  ?.querySelector<HTMLElement>(`[aria-label="${t('Download schedule')}"]`)
                  ?.scrollIntoView({ block: 'start' })
                return (
                  contentRef.current?.querySelector<HTMLElement>(
                    `[aria-label="${t('Enable download schedule')}"]`
                  ) ?? false
                )
              }
            : undefined
        }
        showCloseButton={false}
        className="flex h-[min(520px,calc(100%-2rem))] max-w-[680px] flex-col gap-0 p-0 sm:max-w-[680px]"
      >
        {/* Mounted only while open, so each opening starts a fresh draft. */}
        <LimitsEditor page={page} onPageChange={onPageChange} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function LanguagePage({
  value,
  onChange
}: {
  value: AppLanguage
  onChange: (language: AppLanguage) => void
}): React.JSX.Element {
  const t = useTranslation()
  return (
    <section className="grid gap-3">
      <h2 className="font-semibold">{t('Language')}</h2>
      <p className={hintClass}>{t('Choose the language used in FDm.')}</p>
      <label className="grid max-w-xs gap-2 text-[13px]">
        {t('Display language')}
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as AppLanguage)}
          className="h-9 rounded-md border border-input bg-background px-3 text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {LANGUAGES.map((language) => (
            <option key={language.value} value={language.value}>
              {language.label}
            </option>
          ))}
        </select>
      </label>
      <p className={hintClass}>{t('The language changes when you save.')}</p>
    </section>
  )
}

function LimitsEditor({
  page,
  onPageChange,
  onClose
}: {
  page: string | null
  onPageChange: (page: string | null) => void
  onClose: () => void
}): React.JSX.Element {
  const t = useTranslation()
  const formatSpeedLimit = useFormatSpeedLimit()
  const interfaces = useAppStore((store) => store.interfaces)
  const [draft, setDraft] = useState<Draft>(() => {
    const {
      speedLimit,
      slowMode,
      slowModeSpeed,
      downloadsAtOnce,
      networkPreferences,
      downloadSchedule,
      defaultDestinationDir,
      language
    } = useAppStore.getState()
    return {
      speedLimit,
      slowMode,
      slowModeSpeed,
      downloadsAtOnce,
      networkPreferences,
      downloadSchedule,
      defaultDestinationDir,
      language
    }
  })
  const change = (patch: Partial<Draft>): void =>
    setDraft((previous) => ({ ...previous, ...patch }))
  const changeNetwork = (id: string, patch: NetworkPreference): void =>
    setDraft((previous) => ({
      ...previous,
      networkPreferences: {
        ...previous.networkPreferences,
        [id]: { ...previous.networkPreferences[id], ...patch }
      }
    }))
  const [usenet, setUsenet] = useState<UsenetServer | null | undefined>(undefined)
  // The switch as drafted; the server's own until changed.
  const [usenetEnabled, setUsenetEnabled] = useState<boolean | undefined>(undefined)
  const shownUsenetEnabled = usenetEnabled ?? usenet?.enabled ?? true
  useEffect(() => {
    void window.plexo
      .usenetServer()
      .then(setUsenet)
      .catch(() => setUsenet(null))
  }, [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const valid = draft.downloadSchedule === undefined || validSchedule(draft.downloadSchedule)
  // Save one patch so the schedule and limits take effect together. Failed saves keep the draft.
  const save = async (): Promise<void> => {
    setSaving(true)
    setError(null)
    const store = useAppStore.getState()
    const patch: AppSettings = {}
    if (draft.language !== store.language) patch.language = draft.language
    if (draft.speedLimit !== store.speedLimit) patch.speedLimit = draft.speedLimit
    if (draft.slowMode !== store.slowMode) patch.slowMode = draft.slowMode
    if (draft.slowModeSpeed !== store.slowModeSpeed) patch.slowModeSpeed = draft.slowModeSpeed
    if (draft.downloadsAtOnce !== store.downloadsAtOnce)
      patch.downloadsAtOnce = draft.downloadsAtOnce
    if (draft.downloadSchedule !== store.downloadSchedule)
      patch.downloadSchedule = draft.downloadSchedule
    if (draft.defaultDestinationDir !== store.defaultDestinationDir) {
      patch.defaultDestinationDir = draft.defaultDestinationDir
      patch.destinationDir = draft.defaultDestinationDir ?? store.downloadsDir
    }
    for (const [id, preference] of Object.entries(draft.networkPreferences)) {
      if (preference !== store.networkPreferences[id]) {
        patch.networkPreferences ??= { ...store.networkPreferences }
        patch.networkPreferences[id] = preference
      }
    }
    try {
      await window.plexo.updateSettings(patch)
      useAppStore.setState(patch)
      // Last, as switching off stops running NZBs: not done when the rest failed to save.
      if (usenet && usenetEnabled !== undefined && usenetEnabled !== usenet.enabled) {
        // The server as it is, every field kept. No password given: the saved one stays.
        setUsenet(await window.plexo.saveUsenetServer({ ...usenet, enabled: usenetEnabled }))
      }
      onClose()
    } catch (cause) {
      setError(describeError(cause))
      setSaving(false)
    }
  }
  const { speedLimit, slowMode, networkPreferences: preferences } = draft
  const running = useAppStore(
    (store) =>
      Object.values(store.downloads).filter((download) => download.status === 'downloading').length
  )
  const networkVisual = useNetworkVisuals()
  const [usageRevision, setUsageRevision] = useState(0)
  const usage = useNetworkUsage(true, usageRevision)
  const shown = interfaces.find((iface) => iface.id === page)

  const navItem = (
    key: string | null,
    dot: string,
    name: string,
    detail: string[],
    warn = false
  ): React.JSX.Element => (
    <button
      key={key ?? 'general'}
      type="button"
      aria-current={page === key ? 'page' : undefined}
      onClick={() => onPageChange(key)}
      className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-primary/10"
    >
      <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: dot }} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-[13.5px] font-medium">{name}</span>
        {/* A line per fact, each cut off rather than wrapped: the sidebar is narrow. */}
        {detail.map((line) => (
          <span
            key={line}
            className={`truncate font-mono text-[11px] ${warn ? 'text-[var(--color-danger)]' : 'text-muted-foreground'}`}
          >
            {tr(line)}
          </span>
        ))}
      </span>
    </button>
  )

  return (
    <>
      <div className="flex items-center border-b-[0.5px] border-border px-4 py-3">
        <DialogTitle className="text-[16px] font-semibold">{t('Settings')}</DialogTitle>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav className="flex w-[190px] shrink-0 flex-col gap-0.5 overflow-y-auto border-e-[0.5px] border-border p-2">
          <div className={navLabelClass}>{t('General')}</div>
          {navItem(null, 'var(--text-secondary)', t('All downloads'), [
            slowMode
              ? t('Slow mode on')
              : speedLimit
                ? `Limit ${formatSpeedLimit(speedLimit)}`
                : t('No limit'),
            ...(draft.downloadSchedule?.enabled
              ? [
                  `${scheduleTime(draft.downloadSchedule.startMinute)}–${scheduleTime(draft.downloadSchedule.endMinute)}`
                ]
              : [])
          ])}
          {navItem(
            USENET_PAGE,
            'var(--text-secondary)',
            'Usenet',
            // Still loading: no line rather than a guess.
            usenet === undefined
              ? []
              : [usenet === null ? t('No server') : shownUsenetEnabled ? t('On') : t('Off')]
          )}
          {navItem('privacy', 'var(--text-secondary)', t('Privacy'), [])}
          {navItem('language', 'var(--text-secondary)', t('Language'), [])}
          <div className={navLabelClass}>{t('Networks')}</div>
          {interfaces.map((iface) => {
            const visual = networkVisual(iface.id, iface.kind, iface.displayName)
            const detail = describeLimits(
              preferences[iface.id],
              usage[iface.id] ?? 0,
              formatSpeedLimit
            )
            return navItem(
              iface.id,
              visual.solid,
              visual.name,
              detail.map(t),
              detail[0] === 'Data limit reached'
            )
          })}
        </nav>
        <fieldset disabled={saving} className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-3">
          {page === 'language' ? (
            <LanguagePage value={draft.language} onChange={(language) => change({ language })} />
          ) : page === 'privacy' ? (
            <PrivacyPage />
          ) : page === USENET_PAGE ? (
            <UsenetPage
              server={usenet}
              enabled={shownUsenetEnabled}
              onEnabledChange={setUsenetEnabled}
              onServerSaved={setUsenet}
            />
          ) : shown ? (
            <NetworkPage
              key={shown.id}
              id={shown.id}
              name={networkVisual(shown.id, shown.kind, shown.displayName).name}
              used={usage[shown.id] ?? 0}
              onUsageReset={() => setUsageRevision((value) => value + 1)}
              preference={preferences[shown.id]}
              change={(patch) => changeNetwork(shown.id, patch)}
            />
          ) : (
            <GeneralPage running={running} draft={draft} change={change} />
          )}
        </fieldset>
      </div>
      {(!valid || error) && (
        <div className="px-4 pb-2">
          <Alert variant="destructive">
            <AlertDescription>
              {tr(error ?? t('Check schedule times, repeat days and end date.'))}
            </AlertDescription>
          </Alert>
        </div>
      )}
      <div className="flex items-center justify-end gap-2 border-t-[0.5px] border-border px-4 py-2">
        <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
          {t('Cancel')}
        </Button>
        <Button type="button" disabled={!valid || saving} onClick={() => void save()}>
          {tr(saving ? t('Saving…') : t('Save'))}
        </Button>
      </div>
    </>
  )
}
