/**
 * A NOTE TURNED INTO SOMETHING, AT THE DESK (ADR 0262 NB-2), by the jobs of its design (`docs/studio/
 * reference/people-with-no-fixed-way-2026-12-27.md` §1): a note becomes a thread with every post counted
 * and nothing copied out (4), it goes to X's own box and out of the way (5), and a note grown into a film
 * is a video project with the note in it (12). There and back, no word is lost.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { openLibrary } from './library'
import { caretAfter, errorsOf, inXsBox, LANGUAGES, pageOf, partsKept, shot, THREAD, typeLines, watchOut, wentOut } from './notebookSeed'
import { selectWordsIn } from './phoneHelpers'
import { chooseFrom, draw, drawn } from './pictureHelpers'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
const side = (page: Page) => page.getByRole('region', { name: 'Notebook' })
const bar = (page: Page) => page.getByRole('banner').or(page.locator('.ed-topbar')).first()
const saved = (page: Page) => expect(page.locator('.ed-statusbar')).toContainText('Saved')
const axe = async (page: Page) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.html}`)).toEqual([])

async function write(page: Page, lines: readonly string[]) {
  await openLibrary(page)
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, lines)
  await saved(page)
}
/** Turn into ▸ a platform ▸ a kind. */
async function turn(page: Page, ...path: readonly string[]) {
  await bar(page).getByRole('menuitem', { name: 'Turn into' }).click()
  const menu = page.locator('.ed-menu-drop').last()
  for (const name of path) await menu.getByRole('menuitem', { name, exact: true }).or(menu.getByRole('menuitemcheckbox', { name, exact: true })).click()
}
const posts = (page: Page) => pageOf(page).locator('.nt-post')
const counts = (page: Page) => pageOf(page).locator('.nt-count__of')

for (const language of LANGUAGES) {
  const lines = THREAD[language]
  test(`${language}: a note becomes a thread, parted and joined on the page, and goes to X`, async ({ page }) => {
    const errors = errorsOf(page)
    await watchOut(page)
    await write(page, lines)
    await bar(page).getByRole('menuitem', { name: 'Turn into' }).click()
    await page.getByRole('menuitem', { name: 'X', exact: true }).hover()
    await expect(page.getByRole('menuitem', { name: 'Thread', exact: true })).toBeVisible()
    await shot(page, `${language}-turn-into`)
    await axe(page)
    await page.getByRole('menuitem', { name: 'Thread', exact: true }).click()

    // Four paragraphs are four posts, each counted, with the feed beside them.
    await expect(posts(page)).toHaveCount(4)
    await expect(counts(page)).toHaveText(lines.map((line) => new RegExp(`^${[...line].length} / 280$`)))
    await expect(page.locator('.ed-statusbar')).toContainText('4 posts')
    await expect(page.locator('.mr-pane')).toContainText(lines[3])
    await expect(side(page).getByRole('button', { name: lines[0].slice(0, 20) })).toContainText('X · Thread')
    await expect(pageOf(page).locator('.pc-heading:visible')).toHaveCount(0)
    await saved(page)
    await shot(page, `${language}-thread`)
    await axe(page)

    // Return parts a post where the caret is, and Backspace puts it back as it was.
    await caretAfter(pageOf(page).locator('p.pc-para').nth(1))
    await page.keyboard.press('Enter')
    await expect(posts(page)).toHaveCount(5)
    await page.keyboard.insertText('+')
    await expect(posts(page).nth(2).locator('p')).toHaveText('+')
    await page.keyboard.press('Backspace')
    await page.waitForTimeout(100)
    await page.keyboard.press('Backspace')
    await expect(posts(page)).toHaveCount(4)
    await expect.poll(() => partsKept(page, 'format.x-thread')).toEqual([[...lines]])

    // Joined with the line's own Join, and one Undo back.
    await pageOf(page).getByRole('button', { name: 'Join' }).first().click()
    await expect(posts(page)).toHaveCount(3)
    await expect(posts(page).first().locator('p')).toHaveText([lines[0], lines[1]])
    await page.keyboard.press('ControlOrMeta+z')
    await expect(posts(page)).toHaveCount(4)

    // Copied one post after another, with the writer's own letters.
    await bar(page).getByRole('button', { name: 'Copy post 1' }).click()
    await bar(page).getByRole('button', { name: 'Copy post 2' }).click()
    expect((await wentOut(page)).copied.map((text) => text.replace(/[\u200e\u200f\u061c]/g, ''))).toEqual(lines.slice(0, 2))
    // The third in X's own box, with the words and nothing else; the fourth is next.
    await bar(page).getByRole('button', { name: 'More options' }).click()
    await page.getByRole('menuitem', { name: 'Open in X' }).click()
    expect(inXsBox((await wentOut(page)).opened[0])?.replace(/[\u200e\u200f\u061c]/g, '')).toBe(lines[2])
    await expect(bar(page).getByRole('button', { name: 'Copy post 4' })).toBeVisible()

    // Out of the way, and kept.
    await bar(page).getByRole('button', { name: 'More options' }).click()
    await page.getByRole('menuitem', { name: 'Mark as published' }).click()
    await expect(side(page).locator('.nb-row')).toHaveCount(0)
    await side(page).getByRole('button', { name: /^Published/ }).click()
    await expect(side(page).locator('.nb-row')).toContainText('today')
    await shot(page, `${language}-published`)
    await axe(page)
    await page.locator('.notice-toast, .toast, [role="status"]').getByRole('button', { name: 'Undo' }).click()
    await expect(side(page).locator('.nb-row')).toHaveCount(1)
    await expect(side(page)).toContainText('Notebook')

    // Back to a note: the words as they were written.
    await turn(page, 'Note')
    await expect(posts(page)).toHaveCount(0)
    await expect(pageOf(page).locator('p.pc-para')).toHaveText([...lines])
    expect(errors).toEqual([])
  })

  test(`${language}: a film takes the words under Said, and a carousel a slide to a paragraph; Undo is one step`, async ({ page }) => {
    const errors = errorsOf(page)
    await write(page, lines)
    await turn(page, 'Instagram', 'Reel')
    await expect(pageOf(page).locator('.tr-time')).toHaveCount(4)
    await saved(page)
    await shot(page, `${language}-reel`)
    await turn(page, 'Instagram', 'Carousel')
    await expect(pageOf(page).locator('.sl-row')).toHaveCount(4)
    await expect(pageOf(page).locator('.sl-row p')).toHaveText([...lines])
    await saved(page)
    await shot(page, `${language}-carousel`)
    await pageOf(page).locator('.sl-row p').first().click()
    await page.keyboard.press('ControlOrMeta+z')
    await expect(pageOf(page).locator('.tr-time')).toHaveCount(4)
    await page.waitForTimeout(300)
    await page.keyboard.press('ControlOrMeta+z')
    await expect(pageOf(page).locator('p.pc-para')).toHaveText([...lines])
    expect(errors).toEqual([])
  })
}

test('a comment, a bold word and what it was before go with the words, there and back', async ({ page }) => {
  await write(page, THREAD.en)
  const words = 'birthday candle'
  await pageOf(page).locator('p.pc-para').nth(2).click()
  await selectWordsIn(page, '.pc-editor', words)
  await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Bold' }).click()
  await page.getByRole('toolbar', { name: 'Formatting' }).getByRole('button', { name: 'Add comment' }).click()
  await page.locator('textarea[aria-label="Comment"]').fill('Was it a 4?')
  await page.locator('.ed-comment-compose').getByRole('button', { name: 'Comment', exact: true }).click()
  await expect(pageOf(page).locator('.pc-comment')).toHaveText(words)
  for (const [path, said] of [[['X', 'Thread'], 4], [['TikTok', 'Video'], 0], [['Note'], 0]] as const) {
    await turn(page, ...path)
    await expect(posts(page)).toHaveCount(said)
    await expect(pageOf(page).locator('.pc-comment')).toHaveText(words)
    await expect(pageOf(page).locator('strong, b').filter({ hasText: words })).toHaveCount(1)
  }
  await expect(page.locator('.ed-comment-text').first()).toContainText('Was it a 4?')
  await expect(pageOf(page).locator('p.pc-para')).toHaveText([...THREAD.en])
  await saved(page)
  // The thread and the film it was are each a version, by name.
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Version history', exact: true }).click()
  await page.getByRole('menuitem', { name: 'See version history' }).click()
  await expect(page.getByText('X · Thread', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('TikTok · Video', { exact: true }).first()).toBeVisible()
  await shot(page, 'versions')
})

test('a post of a thread has its picture, and it goes with the words into a note and out again', async ({ page }) => {
  await write(page, THREAD.en)
  await turn(page, 'X', 'Thread')
  await posts(page).nth(1).click()
  await page.locator('.ed-statusbar').getByRole('button').last().click()
  const facts = page.locator('.ed-insp')
  await facts.getByRole('button', { name: 'Choose…' }).click()
  await chooseFrom(page, page.getByRole('dialog').getByRole('button', { name: 'Choose a file…' }), 'drawer.jpg', 'image/jpeg', await draw(page, { width: 1200, height: 800 }))
  await expect(facts).toContainText('drawer.jpg')
  await drawn(page.locator('.feed-card').nth(1))
  await shot(page, 'en-thread-picture')
  await turn(page, 'Note')
  await turn(page, 'Instagram', 'Reel')
  await expect(facts.getByRole('button', { name: 'Remove cover' })).toBeVisible()
  await drawn(facts.locator('.picture-thumb'))
})

test('one post: over its room X says so, and the words are the page', async ({ page }) => {
  await watchOut(page)
  await write(page, [THREAD.en[0]])
  await turn(page, 'X', 'Post')
  await expect(counts(page)).toHaveText(`${THREAD.en[0].length} / 280`)
  await expect(pageOf(page).locator('.pc-heading:visible')).toHaveCount(0)
  await saved(page)
  await shot(page, 'post')
  await pageOf(page).locator('p.pc-para').click()
  await page.keyboard.press('End')
  await page.keyboard.insertText(` ${'a'.repeat(240)}`)
  await expect(pageOf(page).locator('.nt-count.is-over')).toBeVisible()
  await bar(page).getByRole('button', { name: 'More options' }).click()
  await expect(page.getByRole('menuitem', { name: 'Open in X' })).toHaveAttribute('aria-disabled', 'true')
  await shot(page, 'post-over')
  await axe(page)
})

test('the same thing for another platform, the first beside it', async ({ page }) => {
  await write(page, THREAD.en)
  await turn(page, 'X', 'Thread')
  await expect(posts(page)).toHaveCount(4)
  await saved(page)
  await turn(page, 'Also for', 'Instagram · Post')
  await expect(page.locator('.mr-pane h2')).toContainText('X')
  await expect(page.locator('.mr-pane')).toContainText(THREAD.en[3])
  await expect(pageOf(page)).toContainText(THREAD.en[0])
  await expect(side(page).locator('.nb-row')).toHaveCount(2)
  await shot(page, 'also-for')
  await axe(page)
  expect(await partsKept(page, 'format.instagram-post')).toEqual([[THREAD.en.join('\n\n')]])
  // A press on it goes to it, and the other is there from its side too.
  await page.locator('.mr-pane').getByRole('button', { name: 'Open in full' }).click()
  await expect(posts(page)).toHaveCount(4)
})

test('a note grown into a film is a video project with the note in it', async ({ page }) => {
  const errors = errorsOf(page)
  await write(page, THREAD.en)
  await turn(page, 'Project', 'YouTube video')
  await expect(page.locator('.ed-project-name')).toHaveText(/YouTube video/)
  await expect(pageOf(page).locator('p.pc-para')).toHaveText([...THREAD.en])
  await expect(page.getByRole('tree').or(page.locator('.ed-dock')).first()).toContainText('Script')
  await shot(page, 'project')
  await page.getByRole('button', { name: 'Back to the Library' }).click()
  await expect(page.getByRole('button', { name: 'Notebook', exact: true })).toBeVisible()

  // Another into the project there is.
  await page.getByRole('button', { name: /^Notebook/ }).click()
  await expect(pageOf(page)).toBeFocused()
  await typeLines(page, ['A line for the film'])
  await saved(page)
  await turn(page, 'Project', 'Move to a project…')
  const dialog = page.getByRole('dialog', { name: 'Move to a project' })
  await expect(dialog.getByRole('radio', { name: 'YouTube video' })).toHaveCount(2)
  await shot(page, 'move')
  await axe(page)
  await dialog.getByRole('button', { name: 'Move' }).click()
  await expect(pageOf(page)).toContainText('A line for the film')
  await expect(page.locator('.ed-project-name')).toHaveText(/YouTube video/)
  expect(errors).toEqual([])
})
