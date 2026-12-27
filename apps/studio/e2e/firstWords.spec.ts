/**
 * THE FIRST WORDS, typed as a page opens (ADR 0129, ADR 0236): with the page's code late and its styles
 * later still, as a slow line brings them, the page is never seen before its styles, and a press at the
 * end of a line the moment it shows, with words typed after it all the while the rest arrives, puts them
 * there whole.
 */
import { expect, test, type Page } from '@playwright/test'
import { campaign, comeIn, team } from './approveHelpers'
import { CAFE, postsOf, toCalendar, writeCafe } from './calendarSeed'
import { CAROUSEL, writeCarousel } from './carouselSeed'

test.use({ serviceWorkers: 'block' })
const DESK = { viewport: { width: 1440, height: 900 } }
const WORDS = 'and what she asked for the week before it, in one line'

/** What is asked for from now on comes late, each at a time of its own, and the last are the styles of what stands round the page. */
async function slowLine(page: Page): Promise<void> {
  let nth = 0
  await page.route(/\/assets\/[^/]*\.(js|css)$/, async (route) => {
    nth += 1
    await new Promise((resolve) => setTimeout(resolve, !/\.css$/.test(route.request().url()) ? 60 + ((nth * 97) % 500) : /EditorPage/.test(route.request().url()) ? 300 : 1500))
    await route.continue()
  })
}

/** The place of the end of the line that has `words`, once it stands still, and whether it was ever drawn without its styles. */
const firstSight = (page: Page, words: string) =>
  page.evaluate((wanted) => new Promise<{ x: number; y: number; bare: number }>((done) => {
    let [was, bare] = ['', 0]
    const look = () => {
      const line = [...document.querySelectorAll<HTMLElement>('.ProseMirror p')].find((one) => one.textContent.trim() === wanted)
      const range = document.createRange()
      if (line) range.selectNodeContents(line)
      const box = line && [...range.getClientRects()].at(-1)
      const now = JSON.stringify(box)
      if (box && getComputedStyle(line.closest('.ProseMirror')!).whiteSpace === 'normal') bare += 1
      else if (box && box.width > 0 && now === was) return done({ x: box.right - 1, y: box.top + box.height / 2, bare })
      was = now
      requestAnimationFrame(look)
    }
    look()
  }), words)

async function writeAtOnce(page: Page, words: string): Promise<void> {
  const { x, y, bare } = await firstSight(page, words)
  await page.mouse.click(x, y)
  await page.keyboard.type(WORDS, { delay: 40 })
  await page.waitForTimeout(500)
  expect(await page.locator('.ProseMirror p').evaluateAll((lines) => lines.map((line) => line.textContent.trimEnd()))).toContain(words + WORDS)
  expect(bare, 'frames in which the page stood without its styles').toBe(0)
}

const cards = (page: Page, title: string) => page.locator('.cal-stage .cal-card').filter({ has: page.locator('.cal-card__title', { hasText: title }) }).first()
const project = (page: Page) => page.locator('.project-card', { hasText: CAFE.en.project }).locator('.project-open')

for (const [what, write, title, words] of [
  ['a page', writeCafe, null, CAFE.en.words],
  ['a post', writeCafe, postsOf('en')[3]!.title, CAFE.en.words],
  ['a carousel', writeCarousel, CAROUSEL.en.title, CAROUSEL.en.slides[2]],
] as const)
  test(`in ${what} of the writer’s own`, async ({ page }) => {
    await page.setViewportSize(DESK.viewport)
    await write(page, 'en')
    await expect(project(page)).toBeVisible()
    if (title === null) await slowLine(page)
    await project(page).click()
    if (title !== null) {
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await toCalendar(page)
      await slowLine(page)
      await cards(page, title).dblclick()
    }
    await writeAtOnce(page, words)
  })

test('in a shared project, opened by its address', async ({ browser, baseURL }) => {
  test.setTimeout(90_000)
  const made = campaign('en')
  const all = await team(baseURL, 'en', 'commenter', made)
  const first = await comeIn(browser, all, null, 'en', DESK)
  all.server.signIn(first.context(), all.noura)
  const page = await first.context().newPage()
  await first.close()
  await slowLine(page)
  await page.goto(`/?project=${all.id}`)
  await writeAtOnce(page, made.documents[0]!.sections[1]!.body)
})

test('after a window with a field in it closes, the next words go where the caret was', async ({ page }) => {
  await page.setViewportSize(DESK.viewport)
  await writeCarousel(page, 'en')
  await project(page).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await toCalendar(page)
  await cards(page, CAROUSEL.en.title).dblclick()
  await expect(page.locator('.feed-strip')).toBeVisible()
  await page.waitForTimeout(1200)
  const { x, y } = await firstSight(page, CAROUSEL.en.slides[2])
  await page.mouse.click(x, y)
  let words: string = CAROUSEL.en.slides[2]
  for (const leave of ['Escape', 'Cancel']) {
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Version history' }).click()
    await page.getByRole('menuitem', { name: 'Name current version…' }).click()
    const window = page.getByRole('dialog', { name: 'Name current version' })
    await window.getByRole('textbox').first().fill('Before the call')
    if (leave === 'Escape') await page.keyboard.press('Escape')
    else await window.getByRole('button', { name: 'Cancel' }).click()
    await expect(window).toHaveCount(0)
    await page.waitForTimeout(100)
    await page.keyboard.type(' and more', { delay: 20 })
    words += ' and more'
    expect(await page.locator('.ProseMirror p').evaluateAll((lines) => lines.map((line) => line.textContent.trimEnd()))).toContain(words)
  }
})

test('a press while the page is still taking the keyboard says where the caret is', async ({ page }) => {
  await page.setViewportSize(DESK.viewport)
  await writeCafe(page, 'en')
  await project(page).click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.waitForTimeout(1200)
  const { x, y } = await firstSight(page, CAFE.en.words)
  // The page takes the keyboard and is busy with something else for a while, as it is when it opens.
  await page.evaluate(() => {
    ;(document.activeElement as HTMLElement).blur()
    setTimeout(() => {
      document.querySelector<HTMLElement>('.ProseMirror')!.focus()
      const until = performance.now() + 500
      while (performance.now() < until);
    }, 200)
  })
  await page.waitForTimeout(350)
  await page.mouse.click(x, y)
  await page.keyboard.type(WORDS, { delay: 20 })
  expect(await page.locator('.ProseMirror p').evaluateAll((lines) => lines.map((line) => line.textContent.trimEnd()))).toContain(CAFE.en.words + WORDS)
})

test('the second of two presses that opened the page is one press on it, and takes no words away', async ({ page }) => {
  await page.setViewportSize(DESK.viewport)
  await writeCafe(page, 'en')
  await expect(project(page)).toBeVisible()
  const second = async (x: number, y: number) => {
    await page.mouse.move(x, y)
    await page.mouse.down({ clickCount: 2 })
    await page.mouse.up({ clickCount: 2 })
    await page.keyboard.type(' too', { delay: 20 })
  }
  await project(page).click()
  const end = await firstSight(page, CAFE.en.words)
  await second(end.x + 40, end.y)
  await page.waitForTimeout(600)
  // On a word: the first press on something beside the page, the second in the middle of the line.
  await page.locator('.masthead, header').first().click({ position: { x: 5, y: 5 } })
  await second(end.x - 120, end.y)
  await page.waitForTimeout(300)
  const line = (await page.locator('.ProseMirror p').evaluateAll((lines) => lines.map((one) => one.textContent.trimEnd()))).find((one) => one.endsWith(' too'))!
  expect(line.replaceAll(' too', '')).toBe(CAFE.en.words)
  expect(line.split(' too')).toHaveLength(3)
})
