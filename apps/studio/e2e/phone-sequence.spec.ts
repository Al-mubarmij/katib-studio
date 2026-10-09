/**
 * THE SEQUENCE ON A PHONE, MEASURED ON SCREEN (ADR 0247 P3F; the phone design's §7.18, mocks
 * 69, 70; ADR 0246, the checks first). A fresh Campaign starts with no steps at all — its own
 * Message is not one (`sequenceProfiles.ts` names only the Newsletter) — so the empty
 * sentence is the first thing proved; two Newsletters derived from the Message by the project screen's own
 * "Add" sheet
 * become the list's two rows, the first asked for no gap at all, the second a `Stepper` row
 * once opened, and "Open "…"" leaving for the document itself.
 *
 * GROUNDED (the owner's rule, 2026-09-28): `PhoneSequence.tsx`'s own header names the trace
 * — `onSetGap`/`onSetReason` are `setSequenceStep` (ADR 0205), the desk's own function,
 * called unchanged. These checks prove the PHONE'S OWN WIRING, not the derivation itself,
 * which `TheSequence.integration.test.tsx` and `sequence.test.ts` already hold.
 *
 * Records: `reference/patterns/the-instruments-on-a-phone.md`, `rows-and-lists-on-a-phone.md`,
 * `controls-on-a-phone.md`, `the-overflow-menu.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import {
  PHONE_SIZES,
  bar,
  docked,
  expectBar,
  expectDocked,
  expectField,
  expectNoSidewaysScroll,
  newProjectByTouch,
  openInstrument,
  openStudio,
  rows,
  toProjectScreen,
  topBarOf,
} from './phoneHelpers'

/** One more Newsletter, the way the project screen's own "Add" sheet makes one in a Campaign:
 *  Add ▸ Add document from "Message" ▸ Newsletter. Lands on the new document's page; back to the project's screen after. */
async function addNewsletter(page: Page): Promise<void> {
  // The derive group names the OPEN document as its source, and a Newsletter is no source:
  // the Message is opened first (it is already open for the first email).
  const message = page.locator('.phone-project-screen').getByRole('button', { name: 'Message', exact: true }).first()
  if (!(await message.locator('xpath=ancestor::*[contains(@class,"is-current")]').count())) {
    await message.tap()
    await toProjectScreen(page)
  }
  await page.getByRole('button', { name: 'Add', exact: true }).tap()
  const add = page.getByRole('menu', { name: 'Add' })
  await expect(add).toBeVisible()
  // A Campaign adds an email by deriving it from its Message (there is no "Add a Newsletter").
  await add.getByRole('menuitem', { name: /^Add document from/ }).tap()
  await page.getByRole('menuitem', { name: 'Newsletter', exact: true }).tap()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await toProjectScreen(page)
}

async function openSequence(page: Page, steps = 0): Promise<void> {
  await openStudio(page)
  await newProjectByTouch(page, 'Campaign')
  await toProjectScreen(page)
  for (let i = 0; i < steps; i += 1) await addNewsletter(page)
  await openInstrument(page, 'Sequence')
}

for (const size of PHONE_SIZES) {
  test.describe(`sequence at ${size.width}×${size.height}`, () => {
    test.use({ viewport: size })

    test('a fresh Campaign has no steps yet: the Message is not one, and the empty sentence names how to start (§7.18)', async ({ page }) => {
      await openSequence(page, 0)
      await expectBar(page, 'Sequence', size)
      await expect(rows(page)).toHaveCount(0)
      await expect(page.getByText('No emails yet — File > Add document starts one.')).toBeVisible()
      await expectNoSidewaysScroll(page, 'Sequence, empty')
    })

    test('two Newsletters are the list\'s two rows, titles first; the first is asked for no gap, the second carries a Stepper; Previous/Next step between them (§7.18)', async ({ page }) => {
      await openSequence(page, 2)
      await expect(rows(page)).toHaveCount(2)
      await expect(rows(page).nth(0).locator('.phone-item__line1')).toBeVisible()

      // The first step: no "Days after the one before" row at all. The pack's own word for
      // a step is "email" (`sequenceProfiles.ts`'s `stepNoun`), so the toolbar reads that,
      // never the Campaign's document title.
      await rows(page).nth(0).locator('.phone-item__main').tap()
      const first = await bar(page).getByRole('heading', { level: 1 }).innerText()
      await expectBar(page, first, size)
      await expect(page.locator('.phone-item').filter({ hasText: 'Days after the one before' })).toHaveCount(0)
      const openRow = page.locator('.phone-items--plain .phone-item').filter({ hasText: /^Open “/ })
      await expect(openRow).toBeVisible()
      await expectField(page, 'Why this one is here')
      await expectDocked(page, 'Previous email', 'Next email', size)
      await expect(docked(page).getByRole('button', { name: 'Previous email' })).toHaveAttribute('aria-disabled', 'true')

      await docked(page).getByRole('button', { name: 'Next email' }).tap()
      const second = await bar(page).getByRole('heading', { level: 1 }).innerText()
      expect(second).not.toBe(first)

      // The second step: the Stepper, starting "Not set", moves by one.
      const gapRow = page.locator('.phone-item').filter({ hasText: 'Days after the one before' })
      await expect(gapRow).toBeVisible()
      await expect(gapRow.locator('.phone-stepper__value')).toHaveText('Not set')
      const decrement = gapRow.getByRole('button', { name: /^Fewer days/ })
      await expect(decrement).toHaveAttribute('aria-disabled', 'true')
      await gapRow.getByRole('button', { name: /^More days/ }).tap()
      await expect(gapRow.locator('.phone-stepper__value')).toHaveText('1')
      await gapRow.getByRole('button', { name: /^More days/ }).tap()
      await expect(gapRow.locator('.phone-stepper__value')).toHaveText('2')
      await decrement.tap()
      await expect(gapRow.locator('.phone-stepper__value')).toHaveText('1')

      await expectNoSidewaysScroll(page, 'a second step, its Stepper moved')

      // Back to the list: the derived "Day N" now shows beside the second row.
      await bar(page).getByRole('button', { name: 'Back to Sequence' }).tap()
      await expect(rows(page).nth(1).locator('.phone-item__line2')).toHaveText('Day 1')

      // "Why this one is here" is kept, in the words' own direction.
      await rows(page).nth(1).locator('.phone-item__main').tap()
      const reason = await expectField(page, 'Why this one is here')
      await reason.fill('The proof, right after the promise.')

      // Back on the list, the reason is the row's third line.
      await bar(page).getByRole('button', { name: 'Back to Sequence' }).tap()
      await expect(rows(page).nth(1).locator('.phone-item__line3')).toHaveText('The proof, right after the promise.')
    })

    test('"Open" leaves the Sequence for the step\'s own document', async ({ page }) => {
      await openSequence(page, 1)
      await rows(page).first().locator('.phone-item__main').tap()
      await page.locator('.phone-items--plain .phone-item').filter({ hasText: /^Open “/ }).locator('.phone-item__main').tap()
      await expect(page.locator('.ProseMirror').first()).toBeVisible()
      await expect(topBarOf(page).getByRole('button', { name: 'More' })).toBeVisible()
    })
  })
}
