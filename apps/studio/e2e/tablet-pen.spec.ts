/**
 * A PEN ON A TABLET (ADR 0252; roadmap row 46). The writer's job: write by hand anywhere on
 * the page, and read a control's name by holding the pen over it.
 *
 * WHAT THIS CAN PROVE. A real pen stroke cannot be made here: Playwright's WebKit has no UIKit,
 * so no Scribble. These checks send pointer events of type `pen`, which is what Safari sends a
 * page for a Pencil, and measure the boxes Scribble reads: WebKit writes where a hit test finds
 * an editable element (`Page::editableElementsInRect`). What only a real Pencil shows is the
 * owner's walk in ADR 0252.
 *
 * Both tablet windows ADR 0247 names, English and Arabic, in WebKit and Chromium. The hover
 * is checked at the wide window, where the formatting toolbar's icons are.
 */
import { test, expect, type Locator, type Page } from '@playwright/test'
import { CONTENT, LANGUAGES, TABLET_SIZES, boxOf, openStudio, type ContentLanguage } from './phoneHelpers'

/** A new video project in `language`, by touch, from the library's own window. */
async function newProjectIn(page: Page, language: ContentLanguage): Promise<void> {
  await page.getByRole('button', { name: 'New project' }).tap()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.locator('label.np-choice').filter({ hasText: /^YouTube video$/ }).tap()
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: language === 'ar' ? 'Arabic' : 'English' })
  await window.getByRole('button', { name: 'Create' }).tap()
  await expect(page.locator('.pc-editor').first()).toBeVisible({ timeout: 20_000 })
}

/** What Safari sends a page when a Pencil comes over it: a pointer event of type `pen`. */
async function bringAPen(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.body.dispatchEvent(new PointerEvent('pointerover', { pointerType: 'pen', bubbles: true, buttons: 0 }))
  })
}

/** The boxes Scribble reads, and what a pen put down in the blank page would find. */
const pageBoxes = (page: Page) =>
  page.evaluate(() => {
    const scroll = document.querySelector<HTMLElement>('.ed-ms-scroll')!
    const editor = scroll.querySelector<HTMLElement>('.pc-editor')!
    const add = scroll.querySelector<HTMLElement>('.ed-add-section')!
    const page = scroll.getBoundingClientRect()
    const addBox = add.getBoundingClientRect()
    // A point in the column, 24px above the visible page's end: blank on a new project.
    const low = { x: editor.getBoundingClientRect().left + 40, y: page.bottom - 24 }
    const under = document.elementFromPoint(low.x, low.y)
    const onAdd = document.elementFromPoint(addBox.left + addBox.width / 2, addBox.top + addBox.height / 2)
    return {
      pageEnd: page.bottom,
      pageHeight: page.height,
      editorEnd: editor.getBoundingClientRect().bottom,
      scrolls: scroll.scrollHeight - scroll.clientHeight,
      addTop: addBox.top,
      addTakesItsTap: onAdd === add || add.contains(onAdd),
      blankIsEditable: !!under?.closest('[contenteditable="true"]'),
      low,
    }
  })

/** The page once it has stopped moving: a new project's panels and fonts settle after the editor shows. */
async function settledBoxes(page: Page) {
  let last = await pageBoxes(page)
  await expect
    .poll(async () => {
      await page.waitForTimeout(300)
      const now = await pageBoxes(page)
      const still = now.addTop === last.addTop && now.editorEnd === last.editorEnd && now.pageEnd === last.pageEnd
      last = now
      return still
    }, { timeout: 15_000 })
    .toBe(true)
  return last
}

/** How far the reach moves what follows the writing: its place with the reach, less its place with the reach taken off. */
const movedByTheReach = (page: Page) =>
  page.evaluate(() => {
    const editor = document.querySelector<HTMLElement>('.pc-editor')!
    const add = document.querySelector<HTMLElement>('.ed-add-section')!
    const withReach = add.getBoundingClientRect().top
    const { paddingBlockEnd, marginBlockEnd } = editor.style
    editor.style.paddingBlockEnd = ''
    editor.style.marginBlockEnd = ''
    const without = add.getBoundingClientRect().top
    editor.style.paddingBlockEnd = paddingBlockEnd
    editor.style.marginBlockEnd = marginBlockEnd
    return { moved: withReach - without, carried: parseFloat(paddingBlockEnd) || 0 }
  })

for (const size of TABLET_SIZES) {
  for (const language of LANGUAGES) {
    test.describe(`the page under a pen at ${size.width}×${size.height}, ${language}`, () => {
      test.use({ viewport: size })

      test('the blank page under the last line takes writing once a pen is there, and nothing moves', async ({ page }, testInfo) => {
        await openStudio(page)
        await newProjectIn(page, language)
        const editor = page.locator('.pc-editor').first()
        await expect(editor).toBeVisible()

        // Before a pen: the editable box ends with the writing, well short of the page.
        const before = await settledBoxes(page)
        expect(before.blankIsEditable, 'with no pen the page is as it was').toBe(false)
        expect(before.pageEnd - before.editorEnd).toBeGreaterThan(before.pageHeight * 0.4)
        const seenBefore = await page.screenshot({ animations: 'disabled' })

        // A pen over the glass keeps sending events; the reach's code is fetched at the first.
        await expect
          .poll(async () => {
            await bringAPen(page)
            return (await pageBoxes(page)).blankIsEditable
          }, { timeout: 20_000 })
          .toBe(true)
        const after = await pageBoxes(page)
        // The box reaches the end of the visible page, to the pixel, and never past it.
        expect(after.pageEnd - after.editorEnd).toBeGreaterThanOrEqual(0)
        expect(after.pageEnd - after.editorEnd).toBeLessThan(1.5)
        // Nothing moved and nothing new scrolls.
        expect(Math.abs(after.addTop - before.addTop)).toBeLessThan(0.1)
        const reach = await movedByTheReach(page)
        expect(reach.carried).toBeGreaterThan(before.pageHeight * 0.4)
        expect(Math.abs(reach.moved)).toBeLessThan(0.1)
        expect(after.scrolls).toBe(before.scrolls)
        expect(after.addTakesItsTap, '"Add section" is still on top').toBe(true)
        // And the screen is the same picture, pixel for pixel.
        const seenAfter = await page.screenshot({ animations: 'disabled', path: testInfo.outputPath('with-a-pen.png') })
        expect(seenAfter.equals(seenBefore), 'the screen with a pen is the screen without one').toBe(true)

        // A tap in the blank page puts the caret at the end of the writing, and typing lands there.
        await page.touchscreen.tap(after.low.x, after.low.y)
        await page.waitForFunction(() => !!document.activeElement?.closest('.pc-editor'))
        await page.keyboard.type(CONTENT[language].text)
        const lastLine = editor.locator('.pc-para').last()
        await expect(lastLine).toHaveText(CONTENT[language].text)
        await expect(lastLine).toHaveCSS('direction', language === 'ar' ? 'rtl' : 'ltr')

        // "Add section" still adds one, by a tap.
        const sections = await page.locator('.pc-section').count()
        await page.getByRole('button', { name: 'Add section', exact: true }).tap()
        await expect(page.locator('.pc-section')).toHaveCount(sections + 1)
      })

      test('on a page longer than the window the box ends with the column, and the page scrolls no further', async ({ page }) => {
        await openStudio(page)
        await newProjectIn(page, language)
        const editor = page.locator('.pc-editor').first()
        await editor.locator('.pc-para').last().tap()
        for (let line = 0; line < 60; line += 1) await page.keyboard.press('Enter')
        const natural = await page.evaluate(() => document.querySelector('.ed-ms-scroll')!.scrollHeight)
        expect(natural).toBeGreaterThan(size.height)

        // A pen over the glass keeps sending events; the reach's code is fetched at the first.
        await expect
          .poll(async () => {
            await bringAPen(page)
            return page.evaluate(() => parseFloat(document.querySelector<HTMLElement>('.pc-editor')!.style.paddingBlockEnd) || 0)
          }, { timeout: 20_000 })
          .toBeGreaterThan(0)
        const ends = await page.evaluate(() => {
          const scroll = document.querySelector<HTMLElement>('.ed-ms-scroll')!
          return {
            scrollHeight: scroll.scrollHeight,
            editor: scroll.querySelector('.pc-editor')!.getBoundingClientRect().bottom,
            column: scroll.querySelector('.ed-column')!.getBoundingClientRect().bottom,
          }
        })
        expect(ends.scrollHeight).toBe(natural)
        expect(ends.column - ends.editor).toBeGreaterThanOrEqual(0)
        expect(ends.column - ends.editor).toBeLessThan(1.5)
        expect(Math.abs((await movedByTheReach(page)).moved)).toBeLessThan(0.1)
        expect((await boxOf(page.getByRole('button', { name: 'Add section', exact: true }))).height).toBeGreaterThan(0)
      })
    })
  }
}

/** A pointer event of type `pen` on `target`: held over it (no button), or on the glass (one down). */
async function pen(target: Locator, type: 'pointerover' | 'pointerout' | 'pointerdown', buttons: 0 | 1): Promise<void> {
  await target.evaluate(
    (element, sent) => {
      const box = element.getBoundingClientRect()
      element.dispatchEvent(
        new PointerEvent(sent.type, {
          pointerType: 'pen',
          bubbles: true,
          cancelable: true,
          buttons: sent.buttons,
          clientX: box.left + box.width / 2,
          clientY: box.top + box.height / 2,
          relatedTarget: document.body,
        }),
      )
    },
    { type, buttons },
  )
}

for (const language of LANGUAGES) {
  test.describe(`a control under a pen at ${TABLET_SIZES[1].width}×${TABLET_SIZES[1].height}, ${language}`, () => {
    test.use({ viewport: TABLET_SIZES[1] })

    test('a pen held over an icon shows its name; a pen that touches it shows nothing', async ({ page }) => {
      await openStudio(page)
      await newProjectIn(page, language)
      const bold = page.getByRole('button', { name: 'Bold', exact: true }).first()
      await expect(bold).toBeVisible()
      const bubble = page.locator('.w-tooltip')

      // On the glass: the pen's events carry a button from the first one. Nothing shows.
      await pen(bold, 'pointerover', 1)
      await pen(bold, 'pointerdown', 1)
      await page.waitForTimeout(900)
      await expect(bubble).toHaveCount(0)
      await pen(bold, 'pointerout', 0)

      // Held over it: the name shows after the tooltip's own delay, clear of the icon.
      await pen(bold, 'pointerover', 0)
      await expect(bubble).toContainText('Bold', { timeout: 3_000 })
      const icon = await boxOf(bold)
      const name = await boxOf(bubble)
      expect(name.y >= icon.y + icon.height || name.y + name.height <= icon.y, 'the name does not cover the icon').toBe(true)
      expect(name.x).toBeGreaterThanOrEqual(0)
      expect(name.x + name.width).toBeLessThanOrEqual(TABLET_SIZES[1].width)

      // The pen moves away: the name goes.
      await pen(bold, 'pointerout', 0)
      await expect(bubble).toHaveCount(0)
    })
  })
}
