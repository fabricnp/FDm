import { api } from './api'
import { desktopConnection } from './plexo'
import { loadSettings, saveSettings, siteOf } from './settings'
import {
  LANGUAGE_OPTIONS,
  localizeDocument,
  setExtensionLanguage,
  t,
  type ExtensionLanguage
} from './i18n'

const element = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T

function launchDesktopApp(): void {
  const link = document.createElement('a')
  link.href = 'fabricdownloadmanager://open'
  link.hidden = true
  document.body.append(link)
  link.click()
  link.remove()
}

async function render(): Promise<void> {
  const settings = await loadSettings()
  setExtensionLanguage(settings.language)
  localizeDocument()
  const language = element<HTMLSelectElement>('language')
  language.replaceChildren(
    new Option(t('(system default)'), 'auto'),
    ...LANGUAGE_OPTIONS.map(({ value, label }) => new Option(label, value))
  )
  language.value = settings.language
  element<HTMLInputElement>('capture').checked = settings.capture
  element<HTMLInputElement>('skip-small').checked = settings.skipSmall
  const minimum = element<HTMLInputElement>('min-mb')
  minimum.value = String(settings.minMegabytes)
  minimum.disabled = !settings.skipSmall

  const list = element('sites')
  list.replaceChildren(
    ...settings.sites.map((site) => {
      const item = document.createElement('li')
      const name = document.createElement('span')
      name.textContent = site
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'ghost'
      remove.textContent = t('Remove')
      remove.setAttribute('aria-label', `${t('Remove')} ${site}`)
      name.dir = 'ltr'
      remove.addEventListener('click', () => {
        void saveSettings({ sites: settings.sites.filter((other) => other !== site) })
      })
      item.append(name, remove)
      return item
    })
  )
  element('no-sites').hidden = settings.sites.length > 0
  await renderConnection()
}

async function renderConnection(): Promise<void> {
  const connection = await desktopConnection()
  const reached = connection.status
  element('dot').className = `dot ${reached === 'ok' ? 'ok' : reached === 'update' ? 'warn' : ''}`
  element('connection').textContent =
    reached === 'ok'
      ? t('Connected to FDm')
      : reached === 'update'
        ? `${t('Update')} FDm`
        : t('Not connected')
  element('open-plexo').hidden = reached !== 'closed'
  element('port').textContent = connection.status === 'ok' ? `127.0.0.1:${connection.port}` : ''
}

element<HTMLInputElement>('capture').addEventListener('change', (event) => {
  void saveSettings({ capture: (event.target as HTMLInputElement).checked })
})

element<HTMLSelectElement>('language').addEventListener('change', (event) => {
  void saveSettings({ language: (event.target as HTMLSelectElement).value as ExtensionLanguage })
})
element<HTMLInputElement>('skip-small').addEventListener('change', (event) => {
  void saveSettings({ skipSmall: (event.target as HTMLInputElement).checked })
})
element<HTMLInputElement>('min-mb').addEventListener('change', (event) => {
  const megabytes = Math.round(Number((event.target as HTMLInputElement).value))
  if (megabytes >= 1) void saveSettings({ minMegabytes: megabytes })
  else void render()
})

element<HTMLFormElement>('add-site').addEventListener('submit', async (event) => {
  event.preventDefault()
  const input = element<HTMLInputElement>('site')
  const site = siteOf(input.value)
  element('site-error').hidden = site !== null || input.value.trim() === ''
  if (!site) return
  const { sites } = await loadSettings()
  if (!sites.includes(site)) await saveSettings({ sites: [...sites, site] })
  input.value = ''
})

element('open-plexo').addEventListener('click', () => {
  launchDesktopApp()
  window.setTimeout(() => void renderConnection(), 1200)
})

element('version').textContent = `FDm ${api.runtime.getManifest().version}`
api.storage.onChanged.addListener(() => void render())
void render()
