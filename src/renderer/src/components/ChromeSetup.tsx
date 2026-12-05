import { translateText as tr } from '../i18n'
import { useTranslation } from '../i18n'
import { useState } from 'react'
import { Button, buttonVariants } from './ui/button'

const EDGE_ADDON_URL =
  'https://microsoftedge.microsoft.com/addons/detail/download-with-fdm/lkiejhnfiocmimfckameljodcggjdhan'

export function ChromeSetup(): React.JSX.Element {
  const t = useTranslation()
  const [folder, setFolder] = useState<string | null>()
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState(false)
  async function setUpChrome(): Promise<void> {
    setOpening(true)
    setError(false)
    try {
      setFolder(await window.plexo.openChromeExtensionFolder())
    } catch {
      setError(true)
    } finally {
      setOpening(false)
    }
  }
  return (
    <section className="grid gap-2 rounded-lg border border-border bg-card p-3">
      <h3 className="text-sm font-semibold">{t('Install Extension')}</h3>
      <p className="text-sm text-muted-foreground">
        {t('Download from video and audio players across the web, or send file links to FDm.')}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={opening}
          onClick={() => void setUpChrome()}
        >
          {tr(folder ? t('Show extension folder') : t('Set up Chrome extension'))}
        </Button>
        <a
          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          href={EDGE_ADDON_URL}
          target="_blank"
          rel="noreferrer"
        >
          {t('Set up Microsoft Edge extension')}
        </a>
      </div>
      {folder !== undefined && (
        <div className="grid gap-1 text-sm">
          {folder === null && <p>{t('Extract the Chrome extension ZIP from GitHub.')}</p>}
          <p>
            {t('Open')} <code>{tr('chrome://extensions')}</code> {t('in Chrome. Turn on')}{' '}
            <strong>{t('Developer mode')}</strong>
            {t(', choose')} <strong>{t('Load unpacked')}</strong> {t('and select')}{' '}
            {tr(
              folder
                ? t('the folder FDm opens.')
                : t('the extracted folder containing manifest.json.')
            )}
          </p>
          {folder && (
            <code className="select-all break-all text-xs text-muted-foreground">{folder}</code>
          )}
          <p>{t('Reload any media tabs that were already open.')}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm">
          {t('Chrome extension setup could not be opened. Try again.')}
        </p>
      )}
    </section>
  )
}
