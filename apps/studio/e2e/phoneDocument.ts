/**
 * Steps and measures for the document's screen on a phone (ADR 0247; the phone design's
 * Part 6), shared by its checks: opening the tutorial's script or an Arabic project, the page's
 * room and the lines of writing in it, a writer's drag down the page.
 *
 * Every measure reads the screen: line boxes from the text's own client rects, the room from
 * the bars' boxes and the visual viewport.
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { newProjectByTouch, openStudio } from './phoneHelpers'

/** The document screen's one top bar. */
export const documentBar = (page: Page): Locator => page.locator('.phone-document-bar .phone-bar')

/** The writing's own editable page. */
export const writing = (page: Page): Locator => page.locator('.ProseMirror').first()

/**
 * A tap on a paragraph's first word. Its middle, where a tap falls unasked, can be a pronunciation
 * guide, which opens its list: in the tutorial's third section it is, at a phone's narrow widths.
 */
export const tapWords = (paragraph: Locator): Promise<void> => paragraph.tap({ position: { x: 12, y: 12 } })

/**
 * The document's title as its bar shows it, which names its More's menu sheet (§6.9). Read from
 * the document's own bar: the project's screen stays under the page (§1.4), and its bar, with
 * the project's title, can still be the first bar in the page for a moment after the document
 * opens.
 */
export async function documentTitle(page: Page): Promise<string> {
  await expect(documentBar(page)).toBeVisible()
  return documentBar(page).locator('.phone-bar__title-line').innerText()
}

/** The document's More, opened from its bar: a menu sheet titled with the document's title. */
export async function openDocumentMore(page: Page): Promise<Locator> {
  const title = await documentTitle(page)
  await documentBar(page).getByRole('button', { name: 'More' }).tap()
  const menu = page.getByRole('menu', { name: title, exact: true })
  await expect(menu).toBeVisible()
  return menu
}

/**
 * The script of the tutorial ("The word for coffee"), open on its page: the Library's
 * "Open the YouTube video tutorial project", then the script's row where the project opens on its own screen.
 */
export async function openTutorialScript(page: Page): Promise<void> {
  await openStudio(page)
  await page.getByRole('button', { name: 'Open the YouTube video tutorial project' }).tap()
  const page_ = writing(page)
  // The project may open on its own screen (the phone design's §1.4); the script is its row.
  const row = page.getByText('The word for coffee', { exact: true }).first()
  await expect(page_.or(row).first()).toBeVisible({ timeout: 20_000 })
  if (!(await page_.isVisible())) await row.tap()
  await expect(page_).toContainText('coffee', { timeout: 20_000 })
  await expect(documentBar(page)).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
}

/** Arabic writing for the checks: the tutorial's own Arabic translation of its opening. */
export const ARABIC = {
  first:
    'كل صباح، يقول معظم سكان الأرض كلمة استعاروها من غيرهم. قهوة. Kaffee. Café. Kawa. الكلمة نفسها، بلهجات مختلفة، قطعت آلاف الكيلومترات قبل أن تصل إلى فمك.',
  second:
    'سأريك من أين بدأت هذه الكلمة، وكيف تغيّرت في طريقها إلى هنا، ولماذا القهوة التي طلبتها هذا الصباح أقدم من اللغة التي طلبتها بها.',
  heading: 'هو ورث اسمًا كان لغيره',
  third:
    'تبدأ الكلمة في اللغة العربية، بصيغة قهوة. استخدمها الكتّاب العرب قديمًا اسمًا للخمر. وفي وقتٍ ما من القرن الخامس عشر، في مقاهي اليمن، بدأ الناس يطلقون الاسم نفسه على شراب داكن جديد يُحضّر من حبوب محمّصة.',
} as const

/** Keys a machine sends faster than an editor reads them act at a stale caret: a writer's
 *  pace between steps. */
const PACE = 120

/**
 * A new Arabic project of the first type, open on its page and written as the mock of the
 * Arabic page is (mock 11): two paragraphs in the first section, a title and a paragraph in
 * the second. The New project window with Language set to Arabic (the owner's ruling of
 * 2026-09-26), then the writing typed into the page.
 */
export async function openArabicProject(page: Page): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'YouTube video', 'Arabic')
  const page_ = writing(page)
  const onPage = await page_
    .waitFor({ state: 'visible', timeout: 8000 })
    .then(() => true)
    .catch(() => false)
  if (!onPage) await page.locator('.phone-row').first().tap()
  await expect(page_).toBeVisible()
  const sections = page.locator('.ProseMirror .pc-section')
  await sections.nth(0).locator('.pc-para').first().tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.first)
  await page.waitForTimeout(PACE)
  await page.keyboard.press('Enter')
  // ProseMirror under an iPhone's agent leaves Enter to the phone and splits the paragraph
  // itself 200ms later when the phone did not (prosemirror-view, `lastIOSEnter`).
  await page.waitForTimeout(PACE + 250)
  await page.keyboard.insertText(ARABIC.second)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-heading-text').tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.heading)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-para').first().tap()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.third)
  await page.waitForTimeout(PACE)
  await expect(sections.nth(1).locator('.pc-heading-text')).toHaveText(ARABIC.heading)
  await expect(sections.nth(0).locator('.pc-para')).toHaveCount(2)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
}

/** Where the room for the writing is: under the bar (while it shows) and above the foot. */
export async function roomOf(page: Page): Promise<{ top: number; bottom: number }> {
  return page.evaluate(() => {
    const bar = document.querySelector('.phone-document-bar')
    const barBox = bar?.getBoundingClientRect()
    const top = barBox && barBox.bottom > 0 ? barBox.bottom : 0
    const viewport = window.visualViewport
    let bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
    // Whatever stands at the foot over the page: the bar on the keyboard, the find row, a sheet,
    // a finding's bar.
    for (const foot of document.querySelectorAll('.pc-keyboard-bar, .ed-find-row, .phone-sheet, .phone-finding-bar')) {
      const box = foot.getBoundingClientRect()
      if (box.height > 0 && box.top < bottom && box.bottom > top) bottom = Math.min(bottom, box.top)
    }
    return { top, bottom }
  })
}

/**
 * The lines of writing wholly in the room: each line of each paragraph and each section's
 * title, read from the text's own line boxes (the mocks' measure, `data/measures/`).
 */
export async function linesInRoom(page: Page): Promise<number> {
  const room = await roomOf(page)
  return page.evaluate(({ top, bottom }) => {
    const lines = new Set<number>()
    for (const block of document.querySelectorAll('.ProseMirror .pc-para, .ProseMirror .pc-heading-text')) {
      const range = document.createRange()
      range.selectNodeContents(block)
      for (const rect of range.getClientRects()) {
        if (rect.height < 8 || rect.width < 1) continue
        if (rect.top >= top - 0.5 && rect.bottom <= bottom + 0.5) lines.add(Math.round(rect.top))
      }
    }
    // One line per row of text, however many runs share it.
    const rows = [...lines].sort((a, b) => a - b)
    return rows.filter((row, index) => index === 0 || row - rows[index - 1]! > 6).length
  }, room)
}

/**
 * A writer's drag on the page: the finger lands at `fromY` and moves to `toY`, the window
 * scrolling with it. Touch events as a finger makes them, with the scroll the browser would
 * make; Playwright has no touch drag.
 */
export async function dragPage(page: Page, fromY: number, toY: number): Promise<void> {
  await page.evaluate(
    ({ fromY, toY }) => {
      const touch = (type: string, y: number) => {
        const event = new Event(type, { bubbles: true, cancelable: true })
        Object.defineProperty(event, 'touches', { value: type === 'touchend' ? [] : [{ clientX: 200, clientY: y }] })
        document.body.dispatchEvent(event)
      }
      touch('touchstart', fromY)
      const steps = 6
      for (let i = 1; i <= steps; i++) {
        const y = fromY + ((toY - fromY) * i) / steps
        window.scrollBy(0, -(toY - fromY) / steps)
        touch('touchmove', y)
      }
      touch('touchend', toY)
    },
    { fromY, toY },
  )
  await page.waitForTimeout(350)
}
