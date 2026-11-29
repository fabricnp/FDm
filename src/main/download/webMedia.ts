import { execFile, spawn } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'
import type { ProxyConfig } from '../../shared/types'
import type { ChunkDownloadOptions } from './chunkDownloader'
import { mediaEnvironment, mediaTool } from './mediaTools'

const run = promisify(execFile)
interface MediaTrack {
  url: string
  protocol: string
  ext: string
  vcodec?: string
  acodec?: string
  has_drm?: boolean
  fragments?: { url?: string; path?: string }[]
  fragment_base_url?: string
  http_headers?: Record<string, string>
}
interface ExtractedMedia extends MediaTrack {
  _type?: string
  is_live?: boolean
  requested_formats?: MediaTrack[]
}

export async function downloadWebMedia(
  options: ChunkDownloadOptions,
  output: string,
  workDir: string,
  address?: string,
  proxy?: ProxyConfig
): Promise<number> {
  const { signal } = options
  const yt = mediaTool('yt-dlp')
  const env = mediaEnvironment(proxy)
  const args = [
    '--ignore-config',
    '--no-plugin-dirs',
    '--no-playlist',
    '--playlist-end',
    '1',
    '--no-cache-dir',
    '--no-warnings',
    '--socket-timeout',
    '20',
    ...(address ? ['--source-address', address] : []),
    ...(options.browser?.referer ? ['--referer', options.browser.referer] : []),
    ...(options.browser?.userAgent ? ['--user-agent', options.browser.userAgent] : [])
  ]
  const result = await run(
    yt,
    [...args, '--dump-single-json', '-f', 'bv*+ba/b/ba/bv', '--', options.url],
    { env, signal, windowsHide: true, timeout: 75000, maxBuffer: 32 * 1024 * 1024 }
  ).catch((error) => {
    if (signal.aborted) throw signal.reason
    throw new Error('This player did not provide a downloadable recording.', { cause: error })
  })
  const info: ExtractedMedia = JSON.parse(result.stdout)
  if (info.is_live || info._type === 'playlist' || info.has_drm)
    throw new Error('This player requires a finished, unprotected recording.')
  const tracks = info.requested_formats ?? [info]
  if (
    !tracks.length ||
    tracks.length > 2 ||
    tracks.some(
      (t) =>
        t.has_drm ||
        !/^https?:\/\//i.test(t.url) ||
        !['http', 'https', 'm3u8_native', 'http_dash_segments'].includes(t.protocol)
    )
  )
    throw new Error('This player did not offer a supported downloadable stream.')
  await mkdir(workDir, { recursive: true })
  const staging = await mkdtemp(join(workDir, 'media-'))
  const paths = tracks.map((_, i) => join(staging, `track-${i}.media`))
  let received = 0
  try {
    for (const [i, track] of tracks.entries()) {
      signal.throwIfAborted()
      const child = spawn(
        yt,
        [
          ...args,
          '--no-progress',
          '--abort-on-unavailable-fragments',
          '--downloader',
          'native',
          '--fixup',
          'never',
          '-o',
          '-',
          '--load-info-json',
          '-'
        ],
        { env, cwd: staging, signal, windowsHide: true }
      )
      const ended = new Promise<void>((resolve, reject) => {
        let failure: Error | undefined
        child.once('error', (error) => {
          failure = error
        })
        child.once('close', (code) => {
          if (failure || code !== 0)
            reject(failure ?? new Error('The site interrupted the media download.'))
          else resolve()
        })
      })
      // Use one selected format, with freshly resolved URLs passed through stdin.
      const entry = {
        url: track.url,
        protocol: track.protocol,
        ext: track.ext,
        vcodec: track.vcodec,
        acodec: track.acodec,
        fragments: track.fragments,
        fragment_base_url: track.fragment_base_url,
        http_headers: track.http_headers,
        format_id: 'selected'
      }
      child.stderr.resume()
      child.stdin.on('error', () => {}) // An early helper exit is reported by ended.
      child.stdin.end(
        JSON.stringify({
          id: 'media',
          title: 'Media',
          extractor: 'generic',
          extractor_key: 'Generic',
          webpage_url: options.url,
          formats: [entry]
        })
      )
      const writing = pipeline(
        child.stdout,
        async function* (stream) {
          for await (const bytes of stream) {
            received += bytes.length
            options.onNetworkProgress(received)
            const wait = options.throttle?.(bytes.length)
            if (wait) await delay(wait, undefined, { signal })
            yield bytes
            options.onProgress(received)
          }
        },
        createWriteStream(paths[i]),
        { signal }
      )
      try {
        await Promise.all([ended, writing])
      } finally {
        child.kill()
        await Promise.allSettled([ended, writing])
      }
    }
    const maps =
      tracks.length === 1
        ? ['-map', '0:v:0?', '-map', '0:a:0?']
        : ['-map', '0:v:0', '-map', '1:a:0']
    await run(
      mediaTool('ffmpeg'),
      [
        '-nostdin',
        '-v',
        'error',
        '-y',
        ...paths.flatMap((p) => ['-protocol_whitelist', 'file,pipe', '-i', p]),
        ...maps,
        '-c',
        'copy',
        '-f',
        'matroska',
        output
      ],
      { signal, windowsHide: true, maxBuffer: 1024 * 1024 }
    )
    return (await stat(output)).size
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}
