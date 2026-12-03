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
const NATIVE_HOST = 'app.fabricdownloadmanager.desktop'

type Connection =
  { status: 'ok'; port: number; version: string; native: boolean } | { status: 'closed' | 'update' }

async function nativeMessage(message: object): Promise<unknown> {
  if (!/Windows/i.test(navigator.userAgent)) return null
  return api.runtime.sendNativeMessage(NATIVE_HOST, message).catch(() => null)
}

function assess(
  port: number,
  ping: Partial<BridgePing>,
  media: boolean,
  native: boolean
): Connection {
  if (ping?.app !== 'fdm') return { status: 'closed' }
  if (ping.api !== BRIDGE_API || (media && !ping.playerMedia)) return { status: 'update' }
  return {
    status: 'ok',
    port,
    version: typeof ping.version === 'string' ? ping.version : '',
    native
  }
}

/** Anything other than FDm holding the port counts as closed. */
async function ask(port: number, playerMedia: boolean): Promise<Connection> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/ping`, {
      signal: AbortSignal.timeout(1500),
      cache: 'no-store'
    })
    const ping = (await response.json()) as Partial<BridgePing>
    return response.ok ? assess(port, ping, playerMedia, false) : { status: 'closed' }
  } catch {
    return { status: 'closed' }
  }
}

export async function desktopConnection(playerMedia = false): Promise<Connection> {
  const answers = await Promise.all(BRIDGE_PORTS.map((port) => ask(port, playerMedia)))
  if (!answers.some((answer) => answer.status === 'ok')) {
    const reply = (await nativeMessage({ command: 'probe' })) as {
      pings?: { port: number; ping: Partial<BridgePing> }[]
    } | null
    for (const { port, ping } of reply?.pings ?? [])
      answers.push(assess(port, ping, playerMedia, true))
  }
  const versionOrder = new Intl.Collator('en', { numeric: true })
  return (
    answers
      .filter((answer) => answer.status === 'ok')
      .sort((a, b) => versionOrder.compare(b.version + '~', a.version + '~'))[0] ??
    answers.find((answer) => answer.status === 'update') ?? { status: 'closed' }
  )
}

export async function reach(): Promise<Reach> {
  return (await desktopConnection()).status
}

/** FDm will take the download once confirmed (see BridgeHandoff). */
export interface Handoff {
  port: number
  token: string
  native: boolean
}

interface NativeResponse {
  status: number
  body?: Partial<BridgeHandoff>
}

async function nativeRequest(
  command: 'add' | 'confirm',
  port: number,
  payload: object
): Promise<NativeResponse | null> {
  return (await nativeMessage({ command, port, payload })) as NativeResponse | null
}

/** kept: FDm said no, or took too long. */
export async function send(
  request: BridgeAddRequest
): Promise<Handoff | 'kept' | 'closed' | 'update'> {
  // Asked first every time, so the sign-in only ever goes to a port that has just answered as
  // FDm, never to another app that has since taken it.
  const connection = await desktopConnection(!!request.playerMedia)
  if (connection.status !== 'ok') return connection.status
  const { port, native } = connection
  const relay = async (): Promise<Handoff | 'kept' | 'closed'> => {
    const response = await nativeRequest('add', port, request)
    if (!response) return 'closed'
    const token = response.body?.token
    return response.status === 200 && typeof token === 'string'
      ? { port, token, native: true }
      : 'kept'
  }
  if (native) return relay()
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
    return typeof token === 'string' ? { port, token, native } : 'kept'
  } catch (error) {
    return error instanceof DOMException && error.name === 'TimeoutError' ? 'kept' : relay()
  }
}

/** Start FDm if needed and keep the handoff pending while it connects. */
export async function sendWhenAvailable(
  request: BridgeAddRequest
): Promise<Handoff | 'kept' | 'closed' | 'update'> {
  const handoff = await send(request)
  if (handoff !== 'closed') return handoff
  const status = await wake()
  return status === 'ok' ? send(request) : status
}

export async function confirm({ port, token, native }: Handoff): Promise<boolean> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = native
        ? await nativeRequest('confirm', port, { token })
        : await fetch(`http://127.0.0.1:${port}/confirm`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token }),
            signal: AbortSignal.timeout(3000)
          })
      if (response && response.status < 500) return response.status === 200
    } catch {
      // The desktop can accept the offer before the browser receives its response.
    }
  }
  return false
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

async function waitForApp(): Promise<Reach> {
  const url = api.runtime.getURL('launch.html')
  const { id } = await api.tabs.create({ url })
  if (id === undefined) return 'closed'
  const deadline = Date.now() + 90_000
  while (Date.now() < deadline) {
    const tab = await api.tabs.get(id).catch(() => null)
    if (!tab || (tab.pendingUrl || tab.url) !== url) return 'closed'
    const status = await reach()
    if (status !== 'closed') {
      const current = await api.tabs.get(id).catch(() => null)
      if (!current || (current.pendingUrl || current.url) !== url) return 'closed'
      await api.tabs.remove(id).catch(() => {})
      return status
    }
    await new Promise((resolve) => setTimeout(resolve, 750))
  }
  return 'closed'
}

async function wakeNative(): Promise<Reach> {
  const response = (await nativeMessage({ wake: true })) as { started?: boolean } | null
  if (response?.started !== true) return 'closed'
  const deadline = Date.now() + 6000
  do {
    const status = await reach()
    if (status !== 'closed') return status
    await new Promise((resolve) => setTimeout(resolve, 250))
  } while (Date.now() < deadline)
  return 'closed'
}

let waiting: Promise<Reach> | undefined
export function wake(): Promise<Reach> {
  // One visible launch page for concurrent requests. Credentials and URLs stay in memory.
  waiting ??= wakeNative()
    .catch(() => 'closed' as const)
    .then((status) => (status === 'closed' ? waitForApp() : status))
    .catch(() => 'closed' as const)
    .finally(() => {
      waiting = undefined
    })
  return waiting
}
