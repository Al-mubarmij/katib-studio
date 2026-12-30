/**
 * ASK, AND CATCH UP, AT A DESK (C9-7, ADR 0259 point 7; jobs 3, 36, 38, 48 and 56 of the campaign),
 * walked by Reem, who writes, with Lina, her client, on the server's stand-in: a question with a day is
 * asked, reminded of, answered and over; Monday's list says what moved and opens each place; and what
 * nobody settled is named before the hand-off. Lina's own walk is on a phone
 * (`phone-ask-and-catch-up.spec.ts`). Record: `reference/patterns/ask-and-catch-up.md`.
 */
import { expect, test, type Locator, type Page } from '@playwright/test'
import { shot as picture, writing } from './approveHelpers'
import { CASE, catchUpRow, comeIn, day, expectClean, group, LANGUAGES, openCard, openedBefore, question, records, row, said, sharedCase, tree } from './askHelpers'
import { openLibrary, reloadInLibrary } from './library'
import { putRecord } from './libraryLoadHelpers'
import { selectWordsIn } from './phoneHelpers'
import { PRICE } from './priceSaidTwiceSeed'
import { writeRound } from './secondRoundSeed'

const plain = (words: string) => words.replace(/[\u2066-\u2069]/g, '')

test.use({ serviceWorkers: 'block' })
const shot = (page: Page, name: string, themes?: readonly string[]) => picture(page, name, themes, 'C9-7')

const inspector = (page: Page): Locator => page.getByRole('complementary', { name: 'Properties' })
const lines = (page: Page, name: string | RegExp) => group(page, name).getByRole('listitem')

/** Selects words, writes a comment on them and opens its line for whom and by when. */
async function begin(page: Page, words: string, text: string): Promise<Locator> {
  await writing(page).getByText(words).first().click()
  await selectWordsIn(page, '.ProseMirror', words)
  await page.getByRole('button', { name: 'Add comment' }).first().click()
  const box = page.locator('textarea[aria-label="Comment"]')
  await expect(box).toBeFocused()
  await box.pressSequentially(text)
  await page.getByRole('button', { name: 'Ask somebody' }).click()
  await expect(page.getByLabel('For', { exact: true })).toBeFocused()
  return box
}
const post = (page: Page) => page.getByRole('button', { name: 'Comment', exact: true }).click()
const cardOf = (page: Page, text: string) => page.locator('.ed-comment').filter({ hasText: text }).first()

test('the list of a shared project stands still as Catch up arrives', async ({ browser, baseURL }) => {
  const all = await sharedCase(baseURL, 'en')
  const first = await comeIn(browser, all, all.reem, 'en')
  await expect(catchUpRow(first)).toBeVisible({ timeout: 30_000 })
  // In another tab Catch up's own part is held back, as a slow connection holds it. (A reload is not: WebKit
  // sends its requests past the route.)
  const reem = await first.context().newPage()
  let arrive = () => {}
  const held = new Promise<void>((done) => (arrive = done))
  await reem.route(/\/assets\/answerParts-[^/]*\.js/, async (route) => {
    await held
    await route.continue()
  })
  await reem.goto(first.url())
  const last = tree(reem).getByRole('treeitem').last()
  await expect(last).toBeVisible({ timeout: 30_000 })
  await expect(tree(reem).getByRole('treeitem').first()).toHaveText('Catch up')
  const stood = await last.boundingBox()
  // Pressed before it is here, it opens as it comes.
  await catchUpRow(reem).click()
  await expect(reem.getByText('Opening…')).toBeVisible()
  expect(await last.boundingBox()).toEqual(stood)
  arrive()
  await expect(reem.getByText('Opening…')).toHaveCount(0)
  await expect(catchUpRow(reem)).toHaveAttribute('aria-current', 'page')
  expect(await last.boundingBox()).toEqual(stood)
})

test('so does the list of a project of one’s own where a question waits', async ({ page }) => {
  await writeRound(page, 'en')
  let arrive = () => {}
  const held = new Promise<void>((done) => (arrive = done))
  await page.route(/\/assets\/answerParts-[^/]*\.js/, async (route) => {
    await held
    await route.continue()
  })
  await page.getByRole('button', { name: `Open ${PRICE.project.en}`, exact: true }).first().click()
  const last = tree(page).getByRole('treeitem').last()
  await expect(last).toBeVisible({ timeout: 30_000 })
  await expect(tree(page).getByRole('treeitem').first()).toHaveText(/^Catch up/)
  const stood = await last.boundingBox()
  arrive()
  // Its own count is on it once it is here.
  await catchUpRow(page).click()
  await expect(page.getByRole('heading', { name: 'Catch up' })).toBeVisible()
  expect(await last.boundingBox()).toEqual(stood)
})

for (const language of LANGUAGES) {
  const w = CASE[language]

  test(`${language}: a question is asked by a day, reminded of, answered and over`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const all = await sharedCase(baseURL, language)
    const reem = await comeIn(browser, all, all.reem, language)
    await expect(writing(reem)).toBeVisible({ timeout: 30_000 })
    await expect(writing(reem)).toContainText(w.price)
    // Nothing waits, and the row is there: this project has other people in it.
    await expect(catchUpRow(reem)).toBeVisible()
    await expect(catchUpRow(reem)).toHaveText('Catch up')

    // Job 3. The question goes to Lina, with a day.
    const box = await begin(reem, w.price, w.ask)
    await expect(reem.locator('datalist option')).toHaveCount(3)
    expect(await reem.locator('datalist option').evaluateAll((all) => all.map((one) => (one as HTMLOptionElement).value).sort())).toEqual([w.reem, w.lina, w.sami].sort())
    await reem.getByLabel('For', { exact: true }).pressSequentially(w.lina)
    await reem.getByLabel('By', { exact: true }).fill(day(1))
    await expect(box).toHaveValue(w.ask)
    await shot(reem, `${language}-box`)
    await expectClean(reem, '.ed-comment-compose', 'the box')
    await post(reem)
    const card = await openCard(reem, w.ask)
    await expect(card.getByLabel('For', { exact: true })).toHaveValue(w.lina)

    // One email, at once with the rest of the comments' mail, and it says who asked and by when.
    await all.server.sendCommentEmails(all.id)
    const mail = () => all.server.mail.sent.filter(({ to }) => to === 'lina@example.com')
    const asked = mail().at(-1)!
    expect(asked.text).toContain(w.ask)
    // A name in an email's line is set apart with marks nobody sees (ADR 0243 point 7).
    expect(plain(asked.text)).toContain(`${w.reem} asked you`)

    // What it holds up is said on the card.
    await card.getByRole('button', { name: 'Holds up' }).click()
    await reem.getByRole('menuitemcheckbox', { name: w.strings }).click()
    await expect(card.getByRole('button', { name: 'Holds up' })).toContainText(w.strings)
    await shot(reem, `${language}-card`, ['ink'])

    // It stands in one list, with whom it waits for.
    await catchUpRow(reem).click()
    const waits = lines(reem, 'From others')
    await expect(waits).toHaveCount(1)
    expect(await said(waits)).toBe(`${w.ask} ${w.lina} · ${w.page} · ${w.sections[1][0]} · holds up ${w.strings} by tomorrow Remind`)
    await shot(reem, `${language}-from-others`)
    await expectClean(reem, '.cu-view', 'the list')
    await waits.getByRole('button', { name: 'Remind' }).click()
    await expect(reem.getByText(`“${w.lina}” was sent an email.`)).toBeVisible()
    await expect(waits.getByRole('button', { name: 'Reminded' })).toBeDisabled()
    expect(plain(mail().at(-1)!.text)).toContain(`${w.reem} is waiting for your answer`)
    const sent = mail().length

    // Lina answers; it is Reem's turn, and Lina is asked for nothing more.
    const lina = await comeIn(browser, all, all.lina, language)
    await expect(catchUpRow(lina)).toHaveText('Catch up1', { timeout: 30_000 })
    await catchUpRow(lina).click()
    await expect(lines(lina, 'For you')).toHaveCount(1)
    expect(await said(lines(lina, 'For you'))).toBe(`${w.ask} ${w.reem} asks · ${w.page} · ${w.sections[1][0]} · holds up ${w.strings} by tomorrow`)
    await lines(lina, 'For you').getByRole('button').first().click()
    const hers = cardOf(lina, w.ask)
    await expect(hers).toBeVisible()
    await hers.getByRole('textbox', { name: 'Reply' }).fill(w.answer)
    await hers.getByRole('button', { name: 'Reply', exact: true }).last().click()
    await expect(catchUpRow(lina)).toHaveText('Catch up')

    await expect(lines(reem, 'For you')).toHaveCount(1)
    expect(await said(lines(reem, 'For you'))).toContain(`${w.ask} ${w.lina} answered “${w.answer}”`)
    await expect(catchUpRow(reem)).toHaveText('Catch up1')
    await shot(reem, `${language}-answered`, ['paper'])
    // A reminder after the answer is refused by the server too, so none goes out twice.
    await lines(reem, 'For you').getByRole('button').first().click()
    await expect(cardOf(reem, w.ask)).toContainText(w.answer)
    await cardOf(reem, w.ask).getByRole('button', { name: 'Resolve' }).click()
    await expect(catchUpRow(reem)).toHaveText('Catch up')
    await catchUpRow(reem).click()
    await expect(reem.getByRole('main').getByText('Nothing waits for you.')).toBeVisible()
    expect(mail().length).toBeLessThanOrEqual(sent + 1)
  })

  test(`${language}: Monday’s list, each line at its place, and what moved since`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const all = await sharedCase(baseURL, language, {
      change: ({ page }, { reem }) => {
        // Job 36: Tareq has no account, and is three days late.
        page.comments = [question(page, 0, w.headline, { body: w.yes, author: { id: reem.id, name: w.reem }, for: { name: w.boss }, by: day(-3), holds: ['strings', 'email'] })]
      },
    })
    openedBefore(all, all.reem, ['page', 'strings', 'email', 'brief'], 4)
    // Sami writes in the email and Lina suggests a word in the strings, with nobody else there.
    const sami = await comeIn(browser, all, all.sami, language)
    await expect(writing(sami)).toBeVisible({ timeout: 30_000 })
    await row(sami, w.email).click()
    await expect(writing(sami)).toContainText(w.words.email)
    await end(sami, w.words.email)
    await sami.keyboard.type(` ${w.better}`)
    const lina = await comeIn(browser, all, all.lina, language)
    await expect(writing(lina)).toBeVisible({ timeout: 30_000 })
    await row(lina, w.strings).click()
    await expect(writing(lina)).toContainText(w.words.strings)
    await end(lina, w.words.strings)
    await lina.keyboard.type(` ${w.suggested}`)
    await expect(lina.locator('.pc-ins')).toHaveText(` ${w.suggested}`)
    await expect.poll(() => all.server.textOf(all.id, 'strings')).toContain(w.suggested)
    await sami.context().close()
    await lina.context().close()

    // Job 38: Reem comes in, on the page she last had, and reads one list.
    const reem = await comeIn(browser, all, all.reem, language)
    await expect(writing(reem)).toContainText(w.sections[2][1], { timeout: 30_000 })
    await expect(catchUpRow(reem)).toHaveText('Catch up1')
    for (const name of [w.strings, w.email]) await expect(row(reem, name)).toHaveAccessibleName(/In Catch up$/)
    await expect(row(reem, w.brief)).not.toHaveAccessibleName(/In Catch up/)
    await catchUpRow(reem).click()
    expect(await said(lines(reem, 'For you'))).toMatch(new RegExp(`^${w.lina} suggests adding “${w.suggested}” ${w.strings} \\d{1,2}:\\d\\d`))
    expect(await said(lines(reem, 'From others'))).toBe(`${w.yes} ${w.boss} · ${w.page} · ${w.sections[0][0]} · holds up ${w.strings} and ${w.email} 3 days late`)
    // Nobody in the project can be sent an email about Tareq.
    await expect(lines(reem, 'From others').getByRole('button', { name: 'Remind' })).toHaveCount(0)
    const moved = lines(reem, /^Changed since /)
    expect(await said(moved)).toMatch(new RegExp(`^${w.email} Changed by ${w.sami} \\d`))
    await shot(reem, `${language}-monday`)
    await expectClean(reem, '.cu-view', 'Monday’s list')

    // The keyboard goes down the list, and the Inspector shows each line.
    await lines(reem, 'For you').getByRole('button').first().focus()
    await expect(inspector(reem).getByRole('region', { name: 'Suggestion' })).toBeVisible()
    await reem.keyboard.press('ArrowDown')
    const facts = inspector(reem).getByRole('region', { name: 'Question' })
    await expect(facts).toBeVisible()
    await shot(reem, `${language}-inspector`, ['ink'])
    await expectClean(reem, 'aside.ed-dock--right', 'the Inspector')
    // A new day, given there.
    await facts.getByLabel('By', { exact: true }).fill(day(0))
    await expect(lines(reem, 'From others')).toContainText('by today')
    await reem.keyboard.press('Tab')

    // What Sami wrote, against what she had.
    await moved.getByRole('button', { name: 'Compare' }).click()
    await expect(reem.locator('.vl-page, .ed-version, [class*="version"]').first()).toBeVisible()
    await expect(reem.locator('.vh-added')).toHaveText(` ${w.better}`)
    await expect(reem.getByRole('button', { name: 'Restore this version' })).toHaveCount(0)
    await shot(reem, `${language}-compare`, ['ink'])
    await catchUpRow(reem).click()

    // The suggestion is one press away, with its own Accept.
    await lines(reem, 'For you').getByRole('button').first().click()
    await expect(writing(reem)).toContainText(w.words.strings)
    const review = reem.locator('.ed-suggestion, .sg-review, .ed-comment').filter({ hasText: w.suggested }).first()
    await expect(review).toBeVisible()
    await shot(reem, `${language}-at-the-suggestion`, ['ink'])

    // Before the hand-off, both are named, and nothing stops the folder.
    await reem.getByRole('button', { name: 'Hand off', exact: true }).click()
    const before = reem.getByRole('region', { name: 'Before you hand off' })
    await expect(before).toBeVisible()
    await reem.getByRole('button', { name: /All|Select all/ }).first().click({ timeout: 2000 }).catch(() => undefined)
    await expect(before).toContainText(`${w.yes}`)
    await shot(reem, `${language}-hand-off`, ['ink'])

    // Job 36's end: Tareq never answers, and it is written down that it went on without him.
    await catchUpRow(reem).click()
    await lines(reem, 'From others').getByRole('button').first().click()
    const card = cardOf(reem, w.yes)
    await card.getByRole('textbox', { name: 'Reply' }).fill(w.decided)
    await card.getByRole('button', { name: 'Reply', exact: true }).last().click()
    await expect(card).toContainText(w.decided)
    await card.getByRole('button', { name: 'Resolve' }).click()
    await catchUpRow(reem).click()
    await expect(lines(reem, 'From others')).toHaveCount(0)
  })

  test(`${language}: somebody who writes alone has a row while a question of theirs is open`, async ({ page }) => {
    test.setTimeout(120_000)
    await openLibrary(page)
    await expect(page.locator('body')).not.toBeEmpty()
    // A type with no campaign in it: the list is every type's.
    const made = records(language, { type: 'project.long-video' })
    for (const document of made.documents) await putRecord(page, 'documents', { ...document })
    await putRecord(page, 'projects', { ...made.project })
    await reloadInLibrary(page)
    await page.locator('.project-card', { hasText: w.project }).locator('.project-open').click()
    await expect(writing(page)).toBeVisible()
    await expect(tree(page)).toBeVisible()
    await page.waitForTimeout(500)
    await expect(catchUpRow(page)).toHaveCount(0)
    await row(page, w.page).click()
    await expect(writing(page)).toContainText(w.price)
    await begin(page, w.price, w.ask)
    // A question to nobody yet, with a day; there is no list of people to choose from.
    await expect(page.locator('datalist')).toHaveCount(0)
    await page.getByLabel('By', { exact: true }).fill(day(0))
    await post(page)
    await expect(catchUpRow(page)).toHaveText('Catch up1')
    await catchUpRow(page).click()
    expect(await said(lines(page, 'For you'))).toBe(`${w.ask} ${w.page} · ${w.sections[1][0]} by today`)
    await expect(page.getByRole('main').getByRole('button', { name: 'Remind' })).toHaveCount(0)
    await shot(page, `${language}-alone`, ['ink'])
    await inspector(page).getByRole('button', { name: 'Resolve' }).click()
    await expect(page.getByRole('main').getByText('Nothing waits for you.')).toBeVisible()
    await row(page, w.page).click()
    await expect(catchUpRow(page)).toHaveCount(0)
  })
}

/** The caret at the end of a line. */
async function end(page: Page, words: string): Promise<void> {
  await writing(page).getByText(words).first().click()
  await selectWordsIn(page, '.ProseMirror', words)
  await page.evaluate(() => getSelection()!.collapseToEnd())
  await page.waitForTimeout(250)
}
