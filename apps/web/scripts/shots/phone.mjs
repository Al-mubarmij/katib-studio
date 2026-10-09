/**
 * The phone pictures, English and Arabic (ADR 0151, row web-4; the phone studio is ADR 0247).
 *
 * The phone is a phone app, not the desk shrunk (ADR 0247): the Library, the project's own
 * screen, the document's page under one top bar, the Outline as a sheet, the instruments as
 * screens. Each picture is one of those screens as the built studio draws it in a touch
 * profile (Pixel 7: coarse pointer, touch, a phone-sized window), reached by TAPS the way a
 * writer reaches it. The selectors are the ones `apps/studio/e2e/phoneHelpers.ts` and
 * `phoneDocument.ts` already use for the phone's own checks, so this capture breaks where
 * those do, when a phone control changes its name.
 *
 * ENGLISH is the tutorial project; ARABIC is a new Arabic project with the tutorial's own
 * Arabic opening written in (`arabic-text.mjs`). The chrome stays English in both.
 *
 * The one picture that is not the app itself is the hand-off folder's `00-START-HERE.html`
 * opened on a phone: it is what the editor receives, made by the studio, extracted with the
 * operating system's own unzip (`apps/studio/e2e/coreflow.spec.ts` states why an independent
 * extractor is the proof).
 */
import { expect } from '@playwright/test'
import { ARABIC, PACE } from './arabic-text.mjs'
import { animationsDone, PICTURES, settle, take } from './common.mjs'

const bar = (page) => page.locator('.phone-bar:visible').first()
const documentBar = (page) => page.locator('.phone-document-bar .phone-bar')
const writing = (page) => page.locator('.ProseMirror').first()
const onTheLibrary = (page) => bar(page).getByRole('heading', { level: 1, name: 'Library' })

async function openLibrary(page) {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'New project' })).toBeVisible()
}

/** Whatever is open, Back climbs one screen, until the project's own screen (it reads
 *  "Back to the Library"). */
async function toProjectScreen(page) {
  const anyBack = page.locator('.phone-bar').first().getByRole('button', { name: /^Back to / })
  const onProject = page.locator('.phone-bar').first().getByRole('button', { name: 'Back to the Library' })
  for (let step = 0; step < 6; step++) {
    await expect(anyBack).toBeVisible()
    if (await onProject.count()) return
    const name = await anyBack.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent ?? '')
    await anyBack.tap()
    await expect(anyBack).not.toHaveAccessibleName(name)
  }
  await expect(onProject).toBeVisible()
}

/** On a phone a project opens on its own screen with the document last open marked; that row
 *  opens the page. */
async function openTheDocument(page) {
  const row = page.locator('.phone-project-screen .phone-item.is-current .phone-item__main')
  await expect(row).toBeVisible()
  await row.tap()
  await expect(writing(page)).toBeVisible()
}

async function atTop(page) {
  await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined))
  await page.evaluate(() => window.scrollTo(0, 0))
  await animationsDone(page)
  await page.waitForTimeout(300)
}

async function openOutline(page) {
  await documentBar(page).getByRole('button', { name: 'Outline' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Outline' })
  await expect(sheet).toBeVisible()
  await animationsDone(page)
  await page.waitForTimeout(300)
  return sheet
}

/** The four screens both languages have: the page, its Outline, the project's screen, the Library. */
async function shootTheFour(page, language) {
  const spec = { form: 'phone', language }
  await atTop(page)
  await take(page, { ...spec, name: 'document', subject: 'the document\'s page under its one top bar' })

  const sheet = await openOutline(page)
  await take(page, { ...spec, name: 'outline', subject: 'the Outline sheet over the page' })
  await sheet.getByRole('button', { name: 'Close' }).tap()
  await expect(sheet).toBeHidden()

  await toProjectScreen(page)
  // On a phone a writer's own project saves as it changes, a moment after the writing stops
  // (ADR 0247 point 7): the project's header says "Unsaved changes" until it has.
  await expect(page.getByText('Unsaved changes')).toBeHidden({ timeout: 20_000 })
  await animationsDone(page)
  await settle(page)
  await take(page, { ...spec, name: 'project', subject: 'the project\'s own screen: what it holds' })

  await bar(page).getByRole('button', { name: 'Back to the Library' }).tap()
  await expect(onTheLibrary(page)).toBeVisible()
  await expect(page.locator('.phone-project').first()).toBeVisible()
  await animationsDone(page)
  await settle(page)
  await take(page, { ...spec, name: 'library', subject: 'the Library with the project in it' })
}

/* ------------------------------------------------------------------------------------------
 * ENGLISH
 * ---------------------------------------------------------------------------------------- */

export async function capturePhoneEnglish(context, step) {
  const page = await context.newPage()
  await step('phone: open the tutorial project', async () => {
    await openLibrary(page)
    await page.getByRole('button', { name: 'Open the tutorial project' }).first().tap()
    await expect(page.locator('.ed-root')).toBeVisible()
    await toProjectScreen(page)
    await openTheDocument(page)
    await expect(writing(page)).toContainText('coffee', { timeout: 20_000 })
    await expect(documentBar(page)).toBeVisible()
  })
  await step('phone: the Brief, an instrument screen', async () => {
    // Taken first, from the project's screen the tutorial opens on, while the page is still unwritten on.
    await toProjectScreen(page)
    await page.locator('.phone-item').filter({ hasText: 'Brief' }).first().locator('.phone-item__main').tap()
    await expect(page.locator('.phone-instrument > .phone-bar').first().getByRole('heading', { level: 1, name: 'Brief' })).toBeVisible()
    await animationsDone(page)
    await settle(page)
    await page.evaluate(() => window.scrollTo(0, 0))
    await take(page, { form: 'phone', language: 'en', name: 'brief', subject: 'the Brief, filled in, as a phone screen' })
    await page.locator('.phone-instrument > .phone-bar').first().getByRole('button', { name: /^Back to / }).tap()
    await openTheDocument(page)
  })
  await step('phone: document, Outline, project, Library', () => shootTheFour(page, 'en'))
  await page.close()
}

/* ------------------------------------------------------------------------------------------
 * ARABIC
 * ---------------------------------------------------------------------------------------- */

/** New project by touch, Language set to Arabic (the window's own row, the owner's ruling of
 *  2026-09-26), then the tutorial's Arabic opening written into the page. */
async function newArabicProjectByTouch(page) {
  await page.getByRole('button', { name: 'New project' }).tap()
  const window = page.locator('.phone-new-project[role="dialog"]')
  await page.getByRole('menu', { name: 'New' }).getByRole('menuitem', { name: 'New project…' }).tap()
  const option = (list, label) =>
    list.locator('label.phone-option').filter({ has: page.locator('.phone-item__line1', { hasText: new RegExp(`^${label}$`) }) })
  await option(window, 'YouTube video').tap()
  await window.locator('button.phone-choice').tap()
  const languages = window.getByRole('group', { name: 'Language' })
  await option(languages, 'Arabic').tap()
  await expect(languages).toBeHidden()
  await window.getByRole('button', { name: 'Create' }).tap()
  await openTheDocument(page)

  const sections = page.locator('.ProseMirror .pc-section')
  await sections.nth(0).locator('.pc-para').first().tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.first)
  await page.waitForTimeout(PACE)
  await page.keyboard.press('Enter')
  // ProseMirror under a phone's agent leaves Enter to the phone and splits the paragraph itself
  // 200ms later when the phone did not (prosemirror-view, `lastIOSEnter`).
  await page.waitForTimeout(PACE + 250)
  await page.keyboard.insertText(ARABIC.second)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-heading-text').tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.heading)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-para').first().tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.third)
  await page.waitForTimeout(PACE)
  await expect(sections.nth(1).locator('.pc-heading-text')).toHaveText(ARABIC.heading)
  await expect(sections.nth(0).locator('.pc-para')).toHaveCount(2)
}

export async function capturePhoneArabic(context, step) {
  const page = await context.newPage()
  await step('phone: an Arabic project, written', async () => {
    await openLibrary(page)
    await newArabicProjectByTouch(page)
  })
  await step('phone: document, Outline, project, Library (Arabic)', () => shootTheFour(page, 'ar'))
  await page.close()
}

/* ------------------------------------------------------------------------------------------
 * THE HAND-OFF FOLDER, ON A PHONE
 * ---------------------------------------------------------------------------------------- */

export async function captureHandoffIndexOnPhone(browser, contextOptions, indexPath, step) {
  await step('the hand-off folder opened on a phone', async () => {
    const context = await browser.newContext(contextOptions)
    const page = await context.newPage()
    await page.goto(`file://${indexPath}`)
    await page.waitForLoadState('load')
    const text = (await page.locator('body').innerText()).trim()
    if (text.length < 40) throw new Error(`00-START-HERE.html loaded with almost no text (${text.length} chars): likely blank`)
    await take(page, { form: 'phone', language: 'en', name: 'handoff-index', subject: '00-START-HERE.html open in a phone browser, the file index' })
    await context.close()
  })
}

export { PICTURES }
