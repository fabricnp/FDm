import { expect, test } from '@playwright/test'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { BRIDGE_API } from '../src/shared/browserBridge'

// Run with Playwright Chromium or an installed Chrome for Testing binary.
test('media buttons stay dismissed across player and frame replacements until refresh', async ({
  playwright
}, testInfo) => {
  const { chromium } = playwright
  const executablePath = process.env.FDM_TEST_CHROMIUM ?? chromium.executablePath()
  test.skip(!existsSync(executablePath), 'Requires Chromium with unpacked extension support')
  const extension = resolve('extension/dist/chrome')
  const browser = await chromium.launchPersistentContext(testInfo.outputPath('profile'), {
    executablePath,
    headless: true,
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`]
  })
  try {
    const page = await browser.newPage()
    const media =
      '<video width="320" height="180" controls preload="none" src="https://cdn.example/clip.mp4"></video>'
    await page.route('https://site.example/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: media + '<iframe src="https://embed.example/player"></iframe>'
      })
    )
    await page.route('https://embed.example/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<audio controls preload="none" src="https://cdn.example/music.mp3"></audio>'
      })
    )
    await page.goto('https://site.example/watch')
    const frame = page.frameLocator('iframe')
    const byName = { name: 'Hide Download with FDm until refresh' }
    await expect(page.getByRole('button', byName)).toBeVisible()
    await frame.getByRole('button', byName).press('Enter')
    await expect(page.getByRole('button', byName)).toHaveCount(0)
    await expect(frame.getByRole('button', byName)).toHaveCount(0)
    await page.evaluate(() => {
      const video = document.querySelector('video')!
      video.replaceWith(video.cloneNode())
      history.pushState({}, '', '/next')
      document.querySelector('iframe')!.src = 'https://embed.example/next'
    })
    await frame.locator('audio').waitFor()
    await expect(page.getByRole('button', byName)).toHaveCount(0)
    await expect(frame.getByRole('button', byName)).toHaveCount(0)
    await page.reload()
    await expect(page.getByRole('button', byName)).toBeVisible()
    await expect(frame.getByRole('button', byName)).toBeVisible()
    await page.route('https://www.youtube.com/watch**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<div id="movie_player" style="position:relative;width:480px;height:270px"></div>'
      })
    )
    await page.goto('https://www.youtube.com/watch?v=jNQXAC9IVRw')
    await page.getByRole('button', byName).click()
    await page.evaluate(() => {
      const player = document.querySelector('#movie_player')!
      player.replaceWith(player.cloneNode())
      document.dispatchEvent(new Event('yt-navigate-finish'))
    })
    await expect(page.getByRole('button', byName)).toHaveCount(0)
    await page.reload()
    await expect(page.getByRole('button', byName)).toBeVisible()
  } finally {
    await browser.close()
  }
})

test('a preloaded Instagram feed sends only the visible Reel from the player and toolbar', async ({
  playwright
}, testInfo) => {
  const executablePath = process.env.FDM_TEST_CHROMIUM ?? playwright.chromium.executablePath()
  test.skip(!existsSync(executablePath), 'Requires Chromium with unpacked extension support')
  const extension = resolve('extension/dist/chrome')
  const browser = await playwright.chromium.launchPersistentContext(
    testInfo.outputPath('profile'),
    {
      executablePath,
      headless: true,
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`]
    }
  )
  try {
    const requests: { url: string; playerMedia: string }[] = []
    let confirmed = 0
    await browser.route(/^http:\/\/127\.0\.0\.1:192(88|89|90)\//, async (route) => {
      const path = new URL(route.request().url()).pathname
      if (path === '/add') requests.push(route.request().postDataJSON())
      if (path === '/confirm') confirmed++
      await route.fulfill({
        json:
          path === '/ping'
            ? { app: 'fdm', api: BRIDGE_API, playerMedia: true }
            : { token: 'fixture' }
      })
    })
    const page = await browser.newPage()
    await page.route('https://www.instagram.com/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<article style="position:absolute;top:200vh"><video src="blob:preloaded"></video><a href="/reel/Offscreen/">Link</a></article>
        <article id="visible"><video width="350" height="500" preload="none" src="blob:visible"></video><a href="/reels/OnScreen/?share=1">Link</a></article>`
      })
    )
    await page.goto('https://www.instagram.com/reels/')
    const overlay = page.getByRole('button', { name: '↓ Download with FDm' })
    await overlay.click()
    await expect.poll(() => confirmed).toBe(1)
    await page.getByRole('button', { name: 'Hide Download with FDm until refresh' }).click()
    const worker = browser.serviceWorkers()[0] ?? (await browser.waitForEvent('serviceworker'))
    const popup = await browser.newPage()
    await page.bringToFront()
    await popup.goto(new URL('/popup.html', worker.url()).href)
    const action = popup.getByRole('button', { name: 'Download with FDm' })
    await expect(action).toBeEnabled()
    await action.evaluate((btn: HTMLButtonElement) => btn.click())
    await expect(popup.locator('#media-result')).toHaveText('Opened in FDm.')
    expect(requests).toHaveLength(2)
    for (const request of requests)
      expect(request).toMatchObject({
        url: 'https://www.instagram.com/reel/OnScreen/',
        playerMedia: 'stream'
      })
    expect(confirmed).toBe(2)
    await expect(overlay).toHaveCount(0)
    await page.goto('https://www.instagram.com/reel/Standalone/')
    await page.locator('#visible a').evaluate((link) => link.remove())
    await overlay.click()
    await expect.poll(() => confirmed).toBe(3)
    expect(requests[2].url).toBe('https://www.instagram.com/reel/Standalone/')
    // Reloading an unpacked extension invalidates the content script in a still-playing tab.
    // The replacement must work without a page navigation or a second copy of the overlay.
    const marker = page.locator('[data-fabric-player-overlay]')
    await marker.evaluate((el) => el.setAttribute('data-before-update', 'yes'))
    const management = await browser.newPage()
    await management.goto('chrome://extensions/')
    const devMode = management.locator('#devMode')
    if (!(
      (await devMode.getAttribute('aria-pressed')) === 'true' ||
      (await devMode.getAttribute('aria-checked')) === 'true' ||
      (await devMode.evaluate((el) => el.hasAttribute('checked')))
    ))
      await devMode.click()
    await management.locator('#dev-reload-button').click()
    await page.bringToFront()
    await expect(marker).toHaveCount(1)
    await expect(marker).not.toHaveAttribute('data-before-update', 'yes')
    await page.locator('video').last().hover()
    await overlay.click()
    await expect.poll(() => confirmed).toBe(4)
    await page
      .locator('#visible video')
      .evaluate((video) => video.dispatchEvent(new Event('encrypted')))
    await expect(overlay).toHaveCount(0)
    const refreshedPopup = await browser.newPage()
    await page.bringToFront()
    await refreshedPopup.goto(new URL('/popup.html', worker.url()).href)
    const freshAction = refreshedPopup.getByRole('button', { name: 'Download with FDm' })
    await expect(freshAction).toBeVisible()
    await freshAction.evaluate((btn: HTMLButtonElement) => btn.click())
    await expect(refreshedPopup.locator('#media-result')).toHaveText('No downloadable media found.')
    expect(confirmed).toBe(4)
  } finally {
    await browser.close()
  }
})
