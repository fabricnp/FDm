import type { StartHttpDownloadRequest, YoutubeFormat } from './types'

export function youtubeSelection(request: StartHttpDownloadRequest): YoutubeFormat | undefined {
  const choice =
    request.youtubeFormat ??
    (request.youtubeHeight !== undefined
      ? { format: 'mkv' as const, height: request.youtubeHeight }
      : undefined)
  if (choice === undefined) return undefined
  if (choice?.format === 'mp3' || choice?.format === 'm4a' || choice?.format === 'opus')
    return choice
  if (
    (choice?.format === 'mp4' || choice?.format === 'mkv') &&
    Number.isSafeInteger(choice.height) &&
    choice.height > 0 &&
    (choice.fps == null || (Number.isFinite(choice.fps) && choice.fps > 0))
  )
    return choice
  throw new Error('Choose an available YouTube format before starting.')
}

/** Keep titles such as "Track no. 2" intact when changing the output container. */
export function youtubeFileName(name: string, format: YoutubeFormat['format']): string {
  return name.replace(/\.(?:mp4|mkv|mp3|m4a|opus)$/i, '') + '.' + format
}

/** Reduce a video page to one public video. Playlists, timestamps and tracking parameters stay in Chrome. */
export function youtubeVideoUrl(raw: string): string | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port)
    return null
  const host = url.hostname.toLowerCase()
  const id =
    host === 'youtu.be'
      ? /^\/([^/]+)\/?$/.exec(url.pathname)?.[1]
      : ['www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(host)
        ? /^\/embed\/([^/]+)\/?$/.exec(url.pathname)?.[1]
        : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)
          ? url.pathname === '/watch'
            ? url.searchParams.get('v')
            : /^\/(?:shorts|live|embed)\/([^/]+)\/?$/.exec(url.pathname)?.[1]
          : null
  return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : null
}
