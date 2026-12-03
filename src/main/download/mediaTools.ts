import { app } from 'electron'
import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { ProxyConfig } from '../../shared/types'

const run = promisify(execFile)

export function mediaTool(name: string): string {
  const os = process.platform === 'win32' ? 'win' : process.platform === 'darwin' ? 'mac' : 'linux'
  const dir = app.isPackaged
    ? join(process.resourcesPath, 'media-tools')
    : join(app.getAppPath(), '.media-tools', `${os}-${process.arch}`)
  return join(dir, name + (process.platform === 'win32' ? '.exe' : ''))
}

export function mediaEnvironment(proxy?: ProxyConfig): NodeJS.ProcessEnv {
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
  if (proxy?.enabled) {
    const host =
      proxy.host.includes(':') && !proxy.host.startsWith('[') ? `[${proxy.host}]` : proxy.host
    const url = new URL(`${proxy.type}://${host}:${proxy.port}`)
    url.username = proxy.username ?? ''
    url.password = proxy.password ?? ''
    Object.assign(env, { https_proxy: url.href, http_proxy: url.href, no_proxy: '' })
  }
  return env
}

export async function runMediaProbe(
  args: string[],
  { maxBuffer, signal, proxy }: { maxBuffer: number; signal?: AbortSignal; proxy?: ProxyConfig }
): Promise<string> {
  signal?.throwIfAborted()
  // yt-dlp's JavaScript runtime can write temporary files relative to its working directory.
  const cwd = await mkdtemp(join(app.getPath('temp'), 'fdm-media-probe-'))
  try {
    const { stdout } = await run(mediaTool('yt-dlp'), args, {
      cwd,
      env: { ...mediaEnvironment(proxy), TMP: cwd, TEMP: cwd, TMPDIR: cwd },
      signal,
      maxBuffer,
      timeout: 75000,
      windowsHide: true
    })
    return stdout
  } finally {
    await rm(cwd, { recursive: true, force: true, maxRetries: 3 }).catch((error) =>
      console.warn('[FDm] Could not remove media probe temporary files:', error)
    )
  }
}
