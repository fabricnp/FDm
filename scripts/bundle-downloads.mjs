import { createWriteStream } from 'node:fs'
import { mkdtemp, readFile, readdir, rename, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import yazl from 'yazl'
import downloads from '../docs/downloads.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const platform =
  process.argv[2] ?? { win32: 'win', darwin: 'mac', linux: 'linux' }[process.platform]
const bundles = downloads.PlexoDownloads.bundles(version).filter(
  (b) => platform === 'all' || b.os === platform
)
if (!bundles.length) throw new Error('Choose win, mac, linux or all.')

// Only extension assets built for distribution belong in a public download.
const chrome = join(root, 'extension/dist/chrome')
const manifest = JSON.parse(await readFile(join(chrome, 'manifest.json'), 'utf8'))
const extensionFiles = new Set([
  'manifest.json',
  manifest.background.service_worker,
  ...manifest.content_scripts.flatMap((script) => script.js),
  manifest.action.default_popup,
  manifest.options_ui.page,
  'popup.js',
  'options.js',
  'launch.html',
  'launch.js',
  'ui.css',
  'palette.css',
  ...Object.values(manifest.icons),
  ...Object.values(manifest.action.default_icon),
  'icons/icon-off-16.png',
  'icons/icon-off-32.png',
  'fonts/Manrope-Variable.woff2',
  'fonts/RobotoMono-Variable.woff2'
])
for (const locale of await readdir(join(chrome, '_locales')))
  extensionFiles.add(`_locales/${locale}/messages.json`)
const extension = await Promise.all(
  [...extensionFiles].map(async (name) => [name, await readFile(join(chrome, name))])
)

function instructions(installer) {
  const kind = downloads.PlexoDownloads.describe(installer).kind
  const install = {
    exe: 'Open ' + installer + ' and follow the installer.',
    dmg: 'Open ' + installer + ', drag FDm into Applications and eject the disk image.',
    appimage: 'In this folder, run chmod +x ./' + installer + ' and then ./' + installer + '.',
    deb: 'In this folder, run sudo apt install ./' + installer,
    rpm: 'In this folder, run sudo dnf install ./' + installer,
    tarball: 'Extract ' + installer + ', open the resulting folder and run ./fdm.'
  }[kind]
  return [
    'Fabric Download Manager ' + version,
    '',
    '1. Extract the whole ZIP into a folder you plan to keep.',
    '2. ' + install,
    '3. Start FDm and connect your browser.',
    '   Edge: install the official add-on from Microsoft Edge Add-ons.',
    '   https://microsoftedge.microsoft.com/addons/detail/download-with-fdm/lkiejhnfiocmimfckameljodcggjdhan',
    '   Chrome: open chrome://extensions, enable Developer mode and click Load unpacked.',
    '   Select the chrome-extension folder beside this file and keep it in place.',
    '5. Refresh your media tab. Play a recording and click Download with FDm.',
    '',
    'If you prefer the app-managed extension, choose Set up Chrome extension in FDm',
    'and load the folder it opens instead. You only need one copy.',
    '',
    'Installation guide: https://github.com/fabricnp/FDm/blob/v' + version + '/docs/INSTALL.md',
    ''
  ].join('\n')
}

for (const { installer } of bundles) {
  const file = await stat(join(dist, installer))
  if (!file.isFile() || !file.size) throw new Error('Missing installer: ' + installer)
}
const staging = await mkdtemp(join(dist, '.fdm-bundles-'))
try {
  for (const { installer, archive } of bundles) {
    const zip = new yazl.ZipFile()
    // The installer is already compressed. Store it byte-for-byte and keep AppImages executable.
    zip.addFile(join(dist, installer), installer, {
      compress: false,
      mode: installer.endsWith('.AppImage') ? 0o100755 : 0o100644
    })
    for (const [name, bytes] of extension) zip.addBuffer(bytes, 'chrome-extension/' + name)
    zip.addBuffer(Buffer.from(instructions(installer)), 'INSTALL.txt')
    zip.on('error', (error) => zip.outputStream.destroy(error))
    const output = pipeline(zip.outputStream, createWriteStream(join(staging, archive)))
    zip.end()
    await output
    await rename(join(staging, archive), join(dist, archive))
    console.log(archive)
  }
} finally {
  await rm(staging, { recursive: true, force: true })
}
