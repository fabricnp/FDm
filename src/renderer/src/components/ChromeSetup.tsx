import { useState } from 'react'
import { Button } from './ui/button'

export function ChromeSetup(): React.JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [folder, setFolder] = useState('')
  const [error, setError] = useState(false)
  async function openFolder(): Promise<void> {
    setExpanded(true)
    setError(false)
    try {
      setFolder(await window.plexo.openChromeExtensionFolder())
    } catch {
      setError(true)
    }
  }
  return (
    <section className="grid gap-2 rounded-lg border border-border bg-card p-3">
      <h3 className="text-sm font-semibold">Chrome extension</h3>
      <p className="text-sm text-muted-foreground">
        Download from video and audio players across the web, or send file links to FDm.
      </p>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="justify-self-start"
        onClick={() => void openFolder()}
      >
        {expanded ? 'Show extension folder' : 'Set up Chrome extension'}
      </Button>
      {expanded && (
        <div className="grid gap-1 text-sm">
          <p>
            Open <code>chrome://extensions</code> in Chrome. Turn on <strong>Developer mode</strong>
            , choose <strong>Load unpacked</strong> and select the folder FDm opens.
          </p>
          {folder && (
            <code className="select-all break-all text-xs text-muted-foreground">{folder}</code>
          )}
          <p>Reload any media tabs that were already open.</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm">
          The extension folder could not be opened. In a source checkout, run{' '}
          <code>npm run build:extension</code> and select <code>extension/dist/chrome</code>.
        </p>
      )}
    </section>
  )
}
