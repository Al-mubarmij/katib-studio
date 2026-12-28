/**
 * AN ANSWER GIVEN IN THE STUDIO MOVES A POST'S STAGE as one by link does (C10-9, ADR 0258 point 15): an
 * editor's own in one act and one Undo, a commenter's by the studio of an editor, open or opened later.
 */
import { expect, test, type Page } from '@playwright/test'
import { card, comeIn, shot, team } from './approveHelpers'
import { cafeRecords, LANGUAGES, postsOf, toCalendar } from './calendarSeed'

test.use({ serviceWorkers: 'block' })
const DESK = { viewport: { width: 1440, height: 900 } }

const cardOf = (page: Page, title: string) => page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: new RegExp(`^${title}$`) }) })
const stage = (page: Page) => page.getByRole('combobox', { name: 'Stage' })
/** Opens a post from the month. */
async function open(page: Page, title: string): Promise<void> {
  await toCalendar(page)
  await cardOf(page, title).dblclick()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await expect(stage(page)).toBeVisible()
}

for (const language of LANGUAGES)
  test(`${language}: an editor’s yes in one Undo, and a commenter’s brought home once`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const posts = postsOf(language)
    const [review, out] = [posts[3]!, posts[2]!]
    const made = cafeRecords(language)
    // Words to answer, and one that is out.
    for (const doc of made.documents) if (doc.day) doc.sections[0]!.body = `${doc.title}.`
    made.documents.find(({ id }) => id === out.id)!.episodeStage = 'published'
    const all = await team(baseURL, language, 'commenter', made as never)
    const versions = () => all.server.versionsOf(all.id, review.id).map((label) => label.replace(/, .*/, ''))
    const noura = await comeIn(browser, all, all.noura, language, DESK)
    const lina = await comeIn(browser, all, all.lina, language, DESK)
    for (const page of [noura, lina]) await expect(card(page)).toBeVisible({ timeout: 30_000 })

    // Noura's own: the stage goes with it, and one Undo takes both back.
    await open(noura, review.title)
    await expect(stage(noura)).toHaveValue('review')
    await card(noura).getByRole('button', { name: 'Approve' }).click()
    await expect(stage(noura)).toHaveValue('approved')
    await expect(card(noura).getByRole('listitem')).toHaveCount(1)
    await shot(noura, `${language}-answer-editor`, ['ink', 'paper'], 'C10-9')
    await expect.poll(versions).toEqual([`Approved by ${all.noura.name}`])
    await noura.locator('.ProseMirror .pc-para').first().click()
    await noura.keyboard.press('ControlOrMeta+z')
    await expect(stage(noura)).toHaveValue('review')
    await expect(card(noura).getByRole('listitem')).toHaveCount(0)

    // Lina's, while Noura has another page open.
    await open(noura, out.title)
    await open(lina, review.title)
    await card(lina).getByRole('button', { name: 'Approve' }).click()
    const notice = noura.getByText(`“\u2068${review.title}\u2069” is approved.`)
    await expect(notice).toBeVisible()
    await shot(noura, `${language}-answer-brought-home`, ['ink'], 'C10-9')
    await expect(stage(lina)).toHaveValue('approved')
    expect(versions().filter((label) => label === `Approved by ${all.lina.name}`)).toHaveLength(1)
    // It is no step of Noura's Undo.
    await noura.locator('.ProseMirror .pc-para').first().click()
    await noura.keyboard.press('ControlOrMeta+z')
    await noura.waitForTimeout(500)
    await expect(stage(lina)).toHaveValue('approved')
    // One that is out stays out, and says so.
    await card(noura).getByRole('button', { name: 'Approve' }).click()
    await expect(noura.getByText(`“\u2068${out.title}\u2069” is approved. It is published already.`)).toBeVisible()
    await expect(stage(noura)).toHaveValue('published')

    // With nobody there who may change a stage, it waits for whoever opens the project next.
    await noura.context().close()
    await card(lina).getByRole('button', { name: 'Request a change…' }).click()
    await lina.getByRole('textbox', { name: 'Change', exact: true }).fill('…')
    await lina.getByRole('button', { name: 'Send', exact: true }).click()
    await open(lina, posts[0]!.title)
    await expect(stage(lina)).toHaveValue('approved')
    await card(lina).getByRole('button', { name: 'Request a change…' }).click()
    await lina.getByRole('textbox', { name: 'Change', exact: true }).fill('…')
    await lina.getByRole('button', { name: 'Send', exact: true }).click()
    await lina.waitForTimeout(500)
    await expect(stage(lina)).toHaveValue('approved')
    const again = await comeIn(browser, all, all.noura, language, DESK)
    await expect(again.getByText('Changes are requested on 2 posts.')).toBeVisible({ timeout: 30_000 })
    await expect(stage(lina)).toHaveValue('review')
  })
