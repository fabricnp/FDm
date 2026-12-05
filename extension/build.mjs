import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { writeBrowserLocales } from './build-locales.mjs'

const root = dirname(fileURLToPath(import.meta.url))
const out = join(root, 'dist')
const scripts = join(out, 'scripts')

await rm(out, { recursive: true, force: true })

// One self-contained script each: Firefox's background script can't load modules.
for (const name of ['background', 'popup', 'options', 'media', 'launch']) {
  await build({
    configFile: false,
    root,
    logLevel: 'warn',
    build: {
      outDir: scripts,
      emptyOutDir: false,
      minify: false,
      lib: {
        entry: join(root, 'src', `${name}.ts`),
        formats: ['iife'],
        name: 'plexo',
        fileName: () => `${name}.js`
      }
    }
  })
}

const base = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf-8'))
// One manifest per browser: given both background keys, Chrome reports the one it doesn't use as
// an error.
const manifests = {
  chrome: {
    ...base,
    // A stable public key lets the Windows installer authorize an unpacked copy at any path.
    key: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0LE97WkBC1Lyw4otkTVBXjoQlCjRdL58Q3W+no+5npZg2xad5x8t/fq/9oXdDHQbC7/nsIvkzEtJ5aO42m2DFgVufaXvur7rIGD7cJLYM9qjYqgB+1W/PVyNIHxVgSQ0sqYgVUTBCmt6Y/wGQjQLNcGe50DiKcRigjptfJhnDi2xS+/A4EzIEGpfn5tvMIuK627LXc9AqLWEqKAqCOL/jUWRrCCrxwVYljP4vTGCAK+f2S1/nJOfEQcncks0yo7G09v//8sHLzwme8LKwou3aLVrO1C68i50lLylmxqPqNBTeG0KjZ/EJIA5degPvN1yo866Dfy6IDQOkpuYlEEbxwIDAQAB',
    // The first Chrome where every API this calls returns a promise (contextMenus.removeAll).
    minimum_chrome_version: '123',
    background: { service_worker: 'background.js' }
  },
  firefox: {
    ...base,
    background: { scripts: ['background.js'] },
    browser_specific_settings: {
      gecko: {
        id: 'browser@fabricdownloadmanager.local',
        strict_min_version: '140.0',
        // Everything goes to the local app on 127.0.0.1; nothing leaves the device.
        data_collection_permissions: { required: ['none'] }
      }
    }
  }
}

// Edge Add-ons rejects Chrome's unpacked-extension identity key. Keep it only in
// the Chrome build, where the desktop installer relies on that stable identity.
manifests.edge = { ...manifests.chrome }
delete manifests.edge.key

for (const [browser, manifest] of Object.entries(manifests)) {
  const dir = join(out, browser)
  await mkdir(dir, { recursive: true })
  await cp(scripts, dir, { recursive: true })
  for (const file of ['popup.html', 'options.html', 'launch.html', 'ui.css']) {
    await cp(join(root, 'src', file), join(dir, file))
  }
  await cp(join(root, '../src/shared/palette.css'), join(dir, 'palette.css'))
  await cp(join(root, 'icons'), join(dir, 'icons'), { recursive: true })
  await writeBrowserLocales(dir, browser)
  await cp(join(root, '../src/renderer/src/assets/fonts'), join(dir, 'fonts'), { recursive: true })
  await writeFile(join(dir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
}
await rm(scripts, { recursive: true })
console.log(`Built ${Object.keys(manifests).join(' and ')} into ${out}`)
