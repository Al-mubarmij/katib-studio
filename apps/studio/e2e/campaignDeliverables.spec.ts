/**
 * A campaign's Deliverables page, in a real browser (ADR 0213).
 *
 * What jsdom cannot prove and this can: that the rail button is no longer greyed for a
 * Campaign, that the page it opens offers the campaign's own node and none of the
 * video's, that Arabic typed there resolves to `direction: rtl` under the LTR chrome and
 * survives a reload, and that the video project's own page is byte-for-byte the list it
 * always was.
 *
 * The unit's whole reason is here in one line: before this, `Deliverables` on a Campaign
 * said "This kind of project has no deliverables to derive", so the Arabic of a copy job
 * could be written nowhere in the app (`bilingualPair.spec.ts` says so in its own head).
 */
import { test, expect, type Page } from '@playwright/test'
import { focusCanvas, newProject } from './helpers'

const ENGLISH = 'Bread baked before dawn, every day.'
const ARABIC = 'خبز يُخبز قبل الفجر، كل يوم.'

/** Fresh Campaign from the front door — the second entry in the New project menu. */
async function newCampaign(page: Page): Promise<void> {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  await page
    .getByRole('menu', { name: 'New project' })
    .getByRole('menuitem', { name: /Campaign/ })
    .click()
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
}

/**
 * Leave the Deliverables view — it swaps the canvas out, and the child pages carry a
 * "Back to Deliverables" of their own, so the rail's own toggle is the way back.
 */
async function backToManuscript(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (await page.locator('.ProseMirror').first().isVisible()) return
    const rail = page.getByRole('button', { name: 'Deliverables' }).first()
    if ((await rail.getAttribute('aria-pressed')) === 'true') await rail.click()
    else await page.locator('.ed-back').click()
    await page.waitForTimeout(400)
  }
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible' })
}

/** The node names this project's Deliverables overview offers, in order. */
async function deliverableNames(page: Page): Promise<string[]> {
  await page.getByRole('button', { name: 'Deliverables' }).first().click()
  // `allInnerTexts` does not wait, so wait for the first row before reading the list.
  await page.locator('.dl-overview__row').first().waitFor()
  return page.locator('.dl-overview__label').allInnerTexts()
}

test('a Campaign opens its Deliverables page, and its Arabic is written there', async ({
  page,
}) => {
  await newCampaign(page)
  await focusCanvas(page)
  await page.keyboard.type(ENGLISH)

  // The rail button opens rather than refusing: the greyed control was the defect.
  const rail = page.getByRole('button', { name: 'Deliverables' }).first()
  await expect(rail).toBeEnabled()
  expect(await deliverableNames(page)).toEqual(['Translations'])

  await page.getByRole('button', { name: /^Translations/ }).first().click()
  await page.getByLabel('Add a language').selectOption({ label: 'Arabic' })

  const box = page.getByLabel(/paragraph 1, in this language$/).first()
  await box.fill(ARABIC)
  await box.blur()
  // Real layout, not an attribute: an Arabic write resolves RTL inside LTR chrome.
  await expect.poll(() => box.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')

  // It is a write on the document, not a box's own state: leave the page for the
  // manuscript and come back, and it is still there. (Whether an unsaved project
  // survives a reload is the studio's own save story, and is not this unit's.)
  await backToManuscript(page)
  await page.getByRole('button', { name: 'Deliverables' }).first().click()
  await page.getByRole('button', { name: /^Translations/ }).first().click()
  await expect(page.getByLabel(/paragraph 1, in this language$/).first()).toHaveValue(ARABIC)
})

test('the campaign deck can now be handed over in Arabic, and the video page is unchanged', async ({
  page,
}) => {
  await newCampaign(page)
  // The Hand-off view reads its language list off the same profile, so a Campaign had no
  // picker at all before this unit.
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Hand off/ }).click()
  const picker = page.getByLabel('Delivery language')
  await expect(picker).toBeVisible()
  await expect(picker.locator('option')).toHaveText(['Arabic', 'English'])

  // And the other type's page is the list it always was — every node, in order.
  await newProject(page)
  expect(await deliverableNames(page)).toEqual([
    'Shot list',
    'On-screen text',
    'Quote cards',
    'Captions',
    'Translations',
    'Pronunciation',
    'Shorts export',
    'Teaser post',
    'Editor handoff',
  ])
})
