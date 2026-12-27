/**
 * APPROVE, ON A PHONE (C9-5, ADR 0259 point 3; jobs 4, 9, 11, 30 and 35 of the campaign): Lina reads
 * the page and says yes at its foot, to one section from its heading, and to a picture on its own page;
 * Noura sees what changed since, and reads both wordings. The desk's walk is `approve.spec.ts`.
 * Record: `reference/patterns/an-approval.md`.
 */
import { expect, test, type Browser, type Page } from '@playwright/test'
import { BOX, comeIn, LANGUAGES, note, section, shot, team, TIME, type Language, type Team } from './approveHelpers'
import { FILM, filmRecords } from './filmSeed'
import { documentBar, openDocumentMore, writing } from './phoneDocument'
import { expectNoSidewaysScroll, expectTargets, openProjectRow, toProjectScreen } from './phoneHelpers'

test.use({ serviceWorkers: 'block' })

const foot = (page: Page) => page.getByRole('group', { name: 'Answers' })

async function onAPhone(browser: Browser, all: Team, who: 'noura' | 'lina', language: Language): Promise<Page> {
  const page = await comeIn(browser, all, all[who], language, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
  const row = page.getByText(BOX[language].page, { exact: true }).filter({ visible: true }).first()
  await expect(row).toBeVisible({ timeout: 30_000 })
  if (!(await writing(page).isVisible())) await row.tap()
  await expect(writing(page)).toBeVisible()
  await expect(documentBar(page)).toBeVisible()
  return page
}

for (const language of LANGUAGES) {
  const w = BOX[language]
  test(`${language}: a yes at the page's foot, a request, and both wordings`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const all = await team(baseURL, language, 'commenter')
    const lina = await onAPhone(browser, all, 'lina', language)
    await expect(foot(lina).getByRole('button')).toHaveText(['Approve', 'Request a change'])
    await expectTargets(foot(lina))
    await expectNoSidewaysScroll(lina, 'the page with its foot')
    await shot(lina, `${language}-foot`)
    // The foot's room is at the page's end: its bar stands at the top, and the last line is not under the foot.
    expect((await documentBar(lina).boundingBox())!.y).toBeLessThan(2)
    await lina.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await lina.waitForTimeout(300)
    const last = (await section(lina, 6).locator('.pc-para').last().boundingBox())!
    expect(last.y + last.height).toBeLessThanOrEqual((await foot(lina).boundingBox())!.y)

    await foot(lina).getByRole('button', { name: 'Approve' }).tap()
    await expect(foot(lina)).toContainText('Approved,')
    await expect(foot(lina)).toContainText(TIME)
    await expect(foot(lina).getByRole('button')).toHaveText(['Request a change'])
    await shot(lina, `${language}-approved`, ['ink'])

    // Noura changes a line, and reads both wordings on hers. She has no foot.
    const noura = await onAPhone(browser, all, 'noura', language)
    await expect(foot(noura)).toHaveCount(0)
    await noura.evaluate(() => scrollTo(0, 0))
    await section(noura, 1).locator('.pc-para').last().tap({ position: { x: 12, y: 12 } })
    // The tap puts its own caret, a moment later on a phone's Chromium.
    await noura.waitForTimeout(400)
    await section(noura, 1).locator('.pc-para').last().evaluate((line) => {
      const range = document.createRange()
      range.selectNodeContents(line)
      range.collapse(false)
      getSelection()!.removeAllRanges()
      getSelection()!.addRange(range)
    })
    await noura.waitForTimeout(150)
    await noura.keyboard.insertText(` ${w.better}`)
    await expect.poll(async () => (await section(noura, 1).locator('.pc-para').last().textContent())!.trimEnd()).toBe(`${w.sections[1][1]} ${w.better}`)
    for (const page of [noura, lina]) await expect(note(page)).toContainText('Changed since approved')
    await expect(foot(lina).getByRole('button', { name: 'Approve' })).toBeVisible()
    await noura.evaluate(() => (document.activeElement as HTMLElement).blur())
    await note(noura).getByRole('button', { name: 'Compare' }).tap()
    await expect(note(noura).locator('.an-note__words')).toHaveText(w.sections[1][1])
    await expectNoSidewaysScroll(noura, 'both wordings')
    await expectTargets(note(noura))
    await shot(noura, `${language}-changed`)
    const more = await openDocumentMore(noura)
    await more.getByRole('menuitem', { name: 'Properties' }).tap()
    await expect(noura.getByText(new RegExp(`6 of 7 approved`)).first()).toBeVisible()
    await shot(noura, `${language}-properties`, ['ink'])
    await noura.getByRole('button', { name: 'Send a page…' }).filter({ visible: true }).first().tap()
    await expect(noura.getByRole('group', { name: 'Pages' }).getByRole('checkbox')).toHaveCount(4)
    await shot(noura, `${language}-send`, ['ink'])

    // Lina asks for something, from the foot.
    await foot(lina).getByRole('button', { name: 'Request a change' }).tap()
    await lina.getByRole('textbox', { name: 'Change' }).fill(w.change)
    await shot(lina, `${language}-request`)
    await lina.getByRole('button', { name: 'Send' }).filter({ visible: true }).first().tap()
    await expect(lina.getByText('Change requested.', { exact: true })).toBeVisible()
  })

  test(`${language}: one section from its heading, and a picture on its own page`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const all = await team(baseURL, language, 'commenter')
    const lina = await onAPhone(browser, all, 'lina', language)
    await section(lina, 1).locator('.ed-section-more').tap()
    await expect(lina.getByRole('menuitem', { name: 'Approve section' })).toBeVisible()
    await shot(lina, `${language}-section`, ['ink'])
    await lina.getByRole('menuitem', { name: 'Approve section' }).tap()
    await expect(lina.getByText('Section approved.', { exact: true })).toBeVisible()
    // One section is not the page.
    await expect(foot(lina).getByRole('button', { name: 'Approve' })).toBeVisible()

    await documentBar(lina).getByRole('button').first().tap()
    await toProjectScreen(lina)
    await openProjectRow(lina, 'Materials')
    await lina.locator('.phone-materials').getByText(w.picture, { exact: true }).first().tap()
    const picture = lina.locator('.phone-material .an-picture')
    await expect(picture).toBeVisible()
    expect(await picture.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBe(320)
    await expectNoSidewaysScroll(lina, 'the picture')
    await lina.locator('.phone-material').getByRole('button', { name: 'Approve', exact: true }).tap()
    await expect(lina.locator('.phone-material p', { hasText: 'Approved by' })).toContainText(TIME)
    await shot(lina, `${language}-picture`)
  })
}

for (const language of LANGUAGES)
  test(`${language}: a shot of a film is approved from its own ⋯, whole`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = FILM[language]
    const all = await team(baseURL, language, 'commenter', filmRecords(language) as never)
    const film = async (who: 'lina' | 'noura') => {
      const page = await comeIn(browser, all, all[who], language, { ...test.info().project.use, viewport: { width: 390, height: 844 } })
      await expect(page.locator('.phone-bar').first().getByRole('button', { name: /^Back to / })).toBeVisible({ timeout: 30_000 })
      await toProjectScreen(page)
      await openProjectRow(page, 'Calendar')
      await page.locator('.cal-dot-day[data-day="2027-03-09"]').tap()
      await page.locator('.cal-phone [data-post]').filter({ has: page.getByText(w.title, { exact: true }) }).first().tap()
      await expect(page.locator('.tr-time')).toHaveCount(5)
      await expect(documentBar(page)).toBeVisible()
      return page
    }
    const page = await film('lina')
    await expect(foot(page).getByRole('button')).toHaveText(['Approve', 'Request a change'])
    const third = page.locator('.tr-time').nth(2).locator('.tr-more')
    await expect(third).toBeVisible()
    const size = (await third.boundingBox())!
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(43.5)
    await expectNoSidewaysScroll(page, 'a film with its foot')
    await third.scrollIntoViewIfNeeded()
    await shot(page, `${language}-shot-more`)
    await third.tap()
    const menu = page.getByRole('dialog').or(page.getByRole('menu')).filter({ hasText: `${w.one} 3` }).first()
    await expect(menu).toBeVisible()
    await page.getByRole('menuitem', { name: 'Request a change…' }).tap()
    await expect(page.locator('.an-about')).toHaveText(`${w.one} 3`)
    await page.locator('.phone-sheet__word', { hasText: 'Cancel' }).tap()
    await expect(page.locator('.an-about')).toHaveCount(0)
    await third.tap()
    await page.getByRole('menuitem', { name: 'Approve section' }).tap()
    await expect.poll(() => all.server.covered(all.id)).toEqual([['a3', 'b3', 'c3']])

    // Noura changes what is on the screen, and it is said under the shot, by the cell's name.
    const noura = await film('noura')
    const line = noura.locator('[data-section-id="b3"] .pc-para').last()
    await expect(async () => {
      await line.tap()
      await noura.waitForTimeout(400)
      await line.evaluate((element) => getSelection()!.collapse(element, element.childNodes.length))
      await noura.waitForTimeout(150)
      expect(await line.evaluate((element) => element.contains(getSelection()!.anchorNode))).toBe(true)
    }).toPass()
    await noura.keyboard.insertText(` ${BOX[language].better}`)
    for (const one of [noura, page]) {
      await expect(note(one).locator('.an-note__of')).toHaveText(`${w.one} 3${language === 'ar' ? '،' : ','} ${w.heads[2]}`)
      await expect(note(one)).toContainText('Changed since approved')
    }
    await noura.evaluate(() => (document.activeElement as HTMLElement).blur())
    await note(noura).getByRole('button', { name: 'Compare' }).tap()
    await expect(note(noura).locator('.an-note__words')).toHaveText(w.shots[2][2])
    await expectTargets(note(noura))
    await expectNoSidewaysScroll(noura, 'a shot with both wordings')
    await note(noura).scrollIntoViewIfNeeded()
    await shot(noura, `${language}-shot-changed`)
  })
