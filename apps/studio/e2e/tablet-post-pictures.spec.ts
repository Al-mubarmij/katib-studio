/**
 * THE PICTURE IN A POST, ON A TABLET (C10-10, ADR 0258 point 4): a slide's put in by touch, one of the page's own
 * put on another slide, and both read on a client's tablet. The walks are `postPictures.spec.ts` and
 * `phone-post-pictures.spec.ts`.
 */
import { expect, test } from '@playwright/test'
import { approves, client, fillWindow, LANGUAGES, newPages, noura, openProject, post, sending, titleOf, toMarch, WORDS } from './approvePostsHelpers'
import { chooseFrom, draw, drawn, shot } from './pictureHelpers'
import { expectTargets } from './phoneHelpers'
import { card, openSending, sideways, violations } from './postingSheetHelpers'
import { TABLET } from './tabletHelpers'

for (const language of LANGUAGES)
  test(`${language}: a slide's picture, chosen by touch and answered on a tablet`, async ({ browser, baseURL }) => {
    test.setTimeout(150_000)
    const w = WORDS[language]
    const use = test.info().project.use
    const pages = newPages(baseURL)
    const writer = await noura(browser, pages, language, { ...use, viewport: TABLET.landscape11 })
    const photo = await draw(writer, { width: 2000, height: 2500, type: 'image/webp', mark: 'A' })
    await openProject(writer, language)
    await toMarch(writer)
    await card(writer, titleOf(6)).dblclick()
    await expect(writer.locator('.feed')).toBeVisible()
    const slides = writer.locator('.feed-strip button')
    const insp = writer.locator('.ed-insp')
    await slides.nth(0).tap()
    await insp.getByRole('button', { name: 'Choose…' }).tap()
    const window = writer.getByRole('dialog', { name: 'Picture', exact: true })
    await expectTargets(window)
    await chooseFrom(writer, window.getByRole('button', { name: 'Choose a file…' }), 'cover', 'image/webp', photo)
    await expect(window).toBeHidden()
    const { width, height } = await drawn(writer.locator('.feed-plate'))
    expect(width / height).toBeCloseTo(4 / 5, 2)
    await expectTargets(insp.locator('.picture-drop'))
    await slides.nth(3).tap()
    await insp.getByRole('button', { name: 'Choose…' }).tap()
    await window.getByRole('button', { name: 'cover' }).tap()
    await expect(window).toBeHidden()
    await expect(writer.locator('.feed-strip img')).toHaveCount(2)
    expect(await violations(writer, '.feed')).toEqual([])
    await shot(writer, `${language}-slide`)
    await openSending(writer)
    const url = await fillWindow(writer, w.lina)
    await sending(writer).getByRole('button', { name: 'Close' }).tap()
    // Sent from the open post, it is that post alone; one file is one picture on her page.
    expect(pages.objects.pictures.size).toBe(1)
    const { page: lina } = await client(browser, pages, url, language, { ...use, viewport: { width: 744, height: 1133 } })
    await post(lina, 1).scrollIntoViewIfNeeded()
    await drawn(post(lina, 1).locator('.plate').first())
    expect(await sideways(lina)).toBeLessThanOrEqual(0)
    await shot(lina, `${language}-upright`)
    await approves(lina, 1, language, w.lina)
  })
