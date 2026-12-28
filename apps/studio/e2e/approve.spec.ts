/**
 * APPROVE, AT THE DESK (C9-5, ADR 0259 point 3; jobs 4, 9, 30, 35 and 59 of the campaign): a yes with
 * a name and a day, that covers the words it was given for. The phone's walk is
 * `phone-approve.spec.ts`, the tablet's `tablet-approve.spec.ts`.
 * Record: `reference/patterns/an-approval.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { addTo, BOX, campaign, card, comeIn, LANGUAGES, note, section, shot, team, TIME, writing } from './approveHelpers'
import { SERVER } from './pagesStandIn'
import { toCalendar } from './calendarSeed'
import { CAROUSEL, carouselRecords } from './carouselSeed'
import { reloadInLibrary } from './library'

test.use({ serviceWorkers: 'block' })
const DESK = { viewport: { width: 1440, height: 900 } }

const treeRow = (page: Page, title: string) => page.locator('.ed-tree-row, [data-tree-document-id]').filter({ hasText: title }).first()

async function approvals(page: Page, name: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Approvals' }).click()
  await page.getByRole('menuitem', { name, exact: true }).click()
}

for (const language of LANGUAGES) {
  const w = BOX[language]
  test.describe(language, () => {
    test('a yes stands on the words it was given for, and Undo brings it back', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const all = await team(baseURL, language, 'commenter')
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      const lina = await comeIn(browser, all, all.lina, language, DESK)
      for (const page of [noura, lina]) await expect(card(page)).toBeVisible({ timeout: 30_000 })

      await card(lina).getByRole('button', { name: 'Approve' }).click()
      await expect(card(lina).getByRole('listitem')).toHaveCount(1)
      const line = card(noura).getByRole('listitem')
      await expect(line).toContainText(w.client)
      await expect(line).toContainText('Approved')
      await expect(line).toContainText(TIME)
      await expect(card(lina).getByRole('button', { name: 'Approved' })).toBeDisabled()
      await expect(treeRow(noura, w.page)).toContainText('Approved')
      await shot(noura, `${language}-approved`)

      // Noura improves one line.
      await addTo(noura, 1, w.better)
      for (const page of [noura, lina]) {
        await expect(note(page)).toHaveCount(1)
        await expect(note(page)).toContainText('Changed since approved')
        await expect(note(page)).toContainText(w.client)
        await expect(card(page).getByRole('listitem')).toContainText('6 of 7 approved')
        await expect(treeRow(page, w.page)).toContainText('6 of 7')
      }
      await note(noura).getByRole('button', { name: 'Compare' }).click()
      await expect(note(noura).locator('.an-note__words')).toHaveText(w.sections[1][1])
      await expect(section(noura, 1).locator('.an-now').first()).toBeVisible()
      await shot(noura, `${language}-changed`)
      // Lina reads both, and has nothing to put back.
      await note(lina).getByRole('button', { name: 'Compare' }).click()
      await expect(note(lina).locator('.an-note__words')).toBeVisible()
      await expect(note(lina).getByRole('button', { name: 'Put back' })).toHaveCount(0)

      // Undo is a yes again; Redo is not, and Put back is, in one step.
      await writing(noura).locator('.pc-para').first().click()
      await noura.keyboard.press('ControlOrMeta+z')
      for (const page of [noura, lina]) await expect(note(page)).toHaveCount(0)
      await expect(card(lina).getByRole('listitem')).not.toContainText('6 of 7')
      await noura.keyboard.press('ControlOrMeta+Shift+z')
      await expect(note(noura)).toHaveCount(1)
      const put = note(noura).getByRole('button', { name: 'Put back' })
      if (!(await put.isVisible())) await note(noura).getByRole('button', { name: 'Compare' }).click()
      await put.click()
      await expect(note(noura)).toHaveCount(0)
      await expect(section(noura, 1)).not.toContainText(w.better)
      await expect(card(noura).getByRole('listitem')).not.toContainText('6 of 7')

      // Final is a yes to the words too.
      const status = (name: string) => noura.getByRole('radiogroup', { name: 'Status' }).getByRole('radio', { name })
      await noura.getByRole('radiogroup', { name: 'Status' }).getByText('Final', { exact: true }).click()
      await expect(status('Final')).toBeChecked()
      await addTo(noura, 3, w.better)
      await expect(status('Revised')).toBeChecked()
      await writing(noura).locator('.pc-para').first().click()
      await noura.keyboard.press('ControlOrMeta+z')
      await expect(status('Final')).toBeChecked()
    })

    test('two people in one second, a section moved, one added, and one picture', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const all = await team(baseURL, language, 'editor')
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      const lina = await comeIn(browser, all, all.lina, language, DESK)
      for (const page of [noura, lina]) await expect(card(page)).toBeVisible({ timeout: 30_000 })
      // Both offline, so neither has seen the other's when it is given.
      all.server.cut(noura.context())
      all.server.cut(lina.context())
      await Promise.all([noura, lina].map((page) => card(page).getByRole('button', { name: 'Approve' }).click()))
      all.server.restore(noura.context())
      all.server.restore(lina.context())
      for (const page of [noura, lina]) await expect(card(page).getByRole('listitem')).toHaveCount(2, { timeout: 30_000 })

      // The last section to the top: approved still, by both.
      const last = w.sections[6]
      await section(noura, 6).locator('.pc-para').first().click()
      for (let step = 0; step < 6; step += 1) {
        await noura.getByRole('menuitem', { name: 'Insert', exact: true }).click()
        await noura.getByRole('menuitem', { name: /^Move .* up/ }).click()
        await expect(section(noura, 5 - step)).toContainText(last[1])
      }
      await expect(section(lina, 0)).toContainText(last[1])
      for (const page of [noura, lina]) {
        await expect(note(page)).toHaveCount(0)
        for (const line of await card(page).getByRole('listitem').all()) await expect(line).not.toContainText(/\d of \d/)
      }

      // One added is not in either yes, and says so.
      await noura.getByRole('menuitem', { name: 'Insert', exact: true }).click()
      await noura.getByRole('menuitem', { name: /^Add section/ }).click()
      await expect(writing(noura).locator('[data-section-id]')).toHaveCount(8)
      await noura.waitForTimeout(100)
      await noura.keyboard.press('ArrowDown')
      await noura.waitForTimeout(100)
      await noura.keyboard.insertText(w.better)
      for (const page of [noura, lina]) {
        await expect(note(page)).toHaveCount(1)
        await expect(note(page)).toContainText('Added since approved')
        await expect(card(page).getByRole('listitem').first()).toContainText('7 of 8 approved')
      }
      await shot(noura, `${language}-added`)

      // One section alone approved, from the File menu, and one asked about on its words.
      await section(lina, 1).locator('.pc-para').first().click()
      await approvals(lina, 'Approve section')
      await expect(lina.getByText('Section approved.', { exact: true }).or(lina.getByText('You approved this as it is.'))).toBeVisible()

      // The box's own picture, where it is read.
      await noura.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
      const picture = noura.locator('div').filter({ has: noura.locator('> .an-picture') })
      await expect(picture.getByRole('img')).toBeVisible()
      await picture.getByRole('button', { name: 'Approve' }).click()
      await expect(picture.locator('p')).toContainText(w.from)
      await expect(picture.locator('p')).toContainText(TIME)
      await shot(noura, `${language}-picture`)
    })

    test('a change is asked for on the words selected, and is a comment there', async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const all = await team(baseURL, language, 'commenter')
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      const lina = await comeIn(browser, all, all.lina, language, DESK)
      await expect(card(lina)).toBeVisible({ timeout: 30_000 })
      const chosen = w.sections[1][1].split(' ')[0]!
      const first = section(lina, 1).locator('.pc-para').first()
      await expect(async () => {
        await first.dblclick({ position: { x: language === 'ar' ? (await first.boundingBox())!.width - 20 : 20, y: 14 } })
        await lina.waitForTimeout(100)
        expect(await lina.evaluate(() => getSelection()!.toString().trim())).toBe(chosen)
      }).toPass()
      await approvals(lina, 'Request a change…')
      const window = lina.getByRole('dialog', { name: 'Request a change' })
      await expect(window).toBeVisible()
      // The words she chose, and the place of the comment afterwards.
      await expect(window.locator('.an-about')).toHaveText(chosen)
      await expect(window.getByRole('button', { name: 'Send' })).toBeDisabled()
      await window.getByRole('textbox', { name: 'Change' }).fill(w.change)
      await shot(lina, `${language}-request`)
      await window.getByRole('button', { name: 'Send' }).click()
      await expect(lina.getByText('Change requested.', { exact: true })).toBeVisible()
      await expect(card(noura).getByRole('listitem')).toContainText('Asked for a change')
      await noura.getByRole('tab', { name: 'Comments' }).click()
      await expect(noura.getByText(w.change).filter({ visible: true }).first()).toBeVisible()
      await expect(section(noura, 1).locator('.pc-comment')).toHaveText(chosen)
    })

    test('three ideas and a picture by one link, answered with no account, and nothing else leaves', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const all = await team(baseURL, language, 'editor')
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      await expect(card(noura)).toBeVisible({ timeout: 30_000 })
      await card(noura).getByRole('button', { name: 'Send a page…' }).click()
      const window = noura.getByRole('dialog', { name: 'Send a page' })
      const pages = window.getByRole('group', { name: 'Pages' })
      await expect(pages.getByRole('checkbox')).toHaveCount(4)
      await pages.getByRole('checkbox', { name: w.page }).uncheck()
      await expect(window.getByRole('button', { name: 'Create link' })).toBeDisabled()
      for (const [title] of w.ideas) await pages.getByRole('checkbox', { name: title }).check()
      await window.getByRole('checkbox', { name: w.picture, exact: true }).check()
      await window.getByLabel('For').fill(w.boss)
      await shot(noura, `${language}-send`)
      await window.getByRole('button', { name: 'Create link' }).click()
      // Its own styles, though Hand off was never opened.
      await expect(window.getByRole('button', { name: 'Copy link' }).first()).toHaveCSS('white-space', 'nowrap')
      const link = window.locator('.share-section .acct-value')
      await expect(link).toHaveText(new RegExp(`^${SERVER}/p/`))
      const url = (await link.textContent())!
      await window.getByRole('button', { name: 'Close' }).click()

      // What the server holds, read whole.
      const [html] = all.pages.heldPages()
      for (const [title, body] of w.ideas) {
        expect(html).toContain(title)
        expect(html).toContain(body)
      }
      for (const own of [w.brief, w.notes, w.page, w.client, 'noura@example.com', 'rawa', 'box.png', PICTURE, ...w.sections.map(([, body]) => body)]) expect(html).not.toContain(own)

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', serviceWorkers: 'block' })
      await all.pages.attach(context)
      const tareq = await context.newPage()
      await tareq.goto(url)
      const answers = tareq.locator('.katib-answers')
      await expect(answers).toHaveCount(4)
      expect(await tareq.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      const [yes, ask] = language === 'ar' ? ['موافقة', 'طلب تعديل'] : ['Approve', 'Request a change']
      await answers.nth(0).getByRole('button', { name: yes, exact: true }).click()
      await answers.nth(0).locator('input').fill(w.boss)
      await answers.nth(0).locator('form').getByRole('button').first().click()
      await expect(answers.nth(0).getByRole('status')).toContainText(TIME)
      await expect(answers.nth(0).getByRole('button', { name: yes, exact: true })).toBeHidden()
      await answers.nth(1).getByRole('button', { name: ask, exact: true }).click()
      await answers.nth(1).locator('textarea').fill(w.change)
      await tareq.screenshot({ path: test.info().outputPath('asking.png') })
      await answers.nth(1).locator('form').getByRole('button').first().click()
      await expect(answers.nth(1).getByRole('status')).toContainText(TIME)
      await answers.nth(3).getByRole('button', { name: yes, exact: true }).click()
      await expect(answers.nth(3).getByRole('status')).toContainText(TIME)
      await tareq.evaluate(() => scrollTo(0, 0))
      await shot(tareq, `${language}-by-link`, ['ink'])

      // Home, on each idea's own page.
      await reloadInLibrary(noura)
      await expect(noura.getByText('3 new answers.', { exact: true })).toBeVisible({ timeout: 30_000 })
      await treeRow(noura, w.ideas[0][0]).click()
      await expect(card(noura).getByRole('listitem')).toContainText(w.boss)
      await expect(card(noura).getByRole('listitem')).toContainText('by link')
      await treeRow(noura, w.ideas[1][0]).click()
      await expect(card(noura).getByRole('listitem')).toContainText('Asked for a change')
      await noura.getByRole('tab', { name: 'Comments' }).click()
      await expect(noura.getByText(w.change).filter({ visible: true }).first()).toBeVisible()
      await noura.getByRole('tab', { name: 'Inspector' }).click()
      // The other person in the project has them from the project itself.
      const lina = await comeIn(browser, all, all.lina, language, DESK)
      await expect(card(lina)).toBeVisible({ timeout: 30_000 })
      await treeRow(lina, w.ideas[0][0]).click()
      await expect(card(lina).getByRole('listitem')).toContainText(w.boss)

      // Taken back: the link opens nothing.
      await card(noura).getByRole('button', { name: 'Send a page…' }).click()
      await expect(window.getByRole('listitem').first()).toContainText('3 answers')
      await window.getByRole('listitem').first().getByRole('button', { name: 'Delete' }).click()
      await window.getByRole('button', { name: 'Delete link' }).click()
      await expect(window.getByRole('listitem')).toHaveCount(0)
      expect((await tareq.goto(url))?.status()).toBeGreaterThanOrEqual(400)
    })
  })
}

const PICTURE = 'file-of-the-box'

test('a viewer sees who answered and may not', async ({ browser, baseURL }) => {
  const all = await team(baseURL, 'en', 'viewer')
  const lina = await comeIn(browser, all, all.lina, 'en', DESK)
  await expect(card(lina)).toBeVisible({ timeout: 30_000 })
  const approve = card(lina).getByRole('button', { name: 'Approve' })
  await expect(approve).toHaveAttribute('aria-disabled', 'true')
  await approve.click({ force: true })
  await expect(card(lina).getByRole('listitem')).toHaveCount(0)
})

// The Message has its yes and its day on it (job 9), and a post is a page as any other is.
test('the Message and a post are approved as any page is, and a part of either says so when it changes', async ({ browser, baseURL }) => {
  test.setTimeout(120_000)
  const made = campaign('ar')
  const [message, post] = made.documents
  Object.assign(message!, { formatId: 'format.message' })
  Object.assign(post!, { formatId: 'format.x-post' })
  const all = await team(baseURL, 'ar', 'commenter', made)
  const [noura, lina] = [await comeIn(browser, all, all.noura, 'ar', DESK), await comeIn(browser, all, all.lina, 'ar', DESK)]
  for (const [title, at] of [[BOX.ar.page, 1], [BOX.ar.ideas[0][0], 0]] as const) {
    for (const page of [noura, lina]) {
      // A post is in the Calendar's own part of the tree.
      const calendar = page.getByRole('treeitem', { name: /^Calendar/ })
      await expect(calendar).toBeVisible({ timeout: 30_000 })
      if (!(await treeRow(page, title).isVisible())) await calendar.locator('button, [class*=chevron], [class*=twist]').first().click()
      await treeRow(page, title).click()
      await expect(card(page)).toBeVisible({ timeout: 30_000 })
    }
    await card(lina).getByRole('button', { name: 'Approve' }).click()
    await expect(card(noura).getByRole('listitem')).toContainText(BOX.ar.client)
    await expect(card(noura).getByRole('listitem')).toContainText(TIME)
    await addTo(noura, at, BOX.ar.better)
    await expect(note(lina)).toContainText('Changed since approved')
    await shot(noura, at === 1 ? 'ar-message' : 'ar-post', ['ink'])
  }
})

test('a page of ninety sections, in a video, is still written in at once', async ({ browser, baseURL }) => {
  test.setTimeout(150_000)
  const long = Array.from({ length: 90 }, (_, at) => [`Part ${at + 1}`, `Line ${at + 1}. ${'It was a long road and nobody had asked. '.repeat(8)}`] as const)
  const all = await team(baseURL, 'en', 'editor', campaign('en', 'project.long-video', long))
  const noura = await comeIn(browser, all, all.noura, 'en', DESK)
  await expect(card(noura)).toBeVisible({ timeout: 30_000 })
  const typed = async () => {
    await section(noura, 1).locator('.pc-para').first().click()
    const from = Date.now()
    await noura.keyboard.type('abcdefghijklmnopqrst')
    await noura.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    return (Date.now() - from) / 20
  }
  await typed()
  const before = await typed()
  await card(noura).getByRole('button', { name: 'Approve' }).click()
  await expect(card(noura).getByRole('listitem')).toContainText('Approved')
  const after = await typed()
  await expect(note(noura)).toHaveCount(1)
  await expect(card(noura).getByRole('listitem')).toContainText('89 of 90 approved')
  console.log(`a letter in ninety sections: ${before.toFixed(1)} ms before the yes, ${after.toFixed(1)} ms after`)
  expect(after).toBeLessThan(before * 2 + 20)
})

for (const language of LANGUAGES)
  test(`${language}: a slide is approved by its number, and keeps the yes where it is moved to`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = CAROUSEL[language]
    const all = await team(baseURL, language, 'commenter', carouselRecords(language) as never)
    const [noura, lina] = [await comeIn(browser, all, all.noura, language, DESK), await comeIn(browser, all, all.lina, language, DESK)]
    const slides = (page: Page) => writing(page).locator('.sl-row')
    for (const page of [noura, lina]) {
      await expect(writing(page)).toBeVisible({ timeout: 30_000 })
      await toCalendar(page)
      await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: w.title }) }).dblclick()
      await expect(slides(page)).toHaveCount(7)
      await expect(card(page)).toBeVisible()
      // The feed comes in beside the page and the slides take their width.
      await expect(page.locator('.feed-slide__place')).toBeVisible()
      await page.waitForTimeout(300)
    }
    const said = noura.locator('.an-row')

    // She asks about the third, which the window calls by its number, and approves it.
    await slides(lina).nth(2).locator('p').click()
    await lina.waitForTimeout(200)
    await approvals(lina, 'Request a change to the section…')
    const window = lina.getByRole('dialog', { name: 'Request a change' })
    await expect(window.locator('.an-about')).toHaveText(`${w.word} 3`)
    await shot(lina, `${language}-slide-request`, ['ink'])
    await window.getByRole('button', { name: 'Cancel' }).click()
    // Back on the page, her caret is in the third still, so that is the one she approves.
    await expect(lina.locator('.feed-slide__place')).toHaveText('3/7')
    await lina.waitForTimeout(200)
    await approvals(lina, 'Approve section')
    await slides(noura).nth(2).locator('p').click()
    await expect(said).toContainText(BOX[language].client)
    await shot(noura, `${language}-slide-approved`)

    // First now, and approved still.
    for (const _ of [0, 1]) {
      await noura.keyboard.press('Control+Meta+ArrowUp')
      await noura.waitForTimeout(200)
    }
    for (const page of [noura, lina]) await expect(slides(page).first()).toHaveAttribute('data-section-id', 's3')
    await expect(said).toContainText(BOX[language].client)
    await expect(note(noura)).toHaveCount(0)
    await expect(note(lina)).toHaveCount(0)

    // Other words in it, and the yes says so there.
    await addTo(noura, 0, BOX[language].better)
    for (const page of [noura, lina]) await expect(note(page)).toContainText('Changed since approved')
    await shot(noura, `${language}-slide-changed`)

    // By link, each slide has its number under it.
    await card(noura).getByRole('button', { name: 'Send a page…' }).click()
    const sending = noura.getByRole('dialog', { name: 'Send a page' })
    await sending.getByLabel('For').fill(BOX[language].boss)
    await sending.getByRole('button', { name: 'Create link' }).click()
    await expect.poll(() => all.pages.heldPages().length).toBe(1)
    const [html] = all.pages.heldPages()
    for (const at of [1, 2, 7]) expect(html).toContain(`>${at} ${language === 'ar' ? 'من' : 'of'} 7<`)
  })
