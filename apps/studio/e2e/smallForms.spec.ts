/**
 * THE SMALL FORMS, at the desk (ADR 0259 point 11), each walked to its end in English and in Arabic: the message
 * by phone (job 24), the emails in their inbox and in their order (18), the words on an ad's picture and two
 * versions of it (21), and the room a checkout's text has (25, 60). The phone's walks are
 * `phone-small-forms.spec.ts`, a tablet's `tablet-small-forms.spec.ts`, two people's `smallFormsShared.spec.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { shot as both } from './approveHelpers'
import { extractZip } from './helpers'
import { LANGUAGES, openPage, openTranslations, SMALL, writeSmall, type Language } from './smallFormsSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })

const inspector = (page: Page) => page.locator('.ed-insp')
const field = (page: Page, name: string) => inspector(page).getByRole(name === 'Room' ? 'spinbutton' : 'textbox', { name, exact: true })
const fact = (page: Page, name: string) => inspector(page).locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key').getByText(name, { exact: true }) })
const charged = (page: Page) => page.locator('.ProseMirror .tv-under')
const pane = (page: Page, name: string) => page.getByRole('complementary', { name, exact: true })
const menu = async (page: Page, ...path: string[]) => {
  for (const name of path) await page.getByRole('menuitem', { name, exact: true }).first().click()
}

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await both(page, name, undefined, 'C9-10')
}
const violations = async (page: Page, ...within: string[]) => {
  await page.waitForTimeout(350)
  const axe = within.reduce((all, one) => all.include(one), new AxeBuilder({ page }))
  return (await axe.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)
}

async function open(page: Page, language: Language, title: string, metadata = {}) {
  page.setDefaultTimeout(15_000)
  await writeSmall(page, language, metadata)
  await page.locator('.project-card', { hasText: SMALL[language].project }).locator('.project-open').click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await openPage(page, title)
}
async function caretIn(page: Page, section: string) {
  await page.locator(`.ProseMirror [data-section-id="${section}"] p`).last().click()
}

for (const language of LANGUAGES) {
  const w = SMALL[language]

  test(`${language}: a message by phone is typed against its count, and the words for stopping go in`, async ({ page }) => {
    await open(page, language, w.text.title)
    const phone = pane(page, 'Phone')
    await expect(phone).toContainText('Nothing written yet')
    await expect(charged(page)).toHaveCount(0)
    await caretIn(page, 'w0')
    await page.keyboard.insertText(w.text.long)
    const counts = w.counts
    await expect(charged(page)).toHaveText(counts.long)
    await expect(charged(page)).toHaveClass(/is-over/)
    // Where the first ends is marked on the page and on the phone, over the same words.
    const second = await page.locator('.ProseMirror .ms-second').allTextContents()
    expect(second.join('')).toBe((await phone.locator('.sent-second').allTextContents()).join(''))
    expect(w.text.long.endsWith(second.join(''))).toBe(true)
    await expect(fact(page, 'Sent as')).toContainText('2 messages')
    await shot(page, `${language}-message-two`)

    await caretIn(page, 'w0')
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(w.text.short)
    await expect(charged(page)).toHaveText(counts.short)
    await expect(page.locator('.ms-second')).toHaveCount(0)
    await page.keyboard.insertText(w.text.stop)
    await expect(charged(page)).toHaveText(counts.stopped)

    // When, to whom and from whom.
    await field(page, 'Goes to').fill(w.list)
    await inspector(page).getByLabel('Day', { exact: true }).fill('2027-03-16')
    await inspector(page).getByLabel('Hour', { exact: true }).fill('09:30')
    await field(page, 'From').fill(w.from)
    await expect(phone.locator('.sent-from')).toHaveText(w.from)
    await expect(page.locator('.ed-statusbar')).toContainText('1 wording')
    expect(await violations(page, '.ed-insp', '.ProseMirror', '.sent')).toEqual([])
    await shot(page, `${language}-message`)
    await page.keyboard.press('ControlOrMeta+s')
    await expect(page.locator('.ed-statusbar')).toContainText('Saved')
    await page.reload()
    await openPage(page, w.text.title)
    await expect(charged(page)).toHaveText(counts.stopped)
    await expect(field(page, 'Goes to')).toHaveValue(w.list)
    await expect(inspector(page).getByLabel('Day', { exact: true })).toHaveValue('2027-03-16')
    await expect(inspector(page).getByLabel('Hour', { exact: true })).toHaveValue('09:30')
  })

  test(`${language}: an email is seen in its inbox, with a name and without`, async ({ page }) => {
    await open(page, language, w.emails[0][0])
    await expect(pane(page, 'Inbox')).toHaveCount(0)
    await page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true }).click()
    const inbox = pane(page, 'Inbox')
    await expect(inbox.locator('.sent-subject')).toHaveText([w.emails[0][1], w.emails[0][1].replace(w.field, '')])
    await page.keyboard.press('Escape')
    await field(page, 'Example').fill(w.example)
    await field(page, 'If missing').fill(w.missing)
    await field(page, 'From').fill(w.from)
    await expect(inbox.locator('.sent-subject')).toHaveText([w.seen.known, w.seen.unknown])
    await expect(inbox.locator('.sent-line b')).toHaveText([w.seen.known, w.seen.unknown])
    await expect(inbox.locator('.sent-from').first()).toHaveText(w.from)
    await field(page, 'Goes to').fill(w.list)
    await inspector(page).getByLabel('Day', { exact: true }).fill('2027-03-14')
    await inspector(page).getByLabel('Hour', { exact: true }).fill('08:00')
    await expect(inbox.locator('.sent-time').first()).toHaveText(/8:00|٨:٠٠/)
    expect(await violations(page, '.ed-insp', '.sent')).toEqual([])
    await shot(page, `${language}-inbox`)
    // The project's, so the next email has them; and its own pane stays as one goes on.
    await openPage(page, w.emails[1][0])
    await expect(inbox.locator('.sent-subject').first()).toHaveText(w.emails[1][1].replace(w.field, w.example))
    // The email itself is as she typed it.
    await expect(page.locator('.ProseMirror')).toContainText(w.field)
    await openPage(page, 'Sequence')
    await expect(page.locator('.sq-step').first()).toContainText(w.list)
    await expect(page.locator('.sq-step').nth(1).locator('.sq-step__day')).toHaveCount(0)
    await shot(page, `${language}-sequence`)
  })

  test(`${language}: the words on an ad's picture, and what its two versions have otherwise`, async ({ page }) => {
    await open(page, language, 'B-1')
    await page.locator('.ed-statusbar').getByRole('button', { name: 'Preview', exact: true }).click()
    await expect(page.locator('.ad-card__image')).toHaveText(w.picture[0])
    expect(await violations(page, '.ad-lens')).toEqual([])
    await shot(page, `${language}-ad`)
    await page.locator('.ad-card__image button').click()
    await expect(page.locator('.ProseMirror')).toBeVisible()
    await expect(fact(page, 'Words')).toContainText(String(w.picture[0].split(' ').length))
    await menu(page, 'View', 'Compare with another page')
    const other = pane(page, 'B-2')
    await expect(other.locator('.cmp-part')).toHaveCount(4)
    // One thing only: the words on the picture.
    await expect(other.locator('.cmp-part').filter({ has: page.locator('.cmp-other') })).toHaveCount(1)
    await expect(other.locator('.cmp-part').filter({ has: page.locator('.cmp-other') })).toContainText(w.picture[1])
    expect(await violations(page, '.mr-pane')).toEqual([])
    await shot(page, `${language}-versions`)
    await other.getByRole('button', { name: w.picture[1] }).click()
    await expect(page.locator('.ProseMirror')).toContainText(w.picture[1])
  })

  test(`${language}: a string says how it stands to its room, in both languages, and the folder says it too`, async ({ page }) => {
    await open(page, language, 'Checkout')
    await caretIn(page, 's0')
    await field(page, 'Room').fill('18')
    await expect(fact(page, 'Length').first()).toContainText(w.room)
    await expect(fact(page, w.otherLanguage.language)).toContainText(w.over)
    await expect(charged(page)).toHaveText(`${w.otherLanguage.language}: ${w.over}`)
    expect(await violations(page, '.ed-insp', '.ProseMirror')).toEqual([])
    await shot(page, `${language}-room`)
    await openTranslations(page)
    await expect(page.locator('.dl-tr-room')).toHaveText([w.room, w.over])
    await page.locator('.dl-tr-field').first().fill('OK')
    await expect(page.locator('.dl-tr-room').nth(1)).toHaveText('16 characters left of 18.')
    await shot(page, `${language}-room-translations`)
    await page.locator('.dl-tr-field').first().fill(w.other)
    await page.keyboard.press('ControlOrMeta+s')

    // Sara's file: the name, the room and by how much each language is over it, with every {field} whole.
    await page.getByRole('button', { name: 'Hand off', exact: true }).click()
    // Nothing is written in the message by phone yet, and a folder is not made of an empty page.
    await page.getByRole('checkbox', { name: w.text.title }).uncheck()
    await shot(page, `${language}-hand-off`)
    const saved = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Make the folder', exact: true }).click()
    const [out, zip] = [test.info().outputPath('folder'), test.info().outputPath('folder.zip')]
    await (await saved).saveAs(zip)
    extractZip(zip, out)
    const file = (end: string) => readdirSync(out, { recursive: true }).map(String).filter((name) => name.endsWith(end)).map((name) => readFileSync(join(out, name), 'utf8')).find((text) => text.includes('skip_week'))!
    const [header, first, second] = file('.csv').trim().split(/\r?\n/)
    expect(header).toMatch(/Room|المساحة/)
    expect(first).toContain('18')
    expect(first).toContain(w.string)
    expect(first).toContain(w.other)
    expect(second).toContain('Start again {date}')
    expect(file('.json')).not.toContain('18')
  })
}
