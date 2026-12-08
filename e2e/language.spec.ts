import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { BLOCK, expect, test, type PlexoApp } from './fixtures'
import { named, Swarm, torrentFileOnDisk } from './torrentSwarm'
import { seededBytes } from './origin'
import { translateText } from '../src/shared/i18n'
import type { AppLanguage } from '../src/shared/types'
import { DEFAULT_DOWNLOAD_SCHEDULE } from '../src/shared/downloadSchedule'
import { LANGUAGE_OPTIONS, RTL_LANGUAGES } from '../src/shared/languages'

async function changeLanguage(plexo: PlexoApp, language: AppLanguage): Promise<void> {
  const currentLanguage = await plexo.page.locator('html').getAttribute('lang')
  const current = (currentLanguage === 'zh-CN' ? 'zh' : (currentLanguage ?? 'en')) as AppLanguage
  const labels = {
    settings: translateText('Settings', current),
    language: translateText('Language', current),
    save: translateText('Save', current)
  }
  await plexo.page.getByRole('button', { name: labels.settings, exact: true }).click()
  const dialog = plexo.page.getByRole('dialog', {
    name: labels.settings,
    exact: true
  })
  await dialog.getByRole('button', { name: labels.language, exact: true }).click()
  await dialog.getByRole('combobox').selectOption(language)
  await dialog.getByRole('button', { name: labels.save, exact: true }).click()
  await expect(dialog).toBeHidden()
}

const additionalLanguages = LANGUAGE_OPTIONS.filter(
  ({ value }) => !['en', 'es', 'zh', 'ja', 'ar', 'hi', 'de', 'ne'].includes(value)
)

for (const language of ['my', 'fa', 'ur'] as const) {
  test(`${language} calendar uses native digits and compact weekday headings @smoke`, async ({
    plexo
  }, testInfo) => {
    const t = (text: string): string => translateText(text, language)
    await changeLanguage(plexo, language)
    await plexo.page.getByRole('button', { name: t('Settings'), exact: true }).click()
    const settings = plexo.page.getByRole('dialog', { name: t('Settings'), exact: true })
    await settings.getByRole('switch', { name: t('Enable download schedule') }).click()
    await settings.getByRole('button', { name: t('End date'), exact: true }).click()
    const calendar = plexo.page.getByRole('dialog', { name: t('Choose end date'), exact: true })
    const caption = await calendar.locator('.rdp-caption_label').innerText()
    expect(caption).not.toMatch(/[0-9]/)
    expect(caption).toMatch(language === 'my' ? /[၀-၉]/ : /[۰-۹]/)
    const headers = calendar.getByRole('columnheader', { includeHidden: true })
    await expect(headers).toHaveCount(7)
    const labels = await headers.allTextContents()
    expect(labels.join(' ')).not.toMatch(/\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/)
    const widths = await headers.evaluateAll((elements) =>
      elements.map((element) => ({ width: element.clientWidth, scroll: element.scrollWidth }))
    )
    expect(widths.every(({ width, scroll }) => scroll <= width + 1)).toBe(true)
    await plexo.page.screenshot({ path: testInfo.outputPath(language + '-native-calendar.png') })
  })
}

for (let offset = 0; offset < additionalLanguages.length; offset += 9) {
  const group = additionalLanguages.slice(offset, offset + 9)
  test(`expanded languages ${group.map(({ value }) => value).join(', ')} save and localize their calendars @smoke`, async ({
    plexo,
    dirs
  }, testInfo) => {
    test.setTimeout(240_000)
    for (const { value: language } of group) {
      const t = (text: string): string => translateText(text, language)
      await changeLanguage(plexo, language)
      await expect(plexo.page.locator('html')).toHaveAttribute('lang', language)
      await expect(plexo.page.locator('html')).toHaveAttribute(
        'dir',
        RTL_LANGUAGES.includes(language) ? 'rtl' : 'ltr'
      )
      const saved = JSON.parse(await readFile(join(dirs.userData, 'app-settings.json'), 'utf8'))
      expect(saved.language).toBe(language)
      await plexo.page.getByRole('button', { name: t('Settings'), exact: true }).click()
      const settings = plexo.page.getByRole('dialog', { name: t('Settings'), exact: true })
      await settings.getByRole('button', { name: t('Language'), exact: true }).click()
      await expect(settings.getByRole('combobox')).toHaveValue(language)
      await expect(settings.getByRole('combobox').locator('option')).toHaveCount(
        LANGUAGE_OPTIONS.length
      )
      const layout = await settings.evaluate((element) => ({
        width: element.clientWidth,
        scroll: element.scrollWidth
      }))
      expect(layout.scroll).toBeLessThanOrEqual(layout.width + 1)
      await settings
        .getByRole('button', {
          name: new RegExp('^' + t('All downloads').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        })
        .click()
      await settings.getByRole('switch', { name: t('Enable download schedule') }).click()
      await settings.getByRole('button', { name: t('End date'), exact: true }).click()
      const calendar = plexo.page.getByRole('dialog', { name: t('Choose end date'), exact: true })
      const caption = calendar.locator('.rdp-caption_label')
      const before = await caption.innerText()
      await calendar.locator('[data-slot="calendar"] button').first().click()
      await expect(caption).not.toHaveText(before)
      if (['my', 'fa', 'ko', 'fr'].includes(language))
        await plexo.page.screenshot({ path: testInfo.outputPath(language + '-calendar.png') })
      await plexo.page.keyboard.press('Escape')
      await settings.getByRole('button', { name: t('Cancel'), exact: true }).click()
    }
    const last = group[group.length - 1].value
    await plexo.relaunch()
    await expect(plexo.page.locator('html')).toHaveAttribute('lang', last)
    await changeLanguage(plexo, 'en')
  })
}

test('language changes only on Save, persists, and can return to English @smoke', async ({
  plexo,
  dirs
}, testInfo) => {
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  let dialog = plexo.page.getByRole('dialog', { name: 'Settings', exact: true })
  await dialog.getByRole('button', { name: 'Language', exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Display language' }).selectOption('es')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'en')
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  await dialog.getByRole('button', { name: 'Language', exact: true }).click()
  await expect(dialog.getByRole('combobox', { name: 'Display language' })).toHaveValue('en')
  await dialog.getByRole('combobox', { name: 'Display language' }).selectOption('es')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(plexo.page.getByRole('button', { name: 'Configuración', exact: true })).toBeVisible()
  await expect(
    plexo.page.getByRole('button', { name: 'Nueva descarga', exact: true })
  ).toBeVisible()
  const saved = JSON.parse(await readFile(join(dirs.userData, 'app-settings.json'), 'utf8'))
  expect(saved.language).toBe('es')

  await plexo.relaunch()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'es')
  await plexo.page.getByRole('button', { name: 'Configuración', exact: true }).click()
  dialog = plexo.page.getByRole('dialog', { name: 'Configuración', exact: true })
  await dialog.getByRole('button', { name: 'Privacidad', exact: true }).click()
  await expect(dialog.getByText('Enviar informes de errores a Sentry')).toBeVisible()
  await dialog.getByRole('button', { name: 'Idioma', exact: true }).click()
  await expect(dialog.getByRole('combobox', { name: 'Idioma de la interfaz' })).toHaveValue('es')
  await plexo.page.screenshot({ path: testInfo.outputPath('language-spanish.png') })
  await dialog.getByRole('combobox', { name: 'Idioma de la interfaz' }).selectOption('en')
  await dialog.getByRole('button', { name: 'Guardar', exact: true }).click()
  await expect(plexo.page.getByRole('button', { name: 'Settings', exact: true })).toBeVisible()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'en')
})

test('Simplified Chinese is saved, applied and restored after restart @smoke', async ({
  plexo,
  dirs
}) => {
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  let dialog = plexo.page.getByRole('dialog', { name: 'Settings', exact: true })
  await dialog.getByRole('button', { name: 'Language', exact: true }).click()
  await dialog.getByRole('combobox', { name: 'Display language' }).selectOption('zh')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'en')

  await changeLanguage(plexo, 'zh')
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(plexo.page.getByRole('button', { name: '设置', exact: true })).toBeVisible()
  await expect(plexo.page.getByRole('button', { name: '新下载', exact: true })).toBeVisible()
  const saved = JSON.parse(await readFile(join(dirs.userData, 'app-settings.json'), 'utf8'))
  expect(saved.language).toBe('zh')

  await plexo.relaunch()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await plexo.page.getByRole('button', { name: '设置', exact: true }).click()
  dialog = plexo.page.getByRole('dialog', { name: '设置', exact: true })
  await dialog.getByRole('button', { name: '语言', exact: true }).click()
  await expect(dialog.getByRole('combobox', { name: '显示语言' })).toHaveValue('zh')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(plexo.page.getByRole('button', { name: '新下载', exact: true })).toBeVisible()

  await plexo.page.getByRole('button', { name: '设置', exact: true }).click()
  dialog = plexo.page.getByRole('dialog', { name: '设置', exact: true })
  await dialog.getByRole('button', { name: /^所有下载/ }).click()
  await dialog.getByRole('switch', { name: '启用下载计划' }).click()
  await dialog.getByRole('button', { name: '结束日期', exact: true }).click()
  const calendar = plexo.page.getByRole('dialog', { name: '选择结束日期' })
  await expect(calendar.getByRole('button', { name: '前往下个月' })).toBeVisible()
  await plexo.page.keyboard.press('Escape')
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
})

test('unsupported saved languages fall back to English and do not discard other settings', async ({
  plexo,
  dirs
}) => {
  const settingsPath = join(dirs.userData, 'app-settings.json')
  const saved = JSON.parse(await readFile(settingsPath, 'utf8'))
  await writeFile(
    settingsPath,
    JSON.stringify({ ...saved, language: 'unsupported', speedUnit: 'bits' })
  )
  await plexo.relaunch()
  await expect(plexo.page.getByRole('button', { name: 'Settings', exact: true })).toBeVisible()
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'en')
  expect(await plexo.page.evaluate(() => window.plexo.initialState.speedUnit)).toBe('bits')
  await plexo.api.updateSettings({ language: 'es' })
  await plexo.api.updateSettings({ slowMode: true })
  await plexo.relaunch()
  await expect(plexo.page.getByRole('button', { name: 'Configuración', exact: true })).toBeVisible()
})

test('download rows, details, completion and native menus switch live without translating filenames', async ({
  plexo,
  serve
}, testInfo) => {
  // This flow now visits all seven translated languages as well as completing a transfer.
  test.setTimeout(120_000)
  await changeLanguage(plexo, 'es')
  const origin = await serve({ size: 24 * BLOCK })
  const held = origin.hold(6 * BLOCK)
  const id = await plexo.start(origin.url(), origin.sha256, { fileName: 'Paused' })
  await held
  await plexo.evaluateMain(({ Tray, BrowserWindow }) => {
    const original = Tray.prototype.setContextMenu
    Tray.prototype.setContextMenu = function (menu) {
      ;(globalThis as Record<string, unknown>).__languageTrayLabels = menu?.items.map(
        (item) => item.label
      )
      return original.call(this, menu)
    }
    // Closing while a transfer is active creates the background tray without destroying the window.
    BrowserWindow.getAllWindows()[0].close()
  }, null)
  await plexo.api.pauseDownload(id)
  const open = plexo.page.getByRole('button', { name: 'Abrir Paused', exact: true })
  await expect(open).toBeVisible()
  await expect(plexo.page.getByText(/^En pausa al/)).toBeVisible()
  await open.click()
  await expect(plexo.page.getByRole('table', { name: 'Redes', exact: true })).toBeVisible()
  await expect(
    plexo.page.getByRole('columnheader', { name: 'Progreso', exact: true })
  ).toBeVisible()
  await expect(plexo.page.getByRole('button', { name: 'Reanudar', exact: true })).toBeVisible()
  await expect(plexo.page.getByText('Paused', { exact: true })).toBeVisible()
  await plexo.page.screenshot({ path: testInfo.outputPath('spanish-download.png') })

  await changeLanguage(plexo, 'en')
  await expect(plexo.page.getByRole('button', { name: 'Resume', exact: true })).toBeVisible()
  expect(
    await plexo.evaluateMain(
      () => (globalThis as Record<string, unknown>).__languageTrayLabels,
      null
    )
  ).toEqual(['Open FDm', '', 'Quit FDm'])
  await plexo.page.getByRole('button', { name: 'Downloads', exact: true }).click()
  await expect(plexo.page.getByText(/^Paused at/)).toBeVisible()
  await changeLanguage(plexo, 'es')
  await expect(plexo.page.getByText(/^En pausa al/)).toBeVisible()
  expect(
    await plexo.evaluateMain(
      () => (globalThis as Record<string, unknown>).__languageTrayLabels,
      null
    )
  ).toEqual(['Abrir FDm', '', 'Salir de FDm'])
  await changeLanguage(plexo, 'zh')
  await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(plexo.page.getByText(/^暂停于/)).toBeVisible()
  expect(
    await plexo.evaluateMain(
      () => (globalThis as Record<string, unknown>).__languageTrayLabels,
      null
    )
  ).toEqual(['打开FDm', '', '退出 FDm'])
  for (const language of ['ja', 'ar', 'hi', 'de', 'ne'] as const) {
    await changeLanguage(plexo, language)
    expect(
      await plexo.evaluateMain(
        () => (globalThis as Record<string, unknown>).__languageTrayLabels,
        null
      )
    ).toEqual([translateText('Open FDm', language), '', translateText('Quit FDm', language)])
    await expect(plexo.page.getByText('Paused', { exact: true })).toBeVisible()
  }
  await changeLanguage(plexo, 'es')
  await plexo.page.getByRole('button', { name: 'Abrir Paused', exact: true }).click()
  origin.release()
  await plexo.page.getByRole('button', { name: 'Reanudar', exact: true }).click()
  await plexo.waitForStatus('completed')
  await expect(
    plexo.page.getByRole('status').filter({ hasText: 'Descarga finalizada: Paused' })
  ).toBeVisible()
  await expect(plexo.page.getByText(/escrito|escritos/i)).toBeVisible()
  await plexo.page.screenshot({ path: testInfo.outputPath('spanish-complete.png') })
})

test.describe('Spanish dialogs', () => {
  test.use({ appEnv: { PLEXO_E2E_TELEGRAM_FAKE: '1' } })
  test('settings, calendar, download validation and Telegram use Spanish', async ({
    plexo,
    serve
  }, testInfo) => {
    await changeLanguage(plexo, 'es')
    await plexo.page.getByRole('button', { name: 'Configuración', exact: true }).click()
    const settings = plexo.page.getByRole('dialog', { name: 'Configuración', exact: true })
    await settings.getByRole('switch', { name: 'Activar horario de descargas' }).click()
    await expect(settings.getByRole('button', { name: 'Lun', exact: true })).toBeVisible()
    await settings.getByRole('button', { name: 'Fecha de fin', exact: true }).click()
    const calendar = plexo.page.getByRole('dialog', { name: 'Elegir fecha de fin' })
    await expect(calendar).toBeVisible()
    await expect(calendar.getByRole('button', { name: /mes siguiente/i })).toBeVisible()
    await plexo.page.screenshot({ path: testInfo.outputPath('spanish-calendar.png') })
    await plexo.page.keyboard.press('Escape')
    await settings.getByRole('button', { name: 'Cancelar', exact: true }).click()

    await plexo.page.getByRole('button', { name: 'Nueva descarga', exact: true }).first().click()
    const dialog = plexo.page.getByRole('dialog', { name: 'Nueva descarga', exact: true })
    await expect(dialog.getByRole('textbox', { name: 'Enlace', exact: true })).toBeVisible()
    const missing = await serve({ size: BLOCK })
    missing.setRule(() => ({ status: 404 }))
    await dialog.getByRole('textbox', { name: 'Enlace', exact: true }).fill(missing.url())
    await expect(
      dialog.getByText('No se pudo encontrar el archivo. Comprueba el enlace e inténtalo de nuevo.')
    ).toBeVisible()
    await plexo.page.screenshot({ path: testInfo.outputPath('spanish-error.png') })
    await plexo.page.keyboard.press('Escape')
    await plexo.page.getByRole('button', { name: 'Telegram', exact: true }).first().click()
    await plexo.page.locator('#tg-api-id').fill('12345')
    await plexo.page.locator('#tg-api-hash').fill('fake-hash')
    await plexo.page.locator('#tg-phone').fill('+1 555 010 1234')
    await plexo.page.getByRole('button', { name: 'Enviar código', exact: true }).click()
    const media = plexo.page.getByRole('group', { name: 'Multimedia de Mensajes guardados' })
    await expect(media).toContainText('clip.mp4')
    await expect(media).not.toContainText('Just now')
    await plexo.page.screenshot({ path: testInfo.outputPath('spanish-telegram.png') })
  })
})

test('Spanish torrent file selection keeps original folder and file names', async ({
  plexo
}, testInfo) => {
  await changeLanguage(plexo, 'es')
  const swarm = await new Swarm().start()
  try {
    const torrent = await swarm.seed(
      [
        named(seededBytes(BLOCK, 71), 'Season/Paused.txt'),
        named(seededBytes(BLOCK, 72), 'Season/Finished.txt')
      ],
      { folder: 'Downloads', pieceLength: BLOCK }
    )
    await plexo.page.getByRole('button', { name: 'Nueva descarga', exact: true }).first().click()
    const dialog = plexo.page.getByRole('dialog', { name: 'Nueva descarga', exact: true })
    await dialog
      .getByRole('textbox', { name: 'Enlace', exact: true })
      .fill(await torrentFileOnDisk(torrent))
    const files = dialog.getByRole('group', { name: 'Archivos', exact: true })
    await expect(files.getByRole('checkbox', { name: /Paused.txt/ })).toBeVisible()
    await files.getByRole('checkbox', { name: /Finished.txt/ }).click()
    await expect(files.getByText('1 de 2 archivos seleccionados', { exact: true })).toBeVisible()
    await expect(dialog.getByText('Downloads', { exact: true })).toHaveCount(2)
    await expect(dialog.getByText('Descargas', { exact: true })).toHaveCount(0)
    await files.getByRole('button', { name: 'Contraer Downloads', exact: true }).click()
    await expect(
      files.getByRole('button', { name: 'Expandir Downloads', exact: true })
    ).toBeVisible()
    await files.getByRole('button', { name: 'Expandir Downloads', exact: true }).click()
    await expect(files.getByRole('checkbox', { name: /Paused.txt/ })).toBeChecked()
    await plexo.page.screenshot({ path: testInfo.outputPath('spanish-torrent.png') })
    await plexo.page.keyboard.press('Escape')
  } finally {
    await swarm.stop()
  }
})

for (const [language, nextMonth] of [
  ['ja', '次の月へ'],
  ['ar', 'اذهب إلى الشهر التالي'],
  ['hi', 'अगले महीने पर जाएं'],
  ['de', 'Zum nächsten Monat'],
  ['ne', 'अर्को महिनामा जानुहोस्']
] as const) {
  test(
    language + ' saves, restarts, localizes dialogs and calendars, and returns to English @smoke',
    async ({ plexo, dirs }, testInfo) => {
      const t = (text: string): string => translateText(text, language)
      await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
      let settings = plexo.page.getByRole('dialog', { name: 'Settings', exact: true })
      await settings.getByRole('button', { name: 'Language', exact: true }).click()
      await settings.getByRole('combobox').selectOption(language)
      await settings.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(plexo.page.locator('html')).toHaveAttribute('lang', 'en')
      await expect(plexo.page.locator('html')).toHaveAttribute('dir', 'ltr')

      await changeLanguage(plexo, language)
      await expect(plexo.page.locator('html')).toHaveAttribute('lang', language)
      await expect(plexo.page.locator('html')).toHaveAttribute(
        'dir',
        language === 'ar' ? 'rtl' : 'ltr'
      )
      const saved = JSON.parse(await readFile(join(dirs.userData, 'app-settings.json'), 'utf8'))
      expect(saved.language).toBe(language)
      await plexo.relaunch()
      await expect(plexo.page.locator('html')).toHaveAttribute('lang', language)
      await expect(plexo.page.locator('html')).toHaveAttribute(
        'dir',
        language === 'ar' ? 'rtl' : 'ltr'
      )
      await plexo.page.getByRole('button', { name: t('Settings'), exact: true }).click()
      settings = plexo.page.getByRole('dialog', { name: t('Settings'), exact: true })
      await settings.getByRole('button', { name: t('Language'), exact: true }).click()
      await expect(settings.getByRole('combobox')).toHaveValue(language)
      await plexo.page.screenshot({ path: testInfo.outputPath(language + '-language.png') })
      await settings.getByRole('button', { name: new RegExp('^' + t('All downloads')) }).click()
      const enabled = settings.getByRole('switch', { name: t('Enable download schedule') })
      await enabled.click()
      await expect(enabled).toBeChecked()
      if (language === 'ar') {
        const layout = await settings.evaluate((dialog) => {
          const nav = dialog.querySelector('nav')!.getBoundingClientRect()
          const fieldset = dialog.querySelector('nav + fieldset')!.getBoundingClientRect()
          return {
            navLeft: nav.left,
            contentRight: fieldset.right,
            scrollWidth: dialog.scrollWidth,
            width: dialog.clientWidth
          }
        })
        expect(layout.navLeft).toBeGreaterThanOrEqual(layout.contentRight - 1)
        expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width + 1)
        const track = await enabled.boundingBox()
        await expect
          .poll(async () => {
            const thumb = await enabled.locator('[data-slot="switch-thumb"]').boundingBox()
            return thumb!.x >= track!.x && thumb!.x + thumb!.width < track!.x + track!.width / 2 + 2
          })
          .toBe(true)
        await settings.getByRole('button', { name: t('Mon'), exact: true }).focus()
        await plexo.page.keyboard.press('ArrowLeft')
        await expect(settings.getByRole('button', { name: t('Tue'), exact: true })).toBeFocused()
      }
      await settings.getByRole('button', { name: t('End date'), exact: true }).click()
      const calendar = plexo.page.getByRole('dialog', { name: t('Choose end date') })
      await expect(calendar.getByRole('button', { name: nextMonth, exact: true })).toBeVisible()
      if (language === 'ar') {
        const arrow = calendar.getByRole('button', { name: nextMonth, exact: true }).locator('svg')
        await expect(arrow).toHaveClass(/lucide-chevron-left/)
        expect(await arrow.evaluate((svg) => getComputedStyle(svg).rotate)).toBe('none')
      }
      await expect(calendar.locator('[data-slot="calendar"]')).toHaveAttribute(
        'dir',
        language === 'ar' ? 'rtl' : 'ltr'
      )
      const before = await calendar.locator('.rdp-caption_label').innerText()
      if (language === 'ne') {
        expect(before).toMatch(/[०-९]+ वि\.सं\./)
        expect(before).not.toMatch(/[0-9]/)
        await expect(calendar.getByRole('gridcell').filter({ hasText: /^१५$/ })).toBeVisible()
      }
      await calendar.getByRole('button', { name: nextMonth, exact: true }).click()
      await expect(calendar.locator('.rdp-caption_label')).not.toHaveText(before)
      await plexo.page.screenshot({ path: testInfo.outputPath(language + '-calendar.png') })
      await plexo.page.keyboard.press('Escape')
      await settings.getByRole('button', { name: t('Cancel'), exact: true }).click()
      await plexo.page
        .getByRole('button', { name: t('New download'), exact: true })
        .first()
        .click()
      const download = plexo.page.getByRole('dialog', { name: t('New download'), exact: true })
      const link = download.getByRole('textbox', { name: t('Link'), exact: true })
      await link.fill('https://example.invalid/Paused.zip')
      expect(await link.evaluate((input) => getComputedStyle(input).direction)).toBe('ltr')
      await expect(link).toHaveValue('https://example.invalid/Paused.zip')
      await plexo.page.keyboard.press('Escape')
      await changeLanguage(plexo, 'en')
      await expect(plexo.page.locator('html')).toHaveAttribute('dir', 'ltr')
      await expect(plexo.page.getByRole('button', { name: 'Settings', exact: true })).toBeVisible()
    }
  )
}

test('Nepali BS selection crosses New Year and persists the matching Gregorian schedule date @smoke', async ({
  plexo,
  dirs
}, testInfo) => {
  await plexo.api.updateSettings({
    downloadSchedule: { ...DEFAULT_DOWNLOAD_SCHEDULE, enabled: true, endDate: '2026-04-13' }
  })
  await plexo.relaunch()
  await changeLanguage(plexo, 'ne')
  const open = async (): Promise<ReturnType<typeof plexo.page.getByRole>> => {
    await plexo.page.getByRole('button', { name: 'सेटिङहरू', exact: true }).click()
    const settings = plexo.page.getByRole('dialog', { name: 'सेटिङहरू', exact: true })
    await settings.getByRole('button', { name: /^सबै डाउनलोडहरू/ }).click()
    return settings
  }
  let settings = await open()
  await expect(settings.getByRole('button', { name: 'अन्तिम मिति', exact: true })).toContainText(
    '३० चैत २०८२ वि.सं.'
  )
  await settings.getByRole('button', { name: 'अन्तिम मिति', exact: true }).click()
  const calendar = plexo.page.getByRole('dialog', { name: 'अन्तिम मिति छान्नुहोस्', exact: true })
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('चैत २०८२ वि.सं.')
  const last = calendar.locator('[data-date="2026-04-13"]')
  await last.focus()
  await plexo.page.keyboard.press('ArrowRight')
  await expect(calendar.locator('.rdp-caption_label')).toHaveText('वैशाख २०८३ वि.सं.')
  const first = calendar.locator('[data-date="2026-04-14"]')
  await expect(first).toBeFocused()
  await expect(first).toHaveText('१')
  await plexo.page.screenshot({ path: testInfo.outputPath('nepali-bs-new-year.png') })
  await plexo.page.keyboard.press('Enter')
  await expect(calendar).toBeHidden()
  await expect(settings.getByRole('button', { name: 'अन्तिम मिति', exact: true })).toContainText(
    '१ वैशाख २०८३ वि.सं.'
  )
  await settings.getByRole('button', { name: 'सेभ गर्नुहोस्', exact: true }).click()
  const saved = JSON.parse(await readFile(join(dirs.userData, 'app-settings.json'), 'utf8'))
  expect(saved.downloadSchedule.endDate).toBe('2026-04-14')
  await plexo.relaunch()
  settings = await open()
  await expect(settings.getByRole('button', { name: 'अन्तिम मिति', exact: true })).toContainText(
    '१ वैशाख २०८३ वि.सं.'
  )
  await settings.getByRole('button', { name: 'रद्द गर्नुहोस्', exact: true }).click()
  await changeLanguage(plexo, 'en')
  await plexo.page.getByRole('button', { name: 'Settings', exact: true }).click()
  settings = plexo.page.getByRole('dialog', { name: 'Settings', exact: true })
  await settings.getByRole('button', { name: /^All downloads/ }).click()
  const end = await settings.getByRole('button', { name: 'End date', exact: true }).innerText()
  expect(end).toContain('Apr')
  expect(end).toContain('14')
  expect(end).toContain('2026')
})
