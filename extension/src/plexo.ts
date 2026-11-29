import { api } from './api'
import {
  BRIDGE_API,
  BRIDGE_DEADLINE_MS,
  BRIDGE_PORTS,
  type BridgeAddRequest,
  type BridgeHandoff,
  type BridgePing
} from '../../src/shared/browserBridge'
import type { BrowserContext, BrowserCookie } from '../../src/shared/types'

export type Reach = 'ok' | 'closed' | 'update'

let found: number | null = null
const mediaPorts = new Set<number>()

/** Anything other than FDm holding the port counts as closed. */
async function ask(port: number): Promise<Reach> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/ping`, {
      signal: AbortSignal.timeout(1500),
      cache: 'no-store'
    })
    const ping = (await response.json()) as Partial<BridgePing>
    if (!response.ok || ping.app !== 'fdm') return 'closed'
    if (ping.playerMedia) mediaPorts.add(port)
    else mediaPorts.delete(port)
    return ping.api === BRIDGE_API ? 'ok' : 'update'
  } catch {
    return 'closed'
  }
}

export function plexoPort(): number | null {
  return found
}

export async function reach(playerMedia = false): Promise<Reach> {
  const answers = await Promise.all(BRIDGE_PORTS.map(ask))
  const media = playerMedia
    ? answers.findIndex((answer, i) => answer === 'ok' && mediaPorts.has(BRIDGE_PORTS[i]))
    : -1
  const at = media >= 0 ? media : answers.indexOf('ok')
  found = at >= 0 ? BRIDGE_PORTS[at] : null
  return at >= 0 ? 'ok' : answers.includes('update') ? 'update' : 'closed'
}

/** FDm will take the download once confirmed (see BridgeHandoff). */
export interface Handoff {
  port: number
  token: string
}

/** kept: FDm said no, or took too long. */
export async function send(
  request: BridgeAddRequest
): Promise<Handoff | 'kept' | 'closed' | 'update'> {
  // Asked first every time, so the sign-in only ever goes to a port that has just answered as
  // FDm, never to another app that has since taken it.
  const reached = await reach(!!request.playerMedia)
  if (reached === 'update') return 'update'
  if (reached !== 'ok' || found === null) return 'closed'
  const port = found
  if (request.playerMedia && !mediaPorts.has(port)) return 'update'
  try {
    const response = await fetch(`http://127.0.0.1:${port}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      // Past FDm's own deadline: FDm answers nothing once this has given up.
      signal: AbortSignal.timeout(BRIDGE_DEADLINE_MS + 2000)
    })
    if (!response.ok) return 'kept'
    const { token } = (await response.json()) as BridgeHandoff
    return { port, token }
  } catch (error) {
    return error instanceof DOMException && error.name === 'TimeoutError' ? 'kept' : 'closed'
  }
}

export async function confirm({ port, token }: Handoff): Promise<boolean> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(3000)
    })
    return response.ok
  } catch {
    return false
  }
}

/** Firefox names its containers and private windows; Chrome's incognito store is "1". */
export function storeOf(source: {
  incognito: boolean
  cookieStoreId?: string
}): string | undefined {
  return source.cookieStoreId ?? (source.incognito ? '1' : undefined)
}

type IsolatedCookie = chrome.cookies.Cookie & { firstPartyDomain?: string }

function hostOf(url: string | undefined): string[] {
  try {
    return url ? [new URL(url).hostname] : []
  } catch {
    return []
  }
}

/** Cookies for where the download starts and where its redirects end; FDm sends each request
 * only the ones that match it. */
export async function browserContext(
  urls: readonly (string | undefined)[],
  storeId: string | undefined,
  referer: string | undefined
): Promise<BrowserContext> {
  const cookies = new Map<string, BrowserCookie>()
  const hosts = [...urls, referer].flatMap(hostOf)
  for (const url of new Set(urls)) {
    if (!url || !/^https?:/i.test(url)) continue
    const found = await api.cookies
      .getAll({ url, storeId })
      // Firefox with first-party isolation on refuses without firstPartyDomain. null reads every
      // site's copy, so only those kept for the download's own site or its page's are used.
      // Chrome refuses the key, so it's only tried second.
      .catch(async () => {
        const all = (await api.cookies.getAll({
          url,
          storeId,
          firstPartyDomain: null
        } as chrome.cookies.GetAllDetails)) as IsolatedCookie[]
        return all.filter(({ firstPartyDomain: site }) => {
          return !site || hosts.some((host) => host === site || host.endsWith(`.${site}`))
        })
      })
      .catch(() => [])
    for (const { name, value, domain, hostOnly, path, secure } of found) {
      cookies.set(`${domain}\n${path}\n${name}`, { name, value, domain, hostOnly, path, secure })
    }
  }
  return {
    cookies: [...cookies.values()],
    ...(referer && /^https?:/i.test(referer) && { referer }),
    userAgent: navigator.userAgent,
    name: browserName()
  }
}

function browserName(): string {
  const agent = navigator.userAgent
  if (/Firefox\//.test(agent)) return 'Firefox'
  if (/Edg\//.test(agent)) return 'Edge'
  if (/OPR\//.test(agent)) return 'Opera'
  if (/Vivaldi\//.test(agent)) return 'Vivaldi'
  if ('brave' in navigator) return 'Brave'
  return 'Chrome'
}

async function waitForApp(): Promise<boolean> {
  const url = api.runtime.getURL('launch.html')
  const { id } = await api.tabs.create({ url })
  if (id === undefined) return false
  const deadline = Date.now() + 90_000
  while (Date.now() < deadline) {
    const tab = await api.tabs.get(id).catch(() => null)
    if (!tab || (tab.pendingUrl || tab.url) !== url) return false
    if ((await reach()) === 'ok') {
      const current = await api.tabs.get(id).catch(() => null)
      if (!current || (current.pendingUrl || current.url) !== url) return false
      await api.tabs.remove(id).catch(() => {})
      return true
    }
    await new Promise((resolve) => setTimeout(resolve, 750))
  }
  return false
}

let waiting: Promise<boolean> | undefined
export function wake(): Promise<boolean> {
  // One visible launch page for concurrent requests. Credentials and URLs stay in memory.
  waiting ??= waitForApp()
    .catch(() => false)
    .finally(() => {
      waiting = undefined
    })
  return waiting
}
