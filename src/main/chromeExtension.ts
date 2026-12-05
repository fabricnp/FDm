import { app } from 'electron'
import { cp, mkdir, rename, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pathExists } from './download/paths'

// Chrome stores the path selected in Load unpacked. AppImage mounts and macOS
// translocated apps can move between launches, even when the user has not updated FDm.
export async function syncChromeExtension(bundle: string, userData: string): Promise<string> {
  const root = join(userData, 'browser-integration')
  const folder = join(root, 'chrome-extension')
  const staging = join(root, 'chrome-extension.next')
  const previous = join(root, 'chrome-extension.previous')
  await mkdir(root, { recursive: true })
  if (!(await pathExists(folder)) && (await pathExists(previous))) await rename(previous, folder)
  await rm(staging, { recursive: true, force: true })
  await cp(bundle, staging, { recursive: true })
  await stat(join(staging, 'manifest.json'))
  await rm(previous, { recursive: true, force: true })
  const replacing = await pathExists(folder)
  if (replacing) await rename(folder, previous)
  try {
    await rename(staging, folder)
  } catch (error) {
    if (replacing) await rename(previous, folder)
    throw error
  }
  if (replacing) await rm(previous, { recursive: true, force: true })
  return folder
}

let preparing: Promise<string> | undefined

export async function chromeExtensionFolder(): Promise<string | null> {
  const bundle = app.isPackaged
    ? join(process.resourcesPath, 'chrome-extension')
    : join(app.getAppPath(), 'extension/dist/chrome')
  if (!(await pathExists(join(bundle, 'manifest.json')))) return null
  if (!app.isPackaged || (process.platform === 'win32' && !process.windowsStore)) return bundle
  // Store updates replace the versioned WindowsApps folder. Chrome needs a path it can
  // still open from outside the package after the next update.
  const root = process.windowsStore
    ? join(app.getPath('documents'), 'Fabric Download Manager')
    : app.getPath('userData')
  // Startup and the setup dialog can request the same copy. Retry on the next request if it fails.
  preparing ??= syncChromeExtension(bundle, root).catch((error) => {
    preparing = undefined
    throw error
  })
  return preparing
}
