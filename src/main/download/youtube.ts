import { execFile } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { mkdir, open, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { youtubeVideoUrl } from '../../shared/youtube'
import type { ProxyConfig, YoutubeFormat, YoutubeProbeResult } from '../../shared/types'
import { downloadChunk, type ChunkDownloadOptions } from './chunkDownloader'
import { youtubeOutput, youtubeTracks, type YoutubeTrack } from './youtubeFormats'
import { mediaTool as tool, runMediaProbe } from './mediaTools'

const run = promisify(execFile)
// A format probe contains only public metadata — no signed media URLs — and downloadYoutube
// resolves fresh signed URLs when the user starts the transfer. Re-opening a just-checked video
// therefore does not need to make the user wait for yt-dlp a second time.
const probeCache = new Map<string, { expiresAt: number; result: YoutubeProbeResult }>()
const PROBE_CACHE_MS = 5 * 60 * 1000

interface Video {
  title: string
  is_live?: boolean
  formats?: YoutubeTrack[]
}

// yt-dlp orders the formats from least to most preferred. Keep signed CDN links in memory only.
async function metadata(
  url: string,
  signal?: AbortSignal,
  sourceAddress?: string,
  proxy?: ProxyConfig
): Promise<Video> {
  const canonical = youtubeVideoUrl(url)
  if (!canonical) throw new Error('Enter a YouTube video URL.')
  try {
    const stdout = await runMediaProbe(
      [
        '--ignore-config',
        '--no-plugin-dirs',
        '--no-playlist',
        '--no-warnings',
        '--socket-timeout',
        '15',
        '--js-runtimes',
        `node:${process.execPath}`,
        '--dump-single-json',
        ...(sourceAddress ? ['--source-address', sourceAddress] : []),
        '--',
        canonical
      ],
      { signal, proxy, maxBuffer: 24 * 1024 * 1024 }
    )
    const video: Video = JSON.parse(stdout)
    if (video.is_live) throw new Error('Live broadcasts can be downloaded after they end.')
    return video
  } catch (error) {
    if (signal?.aborted) throw signal.reason
    const failure = error as { code?: string; stderr?: string; killed?: boolean }
    if (failure.code === 'ENOENT')
      throw new Error(
        'The YouTube helper is missing. Run npm run prepare:integration or reinstall FDm.'
      )
    if (failure.killed) throw new Error('YouTube took too long to respond. Try again.')
    if (failure.stderr !== undefined) {
      const message = failure.stderr.split(/\r?\n/).findLast((line) => line.startsWith('ERROR:'))
      throw new Error(
        message?.replace(/^ERROR:\s*(?:\[youtube\]\s*[^:]+:\s*)?/, '') ||
          'YouTube could not provide this video.'
      )
    }
    throw error
  }
}

export async function probeYoutube(url: string): Promise<YoutubeProbeResult> {
  const canonical = youtubeVideoUrl(url)
  if (!canonical) throw new Error('Enter a YouTube video URL.')
  const cached = probeCache.get(canonical)
  if (cached && cached.expiresAt > Date.now())
    return { ...cached.result, requestedUrl: url, finalUrl: url }

  const video = await metadata(canonical)
  const qualities = youtubeTracks(video.formats ?? [])
    .videos.map((v) => v.quality)
    .sort((a, b) => b.height - a.height || (b.fps ?? 0) - (a.fps ?? 0))
  const result: YoutubeProbeResult = {
    kind: 'youtube',
    requestedUrl: url,
    finalUrl: url,
    supportsRanges: false,
    totalBytes: null,
    suggestedFileName: `${video.title}.${qualities.length ? 'mp4' : 'mp3'}`,
    contentType: qualities.length ? 'video/mp4' : 'audio/mpeg',
    etag: null,
    lastModified: null,
    qualities
  }
  probeCache.set(canonical, { expiresAt: Date.now() + PROBE_CACHE_MS, result })
  return result
}

/** Resolve again when the queue actually starts, on the chosen interface. The media server
 * signs links for a limited time. Fetch each track with the regular bound, metered HTTP engine. */
export async function downloadYoutube(
  options: ChunkDownloadOptions,
  choice: YoutubeFormat,
  output: string,
  workDir: string,
  sourceAddress?: string,
  proxy?: ProxyConfig
): Promise<number> {
  const { signal } = options
  const video = await metadata(options.url, signal, sourceAddress, proxy)
  const { tracks, args } = youtubeOutput(video.formats ?? [], choice)
  await mkdir(workDir, { recursive: true })
  const paths = tracks.map((_, i) => join(workDir, `track-${i}.media`))
  let received = 0
  try {
    for (const [i, track] of tracks.entries()) {
      signal.throwIfAborted()
      const length = track.filesize ?? Number(new URL(track.url).searchParams.get('clen'))
      const size = Number.isSafeInteger(length) && length > 0 ? length : null
      // YouTube can throttle or truncate large responses. Its ranged media requests are small.
      const step = 8 * 1024 * 1024
      await (await open(paths[i], 'w')).close()
      for (let start = 0; size === null || start < size; start += step) {
        let bytes = 0
        await downloadChunk({
          ...options,
          url: track.url,
          rangeStart: start,
          rangeEnd: size === null ? null : Math.min(start + step, size) - 1,
          wholeFile: size === null,
          wanted: undefined,
          acceptedVersions: [],
          browser: {
            cookies: [],
            userAgent: track.http_headers?.['User-Agent'],
            referer: track.http_headers?.Referer
          },
          createDestination: () => createWriteStream(paths[i], { flags: 'r+', start }),
          onNetworkProgress: (n) => options.onNetworkProgress(received + n),
          onProgress: (n) => {
            bytes = n
            options.onProgress(received + n)
          }
        })
        received += bytes
        if (size === null) break
      }
    }
    signal.throwIfAborted()
    // Local files only. Re-using an owned staging file also truncates an interrupted prior mux.
    await run(
      tool('ffmpeg'),
      [
        '-nostdin',
        '-v',
        'error',
        '-y',
        ...paths.flatMap((p) => ['-protocol_whitelist', 'file,pipe', '-i', p]),
        ...args,
        output
      ],
      { signal, windowsHide: true, maxBuffer: 1024 * 1024 }
    ).catch((error) => {
      if (signal.aborted) throw signal.reason
      throw new Error(`FDm could not create the ${choice.format.toUpperCase()} file.`, {
        cause: error
      })
    })
    return (await stat(output)).size
  } finally {
    await Promise.all(paths.map((p) => rm(p, { force: true })))
  }
}
