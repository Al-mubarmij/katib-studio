/**
 * A COUNT ON A PHONE (ADR 0261): a list pasted, counted by the thumb with the buttons and by pushing
 * the example to a side; a hundred presses as quick as they come, on a slow phone too; the pile, the
 * end, and the studio closed in the middle with nothing lost. The desk's half is `count.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { answer, bringIn, copiedPage, COUNT, example, LANGUAGES, paste, says, shot, SHORT, storedCount, type CountLanguage } from './countSeed'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, makeProjectByTouch } from './phoneHelpers'
import { openLibrary } from './library'

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.count').analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

async function newCount(page: Page, language: CountLanguage) {
  page.setDefaultTimeout(15_000)
  await openLibrary(page)
  await makeProjectByTouch(page, 'Count it yourself', language === 'ar' ? 'Arabic' : 'English')
  await expect(page.locator('.count--phone')).toBeVisible()
}
const start = (page: Page, w: (typeof COUNT)[CountLanguage]) => page.getByRole('button', { name: w.start, exact: true }).tap()

/** A finger put down on the example, pushed to a side and let go. */
async function push(page: Page, by: number) {
  const box = (await page.locator('.count-example').boundingBox())!
  await page.evaluate(
    ([x, y, dx]) => {
      const on = document.elementFromPoint(x!, y!)!
      const send = (type: string, at: number) => on.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, isPrimary: true, pointerId: 5, pointerType: 'touch', clientX: at, clientY: y! }))
      send('pointerdown', x!)
      for (let step = 1; step <= 5; step += 1) send('pointermove', x! + (dx! * step) / 5)
      send('pointerup', x! + dx!)
    },
    [box.x + box.width / 2, box.y + box.height / 2, by],
  )
}

for (const [width, height] of [[375, 812], [320, 568]] as const)
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = COUNT[language]
      const at = `${language}-${width}`
      const toYes = language === 'ar' ? -100 : 100

      test(`${language}: from the first page to the number, by the thumb`, async ({ page }) => {
        test.setTimeout(120_000)
        await newCount(page, language)
        await expectNoSidewaysScroll(page, 'the first page')
        await expectTargets(page.locator('.count'))
        await shot(page, `${at}-1-first-page`)
        expect(await violations(page)).toEqual([])

        await bringIn(page, language, copiedPage(w))
        await expect(page.locator('.count-line')).toHaveCount(100)
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await page.evaluate(() => window.scrollTo(0, 0))
        await expectNoSidewaysScroll(page, 'the list')
        await expectTargets(page.locator('.count-foot'))
        await shot(page, `${at}-2-list`)
        expect(await violations(page)).toEqual([])
        await page.getByRole('button', { name: w.takeOut }).tap()
        await page.getByRole('searchbox').fill(w.find)
        await expect(page.locator('.count-line')).toHaveCount(20)
        await shot(page, `${at}-3-take-out`)
        await page.locator('.count-find').getByRole('button').first().tap()

        await start(page, w)
        await expect(example(page)).toHaveText(w.adverts[0]!)
        await expectInsideWindow(page)
        await expectTargets(page.locator('.count-foot'))
        // A push to a side is the button on that side; a small one is nothing.
        await push(page, toYes / 3)
        await expect(example(page)).toHaveText(w.adverts[0]!)
        await push(page, toYes)
        await expect(example(page)).toHaveText(w.adverts[1]!)
        await push(page, -toYes)
        await expect(example(page)).toHaveText(w.adverts[2]!)
        await expect(page.locator('.count-pile i[data-is="yes"]')).toHaveCount(1)
        await expect(page.locator('.count-pile i[data-is="no"]')).toHaveCount(1)
        await answer(page, w.back).tap()
        await answer(page, w.back).tap()
        await expect(example(page)).toHaveText(w.adverts[0]!)
        await expect(page.locator('.count-pile i[data-is]')).toHaveCount(0)

        for (let n = 0; n < 40; n += 1) await answer(page, n === 7 ? w.out : says(n) ? w.yes : w.no).tap()
        await expect(example(page)).toHaveText(w.adverts[40]!)
        await expect(page.locator('.count-figure')).toContainText('39')
        await shot(page, `${at}-4-counting`)
        expect(await violations(page)).toEqual([])
        // The question stays readable, whole, and nothing scrolls under the thumb.
        await expectNoSidewaysScroll(page, 'the counting')
        expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBeLessThanOrEqual(0)

        for (let n = 40; n < 100; n += 1) await answer(page, says(n) ? w.yes : w.no).tap()
        await expect(page.locator('.count-end__yes')).toHaveText('32')
        await expect(page.locator('.count-end__of')).toContainText('99')
        await expect(page.locator('.count-line')).toHaveCount(32)
        await expectNoSidewaysScroll(page, 'the end')
        await shot(page, `${at}-5-end`)
        expect(await violations(page)).toEqual([])

        // More has nothing that is about writing on it, and the way back is the project's own screen.
        if (width !== 375) return
        await page.locator('.count--phone .phone-bar').getByRole('button').last().tap()
        await expect(page.getByRole('dialog').first()).toBeVisible()
        await page.waitForTimeout(400)
        await shot(page, `${at}-6-more`, ['paper'])

        await page.getByRole('menuitem', { name: 'Rename…', exact: true }).tap()
        await page.locator('.phone-bar__name-input').press('Enter')
        await expect(page.locator('.phone-bar__name-input')).toHaveCount(0)
        const more = page.locator('.count--phone .phone-bar').getByRole('button').last()
        await more.tap()
        await page.getByRole('menuitem', { name: 'Properties', exact: true }).tap()
        const properties = page.getByRole('dialog', { name: 'Properties' })
        await expect(properties).toContainText('Count')
        await expect(properties).not.toContainText('Length')
        await page.waitForTimeout(400)
        await shot(page, `${at}-9-properties`, ['paper'])
        await page.goBack()
        await expect(properties).toHaveCount(0)
        await more.tap()

        // A version of it is the count as it was.
        await page.getByRole('menuitem', { name: 'Version history', exact: true }).tap()
        const history = page.getByRole('dialog', { name: 'Version history' })
        const field = history.getByRole('textbox', { name: 'Name current version' })
        await field.fill('One')
        await field.press('Enter')
        await expect(history).not.toContainText('words')
        await history.getByRole('button', { name: /One/ }).first().tap()
        await expect(page.locator('.count-version .count-end__yes')).toHaveText('32')
        await page.waitForTimeout(400)
        await shot(page, `${at}-8-version`, ['paper'])
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        await history.getByRole('button', { name: 'Back to Version history' }).tap()
        await history.locator('.phone-bar').getByRole('button').first().tap()
        await page.locator('.count--phone .phone-bar').getByRole('button').first().tap()
        await expect(page.locator('.count--phone')).toBeHidden()
        await page.waitForTimeout(400)
        await shot(page, `${at}-7-project`, ['paper'])
      })

      test(`${language}: two that look alike, a sentence, and a second pile`, async ({ page }) => {
        const s = SHORT[language]
        const button = (name: string) => page.locator('.count').getByRole('button', { name, exact: true })
        await newCount(page, language)
        await bringIn(page, language, s.flats.join('\n'))
        await start(page, w)
        for (const n of s.flats.keys()) await answer(page, n === 2 ? w.no : w.yes).tap()
        await expect(page.locator('.count-pair li')).toHaveText([s.flats[0], s.flats[4]])
        await expectNoSidewaysScroll(page, 'two that look alike')
        await expectTargets(page.locator('.count'))
        await shot(page, `${at}-10-two-alike`)
        expect(await violations(page)).toEqual([])
        await button(s.same).tap()
        await expect(page.locator('.count-times')).toBeVisible()
        await expect(page.locator('.count-column')).toContainText(s.once)
        await page.getByRole('textbox', { name: s.write }).fill(s.sentence)
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await expectNoSidewaysScroll(page, 'the end with a sentence')
        await expectTargets(page.locator('.count'))
        await shot(page, `${at}-11-sentence`)
        expect(await violations(page)).toEqual([])

        // The + brings a second list, and the phone's own Back comes back from it.
        await button(s.add).tap()
        await expect(page.getByRole('textbox', { name: w.paste })).toBeVisible()
        await page.waitForTimeout(100)
        await page.goBack()
        await expect(page.locator('.count-times')).toBeVisible()
        await button(s.add).tap()
        await paste(page.getByRole('textbox', { name: w.paste }), s.cars.join('\n'))
        await page.getByRole('textbox', { name: w.name }).fill(s.second)
        await start(page, w)
        for (const n of s.cars.keys()) await answer(page, n === 2 ? w.no : w.yes).tap()
        await expect(page.locator('.count-end__yes')).toHaveText(['4', '3'])
        await expect(page.locator('.count-pile')).toHaveCount(2)
        await expectNoSidewaysScroll(page, 'two piles')
        await shot(page, `${at}-12-two-piles`)
        expect(await violations(page)).toEqual([])
      })
    }
  })

test.describe('375×812', () => {
  test.use({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' })
  const w = COUNT.en

  test('a hundred presses in one breath, each to its own example, with the processor held back', async ({ page, browserName }) => {
    test.setTimeout(120_000)
    await newCount(page, 'en')
    await bringIn(page, 'en')
    await start(page, w)
    await expect(example(page)).toBeVisible()
    if (browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 })
    // Sixty by a finger, each as soon as the last is let go, and how long the browser says a press
    // took from the finger to the next picture (its Event Timing; WebKit has none).
    await page.evaluate(() => {
      const took: number[] = []
      Object.assign(window, { took })
      if (PerformanceObserver.supportedEntryTypes.includes('event'))
        new PerformanceObserver((list) => took.push(...list.getEntries().filter(({ name }) => name === 'click').map(({ duration }) => duration))).observe({ type: 'event', durationThreshold: 16 } as never)
    })
    const at = await Promise.all([w.no, w.yes].map(async (name) => (await answer(page, name).boundingBox())!))
    for (let n = 0; n < 60; n += 1) {
      const { x, y, width, height } = at[says(n) ? 1 : 0]!
      await page.touchscreen.tap(x + width / 2, y + height / 2)
    }
    await expect(page.locator('.count-pile i[data-is]')).toHaveCount(60)
    const times = await page.evaluate(() => (window as unknown as { took: number[] }).took.sort((a, b) => a - b))
    console.log(`${times.length} presses took over 16 ms to the next picture; the middle one ${times[times.length >> 1]} ms, the worst ${times.at(-1)} ms`)
    await page.evaluate(async () => {
      const button = (n: number) => document.querySelectorAll<HTMLElement>('.count-answer')[n]!
      // And the rest with no pause at all, two and three in one moment.
      for (let n = 60; n < 100; n += 1) {
        button(n % 3 === 1 ? 1 : 0).click()
        if (n % 3 === 0) await new Promise((next) => setTimeout(next, 0))
      }
    })
    await expect(page.locator('.count-end__yes')).toHaveText('33')
    await expect(page.locator('.count-end__of')).toHaveText('of 100')
    await expect.poll(async () => (await storedCount(page))?.counted?.map((one) => one.answer).join(), { timeout: 20_000 }).toBe([...Array(100).keys()].map((n) => (says(n) ? 'yes' : 'no')).join())
    // Web Vitals calls an answer within 200 ms good.
    expect(times[times.length >> 1] ?? 0).toBeLessThan(200)
  })

  test('the studio closed in the middle loses no press', async ({ page }) => {
    await newCount(page, 'en')
    await bringIn(page, 'en')
    await start(page, w)
    for (let n = 0; n < 45; n += 1) await answer(page, says(n) ? w.yes : w.no).tap()
    await expect.poll(async () => (await storedCount(page))?.counted?.filter((one) => one.answer).length).toBe(45)
    await openLibrary(page)
    await page.locator('.phone-project .phone-item__main').first().tap()
    await expect(example(page)).toHaveText(w.adverts[45]!)
  })
})
