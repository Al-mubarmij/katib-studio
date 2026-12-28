/**
 * APPROVE, ON A FILM (C9-5 with C10-5; ADR 0259 point 3, ADR 0258), at the desk: a yes is for the whole
 * shot, a request names the cell it is about, and what changed since names the cell that changed. The yes
 * stays with the shot when it is moved, taken out and brought back, by Undo and from Cuts. A phone's
 * check is in `phone-approve.spec.ts`. Record: `reference/patterns/an-approval.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { addTo, BOX, card, comeIn, LANGUAGES, note, shot, team, writing } from './approveHelpers'
import { toCalendar } from './calendarSeed'
import { FILM, filmRecords } from './filmSeed'
import { reloadInLibrary } from './library'

test.use({ serviceWorkers: 'block' })
const DESK = { viewport: { width: 1440, height: 900 } }

const cell = (page: Page, id: string) => writing(page).locator(`[data-section-id="${id}"]`)
const orderOf = (page: Page) => writing(page).locator('[data-section-id]').evaluateAll((all) => all.map((one) => one.getAttribute('data-section-id')))
const row = (at: number) => [`a${at}`, `b${at}`, `c${at}`]
const start = [...[1, 2, 3, 4, 5].flatMap(row), 'cap']

async function into(page: Page, id: string): Promise<void> {
  await cell(page, id).locator('p').last().click()
  await page.waitForTimeout(200)
}
async function approvals(page: Page, name: string): Promise<void> {
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Approvals' }).click()
  await page.getByRole('menuitem', { name, exact: true }).click()
}

for (const language of LANGUAGES)
  test(`${language}: a shot is approved whole, and its yes goes where it goes`, async ({ browser, baseURL }) => {
    test.setTimeout(180_000)
    const w = FILM[language]
    const comma = language === 'ar' ? '،' : ','
    const [, seen, screen, saidHead] = w.heads
    const called = (at: number, head: string) => `${w.one} ${at}${comma} ${head}`
    const all = await team(baseURL, language, 'commenter', filmRecords(language) as never)
    const [noura, lina] = [await comeIn(browser, all, all.noura, language, DESK), await comeIn(browser, all, all.lina, language, DESK)]
    const both = [noura, lina]
    for (const page of both) {
      await expect(writing(page)).toBeVisible({ timeout: 30_000 })
      await toCalendar(page)
      await page.locator('.cal-grid .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: w.title }) }).dblclick()
      await expect(page.locator('.tr-time')).toHaveCount(5)
      await expect(page.locator('.feed-steps')).toBeVisible()
      await expect(card(page)).toBeVisible()
    }
    const said = noura.locator('.an-row')
    const order = async (is: string[]) => {
      for (const page of both) await expect.poll(() => orderOf(page)).toEqual(is)
    }

    await order(start)

    // A request is about the cell she is in, by its own name, and about the shot from its first.
    const window = lina.getByRole('dialog', { name: 'Request a change' })
    for (const [id, name] of [['b3', called(3, screen)], ['a3', `${w.one} 3`]] as const) {
      await into(lina, id)
      await approvals(lina, 'Request a change to the section…')
      await expect(window.locator('.an-about')).toHaveText(name)
      if (id === 'b3') await shot(lina, `${language}-shot-request`, ['ink'])
      await window.getByRole('button', { name: 'Cancel' }).click()
      await expect(window).toHaveCount(0)
      await lina.waitForTimeout(200)
    }

    // Approved from one cell, it is the shot that is approved, and no other.
    await into(lina, 'b3')
    await approvals(lina, 'Approve section')
    for (const id of row(3)) {
      await into(noura, id)
      await expect(said, id).toContainText(BOX[language].client)
    }
    // Five shots and the caption: one of six, as the page's own lists count them.
    await expect(card(noura).getByRole('listitem')).toContainText('1 of 6 approved')
    await shot(noura, `${language}-shot-approved`)
    await into(noura, 'b2')
    await expect(said).toHaveCount(0)

    // First now, and approved still.
    await into(noura, 'c3')
    for (const _ of [0, 1]) {
      await noura.keyboard.press('Control+Meta+ArrowUp')
      await noura.waitForTimeout(200)
    }
    const moved = [...row(3), ...row(1), ...row(2), ...row(4), ...row(5), 'cap']
    await order(moved)
    await expect(said).toContainText('Approved')

    // Other words on the screen, and the yes says so under the shot, by the cell's name.
    await addTo(noura, moved.indexOf('b3'), BOX[language].better)
    for (const page of both) {
      await expect(note(page)).toHaveCount(1)
      await expect(note(page).locator('.an-note__of')).toHaveText(called(1, screen))
      await expect(note(page)).toContainText('Changed since approved')
      // Under the whole shot, and over the next.
      const box = (await note(page).boundingBox())!
      for (const id of row(3)) {
        const above = (await cell(page, id).boundingBox())!
        expect(box.y, id).toBeGreaterThanOrEqual(above.y + above.height - 1)
      }
      expect(box.y + box.height).toBeLessThanOrEqual((await cell(page, 'a1').boundingBox())!.y + 1)
    }
    await note(noura).getByRole('button', { name: 'Compare' }).click()
    await expect(note(noura).locator('.an-note__words')).toHaveText(w.shots[2][2])
    await expect(cell(noura, 'b3').locator('.an-now').first()).toBeVisible()
    await shot(noura, `${language}-shot-changed`)
    await note(noura).getByRole('button', { name: 'Put back' }).click()
    for (const page of both) await expect(note(page)).toHaveCount(0)
    await into(noura, 'b3')
    await expect(said).toContainText('Approved')

    // Taken out, and back with its yes: by Undo, and from Cuts.
    const takeOut = async () => {
      await into(noura, 'b3')
      await cell(noura, 'c3').hover()
      await writing(noura).locator('.tr-cell.is-row').getByRole('button', { name: /^Remove/ }).first().click()
      await order(moved.slice(3))
    }
    const stands = async () => {
      await order(moved)
      for (const id of ['a3', 'b3']) {
        await into(noura, id)
        await expect(said, id).toContainText('Approved')
      }
      for (const page of both) await expect(note(page)).toHaveCount(0)
    }
    await takeOut()
    await noura.waitForTimeout(150)
    await noura.keyboard.press('ControlOrMeta+z')
    await stands()
    await takeOut()
    await noura.getByRole('button', { name: 'Navigator', exact: true }).click()
    await noura.getByRole('treeitem', { name: /^Calendar/ }).first().focus()
    await noura.keyboard.press('ArrowRight')
    await noura.getByRole('treeitem').filter({ hasText: /^Cuts/ }).click()
    await noura.locator('.ed-cuts-item').getByRole('button', { name: 'Restore', exact: true }).click()
    await stands()

    // The whole film approved, a shot that comes after says so once.
    await card(lina).getByRole('button', { name: 'Approve', exact: true }).click()
    await expect(card(noura).getByRole('listitem')).toContainText('Approved')
    await into(noura, 'c2')
    await cell(noura, 'c2').hover()
    await writing(noura).locator('.tr-cell.is-row').getByRole('button', { name: /^Add/ }).first().click()
    await expect(noura.locator('.tr-time')).toHaveCount(6)
    await noura.waitForTimeout(300)
    await noura.keyboard.type('x', { delay: 15 })
    await noura.keyboard.press('Tab')
    await noura.waitForTimeout(150)
    await noura.keyboard.type('y', { delay: 15 })
    for (const page of both) {
      await expect(note(page)).toHaveCount(1)
      await expect(note(page)).toHaveText('Added since approved')
      await expect(card(page).getByRole('listitem')).toContainText('6 of 7 approved')
    }
    await shot(noura, `${language}-shot-added`, ['ink'])

    // By link, each cell is headed as the page calls it, under its shot.
    await card(noura).getByRole('button', { name: 'Send a page…' }).click()
    const sending = noura.getByRole('dialog', { name: 'Send a page' })
    await sending.getByLabel('For', { exact: true }).fill(BOX[language].boss)
    await sending.getByRole('button', { name: 'Create link' }).click()
    await expect.poll(() => all.pages.heldPages().length).toBe(1)
    const url = (await sending.locator('.share-section .acct-value').textContent())!
    await sending.getByRole('button', { name: 'Close' }).click()
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', serviceWorkers: 'block' })
    await all.pages.attach(context)
    const tareq = await context.newPage()
    await tareq.goto(url)
    const shots = tareq.locator('.rows > li')
    await expect(shots).toHaveCount(6)
    await expect(shots.nth(0).locator('.head')).toHaveText(`${w.one} 1`)
    await expect(shots.nth(0).locator('h3')).toHaveText([seen, screen, saidHead])
    await expect(shots.nth(5).locator('.head')).toHaveText(`${w.one} 6`)
    await expect(shots.nth(5).locator('h3').first()).toHaveText(seen)
    expect(await tareq.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await shot(tareq, `${language}-shot-by-link`, ['ink'])
    const reel = tareq.locator('article')
    await reel.getByRole('button', { name: language === 'ar' ? 'موافقة' : 'Approve', exact: true }).click()
    await reel.locator('input').fill(BOX[language].boss)
    await reel.locator('form').getByRole('button').first().click()
    await expect(reel.locator('.look')).toBeHidden()
    await expect(reel.locator('.fold')).toContainText(language === 'ar' ? 'موافقة' : 'Approved')

    // Home, on every shot, the new one with them.
    await reloadInLibrary(noura)
    await expect(noura.getByText('1 new answer.', { exact: true })).toBeVisible({ timeout: 30_000 })
    for (const id of ['b3', 'a5']) {
      await into(noura, id)
      await expect(said.filter({ hasText: BOX[language].boss }), id).toContainText('by link')
    }
    await expect(note(noura)).toHaveCount(0)
  })
