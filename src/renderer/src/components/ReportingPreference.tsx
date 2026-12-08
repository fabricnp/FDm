import { translateText as tr, useAppLanguage } from '../i18n'
import { useTranslation } from '../i18n'
import { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { ChromeSetup } from './ChromeSetup'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog'
import { Switch } from './ui/switch'

function ReportingPreference({
  checked,
  disabled,
  change
}: {
  checked: boolean
  disabled: boolean
  change: (checked: boolean) => void
}): React.JSX.Element {
  const t = useTranslation()
  const availability = window.plexo.initialState.reportingAvailability
  const forcedOff = availability === 'do-not-track'
  return (
    <section className="grid gap-2">
      <label className="flex items-center justify-between gap-3 font-medium">
        {t('Send error reports to Sentry')}
        <Switch
          checked={!forcedOff && checked}
          disabled={forcedOff || disabled}
          onCheckedChange={change}
        />
      </label>
      <p className="text-sm text-muted-foreground">
        {tr(
          forcedOff
            ? t('DO_NOT_TRACK=1 has turned reporting off.')
            : availability === 'unconfigured'
              ? t(
                  'This build has no reporting destination. Your preference will carry over to updates.'
                )
              : t(
                  'Help the FDm contributors diagnose crashes, failed downloads and network problems.'
                )
        )}
      </p>
      <details className="text-sm">
        <summary className="cursor-pointer font-medium">{t('What’s sent')}</summary>
        <p className="mt-2 text-muted-foreground">
          {t(
            'Reports include the FDm version, operating system, processor architecture, affected operation and error category. Unexpected errors can include positions in FDm’s own code. Links, file names and paths, network names, credentials and download contents stay private. Sentry receives your IP address with the connection. FDm asks Sentry to leave it out of the report.'
          )}
        </p>
      </details>
    </section>
  )
}

async function saveChoice(choice: boolean): Promise<void> {
  await window.plexo.updateSettings({ v1ErrorReporting: choice })
  useAppStore.setState({ v1ErrorReporting: choice })
}

export function PrivacyPage(): React.JSX.Element {
  const t = useTranslation()
  const checked = useAppStore((s) => s.v1ErrorReporting === true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  async function change(choice: boolean): Promise<void> {
    setSaving(true)
    setError(false)
    try {
      await saveChoice(choice)
    } catch {
      setError(true)
    } finally {
      setSaving(false)
    }
  }
  return (
    <div className="grid gap-3">
      <h2 className="font-semibold">{t('Privacy')}</h2>
      <ReportingPreference
        checked={checked}
        disabled={saving}
        change={(choice) => void change(choice)}
      />
      <p className="text-sm text-muted-foreground">
        {t('Changes to reporting apply immediately.')}
      </p>
      {error && <p role="alert">{t('Couldn’t save this preference. Try again.')}</p>}
    </div>
  )
}

export function WelcomeDialog(): React.JSX.Element {
  useAppLanguage()
  const availability = window.plexo.initialState.reportingAvailability
  const [choice, setChoice] = useState(availability !== 'do-not-track')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  async function finish(): Promise<void> {
    setSaving(true)
    try {
      await saveChoice(choice)
    } catch {
      setError(true)
      setSaving(false)
    }
  }
  return (
    <Dialog open disablePointerDismissal>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-md max-h-[calc(100%-2rem)] overflow-y-auto"
      >
        <DialogTitle>{tr('Welcome to FDm 1.0')}</DialogTitle>
        <DialogDescription>
          {tr(
            'Choose New download, paste a link and select the networks you want to use together.'
          )}
        </DialogDescription>
        <ChromeSetup />
        <ReportingPreference checked={choice} disabled={saving} change={setChoice} />
        <p className="text-sm text-muted-foreground">
          {availability === 'configured' &&
            tr('Reporting starts after you continue with it enabled. ')}
          {tr('You can change your preference anytime in Settings → Privacy.')}
        </p>
        {error && <p role="alert">{tr('Couldn’t save your choice. Try again.')}</p>}
        <DialogFooter>
          <Button disabled={saving} onClick={() => void finish()}>
            {tr('Continue')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
