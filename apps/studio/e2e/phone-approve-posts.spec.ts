/**
 * THE CLIENT ANSWERS THE MONTH FROM A PHONE (C10-8, ADR 0258 point 15; jobs 40 and 57). Noura sends 28 posts;
 * Lina opens one address, in a taxi, with no account. Then what goes wrong on a day like that: she stops
 * half way, her phone loses its line, somebody else has the link too, the words change under her, and
 * Noura sends it again. The desk's half is `approvePosts.spec.ts`.
 */
import { expect, test, type Page } from '@playwright/test'
import { storedPost } from './calendarSeed'
import { answersHeld, approves, asksFor, client, count, fillWindow, fold, HOUR, LANGUAGES, later, MINUTE, newPages, noura, openProject, post, press, SECRET, sending, settled, shot, titleOf, toMarch, WORDS } from './approvePostsHelpers'
import { openDocumentMore } from './phoneDocument'
import { expectTargets, openProjectByTouch, openProjectRow, runMore, toProjectScreen } from './phoneHelpers'
import { card, openSending, sideways, violations } from './postingSheetHelpers'
import { reloadInLibrary } from './library'

const focusOn = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('focus')))

for (const language of LANGUAGES) {
  const w = WORDS[language]

  test(`${language}: 28 posts in a taxi, and the rest tomorrow`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language)
    await openProject(writer, language)
    await toMarch(writer)
    const window = await openSending(writer)
    await window.getByLabel('Page', { exact: true }).selectOption('approve')
    await expect(window.getByRole('group', { name: 'Posts' }).getByRole('checkbox')).toHaveCount(29)
    await expect(window.getByRole('checkbox', { name: /^All posts/ })).toBeChecked()
    await shot(writer, `${language}-window`)
    const url = await fillWindow(writer, w.lina)
    await writer.keyboard.press('Escape')
    const [html] = pages.heldPages()
    for (const kept of [SECRET, 'Omar', 'كيس فارغ على طاولة.']) expect(html).not.toContain(kept)

    const { page: lina } = await client(browser, pages, url, language)
    await expect(lina.locator(language === 'ar' ? 'html[lang=ar][dir=rtl]' : 'html[lang=en]:not([dir])')).toHaveCount(1)
    await expect(lina.locator('article[data-of]')).toHaveCount(28)
    await expect(count(lina, w.waiting)).toContainText('28')
    await expect(lina.getByRole('heading', { level: 2 })).toHaveText(Array.from({ length: 28 }, (_, at) => new RegExp(`^${titleOf(at).replace(/[?.]/g, '\\$&')}`)))
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    expect(await violations(lina)).toEqual([])
    await expectTargets(post(lina, 1))
    await shot(lina, `${language}-opened`)
    await shot(lina, `${language}-whole`, true)

    // The first yes asks her name, once.
    await approves(lina, 1, language, w.lina)
    await approves(lina, 2, language)
    await expect(post(lina, 2).locator('input')).toHaveCount(1)
    await expect(post(lina, 2).locator('input')).toBeHidden()
    await expect(fold(post(lina, 1))).toContainText(w.approved)
    expect(answersHeld(pages).map(({ on, said, authorName }) => [on, said, authorName])).toEqual([['1', 'approved', w.lina], ['2', 'approved', w.lina]])
    await approves(lina, 3, language)

    // The post of 4 March, 20:00: a change, in words.
    await post(lina, 4).scrollIntoViewIfNeeded()
    await expect(post(lina, 4).locator('.when')).toContainText('20:00')
    await press(post(lina, 4), w.ask).click()
    await post(lina, 4).locator('textarea').fill(w.asks)
    await shot(lina, `${language}-asking`)
    // The page is closed at a red light with the words half written, and opened again.
    await reloadInLibrary(lina)
    await expect(lina.locator('.counts')).toBeVisible()
    await expect(post(lina, 4).locator('textarea')).toHaveValue(w.asks)
    await expect(post(lina, 4)).toBeInViewport()
    await press(post(lina, 4), w.send).click()
    await expect(fold(post(lina, 4))).toContainText(w.asked)
    await settled(lina)
    await expect(count(lina, w.change)).toContainText('1')
    await shot(lina, `${language}-answered`)

    // The carousel, its slides stepped and swiped, each with its number.
    const slides = post(lina, 7)
    await slides.scrollIntoViewIfNeeded()
    const seen = (at: number) => slides.getByText(w.slide(at), { exact: true })
    await expect(seen(1)).toBeInViewport({ ratio: 0.9 })
    await press(slides, w.next).click()
    await expect(seen(2)).toBeInViewport({ ratio: 0.9 })
    await slides.locator('.slides').evaluate((strip) => strip.scrollTo({ left: strip.scrollWidth * (getComputedStyle(strip).direction === 'rtl' ? -1 : 1) }))
    await expect(seen(7)).toBeInViewport({ ratio: 0.9 })
    await expect(press(slides, w.next)).toBeDisabled()
    await shot(lina, `${language}-slides`)
    for (const [at, kind] of [[2, 'thread'], [6, 'stories'], [8, 'film']] as const) {
      if (at === 2) await fold(post(lina, 2)).click()
      await post(lina, at).evaluate((element) => element.scrollIntoView({ block: 'start' }))
      await shot(lina, `${language}-${kind}`)
    }
    await fold(post(lina, 2)).click()
    await settled(lina)

    // Tomorrow, on the same phone: where she stopped.
    await later(pages, 18 * HOUR, lina)
    await reloadInLibrary(lina)
    await expect(lina.locator('.counts')).toBeVisible()
    await expect(count(lina, w.waiting)).toContainText('24')
    await expect(post(lina, 5)).toBeInViewport()
    await expect(post(lina, 5).locator('input')).toBeHidden()
    for (let at = 5; at <= 28; at += 1) await (at === 9 || at === 12 ? asksFor(lina, at, language, `${at}: 12`) : approves(lina, at, language))
    await expect(count(lina, w.waiting)).toContainText('0')
    await expect(count(lina, w.approved)).toContainText('25')
    await expect(count(lina, w.change)).toContainText('3')
    expect(await violations(lina)).toEqual([])
    await lina.evaluate(() => scrollTo(0, 0))
    await shot(lina, `${language}-all-answered`)
    // Only the ones she wants changed.
    await count(lina, w.change).click()
    await expect(lina.locator('article[data-of]:visible')).toHaveCount(3)

    // Noura comes back to her window: her Calendar says it, and who.
    await later(pages, 0, writer)
    await writer.clock.fastForward(18 * HOUR + 2 * MINUTE)
    await focusOn(writer)
    await expect(writer.getByText('25 posts are approved. Changes are requested on 3 posts.')).toBeVisible()
    await expect(writer.locator('.tv-counts')).toContainText('approved')
    await expect.poll(async () => (await storedPost(writer, 'p8')).episodeStage).toBe('approved')
    expect((await storedPost(writer, 'p4')).episodeStage).toBe('review')
    await card(writer, titleOf(7)).click()
    const answers = writer.getByRole('region', { name: 'Answers' })
    await expect(answers).toContainText(w.lina)
    await expect(answers).toContainText('Approved')
    await expect(answers).toContainText('by link')
    await shot(writer, `${language}-calendar`)
    await card(writer, titleOf(3)).click()
    await expect(answers).toContainText('Asked for a change')
    await expect(answers).toContainText(w.asks)
    await card(writer, titleOf(3)).dblclick()
    // On its own page it is a comment, in Comments.
    await expect(writer.getByRole('heading', { level: 1, name: titleOf(3) })).toBeVisible()
    await writer.getByRole('tab', { name: 'Comments' }).click()
    await expect(writer.getByRole('tabpanel', { name: 'Comments' })).toContainText(w.asks)
    await shot(writer, `${language}-post-asked`)
  })

  test(`${language}: no line, two people, and the words change under her`, async ({ browser, baseURL }) => {
    test.setTimeout(240_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language)
    await openProject(writer, language)
    await toMarch(writer)
    await openSending(writer)
    const url = await fillWindow(writer, w.lina)
    await writer.keyboard.press('Escape')
    const small = { viewport: { width: 320, height: 568 } }
    const [{ page: lina, context: phone }, { page: hala }] = [await client(browser, pages, url, language, small), await client(browser, pages, url, language)]
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    await shot(lina, `${language}-320`)
    await expectTargets(post(lina, 1))
    await approves(lina, 1, language, w.lina)

    // A tunnel.
    await phone.setOffline(true)
    await phone.route('**/answers', (route) => route.abort('internetdisconnected'))
    await approves(lina, 2, language)
    await asksFor(lina, 3, language, w.asks)
    await expect(fold(post(lina, 2))).toContainText(w.unsent)
    await expect(fold(post(lina, 3))).toContainText(w.unsent)
    await expect(count(lina, w.waiting)).toContainText('25')
    await shot(lina, `${language}-320-offline`)
    expect(answersHeld(pages)).toHaveLength(1)
    await phone.unroute('**/answers')
    await phone.setOffline(false)
    await lina.evaluate(() => {
      dispatchEvent(new Event('online'))
    })
    await expect(fold(post(lina, 3))).not.toContainText(w.unsent)
    await expect(fold(post(lina, 2))).not.toContainText(w.unsent)
    expect(answersHeld(pages).map(({ on, said }) => [on, said])).toEqual([['1', 'approved'], ['2', 'approved'], ['3', 'change']])

    // Hala has the link too, sees those three answered, and answers the fourth.
    await later(pages, 2 * MINUTE, hala)
    await expect(count(hala, w.waiting)).toContainText('25')
    await approves(hala, 4, language, w.hala)
    await later(pages, 2 * MINUTE, lina)
    await expect(count(lina, w.waiting)).toContainText('24')

    // Noura changes the words of one Lina approved, and Updates while Lina reads the fifth.
    await writer.clock.fastForward(5 * MINUTE)
    await focusOn(writer)
    await expect(writer.getByText('3 posts are approved. A change is requested on')).toBeVisible()
    await card(writer, titleOf(0)).dblclick()
    const line = writer.locator('.ProseMirror [data-section-id="p1-0"] .pc-para').first()
    await line.click()
    await writer.keyboard.press('Home')
    await writer.keyboard.insertText('مرحبا. ')
    await writer.keyboard.press('ControlOrMeta+s')
    await expect.poll(async () => JSON.stringify(await storedPost(writer, 'p1'))).toContain('مرحبا. ')
    await toMarch(writer)
    await expect(card(writer, titleOf(1)).getByRole('img', { name: 'Approved' })).toBeVisible()
    await expect(card(writer, titleOf(0)).getByRole('img', { name: 'Approved' })).toHaveCount(0)
    await card(writer, titleOf(0)).click()
    await expect(writer.getByRole('region', { name: 'Answers' })).toContainText('3 of 4 approved')
    const window = await openSending(writer)
    await window.getByLabel('Page', { exact: true }).selectOption('approve')
    await expect(window.getByRole('listitem').filter({ hasText: w.lina })).toContainText('1 post changed since')
    await shot(writer, `${language}-send-again`)
    await window.getByRole('button', { name: 'Update', exact: true }).click()
    await expect(window.getByRole('listitem').filter({ hasText: w.lina })).toContainText('Updated ')
    await expect(window.getByRole('listitem').filter({ hasText: w.lina })).not.toContainText('changed since')

    const reading = post(lina, 5)
    await reading.evaluate((element) => element.scrollIntoView({ block: 'center' }))
    await press(reading, w.ask).click()
    await reading.locator('textarea').fill('12')
    await later(pages, 2 * MINUTE, lina)
    // Not while she writes.
    await expect(post(lina, 1)).not.toContainText('مرحبا.')
    await press(reading, w.send).click()
    await settled(lina)
    const next = post(lina, 6)
    const before = (await next.boundingBox())!.y
    await later(pages, 2 * MINUTE, lina)
    await expect(post(lina, 1)).toContainText('مرحبا.')
    expect(Math.abs((await next.boundingBox())!.y - before)).toBeLessThan(4)
    await expect(lina.locator('article[data-of]').first()).toHaveAttribute('data-of', '1')
    await expect(post(lina, 1).locator('.changed')).toHaveText(w.changed)
    await expect(fold(post(lina, 2))).toContainText(w.approved)
    await expect(post(lina, 2).locator('.look')).toBeHidden()
    await count(lina, w.waiting).scrollIntoViewIfNeeded()
    await shot(lina, `${language}-320-changed`)
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    expect(await violations(lina)).toEqual([])
    await approves(lina, 1, language)
    expect(answersHeld(pages).at(-1)).toMatchObject({ on: '1.2', said: 'approved' })
    // One address all along.
    expect(new Set(pages.asked.filter(({ path }) => path.startsWith('/p/')).map(({ path }) => path.split('/')[2])).size).toBe(1)

    // The link ends.
    pages.clock.advanceDays(31)
    await lina.clock.fastForward(2 * MINUTE)
    await expect(lina.getByRole('alert')).toHaveText(w.ended)
    await expect(press(post(lina, 6), w.approve)).toBeHidden()
  })

  test(`${language}: Noura sends the month, and three posts of it, from her phone`, async ({ browser, baseURL }) => {
    test.setTimeout(120_000)
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language, { viewport: { width: 375, height: 667 } })
    await openProjectByTouch(writer, w.project)
    await toProjectScreen(writer)
    await openProjectRow(writer, 'Calendar')
    await runMore(writer, 'Send a page…')
    const window = sending(writer)
    await window.getByLabel('Page', { exact: true }).selectOption('approve')
    const all = window.getByRole('checkbox', { name: /^All posts/ })
    await expect(all).toBeChecked()
    await all.uncheck()
    for (const at of [0, 3, 6]) await window.getByRole('checkbox', { name: new RegExp(titleOf(at)) }).check()
    expect(await sideways(writer)).toBeLessThanOrEqual(0)
    await shot(writer, `${language}-window-phone`)
    const url = await fillWindow(writer, w.lina)
    await shot(writer, `${language}-window-phone-made`)
    const [html] = pages.heldPages()
    expect(html).not.toContain(titleOf(1))
    const { page: lina } = await client(browser, pages, url, language)
    await expect(lina.locator('article[data-of]')).toHaveCount(3)
    await approves(lina, 2, language, w.lina)
    await window.getByRole('button', { name: 'Close' }).tap()
    await later(pages, 2 * MINUTE, writer)
    await focusOn(writer)
    await expect(writer.getByText(/“.*” is approved\./)).toBeVisible()
    // The post's own facts say who.
    await writer.getByRole('button', { name: 'Next month' }).tap()
    await writer.locator('[data-day="2027-03-04"]').first().tap()
    await expect(writer.locator('.cal-phone [data-post="p4"]')).toContainText('Approved')
    await shot(writer, `${language}-calendar-phone`)
    await writer.locator('.cal-phone [data-post="p4"]').tap()
    await expect(writer.locator('.ProseMirror').first()).toBeVisible()
    await openDocumentMore(writer)
    await writer.getByRole('menuitem', { name: 'Properties' }).tap()
    await expect(writer.getByRole('dialog')).toContainText(w.lina)
    await writer.getByRole('dialog').getByText(w.lina).last().scrollIntoViewIfNeeded()
    await shot(writer, `${language}-properties-phone`)
  })
}
