/**
 * THE CLIENT'S POSTS, POSTED FROM A PHONE (C10-7, ADR 0258 point 14; jobs 28 and 69). Hala sends the sheet
 * from the Calendar; Reem opens it with no account, copies each text, posts and presses Published; Hala's
 * Calendar says so. Then what goes wrong on a day like that: the words change while Reem has the post open,
 * her phone loses its line in the middle, two people press, she presses by mistake, the browser will not
 * copy, and the link ends. The desk's half is `postingSheet.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { copied } from './captionSeed'
import { storedPost, toCalendar } from './calendarSeed'
import { act, box, card, DAY, LANGUAGES, later, makeLink, newPages, openCalendar, openPost, openSending, post, postRow, reader, sending, shot, sideways, violations, writer } from './postingSheetHelpers'
import { openProjectByTouch, openProjectRow, runMore, toProjectScreen } from './phoneHelpers'

const MINUTE = 60_000

for (const language of LANGUAGES) {
  const w = DAY[language]

  test(`${language}: the opening day, from the first press to the writer's Calendar`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language)
    await openCalendar(hala, language)
    // The caption as the studio's own Copy gives it.
    await openPost(hala, w.open.title)
    await hala.getByRole('button', { name: 'Copy caption' }).click()
    await expect(hala.getByText('Caption copied.')).toBeVisible()
    const caption = await copied(hala)
    await toCalendar(hala)
    const url = await makeLink(hala, language)
    await hala.keyboard.press('Escape')

    // Nothing but what posting needs left the studio.
    const [html] = pages.heldPages()
    for (const kept of [w.secret, w.film.words, w.lawyer.words]) expect(html).not.toContain(kept)

    const { page: reem } = await reader(browser, pages, url, language)
    await expect(reem.locator('.days h1')).toContainText(w.zone)
    await expect(reem.locator('.days h2')).toHaveText([w.day, w.next])
    await expect(reem.locator('.days [data-day="2027-03-14"] .name bdi:first-child')).toHaveText([w.thread.title, w.open.title, w.film.title].flatMap((title, at) => [title, [w.thread.kind, w.open.kind, w.film.kind][at]!]))
    await expect(postRow(reem, 'open')).toContainText(w.pinned)
    await expect(postRow(reem, 'film').locator('.state')).toHaveText(w.film.stage)
    await expect(postRow(reem, 'lawyer').locator('.state')).toHaveText(w.lawyer.stage)
    expect(await sideways(reem)).toBeLessThanOrEqual(0)
    expect(await violations(reem)).toEqual([])
    await shot(reem, `${language}-days`)

    // The thread: one Copy for each post of it, in order.
    await postRow(reem, 'thread').tap()
    await expect(post(reem, 'thread')).toBeVisible()
    await expect(post(reem, 'thread').locator('.top span')).toHaveText(w.of(1, 3))
    for (const [at, words] of w.thread.words.entries()) {
      const button = box(reem, 'thread', w.thread.box(at + 1)).getByRole('button')
      await button.tap()
      await expect(button).toHaveText(w.copied)
      const text = (await copied(reem))!
      expect(text.replace(/[\u200E\u200F]/g, '')).toBe(words)
    }
    expect(await sideways(reem)).toBeLessThanOrEqual(0)
    await shot(reem, `${language}-thread`, true)
    await later(pages, MINUTE, reem)
    await act(reem, 'thread', w.published).tap()
    await expect(post(reem, 'thread').locator('.said')).toContainText(w.published)
    await expect(act(reem, 'thread', w.published)).toBeHidden()
    await act(reem, 'thread', w.next_).tap()

    // Instagram's: the caption whole, character by character what the studio copies.
    await expect(post(reem, 'open')).toContainText(language === 'ar' ? `الصورة: ${w.open.picture}، من عمر` : `Picture: ${w.open.picture}, by Omar`)
    await expect(post(reem, 'open').locator('h3')).toHaveText([...w.open.boxes])
    await box(reem, 'open', w.open.boxes[0]).getByRole('button').tap()
    await expect(box(reem, 'open', w.open.boxes[0]).getByRole('button')).toHaveText(w.copied)
    expect(await copied(reem)).toBe(caption)
    expect([...caption!].length).toBeGreaterThan(150)
    await expect(box(reem, 'open', w.open.boxes[0]).getByRole('button')).toHaveText(w.copy, { timeout: 4_000 })
    await box(reem, 'open', w.open.boxes[2]).getByRole('button').tap()
    expect(await copied(reem)).toBe(w.open.first)
    expect(await violations(reem)).toEqual([])
    await reem.evaluate(() => scrollTo(0, 0))
    await shot(reem, `${language}-post`)
    await shot(reem, `${language}-post-whole`, true)
    await act(reem, 'open', w.published).tap()
    await expect(act(reem, 'open', w.undo)).toBeVisible()
    await act(reem, 'open', w.next_).tap()

    // Held back: its name, and nothing to copy or press.
    await expect(post(reem, 'film')).toContainText(w.film.stage)
    await expect(post(reem, 'film').getByRole('button')).toHaveText([w.previous, w.next_])
    await expect(act(reem, 'film', w.next_)).toBeDisabled()
    await shot(reem, `${language}-held`)
    await post(reem, 'film').locator('.top a').tap()
    await expect(postRow(reem, 'thread').locator('.state')).toHaveText(w.published)
    await expect(postRow(reem, 'open').locator('.state')).toHaveText(w.published)
    await shot(reem, `${language}-days-after`)

    // Hala comes back to her window: a word, her Calendar, and a version of each.
    await later(pages, 2 * MINUTE, hala)
    await hala.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(hala.getByText('2 posts are published.')).toBeVisible()
    await expect(hala.locator('.tv-counts')).toContainText('2 published')
    for (const title of [w.thread.title, w.open.title]) await expect(card(hala, title)).toContainText('Published')
    await shot(hala, `${language}-calendar`)
    await expect.poll(async () => (await storedPost(hala, 'thread')).episodeStage).toBe('published')
  })

  test(`${language}: the words change while Reem has the post open, and after it is out`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language)
    await openCalendar(hala, language)
    const url = await makeLink(hala, language)
    await hala.keyboard.press('Escape')
    const { page: reem } = await reader(browser, pages, url, language)
    await postRow(reem, 'open').tap()
    const caption = box(reem, 'open', w.open.boxes[0])
    const alt = box(reem, 'open', w.open.boxes[1])
    await alt.scrollIntoViewIfNeeded()

    const change = async (words: string) => {
      if (await hala.locator('.cal-stage').isVisible()) await openPost(hala, w.open.title)
      const line = hala.locator('.ProseMirror [data-section-id="open-0"] .pc-para').first()
      await line.click()
      await hala.keyboard.press('Home')
      await hala.keyboard.insertText(words)
      await hala.keyboard.press('ControlOrMeta+s')
      await expect.poll(async () => JSON.stringify(await storedPost(hala, 'open'))).toContain(words.trim())
      const window = await openSending(hala)
      if ((await window.getByLabel('Page', { exact: true }).inputValue()) !== 'own') await window.getByLabel('Page', { exact: true }).selectOption('post-from')
      await expect(window.getByRole('listitem')).toContainText('1 post changed since')
      await later(pages, MINUTE, hala)
      return window
    }
    const window = await change(`${w.better} `)
    await shot(hala, `${language}-window`)
    await window.getByRole('button', { name: 'Update', exact: true }).click()
    await expect(window.getByRole('listitem')).toContainText('Updated ')
    await expect(window.getByRole('listitem')).not.toContainText('changed since')

    // A finger down on Copy: what is under it stays until it is up, and what it copies is what was shown.
    const button = alt.getByRole('button')
    const before = (await alt.boundingBox())!.y
    await button.dispatchEvent('pointerdown', { bubbles: true })
    await later(pages, MINUTE + 20_000, reem)
    await reem.waitForTimeout(400)
    await expect(caption).not.toContainText(w.better)
    await button.dispatchEvent('pointerup', { bubbles: true })
    await later(pages, 1_000, reem)
    await expect(caption).toContainText(w.better)
    await expect(caption.locator('.news')).toContainText(w.changed)
    await expect(alt.locator('.news')).toHaveCount(0)
    // She is where she was.
    await expect(alt.getByRole('button')).toBeVisible()
    expect(Math.abs((await alt.boundingBox())!.y - before)).toBeLessThan(3)
    await reem.evaluate(() => scrollTo(0, 0))
    await shot(reem, `${language}-changed`)

    await act(reem, 'open', w.published).tap()
    await expect(act(reem, 'open', w.undo)).toBeVisible()
    await hala.keyboard.press('Escape')
    await later(pages, 2 * MINUTE, hala, reem)
    const again = await change(`${w.thread.words[1]} `)
    await again.getByRole('button', { name: 'Update', exact: true }).click()
    await expect(again.getByRole('listitem')).not.toContainText('changed since')
    await later(pages, 2 * MINUTE, reem)
    await expect(post(reem, 'open').locator('.late')).toHaveText(w.late)
    await expect(act(reem, 'open', w.published)).toBeVisible()
    await reem.evaluate(() => scrollTo(0, 0))
    await shot(reem, `${language}-changed-since`)
    // One address all along.
    expect(new Set(pages.asked.filter(({ path }) => path.startsWith('/p/')).map(({ path }) => path.split('/')[2])).size).toBe(1)
    expect(await violations(reem)).toEqual([])
  })

  test(`${language}: no line in the middle, two people, a press by mistake, and a browser that will not copy`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language)
    await openCalendar(hala, language)
    const url = await makeLink(hala, language)
    await hala.keyboard.press('Escape')
    const [{ page: reem, context: phone }, { page: other }] = [await reader(browser, pages, url, language), await reader(browser, pages, url, language)]

    await postRow(reem, 'thread').tap()
    await phone.setOffline(true)
    await phone.route('**/answers', (route) => route.abort('internetdisconnected'))
    const words = box(reem, 'thread', w.thread.box(1)).getByRole('button')
    await words.tap()
    await expect(words).toHaveText(w.copied)
    await act(reem, 'thread', w.published).tap()
    await expect(post(reem, 'thread').locator('.said')).toContainText(w.waits)
    await shot(reem, `${language}-offline`)
    expect(pages.asked.filter(({ method, path }) => method === 'POST' && path.endsWith('/answers'))).toHaveLength(0)
    await phone.unroute('**/answers')
    await phone.setOffline(false)
    await expect(post(reem, 'thread').locator('.said')).not.toContainText(w.waits)
    await expect.poll(() => pages.asked.filter(({ method, path }) => method === 'POST' && path.endsWith('/answers')).length).toBe(1)

    // The other sees it, and presses the next; the first sees that.
    await later(pages, 2 * MINUTE, other)
    await expect(postRow(other, 'thread').locator('.state')).toHaveText(w.published)
    await postRow(other, 'open').tap()
    await act(other, 'open', w.published).tap()
    await expect(act(other, 'open', w.undo)).toBeVisible()
    await later(pages, 2 * MINUTE, reem)
    await act(reem, 'thread', w.next_).tap()
    await expect(act(reem, 'open', w.undo)).toBeVisible()
    // Pressed by mistake.
    await act(reem, 'open', w.undo).tap()
    await expect(act(reem, 'open', w.published)).toBeVisible()
    await later(pages, 2 * MINUTE, hala)
    await hala.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(hala.getByText(/^“.*” is published\.$/)).toBeVisible()
    expect((await storedPost(hala, 'open')).episodeStage).toBe('approved')

    // Refused: the words are selected for her, and nothing is said to be copied.
    await reem.evaluate(() => {
      ;(window as unknown as { heldClipboard: { refused: boolean } }).heldClipboard.refused = true
      document.execCommand = () => false
    })
    const caption = box(reem, 'open', w.open.boxes[0])
    await caption.getByRole('button').tap()
    await expect(caption.getByRole('button')).toHaveText(w.selected)
    expect(await reem.evaluate(() => getSelection()!.toString().replace(/\s+/g, ' ').trim())).toBe((await caption.locator('pre').textContent())!.replace(/\s+/g, ' ').trim())
    await shot(reem, `${language}-selected`)

    // The link ends.
    pages.clock.advanceDays(31)
    await reem.clock.fastForward(2 * MINUTE)
    await expect(reem.getByRole('alert')).toHaveText(w.ended)
  })

  test(`${language}: Hala sends it, and sends it again, from her phone`, async ({ browser, baseURL }) => {
    test.setTimeout(90_000)
    const pages = newPages(baseURL)
    const hala = await writer(browser, pages, language, { viewport: { width: 375, height: 667 } })
    await openProjectByTouch(hala, w.project)
    await toProjectScreen(hala)
    await openProjectRow(hala, 'Calendar')
    await runMore(hala, 'Send a page…')
    const window = sending(hala)
    await expect(window.getByLabel('Page', { exact: true })).toHaveValue('post-from')
    await expect(window.getByRole('checkbox')).toHaveCount(3)
    // X alone: whoever posts there sees nothing of the others.
    for (const name of ['Instagram', 'TikTok']) await window.getByRole('checkbox', { name: new RegExp(name) }).uncheck()
    await window.getByLabel('For', { exact: true }).fill(w.reem)
    expect(await sideways(hala)).toBeLessThanOrEqual(0)
    await shot(hala, `${language}-window-phone`)
    await window.getByRole('button', { name: 'Create link' }).filter({ visible: true }).tap()
    // Its own styles, though Hand off was never opened.
    await expect(window.getByRole('button', { name: 'Copy link' }).first()).toHaveCSS('white-space', 'nowrap')
    const link = window.locator('.share-section .acct-value')
    await expect(link).toBeVisible()
    await expect(window.getByRole('button', { name: 'Update', exact: true })).toBeVisible()
    await shot(hala, `${language}-window-phone-made`)
    const [html] = pages.heldPages()
    expect(html).toContain('post-thread')
    for (const id of ['post-open', 'post-film']) expect(html).not.toContain(id)
    const { page: reem } = await reader(browser, pages, (await link.textContent())!, language)
    await expect(reem.locator('.days a')).toHaveCount(2)
    await later(pages, MINUTE, hala)
    await window.getByRole('button', { name: 'Update', exact: true }).tap()
    await expect(window.getByRole('listitem')).toContainText('Updated ')
    expect(pages.heldPages()).toHaveLength(1)
  })
}
