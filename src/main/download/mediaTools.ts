import { app } from 'electron'
import { join } from 'node:path'
import type { ProxyConfig } from '../../shared/types'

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
