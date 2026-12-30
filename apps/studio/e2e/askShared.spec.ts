/**
 * A QUESTION WITH SEVERAL PEOPLE ON IT (C9-7, ADR 0259 point 7): two people change one at once, one of
 * them offline; a viewer, a commenter and a visitor by the link; and somebody who leaves the project
 * while a question still names them. The walks are `askAndCatchUp.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { writing } from './approveHelpers'
import { CASE, catchUpRow, comeIn, day, group, openCard, openedBefore, question, row, said, sharedCase, type Case } from './askHelpers'

test.use({ serviceWorkers: 'block' })
const w = CASE.en
const lines = (page: Page, name: string | RegExp) => group(page, name).getByRole('listitem')
const facts = (page: Page) => page.getByRole('complementary', { name: 'Properties' }).getByRole('region', { name: 'Question' })
const asked = (all: Case) => all.server.rooms.get(all.id)!.core.catchUp(null, '', null)

/** Reem's question to Lina, on the first page. */
const withQuestion = (baseURL: string | undefined) =>
  sharedCase(baseURL, 'en', {
    change: ({ page }, { reem, lina }) => {
      page.comments = [question(page, 1, w.price, { body: w.ask, author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina }, by: day(1) })]
    },
  })

test('two people change one question at once, and one of them offline: the last to arrive stands, part by part', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await withQuestion(baseURL)
  const [reem, sami] = [await comeIn(browser, all, all.reem, 'en'), await comeIn(browser, all, all.sami, 'en')]
  for (const page of [reem, sami]) {
    await expect(catchUpRow(page)).toBeVisible({ timeout: 30_000 })
    await catchUpRow(page).click()
  }
  await expect(lines(reem, 'From others')).toHaveCount(1)
  // It is nobody's but Reem's and Lina's.
  await expect(sami.getByRole('main').getByText('Nothing waits for you.')).toBeVisible()
  await row(sami, w.page).click()
  const card = await openCard(sami, w.ask)
  // Reem's network goes. She moves the day; he gives the question to himself.
  all.server.cut(reem.context())
  await lines(reem, 'From others').getByRole('button').first().focus()
  await facts(reem).getByLabel('By', { exact: true }).fill(day(5))
  await card.getByLabel('For', { exact: true }).fill(w.sami)
  await card.getByLabel('For', { exact: true }).press('Enter')
  await expect(catchUpRow(sami)).toHaveText('Catch up1')
  await reem.waitForTimeout(500)
  await expect(lines(reem, 'From others')).toContainText(w.lina)
  all.server.restore(reem.context())
  // Both stand: his name and her day.
  await expect(lines(reem, 'From others')).toContainText(w.sami, { timeout: 60_000 })
  await expect(card.getByLabel('By', { exact: true })).toHaveValue(day(5), { timeout: 30_000 })
  await expect(facts(reem).getByLabel('By', { exact: true })).toHaveValue(day(5))
  expect(asked(all).reminded).toEqual({})
})

test('answered by two at once, both answers stand, and it is the asker’s turn', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await withQuestion(baseURL)
  const pages = [await comeIn(browser, all, all.lina, 'en'), await comeIn(browser, all, all.sami, 'en')]
  await Promise.all(
    pages.map(async (page, at) => {
      await expect(writing(page)).toContainText(w.sections[2][1], { timeout: 30_000 })
      const card = await openCard(page, w.ask)
      await card.getByRole('textbox', { name: 'Reply' }).fill(`${w.answer} ${at}`)
      await card.getByRole('button', { name: 'Reply', exact: true }).last().click()
    }),
  )
  const reem = await comeIn(browser, all, all.reem, 'en')
  await expect(catchUpRow(reem)).toHaveText('Catch up1', { timeout: 30_000 })
  await catchUpRow(reem).click()
  expect(await said(lines(reem, 'For you'))).toContain(`${w.lina} answered “${w.answer} 0”`)
  await lines(reem, 'For you').getByRole('button').first().click()
  await expect(reem.locator('.ed-comment-reply')).toHaveCount(2)
})

test('a viewer reads the question and changes nothing; a visitor by the link has no list', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await withQuestion(baseURL)
  await all.server.setLinkAccess(all.id, all.reem, 'commenter')
  const hala = await comeIn(browser, all, all.hala, 'en')
  await expect(writing(hala)).toContainText(w.sections[2][1], { timeout: 30_000 })
  const card = await openCard(hala, w.ask)
  await expect(card).toContainText(`For ${w.lina}`)
  await expect(card.getByLabel('For', { exact: true })).toHaveCount(0)
  await expect(catchUpRow(hala)).toHaveText('Catch up')
  const visitor = await comeIn(browser, all, null, 'en')
  await expect(writing(visitor)).toContainText(w.sections[2][1], { timeout: 30_000 })
  await visitor.waitForTimeout(1500)
  await expect(catchUpRow(visitor)).toHaveCount(0)
  await expect(await openCard(visitor, w.ask)).toContainText(`For ${w.lina}`)
})

test('somebody who has left the project is still named, and is sent nothing', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await withQuestion(baseURL)
  const lina = await comeIn(browser, all, all.lina, 'en')
  await expect(catchUpRow(lina)).toHaveText('Catch up1', { timeout: 30_000 })
  await expect.poll(() => all.server.sqlite.prepare('SELECT COUNT(*) AS n FROM page_opened WHERE user_id = ?').get(all.lina.id)).toEqual({ n: 1 })
  all.server.sqlite.prepare('DELETE FROM project_member WHERE project_id = ? AND user_id = ?').run(all.id, all.lina.id)
  // What the server held of her goes with her.
  expect(all.server.sqlite.prepare('SELECT COUNT(*) AS n FROM page_opened WHERE user_id = ?').get(all.lina.id)).toEqual({ n: 0 })
  const reem = await comeIn(browser, all, all.reem, 'en')
  await expect(catchUpRow(reem)).toBeVisible({ timeout: 30_000 })
  await catchUpRow(reem).click()
  await expect(lines(reem, 'From others')).toContainText(w.lina)
  await expect(lines(reem, 'From others').getByRole('button', { name: 'Remind' })).toHaveCount(0)
  // And For offers those who are here.
  await lines(reem, 'From others').getByRole('button').first().focus()
  await expect(facts(reem).getByLabel('For', { exact: true })).toHaveValue(w.lina)
  expect((await facts(reem).locator('datalist option').evaluateAll((all) => all.map((one) => (one as HTMLOptionElement).value))).sort()).toEqual([w.reem, w.sami].sort())
})

test('what the others do comes into a list that stands open, and Compare shows the page that was open before it', async ({ browser, baseURL }) => {
  test.setTimeout(180_000)
  const all = await sharedCase(baseURL, 'en', {
    change: ({ email }, { reem, lina }) => {
      email.comments = [question(email, 0, w.words.email, { body: w.ask, author: { id: reem.id, name: w.reem }, for: { id: lina.id, name: w.lina }, by: day(-3) })]
    },
  })
  openedBefore(all, all.reem, ['page', 'strings', 'email', 'brief'], 4)
  const reem = await comeIn(browser, all, all.reem, 'en')
  await expect(writing(reem)).toContainText(w.sections[2][1], { timeout: 30_000 })
  await catchUpRow(reem).click()
  await expect(lines(reem, 'From others')).toContainText('3 days late')

  // Lina answers, and what she answered is late no more, here or on its card.
  const lina = await comeIn(browser, all, all.lina, 'en')
  await expect(writing(lina)).toBeVisible({ timeout: 30_000 })
  await row(lina, w.email).click()
  await expect(writing(lina)).toContainText(w.words.email)
  const card = await openCard(lina, w.ask)
  await expect(card.locator('.ask-said')).toContainText('3 days late')
  await card.getByRole('textbox', { name: 'Reply' }).fill(w.answer)
  await card.getByRole('button', { name: 'Reply', exact: true }).last().click()
  await expect(lines(reem, 'For you')).toContainText(w.answer)
  await expect(card.locator('.ask-said')).toContainText(`For ${w.lina}`)
  await expect(card.locator('.ask-said')).not.toContainText('late')

  // Sami writes on the page she had open before the list.
  const sami = await comeIn(browser, all, all.sami, 'en')
  await expect(writing(sami)).toContainText(w.sections[2][1], { timeout: 30_000 })
  await writing(sami).locator('p').filter({ hasText: w.sections[2][1] }).click()
  await sami.keyboard.press('End')
  await sami.keyboard.type(` ${w.better}`)
  const moved = lines(reem, /^Changed since /).filter({ hasText: w.page })
  await expect(moved).toContainText(w.sami, { timeout: 20_000 })
  await moved.getByRole('button', { name: 'Compare' }).click()
  await expect(reem.locator('.vh-added')).toHaveText(` ${w.better}`)
  await expect(reem.getByRole('main')).not.toContainText('From others')
})
