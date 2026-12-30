/**
 * A LIST COUNTED AGAIN ON A PHONE (ADR 0261 point 6): from the screen's More, the two numbers beside each
 * other, December read and not changed by the thumb, and a year of months. The desk's is `count-again.spec.ts`.
 */
import AxeBuilder from '@axe-core/playwright'
import { devices, expect, test, type Page } from '@playwright/test'
import { AGAIN, answerJanuary, DECEMBER, enter, JANUARY, months, onTheServer } from './countAgainSeed'
import { COUNT, countedShort, example, LANGUAGES, paste, shot, SHORT, writeFromIt } from './countSeed'
import { openLibrary } from './library'
import { expectInsideWindow, expectNoSidewaysScroll, expectTargets, makeProjectByTouch, openTheDocument, topBarOf } from './phoneHelpers'
import { ShareStandIn } from './shareStandIn'

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).include('.count').analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)

for (const [width, height] of [[375, 812], [320, 568]] as const)
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, serviceWorkers: 'block' })
    for (const language of LANGUAGES) {
      const w = COUNT[language]
      const s = SHORT[language]
      const a = AGAIN[language]
      const at = `${language}-${width}-again`

      test(`${language}: January beside December, by the thumb`, async ({ page }) => {
        test.setTimeout(150_000)
        page.setDefaultTimeout(15_000)
        await page.clock.setFixedTime(new Date(DECEMBER))
        await openLibrary(page)
        await makeProjectByTouch(page, 'Count it yourself', language === 'ar' ? 'Arabic' : 'English')
        await countedShort(page, language)
        await page.clock.setFixedTime(new Date(JANUARY))
        await topBarOf(page).getByRole('button', { name: 'More' }).tap()
        const row = page.getByRole('menuitem', { name: 'Count again' })
        await expect(row).toBeVisible()
        await page.waitForTimeout(400)
        await shot(page, `${at}-1-more`, ['paper'])
        await row.tap()
        await expect(page.locator('.count-name')).toHaveText(w.pile)
        await expectNoSidewaysScroll(page, 'the first page')
        await shot(page, `${at}-2-list`)
        await paste(page.getByRole('textbox', { name: w.paste }), a.flats.join('\n'))
        await expect(page.locator('.count-line')).toHaveCount(5)
        await page.getByRole('button', { name: w.start, exact: true }).tap()
        await answerJanuary(page, language)

        const heads = page.locator('.count-head')
        await expect(heads.locator('.count-end__yes')).toHaveText(['2', '4'])
        await expect(heads.nth(0)).toHaveAttribute('aria-pressed', 'true')
        await expectInsideWindow(page, [heads.nth(0), heads.nth(1)])
        const [one, two] = [(await heads.nth(0).boundingBox())!, (await heads.nth(1).boundingBox())!]
        expect(one.x < two.x).toBe(language === 'en')
        await expectTargets(page.locator('.count-heads'))
        await expectNoSidewaysScroll(page, 'the end')
        await page.evaluate(() => (document.activeElement as HTMLElement).blur())
        await shot(page, `${at}-3-the-end`)
        expect(await violations(page)).toEqual([])

        // December, read: its number stays where it is, and its lines are under the two.
        await heads.nth(1).tap()
        await expect(page.locator('.count-line__words')).toHaveText([s.flats[0], s.flats[1], s.flats[3], s.flats[4]])
        await expect(page.locator('.count-pair')).toHaveCount(0)
        await shot(page, `${at}-4-december`)
        expect(await violations(page)).toEqual([])
        await page.locator('.count-line__go').first().tap()
        await expect(example(page)).toHaveText(s.flats[0])
        await expect(page.locator('.count-given')).toHaveText(w.yes)
        const box = (await page.locator('.count-example').boundingBox())!
        await page.evaluate(([x, y]) => {
          const on = document.elementFromPoint(x!, y!)!
          const send = (type: string, by: number) => on.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 5, pointerType: 'touch', clientX: x! + by, clientY: y! }))
          send('pointerdown', 0)
          for (const by of [30, 80, 120]) send('pointermove', by)
          send('pointerup', 120)
        }, [box.x + box.width / 2, box.y + box.height / 2])
        await expect(example(page)).toHaveText(s.flats[0])
        await expectNoSidewaysScroll(page, 'an example of December')
        await expectTargets(page.locator('.count-foot'))
        await shot(page, `${at}-5-december-example`)
        // Back to the end from it, at December.
        await page.locator('.count-figure').tap()
        await expect(heads.nth(1)).toHaveAttribute('aria-pressed', 'true')

        await writeFromIt(page, language).tap()
        await page.getByRole('dialog', { name: 'Write from it' }).getByRole('button', { name: 'Create' }).tap()
        await expect(page.locator('.ProseMirror span.pc-source-passage')).toHaveText([...a.lines])
      })

      test(`${language}: a year of months`, async ({ browser, baseURL, browserName }) => {
        test.setTimeout(120_000)
        const server = new ShareStandIn(baseURL)
        const id = await onTheServer(server, months(language, 12, 100))
        const { defaultBrowserType: _, ...phone } = devices[browserName === 'webkit' ? 'iPhone 13' : 'Pixel 7']
        const page = await enter(browser, server, server.person('ana'), { ...phone, viewport: { width, height } })
        await page.goto(`/?project=${id}`)
        if ((await page.locator('.count').count()) === 0) await openTheDocument(page).catch(() => {})
        const heads = page.locator('.count-head')
        await expect(heads).toHaveCount(12, { timeout: 30_000 })
        await expect(heads.first()).toBeInViewport({ ratio: 0.9 })
        await expectNoSidewaysScroll(page, 'a year', '.count-heads')
        await shot(page, `${at}-6-a-year`)
        await heads.last().scrollIntoViewIfNeeded()
        await heads.last().tap()
        await expect(heads.last()).toHaveAttribute('aria-pressed', 'true')
        await expect(page.locator('.count-column')).toHaveCount(1)
        await shot(page, `${at}-7-a-year-ends`, ['paper'])
        if (browserName !== 'chromium') return
        // On a slow phone a press on a number shows its pile at once.
        await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 })
        const took = await heads.nth(10).evaluate(async (el) => {
          const from = performance.now()
          ;(el as HTMLElement).click()
          await new Promise((done) => requestAnimationFrame(() => setTimeout(done)))
          return performance.now() - from
        })
        console.log(`a month pressed, on a phone six times slower: ${Math.round(took)} ms`)
        expect(took).toBeLessThan(400)
      })
    }
  })
