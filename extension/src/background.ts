import { youtubeVideoUrl } from '../../src/shared/youtube'
import { api } from './api'
import { isManifest, webUrl, type PlayerSource } from './mediaSource'
import type { BridgeAddRequest } from '../../src/shared/browserBridge'
import {
  browserContext,
  confirm,
  reach,
  sendWhenAvailable,
  storeOf,
  wake,
  type Reach
} from './plexo'
import { excluded, loadSettings } from './settings'
import { setExtensionLanguage, t } from './i18n'

const MENU_ID = 'download-with-plexo'
// FDm can't tell the extension it has quit, so the toolbar icon checks on a timer.
const CHECK_ALARM = 'check-plexo'

const openedAt = new Map<number, number>()

async function showState(reached?: Reach): Promise<void> {
  const { capture, language } = await loadSettings()
  setExtensionLanguage(language)
  reached ??= await reach()
  const title = !capture
    ? `FDm: ${t('Off')}`
    : reached === 'closed'
      ? t('Open FDm, then return to your download.')
      : reached === 'update'
        ? `${t('Update')} FDm`
        : 'FDm'
  // The manifest owns the toolbar icon. Chromium can fail to resolve a switched action icon
  // during an unpacked-extension reload, leaving a spurious error even when the file exists.
  // The title gives the same state without making that fragile request.
  await api.action.setTitle({ title })
}

/** True when FDm took the download; otherwise the browser keeps it. */
async function capture(item: chrome.downloads.DownloadItem): Promise<boolean> {
  const settings = await loadSettings()
  const url = item.finalUrl || item.url
  // blob: and data: downloads exist only inside the browser.
  if (!settings.capture || item.state !== 'in_progress' || item.paused || !/^https?:/i.test(url))
    return false
  if (excluded(settings.sites, [item.url, item.finalUrl, item.referrer])) return false
  const minBytes = settings.skipSmall ? settings.minMegabytes * 1024 * 1024 : undefined
  if (minBytes !== undefined && item.totalBytes > 0 && item.totalBytes < minBytes) return false

  // Keep the browser transfer pending while FDm starts and checks the file.
  const paused = await api.downloads.pause(item.id).then(
    () => true,
    () => false
  )
  try {
    const request: BridgeAddRequest = {
      url,
      browser: await browserContext([item.url, item.finalUrl], storeOf(item), item.referrer),
      pageUrl: item.referrer || undefined,
      minBytes,
      // Chrome and Firefox both give a path here.
      fileName: item.filename.split(/[\\/]/).pop() || undefined
    }
    const handoff = await sendWhenAvailable(request)
    if (typeof handoff === 'string') {
      if (handoff === 'closed' || handoff === 'update') await showState(handoff)
      return false
    }
    const [before] = await api.downloads.search({ id: item.id }).catch(() => [])
    if (before?.state !== 'in_progress') return false
    const canceled = await api.downloads.cancel(item.id).then(
      () => true,
      () => false
    )
    if (!canceled) return false
    const [after] = await api.downloads.search({ id: item.id }).catch(() => [])
    if (after?.state !== 'interrupted') return false
    const shown = await confirm(handoff)
    if (shown) {
      await api.downloads.erase({ id: item.id }).catch(() => {})
      await closeEmptyTab([item.url, item.finalUrl]).catch(() => {})
    }
    await showState(shown ? 'ok' : undefined)
    return true
  } finally {
    if (paused) {
      const [current] = await api.downloads.search({ id: item.id }).catch(() => [])
      if (current?.state === 'in_progress' && current.paused)
        await api.downloads.resume(item.id).catch(() => {})
    }
  }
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
    void capture(item).then(
      (taken) => taken || suggest(),
      () => suggest()
    )
    return true
  })
} else {
  api.downloads.onCreated.addListener((item) => void capture(item).catch(() => {}))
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
  const sent = await sendWhenAvailable(request)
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
  const sent = await sendWhenAvailable(request)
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
  void loadSettings().then(async ({ language }) => {
    setExtensionLanguage(language)
    await api.contextMenus.removeAll()
    api.contextMenus.create({
      id: MENU_ID,
      title: t('Download with FDm'),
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
api.storage.onChanged.addListener((changes) => {
  void showState()
  if (changes.language) createMenu()
})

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
        language: settings.language,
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
      const handoff = await sendWhenAvailable({ url })
      return typeof handoff !== 'string' && (await confirm(handoff))
    })().then(respond, () => respond(false))
    return true
  }
  const { wakePlexo, checkPlexo } = message as { wakePlexo?: boolean; checkPlexo?: boolean }
  if (checkPlexo) void showState()
  if (wakePlexo) {
    void wake().then((status) => {
      respond(status === 'ok')
      void showState(status)
    })
    return true
  }
})
