import { createHash, randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { chmod, copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'
import { gunzipSync } from 'node:zlib'
import { Arch } from 'builder-util'

const ytRelease = 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.11.23/'
const ffRelease = 'https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/'
const ffBuildsRelease =
  'https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/autobuild-2026-10-31-12-59/'
const run = promisify(execFile)
const ytAssets = {
  'win-x64': ['yt-dlp.exe', '622ed48023cac1daa52a3bf3a6ac38f03514de214b5f0fa069389fd0f6d17e5c'],
  'win-arm64': [
    'yt-dlp_arm64.exe',
    '9bb324203d02970b70dab6c9f6a48bd5ff185db7859d562cdacd1dc655ccb72a'
  ],
  'linux-x64': ['yt-dlp_linux', '249ddb058234276bc449b9cd9492aad9f133bda5923c61a9e39983ae114ef17d'],
  'linux-arm64': [
    'yt-dlp_linux_aarch64',
    'fb847a2e4a9ddc8cf5fcfb4bb7f42ba8969ecf72068def0278074f9d300bd13c'
  ],
  mac: ['yt-dlp_macos', '57654854886d0398a798895aadf5173e2749fbb5e249b9f3728022ab376e11fb']
}
const ffHashes = {
  'win32-x64': '8883a3dffbd0a16cf4ef95206ea05283f78908dbfb118f73c83f4951dcc06d77',
  'win32-arm64': '40029da82e02abf0d12491e23666e710b7a8943d13501594cf38e6135b95efba',
  'darwin-arm64': '8923876afa8db5585022d7860ec7e589af192f441c56793971276d450ed3bbfa',
  'darwin-x64': '929b375c1182d956c51f7ac25e0b2b0411fb01f6f407aa15c9758efeb4242106',
  'linux-arm64': 'a08c0ee6e1c4e02139344b303002dcc7c37cf125d639f1fbd15dabee40fcb525',
  'linux-x64': '41e9c565594c390622cf968d82fa4135d9e9a11d06c1515644288cbc844e3380'
}

async function fetchBytes(url) {
  const signal = AbortSignal.timeout(180000)
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { signal })
    if (response.ok) return Buffer.from(await response.arrayBuffer())
    await response.body?.cancel()
    if (response.status < 500 || attempt >= 3) {
      throw new Error(`Could not fetch ${url} (HTTP ${response.status})`)
    }
    await delay(1000 * 2 ** attempt, undefined, { signal })
  }
}

async function prepare(platform, arch) {
  const os = { win32: 'win', darwin: 'mac', linux: 'linux' }[platform]
  const key = `${os}-${arch}`
  const dir = resolve('.media-tools', key)
  const cache = resolve('.media-tools/cache')
  await mkdir(dir, { recursive: true })
  await mkdir(cache, { recursive: true })
  const ext = os === 'win' ? '.exe' : ''
  const [yt, digest] = ytAssets[os === 'mac' ? os : key]
  const ff = `${platform}-${arch}`
  const archiveTarget = {
    'linux-x64': 'linux64',
    'linux-arm64': 'linuxarm64',
    'win32-arm64': 'winarm64'
  }[ff]
  async function getVerified(url, hash) {
    const cached = join(cache, hash)
    let bytes = await readFile(cached).catch(() => null)
    const valid = (data) => data && createHash('sha256').update(data).digest('hex') === hash
    if (!valid(bytes)) {
      bytes = await fetchBytes(url)
      if (!valid(bytes)) throw new Error(`Checksum mismatch for ${url}`)
      const temp = cached + randomUUID()
      await writeFile(temp, bytes)
      await rename(temp, cached)
    }
    return { bytes, cached }
  }
  async function install(url, hash, file, compressed = false) {
    const { bytes } = await getVerified(url, hash)
    const path = join(dir, file)
    await writeFile(path, compressed ? gunzipSync(bytes) : bytes)
    await chmod(path, 0o755)
  }
  async function installArchivedFFmpeg(target) {
    const base = `ffmpeg-n8.1.3-27-g8dca1586f4-${target}-gpl-8.1`
    const zip = platform === 'win32'
    const name = 'ffmpeg' + ext
    const url = ffBuildsRelease + base + (zip ? '.zip' : '.tar.xz')
    const { cached } = await getVerified(url, ffHashes[ff])
    const staging = await mkdtemp(join(cache, 'ffmpeg-'))
    try {
      const members = [base + '/bin/' + name, base + '/LICENSE.txt']
      if (zip && process.platform !== 'win32')
        await run('unzip', ['-q', cached, ...members, '-d', staging])
      else {
        // Git for Windows may put GNU tar first; it interprets a drive letter as a remote host.
        const tar =
          process.platform === 'win32'
            ? join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe')
            : 'tar'
        await run(tar, ['-xf', cached, '-C', staging, ...members], { windowsHide: true })
      }
      await copyFile(join(staging, base, 'bin', name), join(dir, name))
      await chmod(join(dir, name), 0o755)
      await copyFile(join(staging, base, 'LICENSE.txt'), join(dir, 'FFmpeg-LICENSE.txt'))
      await writeFile(
        join(dir, 'FFmpeg-README.txt'),
        `FFmpeg 8.1.3 GPL build for ${target}\nBinary distribution: ${url}\nBuild sources: https://github.com/FFmpeg-Builds/FFmpeg-Builds\n`
      )
    } finally {
      await rm(staging, { recursive: true, force: true })
    }
  }
  await Promise.all([
    install(ytRelease + yt, digest, 'yt-dlp' + ext),
    archiveTarget
      ? installArchivedFFmpeg(archiveTarget)
      : install(ffRelease + `ffmpeg-${ff}.gz`, ffHashes[ff], 'ffmpeg' + ext, true),
    ...[
      ...(archiveTarget
        ? []
        : [
            ['FFmpeg-LICENSE.txt', ffRelease + ff + '.LICENSE'],
            ['FFmpeg-README.txt', ffRelease + ff + '.README']
          ]),
      ...['LICENSE', 'THIRD_PARTY_LICENSES.txt'].map((name) => [
        'yt-dlp-' + name,
        'https://raw.githubusercontent.com/yt-dlp/yt-dlp/2026.11.23/' + name
      ])
    ].map(async ([name, url]) => {
      const path = join(dir, name)
      if (!(await readFile(path).catch(() => null))) await writeFile(path, await fetchBytes(url))
    })
  ])
}

export default async function beforePack(context) {
  await prepare(context.electronPlatformName, Arch[context.arch])
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await prepare(process.platform, process.arch)
}
