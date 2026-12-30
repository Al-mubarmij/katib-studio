/**
 * THE SECOND ROUND, AT THE DESK (ADR 0259): what comes along is chosen, and what came says where from; a price that no
 * fact holds is named, and is made right or kept; and what went live is set against what was approved. Jobs 51, 15 and
 * 45 of `08-one-real-job.md`. The phone's walk is `phone-second-round.spec.ts`, a tablet's
 * `tablet-second-round.spec.ts`, two people's `secondRoundShared.spec.ts`.
 *
 * Records: `reference/patterns/duplicating-a-project.md`, `a-fact-and-its-places.md`, `two-versions-beside-each-other.md`.
 */
import { expect, test, type Page } from '@playwright/test'
import { factButton, inspector, main, menu, noViolations, root, tree } from './factsHelpers'
import { openLibrary } from './library'
import { openBranch, openDragProject, row, TITLES } from './sourceDragSeed'
import { SHOW, writeShow } from './podcastSeed'
import { LANGUAGES, PAGES, PRICE } from './priceSaidTwiceSeed'
import { duplicateWindow, kept, landingOf, liveWords, look, ROUND, writeRound } from './secondRoundSeed'

test.use({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } })

const duplicate = async (page: Page, title: string) => {
  await page.locator('.project-card').filter({ hasText: title }).first().hover()
  await page.getByRole('button', { name: `More actions for ${title}`, exact: true }).press('Enter')
  await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).click()
}
const open = (page: Page, title: string) => page.getByRole('button', { name: `Open ${title}`, exact: true }).first().click()
/** The landing page, once it is the one that is open: a press as the project opens may meet a row drawn again. */
const toLanding = (page: Page, language: (typeof LANGUAGES)[number]) =>
  expect(async () => {
    await tree(page, landingOf(language).title).click()
    await expect(page.locator('.ProseMirror').first()).toContainText(landingOf(language).parts[0]![2], { timeout: 1500 })
  }).toPass()
/** The rows of Findings about a fact, after a run. */
const numbers = async (page: Page) => {
  const shelf = page.getByRole('region', { name: 'Shelf' })
  if (!(await shelf.isVisible())) {
    await menu(page, 'View')
    await page.getByRole('menuitem', { name: /^Review writing/ }).click()
  }
  await shelf.getByRole('button', { name: /^Run( again)?$/ }).first().click()
  await page.waitForTimeout(600)
  return shelf.locator('.ed-findings-item, li').filter({ hasText: 'No fact says' })
}

for (const language of LANGUAGES) {
  test(`${language}: the second round brings what is chosen, and says where it came from`, async ({ page }) => {
    await writeRound(page, language)
    const title = PRICE.project[language]
    const before = (await kept(page))[title]
    await duplicate(page, title)
    const window = duplicateWindow(page)
    await expect(window).toBeVisible()
    await expect(window.getByRole('textbox', { name: 'Name' })).toHaveValue(`${title} (Copy)`)
    // What is over is not ticked, and what stands in its place is.
    await expect(window.getByRole('checkbox', { name: new RegExp(ROUND.offer) })).not.toBeChecked()
    await expect(window.getByRole('checkbox', { name: new RegExp(PRICE.name) })).toBeChecked()
    await expect(window.getByRole('checkbox', { name: /^Open questions/ })).toBeChecked()
    await expect(window.getByRole('checkbox', { name: /^Days/ })).toBeChecked()
    await look(page, `${language}-duplicate`)
    await noViolations(page, '[role="dialog"]')
    // Nothing is made where it is left.
    await page.keyboard.press('Escape')
    await expect(window).toHaveCount(0)
    expect(Object.keys(await kept(page))).toEqual([title])

    await duplicate(page, title)
    await window.getByRole('textbox', { name: 'Name' }).fill(ROUND.second[language])
    await window.getByRole('checkbox', { name: /^Open questions/ }).uncheck()
    await window.getByRole('checkbox', { name: /^Days/ }).uncheck()
    await window.getByRole('checkbox', { name: new RegExp(language === 'ar' ? 'الإعلانات' : 'The ads') }).uncheck()
    await expect(window.getByRole('checkbox', { name: /^All pages/ })).toHaveJSProperty('indeterminate', true)
    await window.getByRole('checkbox', { name: /^All pages/ }).scrollIntoViewIfNeeded()
    await look(page, `${language}-duplicate-chosen`, ['paper'])
    await window.getByRole('button', { name: 'Duplicate', exact: true }).click()
    await expect(window).toHaveCount(0)
    await expect(page.getByRole('button', { name: `Open ${ROUND.second[language]}`, exact: true }).first()).toBeVisible()
    const after = await kept(page)
    expect(after[title]).toEqual(before)
    const made = after[ROUND.second[language]]!
    expect(made.facts).toEqual(['price'])
    expect(made.pages).toHaveLength(before!.pages.length - 4)
    expect(made.pages.map(({ day }) => day)).toEqual(made.pages.map(() => undefined))
    // Lina's yes came; the question that was still open did not.
    expect(made.pages.map(({ comments }) => comments).reduce((a, b) => a + b)).toBe(1)

    // A page says which project it was copied from, and leads to its own page there.
    await open(page, ROUND.second[language])
    await toLanding(page, language)
    const from = inspector(page).getByRole('button', { name: `Copied from ${title}`, exact: true })
    await from.scrollIntoViewIfNeeded()
    await look(page, `${language}-copied-from`)
    // And so does a fact.
    await root(page, 'Facts').click()
    await factButton(page, PRICE.name).click()
    await expect(from).toBeVisible()
    await look(page, `${language}-copied-from-fact`, ['ink'])
    await from.click()
    await expect(page.getByRole('button', { name: `Project: ${title}` }).or(page.locator('.pb-name, .ed-project-name').filter({ hasText: title })).first()).toBeVisible()
    await expect(main(page)).toContainText(PRICE.now[language])
    // The first round's own fact says nothing of another project.
    await expect(inspector(page).getByText('Copied from')).toHaveCount(0)
  })

  test(`${language}: a price that no fact holds is named, made right, or kept for the project`, async ({ page }) => {
    await writeRound(page, language, {
      wrong: true,
      change: (pages) => {
        const email = pages[language === 'ar' ? 'emailAr' : 'emailEn']!
        email.sections[1] = { ...email.sections[1]!, body: `${email.sections[1]!.body}\n\n${language === 'ar' ? 'والمطحنة بـ٣٥٠ ر.س.' : 'The grinder is SAR 350.'}` }
      },
    })
    await open(page, PRICE.project[language])
    await toLanding(page, language)
    const mine = await numbers(page)
    await expect(mine).toHaveCount(1)
    await expect(mine).toContainText(ROUND.wrong[language])
    await look(page, `${language}-number`)
    await noViolations(page, '.ed-shelf, [aria-label="Shelf"]')
    await mine.getByRole('button', { name: `Accept “${PRICE.now[language]}”`, exact: true }).click()
    await expect(page.locator('.ProseMirror').first()).toContainText(PRICE.now[language])
    await expect(page.locator('.ProseMirror').first()).not.toContainText(ROUND.wrong[language])
    await expect(mine).toHaveCount(0)

    // Another thing with its own price is kept once, for every page.
    const email = PAGES[language === 'ar' ? 'emailAr' : 'emailEn']!
    await tree(page, email.title).click()
    const grinder = await numbers(page)
    await expect(grinder).toHaveCount(1)
    await grinder.getByRole('button', { name: 'Ignore all of these words in this project' }).click()
    await expect(grinder).toHaveCount(0)
    const shelf = page.getByRole('region', { name: 'Shelf' })
    await shelf.getByText(/Ignored/).first().click()
    await expect(shelf.getByText('Ignored everywhere in this project')).toBeVisible()
    await look(page, `${language}-number-ignored`, ['ink'])
    await shelf.getByRole('button', { name: /^Restore/ }).first().click()
    await expect(grinder).toHaveCount(1)
  })

  test(`${language}: what went live against what was approved, taken into the page or left`, async ({ page }) => {
    await writeRound(page, language)
    await open(page, PRICE.project[language])
    await toLanding(page, language)
    await page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true }).click()
    const pane = page.locator('.mr-pane')
    await expect(pane).toContainText(ROUND.filler)
    await pane.getByRole('button', { name: /More actions/ }).click()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).or(page.getByRole('menuitem', { name: /^Compare with the/ })).click()
    const live = pane.locator('.lw-page')
    await expect(live.locator('.an-now').filter({ hasText: '99' })).toBeVisible()
    await expect(live).toContainText(`Approved, ${ROUND.lina[language]}`)
    await look(page, `${language}-live`)
    await noViolations(page, '.mr-pane')
    const writing = page.locator('.ProseMirror').first()
    await live.getByRole('button', { name: `Put in the page: ${ROUND.changed[language]}` }).click()
    await expect(writing).toContainText(ROUND.changed[language])
    // The yes was to other words, and the page says so.
    await expect(page.locator('.an-note').first()).toContainText('Changed since')
    await expect(live.getByRole('button', { name: `Put in the page: ${ROUND.changed[language]}` })).toHaveCount(0)
    await look(page, `${language}-live-taken`, ['paper'])
    await menu(page, 'Edit', 'Undo')
    await expect(writing).not.toContainText(ROUND.changed[language])
    await expect(live.getByRole('button', { name: `Put in the page: ${ROUND.changed[language]}` })).toBeVisible()
    // And the words as they were pasted.
    await pane.getByRole('button', { name: /More actions/ }).click()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).or(page.getByRole('menuitem', { name: /^Compare with the/ })).click()
    await expect(pane.locator('[id$="-body"]')).toContainText(liveWords(language).split('\n\n')[1]!)
    await expect(live).toHaveCount(0)
  })

  test(`${language}: a podcast's copy is asked for too`, async ({ page }) => {
    await page.goto('/')
    await writeShow(page, language)
    await openLibrary(page)
    const title = SHOW[language].show
    await duplicate(page, title)
    await expect(duplicateWindow(page)).toBeVisible()
    await look(page, `${language}-duplicate-podcast`, ['paper'])
    await duplicateWindow(page).getByRole('button', { name: 'Duplicate', exact: true }).click()
    await expect.poll(async () => Object.keys(await kept(page)).length).toBe(2)
  })

  test(`${language}: a video of one page is copied at once, and its script is set against what went out`, async ({ page }) => {
    await openDragProject(page, language)
    await openBranch(page)
    await row(page, language).click()
    await page.locator('.mr-view').getByRole('button', { name: /More actions/ }).click()
    await page.getByRole('menuitemcheckbox', { name: 'Compare with the script' }).click()
    await expect(page.locator('.lw-page').getByText('Missing here')).toBeVisible()
    await look(page, `${language}-live-video`, ['paper'])
    await openLibrary(page)
    await duplicate(page, TITLES[language].project)
    await expect.poll(async () => Object.keys(await kept(page)).length).toBe(2)
    await expect(duplicateWindow(page)).toHaveCount(0)
  })
}
