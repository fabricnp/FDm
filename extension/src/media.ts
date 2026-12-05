import { api } from './api'
import { webUrl, isManifest, type PlayerSource } from './mediaSource'
import { youtubeVideoUrl } from '../../src/shared/youtube'
import { extensionDirection, setExtensionLanguage, t } from './i18n'

const frame = globalThis as typeof globalThis & { fabricMediaInstalled?: boolean }
if (!frame.fabricMediaInstalled) {
  frame.fabricMediaInstalled = true
  installPlayerButtons()
}

function installPlayerButtons(): void {
  const holder = document.createElement('div')
  holder.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:auto'
  const marker = 'data-fabric-player-overlay'
  holder.setAttribute(marker, api.runtime.id)
  // Replace stale overlays left by an extension update, including within a player.
  for (const old of document.querySelectorAll('[' + marker + ']'))
    if (old.getAttribute(marker) === api.runtime.id) old.remove()
  const shadow = holder.attachShadow({ mode: 'open' })
  const style = document.createElement('style')
  style.textContent = `
  .overlay {
    display: flex;
    align-items: stretch;
    border: 1px solid #667483;
    border-radius: 8px;
    background: #17212c;
    box-shadow: 0 2px 8px #0006;
    color-scheme: dark;
  }
  button {
    box-sizing: border-box;
    min-height: 32px;
    min-width: 0;
    padding: 5px 10px;
    border: 0;
    border-radius: 7px 0 0 7px;
    background: transparent;
    color: #fff;
    font: 600 13px/1.3 system-ui;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  .dismiss {
    flex: 0 0 32px;
    padding: 0;
    border-left: 1px solid #667483;
    border-radius: 0 7px 7px 0;
    font-size: 18px;
  }
  button:hover { background: #2b4057; }
  :host([dir="rtl"]) .dismiss { border-left: 0; border-right: 1px solid #667483; }
  button:focus-visible { outline: 2px solid white; outline-offset: -3px }
  button:disabled { cursor: wait }
`
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-live', 'polite')
  let label = '↓ ' + t('Download with FDm')
  let buttonKey = 'Download with FDm'
  function showButton(key: string): void {
    buttonKey = key
    button.textContent = key === 'Download with FDm' ? label : t(key)
  }
  button.textContent = label
  const dismiss = document.createElement('button')
  dismiss.type = 'button'
  dismiss.className = 'dismiss'
  dismiss.textContent = '×'
  dismiss.title = 'Hide Download with FDm until refresh'
  dismiss.setAttribute('aria-label', dismiss.title)
  const overlay = document.createElement('div')
  overlay.className = 'overlay'
  overlay.append(button, dismiss)
  shadow.append(style, overlay)
  let source: PlayerSource | null = null
  let anchor: Element | null = null
  let preferred: HTMLMediaElement | null = null
  const players = new Set<HTMLMediaElement>()
  const encrypted = new WeakSet<HTMLMediaElement>()
  let enabled = false
  // Scoped to this document, including YouTube's in-page navigation. Reloading starts fresh.
  let dismissed = false
  let generation = 0
  let resetTimer = 0
  let needsRefresh = false

  function instagramPost(raw: string): string | null {
    const url = webUrl(raw)
    if (!url || !/^(www\.)?instagram\.com$/.test(url.hostname)) return null
    const match = /^\/(reels?|p)\/([\w-]+)\/?$/.exec(url.pathname)
    return match
      ? `https://www.instagram.com/${match[1] === 'p' ? 'p' : 'reel'}/${match[2]}/`
      : null
  }

  function postForPlayer(player: HTMLMediaElement): string | null {
    // A feed can contain preloaded neighbours. Only use links from this player's own card.
    for (
      let card = player.parentElement;
      card && card !== document.body;
      card = card.parentElement
    ) {
      if (card.matches('main, [role="main"]') || card.querySelectorAll('video').length > 1) break
      const posts = new Set<string>()
      for (const link of card.querySelectorAll<HTMLAnchorElement>('a[href]')) {
        const post = instagramPost(link.href)
        if (post) posts.add(post)
      }
      if (posts.size === 1) return [...posts][0]
      if (posts.size > 1 || card.matches('article, [role="article"]')) break
    }
    return instagramPost(location.href)
  }

  function sourceOf(player: HTMLMediaElement, resolveManifest = false): PlayerSource | null {
    if (player.mediaKeys || encrypted.has(player) || player.srcObject) return null
    const sources = [...player.querySelectorAll<HTMLSourceElement>('source[src]')]
    const child = player.currentSrc
      ? sources.find((s) => s.src === player.currentSrc)
      : (sources.find((s) => !s.type || player.canPlayType(s.type)) ?? sources[0])
    const raw = player.currentSrc || (player.getAttribute('src') && player.src) || child?.src
    if (player instanceof HTMLVideoElement && /^(www\.)?instagram\.com$/.test(location.hostname)) {
      const post = postForPlayer(player)
      if (post) return { url: post, kind: 'stream' }
      // A feed URL does not identify the visible recording.
      if (!webUrl(raw)) return null
    }
    if (!raw) return null
    const direct = webUrl(raw)
    if (direct)
      return {
        url: direct.href,
        kind: isManifest(direct) || /mpegurl|dash\+xml/i.test(child?.type ?? '') ? 'stream' : 'file'
      }
    if (!raw.startsWith('blob:')) return null
    // A MediaSource blob is local to the player. Prefer its unique manifest in a single-player
    // frame, otherwise let the desktop extractor resolve a supported embed from its own URL.
    if (players.size !== 1) return null
    if (!resolveManifest) return { url: location.href, kind: 'stream' }
    const manifests = new Set(
      performance
        .getEntriesByType('resource')
        .filter((entry) => entry.startTime >= navigationStart)
        .map((entry) => webUrl(entry.name))
        .filter((url) => url && isManifest(url))
        .map((url) => url!.href)
    )
    return { url: manifests.size === 1 ? [...manifests][0] : location.href, kind: 'stream' }
  }

  function selectPlayer(): {
    video: string | null
    target: Element | null
    next: PlayerSource | null
  } {
    if (location.href !== lastPage) {
      lastPage = location.href
      navigationStart = performance.now()
    }
    for (const player of players)
      if (!player.isConnected) {
        resize.unobserve(player)
        players.delete(player)
      }
    const video = youtubeVideoUrl(location.href)
    let target: Element | null = null
    let next: PlayerSource | null = null
    if (video) {
      target =
        document.querySelector('ytd-reel-video-renderer[is-active] #movie_player') ??
        document.querySelector('#movie_player, #player-container-id .html5-video-player')
      const media = target?.querySelector('video')
      if (media && (media.mediaKeys || encrypted.has(media))) target = null
      if (target) next = { url: video, kind: 'youtube' }
    } else {
      let bestPriority = -1
      let bestArea = 0
      for (const player of players) {
        if (
          !player?.isConnected ||
          (document.fullscreenElement && !document.fullscreenElement.contains(player))
        )
          continue
        const rect = player.getBoundingClientRect()
        if (
          rect.width < 32 ||
          rect.height < 16 ||
          rect.bottom <= 0 ||
          rect.top >= innerHeight ||
          rect.right <= 0 ||
          rect.left >= innerWidth ||
          !player.checkVisibility({ visibilityProperty: true, opacityProperty: true })
        )
          continue
        const area =
          (Math.min(innerWidth, rect.right) - Math.max(0, rect.left)) *
          (Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top))
        const priority = player === preferred ? 2 : player.paused ? 0 : 1
        if (priority > bestPriority || (priority === bestPriority && area > bestArea)) {
          target = player
          bestPriority = priority
          bestArea = area
        }
      }
      if (target instanceof HTMLMediaElement) next = sourceOf(target)
    }
    return { video, target, next }
  }

  function update(): void {
    if (!api.runtime?.id) {
      hide()
      return
    }
    if (dismissed || !enabled) {
      holder.remove()
      return
    }
    const { video, target, next } = selectPlayer()
    if (source?.url !== next?.url || source?.kind !== next?.kind || target !== anchor) {
      generation++
      clearTimeout(resetTimer)
      showButton('Download with FDm')
      button.disabled = false
    }
    anchor = target
    source = next
    if (!target || !source) {
      holder.remove()
      return
    }
    const rect = target.getBoundingClientRect()
    const inset = video ? 12 : 6
    const width = video ? rect.width : Math.min(rect.right, innerWidth) - Math.max(rect.left, 0)
    if (width < 80) {
      holder.remove()
      return
    }
    const parent = video ? target : (document.fullscreenElement ?? document.documentElement)
    if (holder.parentElement !== parent) {
      // Versions 1.1.0 and 1.1.1 left an unmarked host in a playing tab on update.
      // Keep it attached but hidden so its old observer cannot put it back over this one.
      for (const child of parent.children)
        if (
          child instanceof HTMLDivElement &&
          child.style.zIndex === holder.style.zIndex &&
          !child.hasAttribute(marker) &&
          child.shadowRoot?.querySelector('button.dismiss')?.getAttribute('aria-label') ===
            dismiss.title
        )
          child.style.setProperty('display', 'none', 'important')
      parent.append(holder)
    }
    holder.style.position = video ? 'absolute' : 'fixed'
    holder.style.maxWidth = width - 2 * inset + 'px'
    holder.style.top = video
      ? '12px'
      : Math.max(
          0,
          target instanceof HTMLAudioElement && rect.top >= holder.offsetHeight
            ? rect.top - holder.offsetHeight
            : rect.top + 4
        ) + 'px'
    holder.style.left = video ? '12px' : Math.max(0, rect.left) + inset + 'px'
  }

  async function downloadFrom(
    target: Element | null,
    selected: PlayerSource | null
  ): Promise<'opened' | 'closed' | 'update' | 'unavailable' | 'unconfirmed'> {
    // A manifest can arrive after the button appears.
    if (target instanceof HTMLMediaElement) selected = sourceOf(target, true)
    if (!selected) return 'unavailable'
    return api.runtime.sendMessage({
      playerDownload: selected,
      title: target?.getAttribute('title') || document.title
    })
  }

  button.addEventListener('click', async (event) => {
    event.stopPropagation()
    if (!event.isTrusted || button.disabled || !source) return
    if (needsRefresh) {
      location.reload()
      return
    }
    const current = generation
    button.disabled = true
    showButton('Opening FDm…')
    try {
      const shown = await downloadFrom(anchor, source)
      if (current === generation)
        showButton(
          shown === 'opened'
            ? 'Opened in FDm'
            : shown === 'unavailable'
              ? 'Media unavailable in FDm'
              : shown === 'update'
                ? 'Update the FDm desktop app'
                : shown === 'unconfirmed'
                  ? 'Check the FDm window for your download'
                  : 'Couldn’t connect to FDm · try again'
        )
    } catch {
      if (current === generation) {
        needsRefresh = !api.runtime?.id
        showButton(needsRefresh ? 'Refresh tab to reconnect' : 'Connection interrupted · try again')
      }
    } finally {
      if (needsRefresh) button.disabled = false
      else if (current === generation)
        resetTimer = window.setTimeout(
          () => {
            button.disabled = false
            showButton('Download with FDm')
          },
          buttonKey === 'Opened in FDm' ? 12_000 : 3_000
        )
    }
  })

  function hide(): void {
    dismissed = true
    generation++
    clearTimeout(resetTimer)
    observer.disconnect()
    resize.disconnect()
    players.clear()
    holder.remove()
  }
  dismiss.addEventListener('click', (event) => {
    event.stopPropagation()
    if (!event.isTrusted) return
    hide()
    if (event.detail === 0 && anchor instanceof HTMLElement) anchor.focus({ preventScroll: true })
    void api.runtime.sendMessage({ dismissPlayer: true }).catch(() => {})
  })
  // Let the button handle keyboard activation without triggering YouTube's player shortcuts.
  for (const type of ['keydown', 'keyup'] as const) {
    dismiss.addEventListener(type, (event) => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation()
    })
  }

  async function applySettings(): Promise<void> {
    const settings = await api.runtime.sendMessage({ playerSettings: true }).catch(() => null)
    const language = setExtensionLanguage(settings?.language)
    holder.lang = language === 'zh' ? 'zh-CN' : language
    holder.dir = extensionDirection()
    label = '↓ ' + t('Download with FDm')
    dismiss.title = t('Hide Download with FDm until refresh')
    dismiss.setAttribute('aria-label', dismiss.title)
    showButton(buttonKey)
    enabled = settings?.enabled === true
    if (settings?.hidden) hide()
    if (!dismissed) {
      if (enabled) {
        scan(document.documentElement)
        observer.observe(document.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['src', 'controls', 'hidden', 'is-active']
        })
      } else {
        observer.disconnect()
        resize.disconnect()
        players.clear()
        preferred = null
      }
    }
    update()
  }

  let lastPage = location.href
  let navigationStart = 0
  let queued = false
  function schedule(): void {
    if (!queued && !dismissed && enabled) {
      queued = true
      requestAnimationFrame(() => {
        queued = false
        update()
      })
    }
  }
  const resize = new ResizeObserver(schedule)
  function track(media: HTMLMediaElement): void {
    if (!players.has(media)) {
      players.add(media)
      resize.observe(media)
    }
  }
  function scan(node: Element): void {
    if (node instanceof HTMLMediaElement) track(node)
    else node.querySelectorAll<HTMLMediaElement>('video,audio').forEach(track)
  }
  const observer = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes)
        if (node instanceof Element && node !== holder) scan(node)
    if (players.size || anchor || youtubeVideoUrl(location.href)) schedule()
  })
  for (const name of [
    'play',
    'loadedmetadata',
    'loadeddata',
    'emptied',
    'encrypted',
    'pointerover',
    'focusin'
  ]) {
    document.addEventListener(
      name,
      (event) => {
        const media = event
          .composedPath()
          .find((node): node is HTMLMediaElement => node instanceof HTMLMediaElement)
        if (!media) return
        if (name === 'encrypted') encrypted.add(media)
        if (dismissed || !enabled) return
        track(media)
        if (name === 'play' || name === 'focusin' || name === 'pointerover') preferred = media
        schedule()
      },
      true
    )
  }
  window.addEventListener('scroll', schedule, { capture: true, passive: true })
  window.addEventListener('resize', schedule)
  document.addEventListener('fullscreenchange', schedule)
  document.addEventListener('yt-navigate-finish', update)
  api.runtime.onMessage.addListener((message, _sender, respond) => {
    if (message?.downloadVisibleMedia) {
      if (!enabled) {
        respond('disabled')
        return
      }
      // The toolbar still works after × has hidden the overlay for this visit.
      if (dismissed)
        document.querySelectorAll<HTMLMediaElement>('video,audio').forEach((p) => players.add(p))
      const { target, next } = selectPlayer()
      void downloadFrom(target, next).then(respond, () => respond('unavailable'))
      return true
    }
    if (message?.isPlayerDismissed) respond(dismissed)
    if (message?.playerDismissed) hide()
  })
  api.storage.onChanged.addListener(() => void applySettings())
  void applySettings()
}
