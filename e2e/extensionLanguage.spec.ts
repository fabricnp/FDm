import { expect, test } from '@playwright/test'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { LANGUAGE_OPTIONS, RTL_LANGUAGES } from '../src/shared/languages'
import { messages } from '../extension/src/locales.generated'
import { resolveLanguage } from '../extension/src/i18n'

test('extension catalogs cover every desktop language and all visible extension copy', async () => {
  const keys = Object.keys(messages.en).sort()
  for (const { value } of LANGUAGE_OPTIONS) {
    expect(Object.keys(messages[value]).sort(), value).toEqual(keys)
    for (const key of keys) {
      expect(messages[value][key].length, `${value}: ${key}`).toBeGreaterThan(0)
      expect(messages[value][key].match(/\{\d+\}/g) ?? [], `${value}: ${key}`).toEqual(
        key.match(/\{\d+\}/g) ?? []
      )
    }
  }
  for (const file of ['popup', 'options', 'launch']) {
    const html = await readFile(resolve(`extension/src/${file}.html`), 'utf8')
    for (const match of html.matchAll(/data-i18n(?:-aria-label|-title|-placeholder)?="([^"]+)"/g))
      expect(keys).toContain(match[1].replaceAll('&amp;', '&'))
  }
  for (const browser of ['chrome', 'firefox']) {
    const root = resolve(`extension/dist/${browser}`)
    const manifest = JSON.parse(await readFile(join(root, 'manifest.json'), 'utf8'))
    expect(manifest.default_locale).toBe('en')
    expect(manifest.name).toBe('__MSG_extensionName__')
    for (const { value } of LANGUAGE_OPTIONS) {
      const tag =
        (
          { zh: 'zh_CN', 'zh-TW': 'zh_TW', pt: 'pt_PT', 'pt-BR': 'pt_BR' } as Record<string, string>
        )[value] ?? value
      const file = join(root, '_locales', tag, 'messages.json')
      if (browser === 'chrome' && !existsSync(file)) continue
      const metadata = JSON.parse(await readFile(file, 'utf8'))
      expect(metadata.extensionName.message).toBe(messages[value]['Download with FDm'])
    }
  }
})

test('extension detects browser language, Chinese script, regional variants and saved overrides', () => {
  for (const { value, locale } of LANGUAGE_OPTIONS)
    expect(resolveLanguage('auto', [locale])).toBe(value)
  expect(resolveLanguage('auto', ['xx', 'de-AT'])).toBe('de')
  expect(resolveLanguage('auto', ['zh-Hant-HK'])).toBe('zh-TW')
  expect(resolveLanguage('auto', ['zh-Hans-SG'])).toBe('zh')
  expect(resolveLanguage('auto', ['no-NO'])).toBe('nb')
  expect(resolveLanguage('auto', ['tl-PH'])).toBe('fil')
  expect(resolveLanguage('auto', ['iw-IL'])).toBe('he')
  expect(resolveLanguage('de', ['ne-NP'])).toBe('de')
  expect(resolveLanguage('invalid', ['xx'])).toBe('en')
})

test('all extension languages update options, popup, launch page, menu and live players and persist', async ({
  playwright
}, testInfo) => {
  test.setTimeout(240_000)
  const executablePath = process.env.FDM_TEST_CHROMIUM ?? playwright.chromium.executablePath()
  test.skip(!existsSync(executablePath), 'Requires Chromium with unpacked extension support')
  const extension = resolve('extension/dist/chrome')
  const profile = testInfo.outputPath('profile')
  const options = {
    executablePath,
    headless: true,
    locale: 'en-US',
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`]
  }
  let browser = await playwright.chromium.launchPersistentContext(profile, options)
  try {
    const worker = browser.serviceWorkers()[0] ?? (await browser.waitForEvent('serviceworker'))
    const id = new URL(worker.url()).host
    await worker.evaluate(() => {
      const original = chrome.contextMenus.create.bind(chrome.contextMenus)
      chrome.contextMenus.create = ((properties: chrome.contextMenus.CreateProperties) => {
        ;(globalThis as { menuTitle?: string }).menuTitle = properties.title
        return original(properties)
      }) as typeof chrome.contextMenus.create
    })
    const page = await browser.newPage()
    await page.goto(`chrome-extension://${id}/options.html`)
    await expect(page.locator('#language option')).toHaveCount(57)
    const player = await browser.newPage()
    await player.route('https://language.example/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html lang="en"><video controls width="640" height="360" src="https://cdn.example/movie.mp4"></video></html>'
      })
    )
    await player.goto('https://language.example/watch')
    const popup = await browser.newPage()
    await popup.setViewportSize({ width: 340, height: 1000 })
    await popup.goto(`chrome-extension://${id}/popup.html`)
    const launch = await browser.newPage()
    await launch.goto(`chrome-extension://${id}/launch.html`)
    for (const { value } of LANGUAGE_OPTIONS) {
      await page.locator('#language').selectOption(value)
      const lang = value === 'zh' ? 'zh-CN' : value
      const direction = RTL_LANGUAGES.includes(value) ? 'rtl' : 'ltr'
      for (const surface of [page, popup, launch]) {
        await expect(surface.locator('html')).toHaveAttribute('lang', lang)
        await expect(surface.locator('html')).toHaveAttribute('dir', direction)
        expect(
          await surface.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
        ).toBe(true)
      }
      await expect(popup.locator('#options')).toHaveText(messages[value].Settings)
      // Changing text direction also moves the switch thumb; allow its short transition to settle.
      await expect
        .poll(() =>
          popup.locator('#capture').evaluate((element) => {
            const style = getComputedStyle(element, '::after')
            const left = Number.parseFloat(style.left) + new DOMMatrix(style.transform).m41
            return left >= 0 && left + Number.parseFloat(style.width) <= element.clientWidth
          })
        )
        .toBe(true)
      await expect(launch.locator('h1')).toHaveText(messages[value]['Open Fabric Download Manager'])
      await expect(
        player.getByRole('button', {
          name: '↓ ' + messages[value]['Download with FDm'],
          exact: true
        })
      ).toBeVisible()
      await expect(player.locator('html')).toHaveAttribute('lang', 'en')
      await expect(player.locator('[data-fabric-player-overlay]')).toHaveAttribute('dir', direction)
      await expect
        .poll(() => worker.evaluate(() => (globalThis as { menuTitle?: string }).menuTitle))
        .toBe(messages[value]['Download with FDm'])
      if (['ar', 'ne', 'my'].includes(value)) {
        await page.screenshot({ path: testInfo.outputPath(value + '-options.png'), fullPage: true })
        await popup.screenshot({ path: testInfo.outputPath(value + '-popup.png') })
      }
    }
    await page.locator('#language').selectOption('ne')
    await expect(popup.locator('html')).toHaveAttribute('lang', 'ne')
    await browser.close()
    browser = await playwright.chromium.launchPersistentContext(profile, options)
    const reopened = await browser.newPage()
    await reopened.goto(`chrome-extension://${id}/options.html`)
    await expect(reopened.locator('#language')).toHaveValue('ne')
    await expect(reopened.locator('html')).toHaveAttribute('lang', 'ne')
    await reopened.locator('#language').selectOption('auto')
    await expect(reopened.locator('html')).toHaveAttribute('lang', 'en')
  } finally {
    await browser.close()
  }
})
