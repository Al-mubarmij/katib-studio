/**
 * FACTS, AT THE DESK (C9-6, ADR 0259 points 5 and 6): jobs 1, 2, 10, 29, 34, 49, 53 and 66 of
 * `reference/copywriting-studio/08-one-real-job.md`, each to its real end, in both languages. The phone's
 * walk is `phone-facts.spec.ts`, the tablet's `tablet-facts.spec.ts`; two people in one project are here.
 * Records: `reference/patterns/a-fact-and-its-places.md`, `a-line-and-the-pieces-that-owe-it.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { BOX, comeIn, team, writing } from './approveHelpers'
import { card, edgesIn, factButton, inspector, keepPassage, look, main, menu, noViolations, notice, openFacts, places, root, select, storedDocuments, tree } from './factsHelpers'
import { fact, factsCampaign, LANGUAGES, linkedTo, PAGES, priceWas, SAID, TOLD } from './factsSeed'

import { SERVER } from './pagesStandIn'
import { reloadInLibrary } from './library'

test.use({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } })
// Two people a walk: a browser left open slows WebKit for the next one.
test.afterEach(async ({ browser }) => {
  for (const context of browser.contexts()) await context.close()
})
const DESK = { viewport: { width: 1440, height: 900 } }

/** The checks, run over the page that is open; what they say is asked of the shelf. */
async function review(page: Page) {
  await menu(page, 'View')
  await page.getByRole('menuitem', { name: /^Review writing/ }).click()
  const shelf = page.getByRole('region', { name: 'Shelf' })
  const run = shelf.getByRole('button', { name: /^Run( again)?$/ }).first()
  await run.click()
  await page.waitForTimeout(600)
  const said = await shelf.locator('.ed-findings-row').allInnerTexts()
  await page.keyboard.press('Escape')
  await shelf.getByRole('button', { name: /^(Close|Hide) / }).first().click()
  return said.filter((row) => /must.say/iu.test(row))
}

for (const language of LANGUAGES) {
  const w = SAID[language]
  const other = language === 'ar' ? 'en' : 'ar'
  test.describe(language, () => {
    test('jobs 1 and 2: the price is not decided; two buyers side by side until Lina rules, and the loser stays', async ({ page }) => {
      await openFacts(page, language)
      await root(page, 'Facts').click()
      await expect(main(page)).toContainText('No facts yet.')
      // 1: the price, before there is one.
      await main(page).getByRole('button', { name: 'Add a fact' }).click()
      await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused()
      await page.keyboard.insertText(w.price)
      await page.keyboard.press('Enter')
      await expect(card(page, 'Fact').getByLabel('State')).toHaveValue('open')
      await card(page, 'Question').getByLabel('For', { exact: true }).fill(w.lina)
      await card(page, 'Question').getByLabel('For', { exact: true }).press('Enter')
      await page.getByRole('button', { name: 'Back to Facts' }).click()
      await expect(factButton(page, w.price)).toContainText('Not decided')
      // What waits for somebody is in Catch up, and leads back.
      await root(page, 'Catch up').click()
      await page.getByRole('main').getByRole('button', { name: new RegExp(w.price) }).first().click()
      await expect(page.getByRole('textbox', { name: 'Name', exact: true })).toHaveValue(w.price)

      // 2: one sentence from each of them, kept where it was said.
      await keepPassage(page, w.letter, w.buyers[0])
      await expect(notice(page, 'Kept as a fact.')).toBeVisible()
      await keepPassage(page, w.voice, w.buyers[1])
      await root(page, 'Facts').click()
      for (const [words, from] of [[w.buyers[0], w.letter], [w.buyers[1], w.voice]] as const) {
        await expect(factButton(page, words)).toContainText('Not decided')
        await expect(factButton(page, words)).toContainText(from)
      }
      await look(page, `${language}-two-buyers`)
      // Lina rules.
      const rule = async (words: string, state: 'settled' | 'overruled', why?: string) => {
        await factButton(page, words).click()
        await card(page, 'Fact').getByLabel('State').selectOption(state)
        await card(page, 'Fact').getByLabel('By', { exact: true }).fill(w.lina)
        await card(page, 'Fact').getByLabel('On', { exact: true }).fill('2026-02-10')
        if (why) await card(page, 'Fact').getByLabel('Why').fill(why)
        await page.getByRole('button', { name: 'Back to Facts' }).click()
      }
      await rule(w.buyers[0], 'overruled', w.why)
      await rule(w.buyers[1], 'settled')
      await expect(factButton(page, w.buyers[0])).toContainText('Overruled')
      await expect(factButton(page, w.buyers[0])).toContainText(w.lina)
      await expect(factButton(page, w.buyers[0]).locator('.fc-fact__name')).toHaveCSS('text-decoration-line', 'line-through')
      await expect(factButton(page, w.buyers[1])).toContainText('Settled')
      await noViolations(page, 'main')
      // Kept for good: read again on Monday, with its proof.
      await reloadInLibrary(page)
      await page.getByRole('button', { name: `Open ${w.project}` }).first().click()
      await root(page, 'Facts').click()
      await factButton(page, w.buyers[0]).click()
      await expect(card(page, 'Fact').getByLabel('State')).toHaveValue('overruled')
      await expect(card(page, 'Fact').getByLabel('On', { exact: true })).toHaveValue('2026-02-10')
      await expect(card(page, 'Fact').getByLabel('Why')).toHaveValue(w.why)
      await expect(card(page, 'Fact').locator('.fc-quote')).toHaveText(w.buyers[0])
      await card(page, 'Fact').getByRole('button', { name: 'Open', exact: true }).click()
      await expect(page.locator('.mr-page, [id$="-body"]').filter({ hasText: w.buyers[0] }).first()).toBeVisible()
    })

    test('job 10: a claim with its condition, every place it is used, and the condition read beside it', async ({ page }) => {
      await openFacts(page, language)
      if (language === 'en') await tree(page, PAGES.pageEn.title).click()
      const roasted = TOLD.roasted[language]
      await select(page, writing(page), roasted)
      await menu(page, 'Edit', 'Keep as a fact')
      await expect(notice(page, 'Kept as a fact.')).toBeVisible()
      await page.getByRole('button', { name: 'Open', exact: true }).click()
      const otherField = main(page).getByRole('textbox', { name: other === 'ar' ? 'Arabic' : 'English' })
      await otherField.fill(TOLD.roasted[other])
      await otherField.press('Enter')
      await card(page, 'Fact').getByLabel('Only if').fill(w.condition)
      await card(page, 'Fact').getByLabel('State').selectOption('settled')
      await card(page, 'Fact').getByLabel('By', { exact: true }).fill(w.hala)
      await card(page, 'Fact').getByLabel('By', { exact: true }).press('Enter')
      // Four places, one of them in the other language.
      await expect(places(page, /^Now/).getByRole('listitem')).toHaveCount(4)
      for (const title of [PAGES.pageAr.title, PAGES.pageEn.title, PAGES.email.title, PAGES.cup.title]) await expect(places(page, /^Now/)).toContainText(title)
      await look(page, `${language}-roasted`)
      // From a place to the words, and the condition is beside them there.
      await places(page, /^Now/).getByRole('listitem').filter({ hasText: PAGES.email.title }).getByRole('button').first().click()
      await expect(writing(page)).toContainText('وتوقفها')
      await expect(card(page, 'Facts')).toContainText(w.condition)
      // The page owes it, and is told so once.
      const owed = (await review(page)).filter((row) => row.includes(w.condition))
      expect(owed).toHaveLength(language === 'ar' ? 1 : 0)
      // The wording that is always true is one more fact, with no condition.
      await tree(page, PAGES[language === 'ar' ? 'pageAr' : 'pageEn'].title).click()
      await expect(writing(page)).toContainText(TOLD.always[language])
      await select(page, writing(page), TOLD.always[language])
      await menu(page, 'Edit', 'Keep as a fact')
      await page.getByRole('button', { name: 'Open', exact: true }).click()
      await expect(places(page, /^Now/).getByRole('listitem')).toHaveCount(1)
      // Keeping the same words twice keeps one fact.
      await places(page, /^Now/).getByRole('listitem').getByRole('button').first().click()
      await select(page, writing(page), TOLD.always[language])
      await menu(page, 'Edit', 'Keep as a fact')
      await expect(notice(page, / is a fact already\./)).toBeVisible()
      await root(page, 'Facts').click()
      await expect(main(page).locator('.fc-fact')).toHaveCount(2)
      // Under the name, which keeps the list's edge, each wording and its condition stands at its own.
      const said = factButton(page, roasted).locator('.fc-fact__said')
      await expect(said.locator('.fc-says')).toHaveText([TOLD.roasted[other], new RegExp(w.condition)])
      const at = { ar: 'right', en: 'left' }
      expect(await edgesIn(said, '.fc-says')).toEqual([at[other], at[language]])
      await look(page, `${language}-facts-list`)
    })

    test('job 29: Tareq asks why it is not cheaper than a café, and is answered from the fact', async ({ page }) => {
      await openFacts(page, language, { facts: [fact('angle', { [language]: w.angleSaid }, { name: w.angle, state: 'settled', settledBy: w.lina, on: '2026-02-16', why: w.angleWhy })] })
      await expect(root(page, 'Facts')).toBeVisible({ timeout: 30_000 })
      await menu(page, 'Edit', 'Find in project')
      await page.getByRole('textbox', { name: 'Find', exact: true }).fill(language === 'ar' ? 'المقاهي' : 'cafés')
      await page.keyboard.press('Enter')
      await page.getByRole('main').getByRole('button').filter({ hasText: w.angle }).first().click()
      await card(page, w.angle).getByRole('button', { name: 'Open' }).click()
      await expect(card(page, 'Fact').getByLabel('By', { exact: true })).toHaveValue(w.lina)
      await expect(card(page, 'Fact').getByLabel('On', { exact: true })).toHaveValue('2026-02-16')
      await expect(card(page, 'Fact').getByLabel('Why')).toHaveValue(w.angleWhy)
      await look(page, `${language}-the-angle`, ['ink'])
    })

    test('job 49: what was said about stopping, in both languages, made to agree in one sitting', async ({ page }) => {
      await openFacts(page, language, {
        facts: [fact('stop', TOLD.stop)],
        change: ({ pageEn }) => { pageEn.status = 'final' },
      })
      await root(page, 'Documents').waitFor()
      // The email says it in other words, which no search for them finds: the writer links them.
      await tree(page, PAGES.email.title).click()
      await select(page, writing(page), 'توقفها من جوالك وقت ما تبي')
      await menu(page, 'Edit', 'Link to a fact', TOLD.stop.en)
      await expect(notice(page, `Linked to “${TOLD.stop.en}”.`)).toBeVisible()
      await page.getByRole('button', { name: 'Open', exact: true }).click()
      await expect(places(page, /^Now/).getByRole('listitem')).toHaveCount(5)
      // What it says from today.
      for (const [name, words] of [['Arabic', TOLD.stopNow.ar], ['English', TOLD.stopNow.en]] as const) {
        const field = main(page).getByRole('textbox', { name })
        await field.fill(words)
        await field.press('Enter')
      }
      const still = places(page, /^Still/)
      await expect(still.getByRole('listitem')).toHaveCount(4)
      await expect(still.getByRole('button', { name: /^Replace:/ })).toHaveCount(3)
      // The page marked Final is among what Replace all passes over, with a press of its own (C9-8).
      const passed = places(page, /^Not changed/)
      await expect(passed.getByRole('listitem')).toHaveCount(1)
      await expect(passed).toContainText('Final')
      await look(page, `${language}-still`)
      await noViolations(page, 'main')
      // All at once, but the page marked Final, which is replaced by a press of its own.
      await still.getByRole('button', { name: 'Replace all' }).click()
      await expect(notice(page, '3 places replaced in 3 pages.')).toBeVisible()
      await expect(still.getByRole('listitem')).toHaveCount(1)
      await expect(passed.getByRole('listitem')).toHaveCount(1)
      expect((await storedDocuments(page))['adAr']).toContain(TOLD.stopNow.ar)
      expect((await storedDocuments(page))['adEn']).toContain(TOLD.stopNow.en)
      // One Undo puts all three back.
      await page.getByRole('button', { name: 'Undo', exact: true }).click()
      await expect(still.getByRole('listitem')).toHaveCount(4)
      await still.getByRole('button', { name: 'Replace all' }).click()
      await passed.getByRole('button', { name: new RegExp(`^Replace: ${PAGES.pageEn.title}`) }).click()
      await still.getByRole('button', { name: /^Still right:/ }).click()
      await expect(still).toHaveCount(0)
      await expect(passed).toHaveCount(0)
      await expect(places(page, /^Now/).getByRole('listitem')).toHaveCount(5)
      await expect(card(page, 'Before')).toContainText(TOLD.stop.en)
      await expect(card(page, 'Before')).toContainText(TOLD.stop.ar)
    })

    test('the price: 89 in every form it is written, one thing that rests on it, and nothing else', async ({ page }) => {
      await openFacts(page, language, {
        facts: [priceWas(language)],
        change: ({ cup, adEn }) => {
          linkedTo(cup, 0, 'أقل من 3 ريالات للفنجان', 'price')
          adEn.sections[0] = { ...adEn.sections[0]!, body: 'Lot 1890 riyals, 89 reviews' }
        },
      })
      await root(page, 'Facts').click()
      await factButton(page, w.price).click()
      const still = places(page, /^Still 89/)
      await expect(still.getByRole('listitem')).toHaveCount(5)
      await expect(still).not.toContainText('1890')
      expect(await still.locator('mark').allInnerTexts()).toEqual(['٨٩ ريالًا', 'SAR 89', '89 ريالًا', '89 riyals', 'أقل من 3 ريالات للفنجان'])
      await look(page, `${language}-the-price`)
      await still.getByRole('button', { name: 'Replace all' }).click()
      await expect(still.getByRole('listitem')).toHaveCount(1)
      // The page that is open waits for Save, as anything typed on it does.
      await expect(places(page, /^109/)).toContainText('١٠٩ ريالات')
      expect((await storedDocuments(page))['pageEn']).toContain('SAR 109')
      // The one that rests on it is opened and written again by hand.
      await still.getByRole('button', { name: /^Open:/ }).click()
      await expect(writing(page)).toContainText('أقل من 3 ريالات')
      await expect(card(page, 'Facts')).toContainText('Said as it was')
      await card(page, 'Facts').getByRole('button', { name: 'Unlink' }).click()
      await expect(card(page, 'Facts')).toHaveCount(0)
    })

    test('jobs 34 and 66: the lawyer reads the claims alone, with no account, and each answer lands on its own', async ({ browser, baseURL }) => {
      test.setTimeout(180_000)
      const facts = [
        fact('stop', TOLD.stop),
        priceWas(language),
        fact('best', TOLD.best),
        fact('roasted', TOLD.roasted, { condition: w.condition, proof: { id: 'p', start: 0, end: 5, quote: '48', prefix: '', suffix: '', state: 'attached', materialId: 'reviews' } as never }),
        fact('angle', { [language]: w.angleSaid }, { name: w.angle, why: w.angleWhy }),
      ]
      const all = await team(baseURL, 'en', 'editor', factsCampaign(language, { facts, metadata: { brief: { fields: { audience: BOX.en.brief } } } }) as never)
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      await expect(root(noura, 'Facts')).toBeVisible({ timeout: 30_000 })
      await root(noura, 'Facts').click()
      await main(noura).getByRole('button', { name: 'Send a page…' }).click()
      const window = noura.getByRole('dialog', { name: 'Send a page' })
      const list = window.getByRole('group', { name: 'Facts' })
      await expect(list.getByRole('checkbox')).toHaveCount(5)
      await list.getByRole('checkbox', { name: w.angle }).uncheck()
      await window.getByLabel('For').fill(w.lawyer)
      await look(noura, `${language}-send`, ['ink'])
      await window.getByRole('button', { name: 'Create link' }).click()
      const link = window.locator('.share-section .acct-value')
      await expect(link).toHaveText(new RegExp(`^${SERVER}/p/`))
      const url = (await link.textContent())!
      await window.getByRole('button', { name: 'Close' }).click()
      // What left: the claims in both languages, where they stand and what proves them; nothing else.
      const [html] = all.pages.heldPages()
      for (const words of [TOLD.stop.ar, TOLD.stop.en, TOLD.best.ar, TOLD.best.en, TOLD.priceNow.ar, TOLD.roasted.ar, w.condition, '48', PAGES.adAr.title, PAGES.adEn.title, PAGES.cup.title]) expect(html).toContain(words)
      for (const own of [w.angleSaid, w.angleWhy, w.lina, BOX.en.brief, 'noura@example.com', 'rawa', w.reviews, TOLD.always.ar]) expect(html).not.toContain(own)

      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', serviceWorkers: 'block' })
      await all.pages.attach(context)
      const lawyer = await context.newPage()
      await lawyer.goto(url)
      const answers = lawyer.locator('.katib-answers')
      await expect(answers).toHaveCount(4)
      expect(await lawyer.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await look(lawyer, `${language}-by-link`, ['ink'])
      const [yes, ask] = language === 'ar' ? ['موافقة', 'طلب تعديل'] : ['Approve', 'Request a change']
      const change = async (at: number, words: string) => {
        await answers.nth(at).getByRole('button', { name: ask, exact: true }).click()
        await answers.nth(at).locator('textarea').fill(words)
        const name = answers.nth(at).locator('input')
        if (await name.isVisible()) await name.fill(w.lawyer)
        await answers.nth(at).locator('form').getByRole('button').first().click()
        await expect(answers.nth(at).getByRole('status')).toBeVisible()
      }
      const claims = await lawyer.locator('article').allInnerTexts()
      const at = (words: string) => claims.findIndex((claim) => claim.includes(words))
      expect(at(TOLD.best.ar)).toBeGreaterThan(-1)
      await change(at(TOLD.best.ar), w.no)
      await change(at(TOLD.priceNow.en), w.tax)
      await answers.nth(at(TOLD.stop.en)).getByRole('button', { name: yes, exact: true }).click()
      await expect(answers.nth(at(TOLD.stop.en)).getByRole('status')).toBeVisible()

      // Home, each on the fact it is about.
      await reloadInLibrary(noura)
      await expect(noura.getByText('3 new answers.', { exact: true })).toBeVisible({ timeout: 30_000 })
      await root(noura, 'Facts').click()
      const see = async (name: string, words: RegExp | string) => {
        await factButton(noura, name).click()
        await expect(card(noura, 'Answers')).toContainText(w.lawyer)
        await expect(card(noura, 'Answers')).toContainText('by link')
        await expect(card(noura, 'Answers')).toContainText(words)
        await noura.getByRole('button', { name: 'Back to Facts' }).click()
      }
      await see(TOLD.stop.en, 'Approved')
      await see(w.price, w.tax)
      // The no, in the two ads that used it, and who ruled, for the Friday Tareq asks (66).
      await factButton(noura, TOLD.best.en).click()
      await expect(card(noura, 'Answers')).toContainText(w.no)
      await expect(places(noura, /^Now/).getByRole('listitem')).toHaveCount(2)
      await card(noura, 'Fact').getByLabel('State').selectOption('overruled')
      await card(noura, 'Fact').getByLabel('By', { exact: true }).fill(w.lawyer)
      await card(noura, 'Fact').getByLabel('Why').fill(w.no)
      await card(noura, 'Fact').getByLabel('Said by').focus()
      // It was ruled against, so the two places are ones to change now, on its page and in the list.
      await expect(places(noura, /^Now/)).toHaveCount(0)
      await expect(places(noura, /^Still said/).getByRole('listitem')).toHaveCount(2)
      await look(noura, `${language}-the-no`)
      const lina = await comeIn(browser, all, all.lina, language, DESK)
      await expect(root(lina, 'Facts')).toBeVisible({ timeout: 30_000 })
      await root(lina, 'Facts').click()
      await expect(factButton(lina, TOLD.best.en)).toContainText('Overruled', { timeout: 30_000 })
      await expect(factButton(lina, TOLD.best.en).locator('.fc-old')).toHaveText('Still said')
      await look(lina, `${language}-overruled-in-the-list`)
      await factButton(lina, TOLD.best.en).click()
      await expect(card(lina, 'Fact').getByLabel('Why')).toHaveValue(w.no)
      await expect(card(lina, 'Answers')).toContainText(w.no)
      // And on the ad, beside the words.
      await places(lina, /^Still said/).getByRole('listitem').first().getByRole('button').first().click()
      await expect(card(lina, 'Facts').locator('.fc-old')).toHaveText('Overruled')
      // A yes was for the words it was given for.
      await root(lina, 'Facts').click()
      await factButton(lina, TOLD.stop.en).click()
      const field = main(lina).getByRole('textbox', { name: 'English' })
      await field.fill(TOLD.stopNow.en)
      await field.press('Enter')
      await expect(card(lina, 'Answers')).toContainText('Changed since approved')
    })

    test('job 53: Hala reads what she said in plain sentences and corrects one', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const facts = [fact('stop', TOLD.stop), fact('roasted', TOLD.roasted, { condition: w.condition }), fact('always', TOLD.always)]
      const all = await team(baseURL, 'en', 'commenter', factsCampaign(language, { facts }) as never)
      const hala = await comeIn(browser, all, all.lina, language, DESK)
      await expect(root(hala, 'Facts')).toBeVisible({ timeout: 30_000 })
      await root(hala, 'Facts').click()
      await factButton(hala, TOLD.always.en).click()
      // She reads it and may change nothing of it, but answer.
      await main(hala).getByRole('textbox', { name: 'English' }).focus()
      await hala.keyboard.insertText('x')
      await expect(main(hala).getByRole('textbox', { name: 'English' })).toHaveValue(TOLD.always.en)
      await card(hala, 'Answers').getByRole('button', { name: 'Approve' }).click()
      await expect(card(hala, 'Answers').getByRole('button', { name: 'Approved' })).toBeDisabled()
      await hala.getByRole('button', { name: 'Back to Facts' }).click()
      await factButton(hala, TOLD.roasted.en).click()
      await card(hala, 'Answers').getByRole('button', { name: 'Request a change…' }).click()
      await card(hala, 'Answers').getByRole('textbox', { name: 'Change' }).fill(w.fixed)
      await card(hala, 'Answers').getByRole('button', { name: 'Send' }).click()
      await expect(card(hala, 'Answers')).toContainText(w.fixed)
      // It waits for Noura, and leads her there.
      const noura = await comeIn(browser, all, all.noura, language, DESK)
      await expect(root(noura, 'Catch up')).toContainText('1', { timeout: 30_000 })
      await root(noura, 'Catch up').click()
      await noura.getByRole('main').getByRole('button').filter({ hasText: w.fixed }).first().click()
      await expect(card(noura, 'Answers')).toContainText(w.fixed)
      const field = main(noura).getByRole('textbox', { name: 'English' })
      await field.fill('Roasted this Wednesday')
      await field.press('Enter')
      await expect(card(noura, 'Answers')).toContainText('Changed since they asked')
    })

    test('two people change one fact at once, one of them offline: the later words stand and the others are kept', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const all = await team(baseURL, 'en', 'editor', factsCampaign(language, { facts: [fact('stop', TOLD.stop)] }) as never)
      const [noura, lina] = [await comeIn(browser, all, all.noura, language, DESK), await comeIn(browser, all, all.lina, language, DESK)]
      for (const page of [noura, lina]) {
        await expect(root(page, 'Facts')).toBeVisible({ timeout: 30_000 })
        await root(page, 'Facts').click()
        await factButton(page, TOLD.stop.en).click()
      }
      all.server.cut(noura.context())
      const say = async (page: Page, words: string) => {
        const field = main(page).getByRole('textbox', { name: 'English' })
        await field.fill(words)
        await field.press('Enter')
      }
      await say(noura, 'Stop when you like')
      await card(noura, 'Fact').getByLabel('Only if').fill(w.condition)
      await card(noura, 'Fact').getByLabel('Said by').focus()
      await lina.waitForTimeout(50)
      await say(lina, TOLD.stopNow.en)
      all.server.restore(noura.context())
      for (const page of [noura, lina]) {
        await expect(main(page).getByRole('textbox', { name: 'English' })).toHaveValue(TOLD.stopNow.en, { timeout: 60_000 })
        await expect(card(page, 'Before')).toContainText('Stop when you like')
        await expect(card(page, 'Before')).toContainText(TOLD.stop.en)
        await expect(card(page, 'Fact').getByLabel('Only if')).toHaveValue(w.condition)
      }
    })

    test('what each piece owes: a line of the Brief is asked of the kinds ticked, in its own language', async ({ page }) => {
      await openFacts(page, language, { metadata: { brief: { fields: { mandatories: w.must } } } })
      // An ad of thirty letters is asked for nothing; the page is, and only the one in the line's language.
      await tree(page, PAGES[language === 'ar' ? 'adAr' : 'adEn'].title).click()
      expect(await review(page)).toEqual([])
      await tree(page, PAGES[language === 'ar' ? 'pageAr' : 'pageEn'].title).click()
      expect(await review(page)).toHaveLength(1)
      await tree(page, PAGES[language === 'ar' ? 'pageEn' : 'pageAr'].title).click()
      expect(await review(page)).toEqual([])
      // Ticked for the ads too, in the Brief.
      await root(page, 'Brief').click()
      const lines = page.locator('.br-lines')
      await expect(lines.getByRole('textbox').first()).toHaveValue(w.must)
      // A menu closes when the page under it scrolls, so the row is in view first.
      await lines.scrollIntoViewIfNeeded()
      await page.waitForTimeout(200)
      await lines.getByRole('button', { name: 'Pages', exact: true }).click()
      await page.getByRole('menuitemcheckbox', { name: 'Ads' }).click()
      await expect(lines.getByRole('button', { name: 'Pages, Ads', exact: true })).toBeVisible()
      await expect(card(page, 'Must say').getByRole('button')).toHaveCount(2)
      await expect(card(page, 'Must say')).toContainText('Not said')
      // A second line under it, as in any list, and the first keeps its ticks when a word of it changes.
      await lines.getByRole('textbox').first().evaluate((field: HTMLTextAreaElement) => (field.focus(), field.setSelectionRange(field.value.length, field.value.length)))
      await page.keyboard.insertText('.')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(80)
      await page.keyboard.insertText(TOLD.always[language])
      await expect(lines.getByRole('button', { name: 'Pages, Ads', exact: true })).toBeVisible()
      await expect(lines.getByRole('button', { name: 'Pages', exact: true })).toBeVisible()
      await expect(card(page, 'Must say')).toContainText(TOLD.always[language])
      await expect(card(page, 'Must say')).toContainText('Said')
      await look(page, `${language}-must-say`)
      await noViolations(page, '.br-lines')
      await tree(page, PAGES[language === 'ar' ? 'adAr' : 'adEn'].title).click()
      expect(await review(page)).toHaveLength(1)
    })
  })
}

test('a page in Trash, a page Final, a fact deleted while a page is linked to it', async ({ page }) => {
  await openFacts(page, 'en', { facts: [fact('stop', TOLD.stop)], change: (pages: Record<string, StudioDocument>) => linkedTo(pages['email']!, 0, 'توقفها من جوالك وقت ما تبي', 'stop') })
  await root(page, 'Facts').click()
  await factButton(page, TOLD.stop.en).click()
  await expect(places(page, /^Now/).getByRole('listitem')).toHaveCount(5)
  await main(page).getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(main(page)).toContainText('No facts yet.')
  // The page is as it was, and says nothing of it.
  await tree(page, PAGES.email.title).click()
  await expect(writing(page)).toContainText('وتوقفها من جوالك')
  await expect(card(page, 'Facts')).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(card(page, 'Facts')).toContainText(TOLD.stop.en)
  await expect(inspector(page).getByRole('button', { name: 'Unlink' })).toBeVisible()
})
