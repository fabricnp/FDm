/// <reference types="chrome" />

import { expect, test } from './fixtures'
import { youtubeVideoUrl } from '../src/shared/youtube'
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { BRIDGE_PORTS } from '../src/shared/browserBridge'
import { syncChromeExtension } from '../src/main/chromeExtension'
import type { ElectronApplication } from '@playwright/test'

test('YouTube handoff keeps one video and accepts only video page URLs @smoke', () => {
  const video = 'https://www.youtube.com/watch?v=jNQXAC9IVRw'
  for (const link of [
    video + '&list=PL123',
    'https://youtu.be/jNQXAC9IVRw?t=5',
    'https://m.youtube.com/shorts/jNQXAC9IVRw',
    'https://www.youtube-nocookie.com/embed/jNQXAC9IVRw'
  ]) {
    expect(youtubeVideoUrl(link)).toBe(video)
  }
  for (const link of [
    'https://www.youtube.com/playlist?list=PL1',
    'https://youtube.com.example.org/watch?v=jNQXAC9IVRw',
    'https://youtube.com/watch?v=bad',
    'ftp://youtu.be/jNQXAC9IVRw'
  ]) {
    expect(youtubeVideoUrl(link)).toBeNull()
  }
})

async function fixtureBridgePort(electronApp: ElectronApplication): Promise<number | undefined> {
  // Find the fixture's bridge even if another copy of FDm is open.
  return electronApp.evaluate(
    (_, ports) => {
      const handles = (process as unknown as { _getActiveHandles(): Server[] })._getActiveHandles()
      return handles
        .map((handle) => handle.address?.())
        .find((a): a is AddressInfo => !!a && typeof a === 'object' && ports.includes(a.port))?.port
    },
    [...BRIDGE_PORTS] as number[]
  )
}

test('a waiting player opens the desktop dialog once its bridge becomes available', async ({
  playwright,
  plexo
}, testInfo) => {
  const executablePath = process.env.FDM_TEST_CHROMIUM ?? playwright.chromium.executablePath()
  test.skip(!existsSync(executablePath), 'Requires Chromium with unpacked extension support')
  const port = await fixtureBridgePort(plexo.electronApp)
  expect(port).toBeDefined()
  const extension = testInfo.outputPath('extension')
  await cp(join(process.cwd(), 'extension/dist/chrome'), extension, { recursive: true })
  // Exercise the launch-page fallback without contacting a native host installed on this PC.
  const background = join(extension, 'background.js')
  const script = await readFile(background, 'utf8')
  const isolated = script.replace(
    'app.fabricdownloadmanager.desktop',
    'app.fabricdownloadmanager.test_launch_page'
  )
  expect(isolated).not.toBe(script)
  await writeFile(background, isolated)
  const browser = await playwright.chromium.launchPersistentContext(
    testInfo.outputPath('browser'),
    {
      headless: true,
      executablePath,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`]
    }
  )
  try {
    let connected = false
    let confirmations = 0
    await browser.route(/^http:\/\/127\.0\.0\.1:192(88|89|90)\//, async (route) => {
      const url = new URL(route.request().url())
      if (!connected || Number(url.port) !== port) return route.abort()
      if (
        url.pathname === '/confirm' &&
        route.request().method() === 'POST' &&
        ++confirmations === 1
      ) {
        const response = await route.fetch()
        expect(response.ok()).toBe(true)
        return route.abort()
      }
      return route.continue()
    })
    const page = await browser.newPage()
    const media = 'https://stream.example/recording.m3u8'
    await page.route('https://player.example/', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<video controls preload="none" width="320" height="200" src="${media}"></video>`
      })
    )
    await page.goto('https://player.example/')
    const launchPage = browser.waitForEvent('page')
    await page.getByRole('button', { name: '↓ Download with FDm' }).click()
    const launch = await launchPage
    await expect(
      launch.getByRole('link', { name: 'Open Fabric Download Manager' })
    ).toHaveAttribute('href', 'fabricdownloadmanager://open')
    connected = true
    await expect(page.getByRole('button', { name: 'Opened in FDm' })).toBeVisible({
      timeout: 10000
    })
    await expect(plexo.page.getByRole('dialog', { name: 'New download' })).toBeVisible()
    expect((await plexo.api.pendingLinks()).map((link) => link.url)).toEqual([media])
    expect(confirmations).toBe(2)
    expect(launch.isClosed()).toBe(true)
  } finally {
    await browser.close()
  }
})

test('a regular download click opens one FDm dialog and removes the browser copy', async ({
  playwright,
  plexo
}, testInfo) => {
  const executablePath = process.env.FDM_TEST_CHROMIUM ?? playwright.chromium.executablePath()
  test.skip(!existsSync(executablePath), 'Requires Chromium with unpacked extension support')
  const port = await fixtureBridgePort(plexo.electronApp)
  expect(port).toBeDefined()
  const server = createServer((req, res) => {
    if (req.url === '/') {
      res.end('<a href="/fixture.bin">Download file</a>')
      return
    }
    const body = Buffer.alloc(128 * 1024)
    res.writeHead(200, {
      'Content-Disposition': 'attachment; filename="fixture.bin"',
      'Content-Length': body.length,
      'Content-Type': 'application/octet-stream'
    })
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    res.flushHeaders()
    const timer = setTimeout(() => res.end(body), 1000)
    res.once('close', () => clearTimeout(timer))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const source = 'http://127.0.0.1:' + (server.address() as AddressInfo).port
  const extension = join(process.cwd(), 'extension/dist/chrome')
  const profile = testInfo.outputPath('browser')
  try {
    await mkdir(join(profile, 'Default'), { recursive: true })
    await writeFile(
      join(profile, 'Default', 'Preferences'),
      JSON.stringify({ download: { default_directory: testInfo.outputPath('downloads') } })
    )
    const browser = await playwright.chromium.launchPersistentContext(profile, {
      headless: true,
      executablePath,
      args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension]
    })
    try {
      await browser.route(/^http:\/\/127\.0\.0\.1:192(88|89|90)\//, (route) =>
        Number(new URL(route.request().url()).port) === port ? route.continue() : route.abort()
      )
      const page = await browser.newPage()
      const session = await browser.newCDPSession(page)
      // Playwright's generated download filename skips Chrome's filename event.
      await session.send('Browser.setDownloadBehavior', { behavior: 'default' })
      const worker = browser.serviceWorkers()[0] ?? (await browser.waitForEvent('serviceworker'))
      await page.goto(source)
      await page.getByRole('link', { name: 'Download file' }).click()
      await expect(plexo.page.getByRole('dialog', { name: 'New download' })).toBeVisible()
      expect((await plexo.api.pendingLinks()).map((link) => link.url)).toEqual([
        source + '/fixture.bin'
      ])
      await expect
        .poll(() =>
          worker.evaluate((url) => chrome.downloads.search({ url }), source + '/fixture.bin')
        )
        .toEqual([])
    } finally {
      await browser.close()
    }
  } finally {
    server.closeAllConnections()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
})

test('a stream on a host resolved only by the chosen HTTP proxy reaches disk', async ({
  plexo,
  dirs
}) => {
  const media = Buffer.alloc(16044)
  media.write('RIFF')
  media.writeUInt32LE(media.length - 8, 4)
  media.write('WAVEfmt ', 8)
  media.writeUInt32LE(16, 16)
  media.writeUInt16LE(1, 20)
  media.writeUInt16LE(1, 22)
  media.writeUInt32LE(8000, 24)
  media.writeUInt32LE(16000, 28)
  media.writeUInt16LE(2, 32)
  media.writeUInt16LE(16, 34)
  media.write('data', 36)
  media.writeUInt32LE(media.length - 44, 40)
  const url = 'http://recording.invalid/clip.wav'
  const proxy = createServer((req, res) => {
    if (req.url !== url) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'Content-Type': 'audio/wav', 'Content-Length': media.length }).end(media)
  })
  await new Promise<void>((done) => proxy.listen(0, '127.0.0.1', done))
  try {
    await plexo.api.updateSettings({
      networkPreferences: {
        a: {
          proxy: {
            enabled: true,
            type: 'http',
            host: '127.0.0.1',
            port: (proxy.address() as AddressInfo).port
          }
        }
      }
    })
    await plexo.api.startDownload({
      kind: 'http',
      url,
      mediaStream: true,
      destinationDir: dirs.dest,
      suggestedFileName: 'Recording.mkv',
      totalBytes: 0,
      supportsRanges: false,
      interfaceIds: ['a'],
      etag: null,
      lastModified: null
    })
    const state = await plexo.waitForHttpStatus(['completed', 'error'], 40_000)
    expect(state.status, state.error).toBe('completed')
    expect((await readFile(state.destinationPath)).subarray(0, 4).toString('hex')).toBe('1a45dfa3')
  } finally {
    proxy.closeAllConnections()
    await new Promise<void>((done) => proxy.close(() => done()))
  }
})

test('Chrome setup can be reopened in Settings and reveals the installable extension @smoke', async ({
  plexo
}) => {
  await plexo.electronApp.evaluate(({ shell }) => {
    shell.openPath = async () => ''
  })
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  const dialog = plexo.page.getByRole('dialog', { name: 'Settings' })
  await expect(dialog.getByRole('heading', { name: 'Install Extension' })).toBeVisible()
  await expect(
    dialog.getByRole('link', { name: 'Set up Microsoft Edge extension' })
  ).toHaveAttribute(
    'href',
    'https://microsoftedge.microsoft.com/addons/detail/download-with-fdm/lkiejhnfiocmimfckameljodcggjdhan'
  )
  await dialog.getByRole('button', { name: 'Set up Chrome extension' }).click()
  await expect(dialog.getByText('Load unpacked', { exact: true })).toBeVisible()
  const folder = await dialog.locator('code.select-all').innerText()
  const manifest = JSON.parse(await readFile(join(folder, 'manifest.json'), 'utf8'))
  expect(manifest.name).toBe('__MSG_extensionName__')
  const locale = JSON.parse(
    await readFile(join(folder, '_locales', manifest.default_locale, 'messages.json'), 'utf8')
  )
  expect(locale.extensionName.message).toBe('Download with FDm')
  expect(manifest.content_scripts[0].matches).toEqual(['http://*/*', 'https://*/*'])
  expect(manifest.content_scripts[0].all_frames).toBe(true)
  expect(await readFile(join(folder, 'media.js'), 'utf8')).toContain('Download with FDm')
})

test('Chrome setup opens the release ZIP when the extension is not bundled @smoke', async ({
  plexo
}, testInfo) => {
  await plexo.electronApp.evaluate(({ app, shell }, appPath) => {
    app.getAppPath = () => appPath
    shell.openPath = async () => 'The bundled folder is missing'
    shell.openExternal = async (url) => {
      if (
        url !==
        'https://github.com/fabricnp/FDm/releases/download/v1.0.0-rc.24/FDm-Chrome-1.1.8.zip'
      )
        throw new Error('Unexpected extension URL')
    }
  }, testInfo.outputPath('app-without-extension'))
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  const dialog = plexo.page.getByRole('dialog', { name: 'Settings' })
  await dialog.getByRole('button', { name: 'Set up Chrome extension' }).click()
  await expect(dialog.getByText('Extract the Chrome extension ZIP from GitHub.')).toBeVisible()
  await expect(dialog.getByText('Load unpacked', { exact: true })).toBeVisible()
})

test('a relocated bundle updates the existing Chrome extension folder @smoke', async () => {
  const profile = test.info().outputPath('profile')
  const bundle = test.info().outputPath('mounted-app', 'chrome-extension')
  await mkdir(bundle, { recursive: true })
  await writeFile(join(bundle, 'manifest.json'), '{"version":"1.0"}')
  await writeFile(join(bundle, 'obsolete.js'), 'old')
  const installed = await syncChromeExtension(bundle, profile)
  const moved = test.info().outputPath('other-mount')
  await rename(bundle, moved)
  await rm(join(moved, 'obsolete.js'))
  await writeFile(join(moved, 'manifest.json'), '{"version":"1.1"}')
  // Recover a swap interrupted just before the new directory took its place.
  await rename(installed, installed + '.previous')
  await expect(syncChromeExtension(bundle, profile)).rejects.toThrow()
  expect(await readFile(join(installed, 'obsolete.js'), 'utf8')).toBe('old')
  expect(await syncChromeExtension(moved, profile)).toBe(installed)
  expect(await readFile(join(installed, 'manifest.json'), 'utf8')).toContain('1.1')
  await expect(readFile(join(installed, 'obsolete.js'))).rejects.toMatchObject({ code: 'ENOENT' })
})
