/**
 * SOME PAGES, UNTIL A DAY, at the desk (C9-12, ADR 0259 point 10): job 14 of
 * `reference/copywriting-studio/08-one-real-job.md` to its end, over the real server's own code. Noura lets
 * Sami into four pages and the settled facts until a day; he works, once with no connection; the day passes.
 */
import { expect, test, type Page } from '@playwright/test'
import { selectWordsIn } from './phoneHelpers'
import { comeIn, day, dayEnds, everythingKept, LANGUAGES, picture, ready, sharedLaunch, W, written } from './somePagesSeed'
import { treeRow } from './twoLanguagesSeed'

test.use({ serviceWorkers: 'block' })
const share = (page: Page) => page.getByRole('dialog', { name: /^Share/ })
const typeAtTheEnd = async (page: Page, words: string) => {
  await written(page).locator('p').last().click()
  await page.keyboard.press('End')
  await page.keyboard.type(words, { delay: 15 })
}

for (const language of LANGUAGES) {
  const w = W[language]
  test(`${language}: job 14, Sami has four pages and the facts until a day`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const look = (page: Page, name: string) => picture(page, `${test.info().project.name}-${language}-${name}`)
    const all = await sharedLaunch(baseURL, language)
    const one = await comeIn(browser, all, all.noura, language)
    await ready(one)

    // Noura invites him: four pages of thirty-one, the facts, until a day.
    await one.getByRole('button', { name: 'Share', exact: true }).click()
    await share(one).getByLabel('Add people by email').fill('sami@example.com')
    await share(one).getByRole('combobox', { name: 'Pages' }).selectOption('some')
    await expect(share(one).getByRole('button', { name: 'Send' })).toBeDisabled()
    const box = (name: string) => share(one).locator('.share-pages label', { hasText: name }).getByRole('checkbox')
    for (const name of ['Facts', w.message, w.style, w.emails]) await box(name).check()
    await share(one).getByRole('button', { name: 'Until…' }).click()
    await share(one).locator('input[type="date"]').fill(day(3))
    await look(one, '1-inviting')
    await share(one).getByRole('button', { name: 'Send' }).click()
    const row = share(one).locator('li', { hasText: 'sami@example.com' })
    await expect(row).toContainText(/4 pages, Facts · until/)
    await look(one, '2-invited')
    await share(one).getByRole('button', { name: 'Done' }).click()

    // Sami has a small project: his four pages and two settled facts, and nothing says that there is more.
    const two = await comeIn(browser, all, all.sami, language)
    await ready(two)
    for (const title of [w.message, w.style, w.emails]) await expect(treeRow(two, title)).toBeVisible()
    await expect(two.getByRole('treeitem', { name: /^Documents/ })).toContainText('4')
    await expect(two.getByRole('treeitem', { name: /^Facts/ })).toContainText('2')
    for (const name of [/^Brief/, /^Sequence/, /^Names and terms/, new RegExp(`^${w.posts}`), new RegExp(`^${w.fee}`)]) await expect(two.getByRole('treeitem', { name })).toHaveCount(0)
    await expect(two.getByRole('button', { name: 'Hand off' })).toHaveCount(0)
    await look(two, '3-sami')
    // What is the project's is greyed, and says why.
    await two.getByRole('menuitem', { name: 'File', exact: true }).click()
    await look(two, '4-file-menu')
    await two.keyboard.press('Escape')
    await two.getByRole('treeitem', { name: /^Facts/ }).click()
    await expect(two.getByRole('button', { name: 'Add a fact' })).toHaveAttribute('aria-disabled', 'true')
    await look(two, '5-facts')
    // What a fact keeps for the project alone has no place on it, and neither has a yes he may not give.
    await two.locator('.fc-fact').first().click()
    const facts = two.getByRole('complementary', { name: 'Properties' })
    await expect(facts.getByLabel('Only if')).toBeVisible()
    for (const name of ['By', 'Why', 'Said by']) await expect(facts.getByLabel(name, { exact: true })).toHaveCount(0)
    await expect(facts.getByRole('button', { name: /^Approve/ })).toHaveCount(0)

    // He writes in an email and asks about it; Noura reads both.
    if ((await treeRow(two, w.emails).getAttribute('aria-expanded')) === 'false') await treeRow(two, w.emails).locator('.pt-twisty-hit').click()
    await treeRow(two, w.four).click()
    await expect(written(two)).toContainText(w.said.four)
    await typeAtTheEnd(two, w.typed)
    await expect.poll(() => all.server.textOf(all.id, 'four')).toContain(w.typed.trim())
    await two.waitForTimeout(300)
    await selectWordsIn(two, '.ProseMirror', w.said.four)
    await two.getByRole('button', { name: 'Add comment' }).first().click()
    await two.locator('textarea[aria-label="Comment"]').fill(w.ask)
    await two.getByRole('button', { name: 'Comment', exact: true }).click()
    await expect.poll(() => all.server.holds(all.id, w.ask)).toBe(true)
    await look(two, '6-writes')

    // Nothing of the rest ever came, and nothing of it is on this device.
    const everything = `${all.server.everythingSent(two.context())}\n${await everythingKept(two)}`
    expect(everything).toContain(w.said.message)
    for (const words of [w.said.fee, w.fee, w.said.post, w.posts, w.brief, w.said.ideas, w.ideas]) expect(everything, words).not.toContain(words)
    // The day comes while he writes with no connection: the project closes by itself, and what he wrote is his.
    dayEnds(all, all.sami, 14_000)
    await two.reload()
    await ready(two)
    await treeRow(two, w.message).click()
    await expect(written(two)).toContainText(w.said.message)
    await typeAtTheEnd(two, '')
    all.server.cut(two.context())
    await typeAtTheEnd(two, w.offline)
    await expect(two.getByText(/are in your Notebook\./)).toBeVisible({ timeout: 25_000 })
    await look(two, '7-the-day-passed')
    await expect(two.getByText(w.said.style)).toHaveCount(0)
    expect(await everythingKept(two)).not.toContain(w.said.style)
    await two.getByRole('button', { name: 'Open', exact: true }).last().click()
    await expect(written(two)).toContainText(w.offline.trim())
    await expect(two.getByRole('dialog', { name: /^You need access/ })).toBeHidden()
    await expect(two.locator('.ed-body').getByRole('listitem').filter({ hasText: w.message })).toHaveCount(1)
    await look(two, '8-in-the-notebook')

    // The day after, with a connection: the link opens nothing, and says so.
    all.server.restore(two.context())
    await two.goto(`/?project=${all.id}`)
    await expect(two.getByRole('dialog', { name: /^You need access/ })).toBeVisible({ timeout: 20_000 })
    await look(two, '9-the-day-after')

    // Noura has what he wrote, with his name, and sees that his time is over.
    expect(all.server.textOf(all.id, 'message')).not.toContain(w.offline.trim())
    await one.getByRole('button', { name: 'Share', exact: true }).click()
    await expect(row).toContainText(/4 pages, Facts · Ended/)
    await look(one, '10-ended')
    await share(one).getByRole('button', { name: 'Done' }).click()
    await treeRow(one, w.emails).locator('.pt-twisty-hit').click()
    await treeRow(one, w.four).click()
    await expect(written(one)).toContainText(w.typed.trim())
    await one.getByRole('tab', { name: 'Comments' }).click()
    await expect(one.locator('.ed-comment', { hasText: w.ask })).toContainText(w.sami)
    await look(one, '11-what-was-his')
    for (const page of [one, two]) await page.context().close()
    all.server.close()
  })
}
