/**
 * A DAY THAT MOVED IS TOLD, AND ONE REMINDER HOLDS EVERY QUESTION (ADR 0259 point 7): Noura moves the
 * month about, and Reem, who has one of the posts to make, comes in to one line for it; Noura reminds
 * Lina once, and one email comes with all that Lina still owes. On a phone and on a tablet:
 * `phone-moved-day.spec.ts`, `tablet-moved-day.spec.ts`. Record: `reference/patterns/ask-and-catch-up.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { shot as picture, writing } from './approveHelpers'
import { CASE, catchUpRow, comeIn, day, expectClean, group, LANGUAGES, openCard, openedBefore, question, said, sharedCase, tree } from './askHelpers'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { gigDocument, NIGHT } from './gigSeed'
import { BACK, everyPage, lastText, MOVED, movedCase, moveInCalendar, movesOf, NOBODYS, PEOPLE, titleAt } from './movedDaySeed'
import { manuscript } from './rolesSeed'
import { actDocuments, actProject } from './setSeed'

test.use({ serviceWorkers: 'block' })
const shot = (page: Page, name: string, themes?: readonly string[]) => picture(page, name, themes, 'L1')
/** The project's own numerals, for the check to read, and a day's short name without «ال», which Safari
 *  leaves out and the others write. */
const latin = (text: string) => text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/ال(?=اثنين|أربعاء|جمعة)/g, '')
const lines = (page: Page, name: string | RegExp) => group(page, name).getByRole('listitem')

for (const language of LANGUAGES) {
  const w = PEOPLE[language]
  const [moved, back, nobodys] = [MOVED, BACK, NOBODYS].map((at) => titleAt(language, at)) as [string, string, string]

  test(`${language}: Noura moves three posts, and Reem comes in to the one that is hers`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const all = await movedCase(baseURL, language)
    for (const person of [all.reem, all.sami, all.noura]) openedBefore(all, person, everyPage(language), 1)
    const noura = await comeIn(browser, all, all.noura, language)
    await expect(writing(noura)).toBeVisible({ timeout: 30_000 })
    await noura.getByRole('treeitem', { name: /^Calendar/ }).first().click()
    await moveInCalendar(noura, moved, ['on', 'on', 'week'], language)
    await moveInCalendar(noura, back, ['on', 'back'], language)
    await moveInCalendar(noura, nobodys, ['on'], language)
    await expect.poll(() => movesOf(all, `post-${MOVED}`).length).toBe(3)

    // Hers is one line, first day to last; the one that came back is not told; the one nobody is named on is
    // among what changed.
    const reem = await comeIn(browser, all, all.reem, language)
    await expect(catchUpRow(reem)).toHaveText(/^Catch up\D*1$/, { timeout: 30_000 })
    await catchUpRow(reem).click()
    await expect(lines(reem, 'For you')).toHaveCount(1)
    const [from, to, other] = language === 'ar' ? ['اثنين 8 مارس', 'أربعاء 17 مارس', 'جمعة 12 مارس'] : ['Mon 8 Mar', 'Wed 17 Mar', 'Fri 12 Mar']
    const line = await said(lines(reem, 'For you'))
    expect(line.startsWith(moved)).toBe(true)
    expect(latin(line)).toContain(`Moved from ${from} to ${to} by ${w.noura}`)
    const changed = lines(reem, /^Changed since /)
    await expect(changed.filter({ hasText: back })).toHaveCount(0)
    expect(latin(await said(changed.filter({ hasText: nobodys })))).toContain(`to ${other} by ${w.noura}`)
    await lines(reem, 'For you').getByRole('button').first().focus()
    const facts = reem.getByRole('complementary', { name: 'Properties' })
    await expect(facts).toContainText('Moved')
    expect(await reem.locator('.cu-view').evaluate((view) => view.scrollWidth - view.clientWidth)).toBe(0)
    await shot(reem, `${language}-moved`)
    await expectClean(reem, '.cu-view', 'the list')
    await expectClean(reem, '.ed-dock--right', 'its facts')

    // Moved again while the list is open, and the line follows; one press goes to the post, and it is told no more.
    await moveInCalendar(noura, moved, ['on'], language)
    await expect.poll(async () => latin(await said(lines(reem, 'For you')))).toMatch(language === 'ar' ? /18 مارس/ : /18 Mar/)
    await lines(reem, 'For you').getByRole('button').first().click()
    await expect(reem.getByRole('main').getByRole('heading', { level: 1, name: moved })).toBeVisible()
    // A post's feed has the Navigator's room (ADR 0258).
    if (!(await tree(reem).isVisible())) await reem.getByRole('button', { name: 'Navigator', exact: true }).click()
    await expect(catchUpRow(reem)).toHaveText(/^Catch up$/)

    // Sami makes none of them and reads it among the rest; nobody is told of their own.
    const sami = await comeIn(browser, all, all.sami, language)
    await expect(writing(sami)).toBeVisible({ timeout: 30_000 })
    await catchUpRow(sami).click()
    await expect(lines(sami, /^Changed since /).filter({ hasText: moved })).toContainText('Moved from')
    // What counts for him is the question he owes.
    await expect(lines(sami, 'For you')).toHaveCount(1)
    await catchUpRow(noura).click()
    await expect(lines(noura, 'From others').first()).toBeVisible()
    await expect(noura.getByRole('main')).not.toContainText('Moved from')
    // The studio sent nobody an email for a day.
    expect(all.server.mail.sent).toEqual([])
  })

  test(`${language}: Noura reminds Lina once, of everything Lina still owes`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const all = await movedCase(baseURL, language)
    const noura = await comeIn(browser, all, all.noura, language)
    await expect(writing(noura)).toBeVisible({ timeout: 30_000 })
    await catchUpRow(noura).click()
    const waits = group(noura, 'From others').getByRole('list', { name: w.lina }).getByRole('listitem')
    await expect(waits).toHaveCount(3)
    await expect(group(noura, 'From others').getByRole('heading', { level: 3 })).toHaveText([new RegExp(w.lina), new RegExp(w.sami)])
    // A name stands on its own side, level with the questions under it.
    expect(
      await group(noura, 'From others').evaluate((others) =>
        [...others.querySelectorAll('.cu-person__name')].map((name) => {
          const [mine, theirs] = [name, others.querySelector('.cu-line__title')!].map((one) => one.getBoundingClientRect())
          return Math.round(Math.abs(mine!.right - theirs!.right) + Math.abs(mine!.left - theirs!.left))
        }),
      ),
    ).toEqual([0, 0])
    expect((await said(waits.first())).startsWith(w.asks[1].slice(0, 20))).toBe(true)
    expect(await noura.locator('.cu-view').evaluate((view) => view.scrollWidth - view.clientWidth)).toBe(0)
    await shot(noura, `${language}-owes`)
    await expectClean(noura, '.cu-view', 'the list')
    // One was answered in the meantime, and Noura's list has it as her turn.
    const lina = await comeIn(browser, all, all.lina, language)
    await catchUpRow(lina).click({ timeout: 30_000 })
    await lines(lina, 'For you').filter({ hasText: w.asks[0] }).getByRole('button').first().click()
    const card = await openCard(lina, w.asks[0])
    await card.getByRole('textbox', { name: 'Reply' }).fill(w.answer)
    await card.getByRole('button', { name: 'Reply', exact: true }).last().click()
    const remind = group(noura, 'From others').getByRole('button', { name: 'Remind of all' })
    await expect(waits).toHaveCount(2, { timeout: 20_000 })
    await remind.dblclick()
    await expect(group(noura, 'From others').getByRole('button', { name: 'Reminded' })).toHaveCount(3)
    expect(all.server.mail.sent).toHaveLength(1)
    const text = lastText(all)
    expect(all.server.mail.sent[0]!.to).toBe('lina@example.com')
    expect(text).toContain(w.asks[1])
    expect(text).toContain(w.asks[2])
    expect(text).not.toContain(w.asks[0])
    expect(text.indexOf(w.asks[1])).toBeLessThan(text.indexOf(w.asks[2]))
    expect(text).toContain(titleAt(language, MOVED))
    await shot(noura, `${language}-reminded`, ['paper'])
    // The email itself, as Lina's mail app draws it, on a phone's width.
    const mail = await noura.context().newPage()
    await mail.setViewportSize({ width: 390, height: 844 })
    await mail.setContent(all.server.mail.sent[0]!.html)
    expect(await mail.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await shot(mail, `${language}-email`, ['paper'])
  })
}

for (const type of ['project.video', 'project.podcast'])
  test(`a ${type.slice(8)} reminds of one and of all alike`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = CASE.en
    const all = await sharedCase(baseURL, 'en', {
      type,
      change: ({ page, strings, email }, { reem, lina, sami }) => {
        const asks = (id: string, name: string) => ({ author: { id: reem.id, name: w.reem }, for: { id, name } })
        page.comments = [question(page, 1, w.price, { ...asks(lina.id, w.lina), body: w.ask, by: day(2) })]
        strings.comments = [question(strings, 0, w.words.strings, { ...asks(lina.id, w.lina), body: w.yes })]
        email.comments = [question(email, 0, w.words.email, { ...asks(sami.id, w.sami), body: w.note })]
      },
    })
    const reem = await comeIn(browser, all, all.reem, 'en')
    await expect(catchUpRow(reem)).toBeVisible({ timeout: 30_000 })
    await catchUpRow(reem).click()
    const of = (name: string) => group(reem, 'From others').getByRole('list', { name })
    await of(w.sami).getByRole('button', { name: 'Remind' }).click()
    await expect(of(w.sami).getByRole('button', { name: 'Reminded' })).toBeDisabled()
    expect(lastText(all)).toContain(`${w.reem} is waiting for your answer`)
    await of(w.lina).getByRole('button', { name: 'Remind' }).last().click()
    await expect(of(w.lina).getByRole('button', { name: 'Reminded' })).toHaveCount(1)
    // One went today, and the other did not: all of them go again, together.
    await group(reem, 'From others').getByRole('button', { name: 'Remind of all' }).click()
    await expect(of(w.lina).getByRole('button', { name: 'Reminded' })).toHaveCount(2)
    expect(all.server.mail.sent).toHaveLength(3)
    expect(lastText(all)).toContain('2 questions are waiting for your answer')
  })

test('a night of a stand-up act that moved is read among what changed', async ({ browser, baseURL }) => {
  test.setTimeout(150_000)
  const act = await sharedCase(baseURL, 'en')
  const documents = [...actDocuments('en'), gigDocument('en', { id: 'gig', place: NIGHT.en.club, day: '2027-03-04', told: [[0]] })]
  const id = await act.server.createProject(act.reem, buildProjectSeed({ project: actProject('en', documents), documents, takes: {}, cuts: {}, savedLines: [] }, manuscript))
  await act.server.share(id, act.reem, act.sami, 'editor')
  const all = { ...act, id }
  openedBefore(all, all.sami, documents.map((one) => one.id), 1)
  const reem = await comeIn(browser, all, all.reem, 'en')
  await reem.getByRole('treeitem', { name: /^Gigs/ }).locator('.pt-twisty-hit').click({ timeout: 30_000 })
  await reem.getByRole('treeitem', { name: new RegExp(NIGHT.en.club) }).click()
  await reem.getByRole('complementary', { name: 'Properties' }).getByLabel('Day', { exact: true }).fill('2027-03-11')
  await expect.poll(() => movesOf(all, 'gig').length).toBe(1)
  const sami = await comeIn(browser, all, all.sami, 'en')
  await catchUpRow(sami).click({ timeout: 30_000 })
  await expect(lines(sami, /^Changed since /)).toContainText('Moved from')
  expect(await said(lines(sami, /^Changed since /))).toContain(`Moved from Thu 4 Mar to Thu 11 Mar by ${CASE.en.reem}`)
})
