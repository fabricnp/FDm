export interface PlayerSource {
  url: string
  kind: 'youtube' | 'file' | 'stream'
}

export function webUrl(raw: unknown): URL | null {
  if (typeof raw !== 'string') return null
  try {
    const url = new URL(raw)
    return /^https?:$/.test(url.protocol) && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

export function isManifest(url: URL): boolean {
  return /\.(m3u8|mpd)$/i.test(url.pathname)
}
