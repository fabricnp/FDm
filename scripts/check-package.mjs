import { listPackage } from '@electron/asar'
import { Arch } from 'builder-util'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { access, constants, mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Check the actual archive, including entries marked as unpacked. A cross-platform build must
// never ship the host's unused WebRTC native binary (rc.12 shipped a macOS binary on Windows).
export default async function checkPackage(context) {
  const resources = context.packager.getResourcesDir(context.appOutDir)
  const unused = listPackage(join(resources, 'app.asar')).filter((entry) =>
    /\/node_modules\/(node-datachannel|webrtc-polyfill)(\/|$)/.test(entry)
  )
  if (unused.length) {
    throw new Error(`Unused WebRTC dependencies in packaged app: ${unused.join(', ')}`)
  }
  const extension = join(resources, 'chrome-extension')
  const manifest = JSON.parse(await readFile(join(extension, 'manifest.json'), 'utf8'))
  const scripts = [
    manifest.background.service_worker,
    ...manifest.content_scripts.flatMap((s) => s.js)
  ]
  for (const script of scripts) await access(join(extension, script))

  const platform = context.electronPlatformName
  if (platform === 'win32') {
    const folder = join(resources, 'browser-host')
    await mkdir(folder, { recursive: true })
    const compiler =
      process.env.FDM_WINDOWS_CSC ||
      join(
        process.env.SystemRoot || 'C:\\Windows',
        'Microsoft.NET',
        'Framework',
        'v4.0.30319',
        'csc.exe'
      )
    execFileSync(
      compiler,
      [
        '/nologo',
        '/platform:anycpu',
        '/optimize+',
        '/r:System.Web.Extensions.dll',
        '/out:' + join(folder, 'fdm-browser-host.exe'),
        join(context.packager.projectDir, 'build', 'browser-host.cs')
      ],
      { stdio: 'inherit', windowsHide: true }
    )
  }
  const arch = Arch[context.arch]
  const os = { darwin: 'mac', win32: 'win', linux: 'linux' }[platform]
  for (const helper of ['yt-dlp', 'ffmpeg']) {
    const name = platform === 'win32' ? helper + '.exe' : helper
    const bundled = join(resources, 'media-tools', name)
    const prepared = join(context.packager.projectDir, '.media-tools', `${os}-${arch}`, name)
    if ((await digest(bundled)) !== (await digest(prepared)))
      throw new Error(`Incorrect ${helper} in ${os}-${arch} package`)
    if (platform !== 'win32' && process.platform !== 'win32') {
      await access(bundled, constants.X_OK)
    }
    if (platform === process.platform && arch === process.arch) {
      const options = { windowsHide: true, timeout: 30_000 }
      if (helper === 'yt-dlp') execFileSync(bundled, ['--version'], options)
      else {
        // The old Linux binary started successfully but crashed reading MPEG-TS from HLS.
        const transport = execFileSync(
          bundled,
          [
            '-v',
            'error',
            '-f',
            'lavfi',
            '-i',
            'sine=duration=0.3',
            '-c:a',
            'mp2',
            '-f',
            'mpegts',
            'pipe:1'
          ],
          options
        )
        execFileSync(
          bundled,
          [
            '-v',
            'error',
            '-i',
            'pipe:0',
            '-map',
            '0:a:0',
            '-c',
            'copy',
            '-f',
            'matroska',
            'pipe:1'
          ],
          { ...options, input: transport }
        )
      }
    }
  }
}

async function digest(file) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(file)) hash.update(chunk)
  return hash.digest('hex')
}
