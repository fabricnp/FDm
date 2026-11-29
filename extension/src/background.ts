import { youtubeVideoUrl } from '../../src/shared/youtube'
import { api } from './api'
import { isManifest, webUrl, type PlayerSource } from './mediaSource'
import type { BridgeAddRequest } from '../../src/shared/browserBridge'
import { browserContext, confirm, reach, send, storeOf, wake, type Reach } from './plexo'
import { excluded, loadSettings } from './settings'

const MENU_ID = 'download-with-plexo'
// FDm can't tell the extension it has quit, so the toolbar icon checks on a timer.
const CHECK_ALARM = 'check-plexo'

const openedAt = new Map<number, number>()

const ICON = { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png' }
// A greyed-out icon rather than a badge: the browser draws badges too small to notice.
const ICON_OFF = { 16: 'icons/icon-off-16.png', 32: 'icons/icon-off-32.png' }

async function showState(reached?: Reach): Promise<void> {
  const { capture } = await loadSettings()
  reached ??= await reach()
  const title = !capture
    ? 'FDm: capture is off'
    : reached === 'closed'
      ? 'FDm isn’t open: downloads stay in the browser'
      : reached === 'update'
        ? 'Update FDm to use this extension'
        : 'FDm'
  await api.action.setIcon({ path: capture && reached === 'ok' ? ICON : ICON_OFF })
  await api.action.setTitle({ title })
}

/** True when FDm took the download; otherwise the browser keeps it. */
async function capture(item: chrome.downloads.DownloadItem): Promise<boolean> {
  const settings = await loadSettings()
  const url = item.finalUrl || item.url
  // blob: and data: downloads exist only inside the browser.
  if (!settings.capture || !/^https?:/i.test(url)) return false
  if (excluded(settings.sites, [item.url, item.finalUrl, item.referrer])) return false

  const request: BridgeAddRequest = {
    url,
    browser: await browserContext([item.url, item.finalUrl], storeOf(item), item.referrer),
    pageUrl: item.referrer || undefined,
    minBytes: settings.skipSmall ? settings.minMegabytes * 1024 * 1024 : undefined,
    // Chrome and Firefox both give a path here.
    fileName: item.filename.split(/[\\/]/).pop() || undefined
  }
  const handoff = await send(request)
  if (typeof handoff === 'string') {
    if (handoff === 'closed') await showState('closed')
    return false
  }
  // FDm shows the download only once the browser's copy is gone. Firefox can't hold a download
  // while FDm checks it, so a small one may have finished meanwhile: cancelling then does
  // nothing, and the browser keeps it rather than both ending up with it.
  await api.downloads.cancel(item.id).catch(() => {})
  const [after] = await api.downloads.search({ id: item.id }).catch(() => [])
  if (after?.state === 'complete') return false
  await api.downloads.erase({ id: item.id }).catch(() => {})
  const shown = await confirm(handoff)
  await closeEmptyTab([item.url, item.finalUrl])
  await showState(shown ? 'ok' : undefined)
  return true
}

/** A link that opens a tab only to download leaves that tab empty once FDm takes it. */
async function closeEmptyTab(urls: readonly (string | undefined)[]): Promise<void> {
  const recently = Date.now() - 30_000
  for (const tab of await api.tabs.query({})) {
    const shows = tab.pendingUrl ?? tab.url
    if (tab.id === undefined || shows === undefined || !urls.includes(shows)) continue
    if ((openedAt.get(tab.id) ?? 0) < recently) continue
    await api.tabs.remove(tab.id).catch(() => {})
  }
}

// In Chromium, answering later holds back the browser's own Save As dialog until FDm has
// decided, so the user is never asked twice. Firefox has no such event.
const determining = api.downloads.onDeterminingFilename
if (determining) {
  determining.addListener((item, suggest) => {
    void capture(item).then((taken) => taken || suggest())
    return true
  })
} else {
  api.downloads.onCreated.addListener((item) => void capture(item))
}

/** Sent whatever the settings say, and FDm is started if needed: the user asked for it. */
async function sendLink(
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<void> {
  const frameUrl = info.frameUrl ?? info.pageUrl ?? tab?.url
  if (info.mediaType === 'video' || info.mediaType === 'audio') {
    if (!frameUrl || !webUrl(frameUrl)) return
    const youtube = youtubeVideoUrl(frameUrl)
    const media = webUrl(info.srcUrl)
    const url = youtube ?? media?.href ?? frameUrl
    if (webUrl(url))
      await sendPlayer(
        { url, kind: youtube ? 'youtube' : media && !isManifest(media) ? 'file' : 'stream' },
        frameUrl,
        tab,
        tab?.title
      )
    return
  }
  const url = info.linkUrl
  if (!url) return
  const request: BridgeAddRequest =
    /^magnet:/i.test(url) || youtubeVideoUrl(url)
      ? { url }
      : {
          url,
          browser: await browserContext([url], tab && storeOf(tab), info.pageUrl),
          pageUrl: info.pageUrl
        }
  let sent = await send(request)
  if (sent === 'closed' && (await wake())) sent = await send(request)
  // No browser copy to cancel first.
  const shown = typeof sent !== 'string' && (await confirm(sent))
  await showState(shown ? 'ok' : undefined)
}

async function sendPlayer(
  source: PlayerSource,
  page: string,
  tab?: chrome.tabs.Tab,
  title?: string
): Promise<'opened' | 'closed' | 'update' | 'unavailable' | 'unconfirmed'> {
  const request: BridgeAddRequest = { url: source.url }
  if (source.kind !== 'youtube') {
    request.playerMedia = source.kind
    request.fileName =
      title
        ?.replace(/[\\/\p{Cc}]/gu, ' ')
        .trim()
        .slice(0, 160) || undefined
    const referer = new URL(page)
    referer.hash = ''
    const sameOrigin = new URL(source.url).origin === referer.origin
    request.pageUrl = sameOrigin ? referer.href : referer.origin + '/'
    request.browser = await browserContext(
      sameOrigin && source.kind === 'file' ? [source.url] : [],
      tab && storeOf(tab),
      request.pageUrl
    )
  }
  let sent = await send(request)
  if (sent === 'closed' && (await wake())) sent = await send(request)
  if (typeof sent === 'string') return sent === 'kept' ? 'unavailable' : sent
  return (await confirm(sent)) ? 'opened' : 'unconfirmed'
}

// Run on install and on every browser start: menus and alarms don't always survive a restart.
function setUp(): void {
  createMenu()
  void api.alarms.create(CHECK_ALARM, { periodInMinutes: 0.5 })
  void showState()
}

function createMenu(): void {
  void api.contextMenus.removeAll().then(() => {
    api.contextMenus.create({
      id: MENU_ID,
      title: 'Download with FDm',
      contexts: ['link', 'video', 'audio']
    })
  })
}

api.runtime.onInstalled.addListener(() => {
  setUp()
  // A browser update invalidates the old content script in tabs which are already open.
  // Reattach in accessible HTTP(S) tabs without reloading a playing video.
  void api.tabs
    .query({ url: ['http://*/*', 'https://*/*'] })
    .then((tabs) =>
      Promise.all(
        tabs
          .filter((tab) => tab.id !== undefined && !tab.discarded)
          .map((tab) =>
            api.scripting
              .executeScript({ target: { tabId: tab.id!, allFrames: true }, files: ['media.js'] })
              .catch(() => {})
          )
      )
    )
})
api.runtime.onStartup.addListener(setUp)
api.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === CHECK_ALARM) void showState()
})
api.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === MENU_ID) void sendLink(info, tab)
})
api.tabs.onCreated.addListener((tab) => {
  if (tab.id !== undefined) openedAt.set(tab.id, Date.now())
})
api.storage.onChanged.addListener(() => void showState())

api.runtime.onMessage.addListener((message, sender, respond) => {
  const tab = sender.tab
  if (message?.dismissPlayer && tab?.id !== undefined) {
    void api.tabs.sendMessage(tab.id, { playerDismissed: true }).catch(() => {})
    return
  }
  if (message?.playerSettings && tab?.id !== undefined) {
    void (async () => {
      const settings = await loadSettings()
      const hidden =
        sender.frameId !== 0 &&
        (await api.tabs
          .sendMessage(tab.id!, { isPlayerDismissed: true }, { frameId: 0 })
          .catch(() => false))
      return {
        enabled: settings.capture && !excluded(settings.sites, [tab.url, sender.url]),
        hidden
      }
    })().then(respond, () => respond({ enabled: false }))
    return true
  }
  if (message?.playerDownload && tab) {
    const { kind, url } = message.playerDownload
    const page = webUrl(sender.url)
    if (
      !page ||
      !webUrl(url) ||
      !['youtube', 'file', 'stream'].includes(kind) ||
      (kind === 'youtube' && youtubeVideoUrl(page.href) !== url)
    )
      return
    void (async () => {
      const settings = await loadSettings()
      if (!settings.capture || excluded(settings.sites, [page.href, tab.url, url]))
        return 'unavailable'
      return sendPlayer({ kind, url }, page.href, tab, message.title)
    })().then(respond, () => respond('unavailable'))
    return true
  }
  if (typeof message?.youtubeDownload === 'string') {
    const url = youtubeVideoUrl(sender.tab?.url ?? '')
    if (!url || url !== message.youtubeDownload || sender.frameId !== 0) return
    void (async () => {
      let handoff = await send({ url })
      if (handoff === 'closed' && (await wake())) handoff = await send({ url })
      return typeof handoff !== 'string' && (await confirm(handoff))
    })().then(respond, () => respond(false))
    return true
  }
  const { wakePlexo, checkPlexo } = message as { wakePlexo?: boolean; checkPlexo?: boolean }
  if (checkPlexo) void showState()
  if (wakePlexo) {
    void wake().then((woke) => {
      respond(woke)
      void showState(woke ? 'ok' : undefined)
    })
    return true
  }
})
