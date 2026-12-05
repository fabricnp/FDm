import { api } from './api'
import { reach } from './plexo'
import { excluded, loadSettings, saveSettings } from './settings'
import { youtubeVideoUrl } from '../../src/shared/youtube'
import { localizeDocument, setExtensionLanguage, t } from './i18n'

const element = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T
const ALL_SITES = { origins: ['<all_urls>'] }
let sending = false
let resultKey = ''

function showResult(key: string): void {
  resultKey = key
  element('media-result').textContent = t(key)
}

function launchDesktopApp(): void {
  const link = document.createElement('a')
  link.href = 'fabricdownloadmanager://open'
  link.hidden = true
  document.body.append(link)
  link.click()
  link.remove()
}

async function activeHost(): Promise<string | null> {
  const [tab] = await api.tabs.query({ active: true, currentWindow: true })
  return tab?.url && /^https?:/i.test(tab.url) ? new URL(tab.url).hostname : null
}

/** Prefer a YouTube iframe over a wrapper page's generic preview player. */
async function mediaFrame(tabId: number): Promise<number> {
  const frames = await api.scripting.executeScript({
    target: { tabId, allFrames: true },
    func: () => location.href
  })
  const youtube = frames.find(
    (frame) => typeof frame.result === 'string' && youtubeVideoUrl(frame.result) !== null
  )
  return youtube ? youtube.frameId : 0
}

async function render(): Promise<void> {
  const [settings, host, reached, access] = await Promise.all([
    loadSettings(),
    activeHost(),
    reach(),
    // Firefox lets the user withhold site access, which reading a site's cookies needs.
    api.permissions.contains(ALL_SITES)
  ])
  setExtensionLanguage(settings.language)
  localizeDocument()
  element('right-click-hint').textContent = t('Right-click a link → {0}', t('Download with FDm'))
  if (resultKey) showResult(resultKey)
  const [tone, text] =
    reached === 'closed'
      ? ['', t('Not connected')]
      : reached === 'update'
        ? ['warn', `${t('Update')} FDm`]
        : settings.capture
          ? ['ok', t('Connected to FDm')]
          : ['', t('Off')]
  element('status-dot').className = `dot ${tone}`
  element('status-text').textContent = text
  element('access').hidden = access
  element('closed').hidden = reached !== 'closed'

  element<HTMLInputElement>('capture').checked = settings.capture
  element('capture-hint').textContent = settings.capture
    ? t('Send downloads to FDm; otherwise use the browser.')
    : t('Keep downloads in browser')

  element('site-row').hidden = host === null
  element('media-action').hidden = !host
  if (host) {
    const on = !excluded(settings.sites, [`https://${host}/`])
    const site = element<HTMLInputElement>('site')
    site.checked = on && settings.capture
    site.disabled = !settings.capture
    element<HTMLButtonElement>('download-media').disabled = sending || !site.checked
    element('site-host').textContent = host
    element('site-hint').textContent = !settings.capture
      ? t('Off')
      : on
        ? t('Download with FDm')
        : t('Keep downloads in browser')
  }
}

element('download-media').addEventListener('click', async () => {
  if (sending) return
  sending = true
  const button = element<HTMLButtonElement>('download-media')
  button.disabled = true
  showResult('Checking…')
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true })
    if (tab?.id === undefined) throw new Error('Missing tab')
    const frameId = await mediaFrame(tab.id)
    const reply = await api.tabs.sendMessage(tab.id, { downloadVisibleMedia: true }, { frameId })
    showResult(
      reply === 'opened'
        ? 'Opened in FDm.'
        : reply === 'closed'
          ? 'Open FDm, then return to your download.'
          : reply === 'update'
            ? 'Update'
            : reply === 'unconfirmed'
              ? 'Check the FDm window before retrying.'
              : reply === 'disabled'
                ? 'Capture downloads'
                : 'No downloadable media found.'
    )
  } catch {
    showResult('Check your connection and try again.')
  } finally {
    sending = false
    button.disabled = !element<HTMLInputElement>('site').checked
  }
})

element<HTMLInputElement>('capture').addEventListener('change', (event) => {
  void saveSettings({ capture: (event.target as HTMLInputElement).checked })
})

element<HTMLInputElement>('site').addEventListener('change', async (event) => {
  const host = await activeHost()
  if (!host) return
  const { sites } = await loadSettings()
  // A parent domain's rule covers this site too, so turning it back on drops that as well.
  const covering = (site: string): boolean => host === site || host.endsWith(`.${site}`)
  await saveSettings({
    sites: (event.target as HTMLInputElement).checked
      ? sites.filter((site) => !covering(site))
      : [...sites, host]
  })
})

element('grant').addEventListener('click', () => {
  void api.permissions.request(ALL_SITES).then(render)
})
element('open-plexo').addEventListener('click', () => {
  launchDesktopApp()
  window.setTimeout(() => void render(), 1200)
})
element('options').addEventListener('click', () => void api.runtime.openOptionsPage())

api.storage.onChanged.addListener(() => void render())
void render()
// So the toolbar icon agrees with the popup now, not at its next check.
void api.runtime.sendMessage({ checkPlexo: true }).catch(() => {})
