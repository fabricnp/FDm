import { reportFailure } from './reporting'
import {
  app,
  dialog,
  Menu,
  shell,
  type BrowserWindow,
  type MenuItemConstructorOptions
} from 'electron'
import { autoUpdater } from 'electron-updater'
import { IpcChannels } from '../shared/ipc-channels'
import type { UpdateState } from '../shared/types'
import { saveSettings } from './settings'
import { onLanguageChanged, translateText as tr } from '../shared/i18n'

const CHECK_EVERY_MS = 4 * 60 * 60_000
/** Where an update the app couldn't install itself is downloaded from instead. */
declare const __FDM_RELEASE_REPO__: string
const DOWNLOAD_PAGE = `https://github.com/${__FDM_RELEASE_REPO__}/releases/latest`

let state: UpdateState = { status: 'idle', autoUpdate: true }
let getWindow: () => BrowserWindow | null = () => null
/** A check asked for from the menu answers even when there's nothing new. */
let asked = false

export function updateState(): UpdateState {
  return state
}

function set(patch: Partial<UpdateState>): void {
  const before = state
  state = { ...state, ...patch }
  getWindow()?.webContents.send(IpcChannels.updateStateChanged, state)
  // Progress alone changes no menu item.
  if (state.status !== before.status || state.autoUpdate !== before.autoUpdate) setAppMenu()
}

function answer(message: string, detail?: string): void {
  if (!asked) return
  asked = false
  void dialog.showMessageBox({ message: tr(message), detail: tr(detail), buttons: [tr('OK')] })
}

function check(fromMenu = false): void {
  const { status } = state
  // A failed install isn't retried on a timer: on an unsigned Mac it would fail again, after
  // downloading the whole update again.
  if (status === 'checking' || status === 'downloading' || status === 'ready') return
  if (status === 'error' && !fromMenu) return
  asked = fromMenu
  // A failure is reported by the 'error' event too. Unpackaged (dev, e2e), this does nothing.
  autoUpdater.checkForUpdates().catch(() => {})
}

function download(): void {
  set({ status: 'downloading', percent: 0 })
  autoUpdater.downloadUpdate().catch(() => {})
}

function setAutoUpdate(on: boolean): void {
  autoUpdater.autoDownload = on
  set({ autoUpdate: on })
  saveSettings({ autoUpdate: on }).catch((error) => {
    reportFailure('preferences', error)
    console.error('[plexo] failed to save the automatic updates setting', error)
  })
  if (on && state.status === 'available') download()
}

/** The same items in the macOS app menu and in the menu the status bar's update button opens —
 * Windows and Linux windows show no menu bar, so that button is their only way to these. */
function menuItems(): MenuItemConstructorOptions[] {
  const { status, version } = state
  const items: MenuItemConstructorOptions[] = []
  if (status === 'ready') {
    // Silent, and opened again after: the installer's own pages were all answered the first time.
    items.push({
      label: tr(`Restart to Update to ${version}`),
      click: () => autoUpdater.quitAndInstall(true, true)
    })
  } else if (status === 'downloading') {
    items.push({ label: tr(`Downloading ${version}…`), enabled: false })
  } else if (status === 'available') {
    items.push({ label: tr(`Download FDm ${version}`), click: download })
  } else if (status === 'error') {
    items.push({
      label: tr(`Get FDm ${version} from the Website…`),
      click: () => void shell.openExternal(DOWNLOAD_PAGE)
    })
  }
  items.push(
    {
      label: tr(status === 'checking' ? 'Checking for Updates…' : 'Check for Updates…'),
      enabled: status === 'idle' || status === 'available' || status === 'error',
      click: () => check(true)
    },
    {
      label: tr('Update Automatically'),
      type: 'checkbox',
      checked: state.autoUpdate,
      click: (item) => setAutoUpdate(item.checked)
    }
  )
  return items
}

export function showUpdateMenu(): void {
  const window = getWindow()
  if (window) Menu.buildFromTemplate(menuItems()).popup({ window })
}

/** Electron's default macOS menu, with the update items under the app's name. */
function setAppMenu(): void {
  if (process.platform !== 'darwin' || state.unconfigured) return
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: app.name,
        submenu: [
          { role: 'about', label: tr('About FDm') },
          { type: 'separator' },
          ...menuItems(),
          { type: 'separator' },
          { role: 'services', label: tr('Services') },
          { type: 'separator' },
          { role: 'hide', label: tr('Hide FDm') },
          { role: 'hideOthers', label: tr('Hide Others') },
          { role: 'unhide', label: tr('Show All') },
          { type: 'separator' },
          { role: 'quit', label: tr('Quit FDm') }
        ]
      },
      { label: tr('File'), submenu: [{ role: 'close', label: tr('Close Window') }] },
      {
        label: tr('Edit'),
        submenu: [
          { role: 'undo', label: tr('Undo') },
          { role: 'redo', label: tr('Redo') },
          { type: 'separator' },
          { role: 'cut', label: tr('Cut') },
          { role: 'copy', label: tr('Copy') },
          { role: 'paste', label: tr('Paste') },
          { role: 'selectAll', label: tr('Select All') }
        ]
      },
      {
        label: tr('View'),
        submenu: [
          { role: 'reload', label: tr('Reload') },
          { role: 'toggleDevTools', label: tr('Toggle Developer Tools') },
          { role: 'resetZoom', label: tr('Actual Size') },
          { role: 'zoomIn', label: tr('Zoom In') },
          { role: 'zoomOut', label: tr('Zoom Out') },
          { role: 'togglefullscreen', label: tr('Toggle Full Screen') }
        ]
      },
      {
        label: tr('Window'),
        submenu: [
          { role: 'minimize', label: tr('Minimize') },
          { role: 'zoom', label: tr('Zoom') },
          { role: 'front', label: tr('Bring All to Front') }
        ]
      }
    ])
  )
}

/** Checks GitHub Releases now and every few hours (see electron-builder.yml's publish), for the
 * release GitHub marks Latest. A downloaded update installs on restart, or on the next quit if
 * there isn't one. */
export function startUpdater(window: () => BrowserWindow | null, autoUpdate: boolean): void {
  getWindow = window
  onLanguageChanged(setAppMenu)
  const configured = Boolean(__FDM_RELEASE_REPO__ && app.isPackaged)
  state = { ...state, autoUpdate: configured && autoUpdate, unconfigured: !configured }
  autoUpdater.autoDownload = autoUpdate
  // On by default for an rc build, and then it only ever looks for newer rc tags: 1.0.0 would
  // never reach it. Off, every build follows Latest, whatever its version. A release marked
  // pre-release on GitHub is never Latest, so it reaches nobody.
  autoUpdater.allowPrerelease = false

  autoUpdater.on('checking-for-update', () => set({ status: 'checking' }))
  autoUpdater.on('update-not-available', () => {
    set({ status: 'idle', version: undefined })
    answer('You’re up to date', `FDm ${app.getVersion()} is the newest version.`)
  })
  autoUpdater.on('update-available', ({ version }) => {
    asked = false
    set({ status: autoUpdater.autoDownload ? 'downloading' : 'available', version, percent: 0 })
  })
  autoUpdater.on('download-progress', ({ percent }) => {
    const whole = Math.floor(percent)
    if (whole !== state.percent) set({ status: 'downloading', percent: whole })
  })
  autoUpdater.on('update-downloaded', ({ version }) => set({ status: 'ready', version }))
  autoUpdater.on('error', (error) => {
    reportFailure('updater', error)
    console.error('[plexo] update failed', error)
    // Before an update is found (offline, GitHub down) there's nothing to show. After, the
    // website still has it — the way an unsigned Mac build, which can't install it, gets it.
    set({ status: state.version ? 'error' : 'idle' })
    answer('Couldn’t check for updates', 'Check your connection and try again.')
  })

  if (!configured) return
  setAppMenu()
  check()
  setInterval(check, CHECK_EVERY_MS)
}
