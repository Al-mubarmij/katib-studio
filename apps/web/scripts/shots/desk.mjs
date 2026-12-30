/**
 * The desk pictures, English and Arabic (ADR 0151, row web-4).
 *
 * ENGLISH: the subject is the tutorial project the app itself seeds
 * (`apps/studio/src/features/session/tutorialSeed.ts`): a finished, bilingual, six-section
 * video script about the word "coffee" (Arabic, Ottoman Turkish, Dutch and English), performed
 * through the studio's OWN action closures. The capture reaches it through the ⌘K palette, the
 * app's own everywhere-route (the library view has no menu bar), and writes no fixture of its
 * own. Whatever is shown is something the shipped app does, on words the app wrote.
 *
 * ARABIC: an Arabic project made the way a writer makes one (New project, the kind, Language
 * set to Arabic, the owner's ruling of 2026-09-26; `new-project-language.spec.ts`), with the
 * tutorial's own Arabic opening put in (`arabic-text.mjs`). The studio's chrome stays English
 * (`arabic-project.spec.ts`), so the picture shows an Arabic page in the studio as it is.
 *
 * ONE HONEST GAP, kept from the first run: the production-marks slot asks for a passage with a
 * shot mark, an on-screen-text mark and a delivery cue. In the real seed the on-screen-text
 * anchor sits two sections away from the other two, so the picture shows the "section" passage
 * with the two that are genuinely together. Manufacturing a third would be inventing a passage.
 *
 * Every wait is Playwright's own actionability polling or a `waitFor` on a real DOM condition;
 * `waitForTutorialSettled` explains the one awkward case.
 */
import { assertInViewport, PICTURES, settle, take } from './common.mjs'
import { ARABIC, PACE } from './arabic-text.mjs'

/** A clicked Navigator row keeps the keyboard's focus ring; a writer's next click moves it, the
 *  capture's does not. */
const releaseFocus = (page) => page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined))
const statusBar = (page) => page.locator('.ed-statusbar')
const DESK_EN = { form: 'desk', language: 'en' }
const DESK_AR = { form: 'desk', language: 'ar' }

/* ------------------------------------------------------------------------------------------
 * ENGLISH
 * ---------------------------------------------------------------------------------------- */

/**
 * `Open the YouTube video tutorial project` runs `ctx.openTutorial()` → `void studio.createProjectOfType(...)`,
 * a call the click never awaits, so there is no promise to wait on. The routine creates the
 * project and its Script, performs every `tutorialSeed.ts` act, promotes the marked Short,
 * derives the Newsletter (which changes the active document), and only then reopens the Script.
 * The document's `<h1>` reads "The word for coffee" both early and at the very end, so waiting
 * on it alone could resolve early and be pulled out from under the script. The one condition
 * only the end satisfies: the Project tree lists all three documents AND the Script is open.
 */
async function waitForTutorialSettled(page) {
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible', timeout: 30_000 })
  await page.waitForFunction(
    () => {
      const h1 = document.querySelector('h1')
      const onScript = !!h1 && h1.textContent?.trim() === 'The word for coffee'
      const tree = document.querySelector('[role="tree"][aria-label="Project"]')
      const names = (tree ? Array.from(tree.querySelectorAll('[role="treeitem"]')) : []).map((el) => el.textContent || '')
      return (
        onScript &&
        names.some((n) => n.includes('The word for coffee')) &&
        names.some((n) => n.includes("Where the word 'coffee' comes from")) &&
        names.some((n) => n.toLowerCase().includes('newsletter'))
      )
    },
    undefined,
    { timeout: 30_000, polling: 100 },
  )
  const comments = await page.locator('.ProseMirror .pc-comment').count()
  if (comments < 3) {
    throw new Error(`the tutorial opened with ${comments} comment(s), expected 3: the birth routine may not have finished`)
  }
}

export async function openTutorial(page) {
  await page.goto('/')
  await page.locator('body').press('ControlOrMeta+k')
  const palette = page.getByRole('dialog', { name: 'Command palette' })
  await palette.waitFor({ state: 'visible', timeout: 10_000 })
  await palette.getByRole('combobox').fill('tutorial')
  await palette.getByRole('option', { name: 'Open the YouTube video tutorial project' }).click()
  await waitForTutorialSettled(page)
}

/** Properties is a toggle (aria-pressed) beside the canvas: set it to the wanted state. */
async function setPropertiesOpen(page, wantOpen) {
  const button = statusBar(page).getByRole('button', { name: 'Properties', exact: true })
  await button.waitFor({ state: 'visible', timeout: 10_000 })
  if (((await button.getAttribute('aria-pressed')) === 'true') !== wantOpen) await button.click()
  const dock = page.locator('.ed-dock--right[aria-label="Properties"]')
  if (wantOpen) await dock.waitFor({ state: 'visible', timeout: 10_000 })
}
export { setPropertiesOpen }

async function shotRolesAndClocks(page) {
  const marker = page.locator('.ProseMirror .pc-marker').first()
  await marker.waitFor({ state: 'visible', timeout: 10_000 })
  await page.locator('.ed-statusbar-clocks').waitFor({ state: 'visible', timeout: 10_000 })
  await assertInViewport(page, marker, 'roles + clocks: the hook role marker')
  await take(page, { ...DESK_EN, name: 'product-roles-clocks', subject: 'the section roles and both clocks, with an estimate showing its ≈ marker' })
}

async function shotVersionsAndComment(page) {
  await setPropertiesOpen(page, true)
  // The Navigator's Versions row opens the named-versions list in Properties (the History tab
  // of the first capture became this row).
  await page.getByRole('tree', { name: 'Project' }).getByRole('treeitem', { name: /^Versions/ }).click()
  // "First full draft" is the label `tutorialSeed.ts` gives the locked version.
  await page.getByText('First full draft').waitFor({ state: 'visible', timeout: 10_000 })
  const comment = page.locator('.ProseMirror .pc-comment').first()
  await comment.waitFor({ state: 'attached', timeout: 10_000 })
  // The earlier shots left the page scrolled down: bring the hook's comment back to the middle.
  await comment.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await settle(page)
  await assertInViewport(page, comment, 'versions + comment: the hook comment')
  await take(page, { ...DESK_EN, name: 'product-versions-comment', subject: 'the version list beside a comment anchored to its sentence' })
  await page.getByRole('tablist', { name: 'Properties' }).getByRole('tab').first().click()
  // The Versions row stays selected in the Navigator; the script's own row takes the selection
  // back, so the views after this one show the Navigator as a writer finds it.
  await page.getByRole('tree', { name: 'Project' }).getByRole('treeitem', { name: 'The word for coffee', exact: false }).first().click()
  await page.waitForFunction(() => document.querySelector('h1')?.textContent?.trim() === 'The word for coffee', undefined, { timeout: 15_000 })
  await releaseFocus(page)
}

async function shotHeroAndBilingualPassage(page) {
  const context = page.locator('.ProseMirror .pc-section[data-role="context"]')
  await context.scrollIntoViewIfNeeded()
  await context.locator('.pc-para').first().click()
  // The click places a real caret and ProseMirror re-renders the section around it, which
  // detaches the element just resolved. Wait for the observable result: the selection anchored
  // inside the context section.
  await page.waitForFunction(
    () => {
      const anchor = document.getSelection()?.anchorNode
      const el = anchor && (anchor.nodeType === 1 ? anchor : anchor.parentElement)
      return !!(el && el.closest?.('.pc-section[data-role="context"]'))
    },
    undefined,
    { timeout: 10_000 },
  )
  await assertInViewport(page, context.locator('.pc-para').first(), 'hero: the context section')
  await take(page, { ...DESK_EN, name: 'home-hero-script', subject: 'the full workspace mid-edit: project tree, bilingual script, Properties' })
  await context.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await settle(page)
  await take(page, { ...DESK_EN, name: 'product-script-bilingual', subject: 'an Arabic passage and an English passage in the same document' })
}

async function shotProductionMarks(page) {
  const body = page.locator('.ProseMirror .pc-section[data-role="section"]')
  await body.scrollIntoViewIfNeeded()
  await body.locator('.pc-shot-passage').first().waitFor({ state: 'visible', timeout: 10_000 })
  await body.locator('.ed-breath-marker').first().waitFor({ state: 'visible', timeout: 10_000 })
  await settle(page)
  await take(page, { ...DESK_EN, name: 'product-production-marks', subject: 'a passage with a shot mark beside a delivery cue' })
}

async function shotBrief(page) {
  await statusBar(page).getByRole('button', { name: 'Brief', exact: true }).click()
  const title = page.locator('.br-head__title')
  await title.waitFor({ state: 'visible', timeout: 10_000 })
  await assertInViewport(page, title, 'brief: the view title')
  await take(page, { ...DESK_EN, name: 'product-brief', subject: 'the brief, filled in, on a real project' })
}

async function shotPackaging(page) {
  await statusBar(page).getByRole('button', { name: 'Packaging', exact: true }).click()
  await page.getByRole('heading', { name: 'Packaging', level: 1 }).waitFor({ state: 'visible', timeout: 10_000 })
  const count = page.locator('#pk-description-count')
  await count.scrollIntoViewIfNeeded()
  await count.waitFor({ state: 'visible', timeout: 10_000 })
  await assertInViewport(page, count, 'packaging: the description character count')
  await take(page, { ...DESK_EN, name: 'product-packaging-limit', subject: 'the Packaging panel counting against a real platform limit' })
}

async function shotStorage(page) {
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor({ state: 'visible', timeout: 10_000 })
  await page.getByRole('tab', { name: 'Backups' }).click()
  await page.getByText('Storage used').waitFor({ state: 'visible', timeout: 10_000 })
  await take(dialog, { ...DESK_EN, name: 'product-storage-backup', subject: 'where the work lives, with the backup control' })
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden', timeout: 10_000 })
}

/** The multi-format proof (owner ruling 2026-08-30): the tutorial's tree holds three documents
 *  in three formats, and this opens the NEWSLETTER in the same studio: "not a video app" without
 *  a word. It returns to the Script after, so the shots that follow find the state they expect. */
async function shotNewsletter(page) {
  const tree = page.getByRole('tree', { name: 'Project' })
  await tree.getByRole('treeitem', { name: /Newsletter/ }).click()
  await page.waitForFunction(() => /newsletter/i.test(document.querySelector('h1')?.textContent ?? ''), undefined, { timeout: 15_000 })
  await releaseFocus(page)
  await settle(page)
  await take(page, { ...DESK_EN, name: 'product-derived-newsletter', subject: 'the derived Newsletter open in the same studio' })
  await tree.getByRole('treeitem', { name: 'The word for coffee', exact: false }).first().click()
  await page.waitForFunction(() => document.querySelector('h1')?.textContent?.trim() === 'The word for coffee', undefined, { timeout: 15_000 })
  await releaseFocus(page)
}

async function shotHandoffPreflight(page, spec) {
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 }).waitFor({ state: 'visible', timeout: 10_000 })
  const preflight = page.getByRole('heading', { name: 'Before you hand off' })
  await preflight.waitFor({ state: 'visible', timeout: 10_000 })
  await preflight.scrollIntoViewIfNeeded()
  await assertInViewport(page, preflight, 'hand-off pre-flight: the "Before you hand off" heading')
  await take(page, { ...spec, name: 'product-handoff-preflight', subject: 'the Hand off screen with its pre-flight, before the folder is written' })
}

/** The English desk set, in the order the app's state allows. Leaves the Hand off view open:
 *  `makeTheFolder` reuses it for the real download. */
export async function captureDeskEnglish(page, step) {
  await step('open the tutorial project', () => openTutorial(page))
  await step('open the Properties dock', () => setPropertiesOpen(page, true))
  await step('roles + both clocks', () => shotRolesAndClocks(page))
  await step('hero + bilingual passage', () => shotHeroAndBilingualPassage(page))
  await step('production marks', () => shotProductionMarks(page))
  // After the manuscript shots: the Versions row stays selected in the Navigator once clicked.
  await step('version list + anchored comment', () => shotVersionsAndComment(page))
  await step('brief', () => shotBrief(page))
  await step('packaging limit', () => shotPackaging(page))
  await step('storage + backup', () => shotStorage(page))
  await step('the derived newsletter', () => shotNewsletter(page))
  await step('hand-off pre-flight', () => shotHandoffPreflight(page, DESK_EN))
}

/** The real Hand off folder: a real download, returned as its zip's saved path. */
export async function makeTheFolder(page, saveTo) {
  const button = page.getByRole('button', { name: 'Make the folder' })
  await button.waitFor({ state: 'visible', timeout: 10_000 })
  if ((await button.getAttribute('aria-disabled')) === 'true') {
    throw new Error('"Make the folder" is aria-disabled on the tutorial: the hand-off is blocked; check `blockedWhy` in PublishView.tsx')
  }
  const download = page.waitForEvent('download', { timeout: 30_000 })
  await button.click()
  const file = await download
  const zipPath = saveTo(file.suggestedFilename())
  await file.saveAs(zipPath)
  return zipPath
}

/* ------------------------------------------------------------------------------------------
 * ARABIC
 * ---------------------------------------------------------------------------------------- */

/** A new Arabic project, as a writer makes it, with the tutorial's Arabic opening written in.
 *  Arabic goes in with `insertText`, not per key: Firefox scatters per-key Arabic at word
 *  boundaries (OPEN-QUESTIONS B12), which is not what a picture is about. */
export async function openArabicProjectOnDesk(page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'New project' }).click()
  const window = page.getByRole('dialog', { name: 'New project' })
  await window.locator('label.np-choice').filter({ hasText: /^YouTube video$/ }).click()
  // The window's Language pop-up, at its foot (Pages' template chooser).
  await window.getByRole('combobox', { name: 'Language' }).selectOption({ label: 'Arabic' })
  await window.getByRole('button', { name: 'Create' }).click()
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible', timeout: 15_000 })

  const sections = page.locator('.ProseMirror .pc-section')
  await sections.nth(0).locator('.pc-para').first().click()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.first)
  await page.waitForTimeout(PACE)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.second)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-heading-text').click()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.heading)
  await page.waitForTimeout(PACE)
  await sections.nth(1).locator('.pc-para').first().click()
  await page.waitForTimeout(PACE)
  await page.keyboard.insertText(ARABIC.third)
  await page.waitForTimeout(PACE)
  const heading = await sections.nth(1).locator('.pc-heading-text').textContent()
  if (heading?.trim() !== ARABIC.heading) throw new Error(`the Arabic heading did not land: "${heading}"`)
  await page.evaluate(() => (document.activeElement instanceof HTMLElement ? document.activeElement.blur() : undefined))
}

export async function captureDeskArabic(page, step) {
  await step('an Arabic project, written', () => openArabicProjectOnDesk(page))
  // A writer's own project saves when the writer saves (ADR 0011): the picture shows the page
  // after the save, "Saved 9:30 AM", not "Unsaved changes".
  await step('saved, as a writer saves', async () => {
    await page.keyboard.press('ControlOrMeta+s')
    await statusBar(page).getByText(/^Saved /).waitFor({ state: 'visible', timeout: 10_000 })
  })
  // A new project's first save opens its name for the writer; the writer keeps the default
  // name (Escape), as one does who has not chosen another.
  await step('the default project name kept', async () => {
    const name = page.locator('.ed-project-name-input')
    await name.waitFor({ state: 'visible', timeout: 5_000 })
    await name.press('Escape')
    await name.waitFor({ state: 'detached', timeout: 5_000 })
  })
  await step('Properties dock open', () => setPropertiesOpen(page, true))
  await step('the Arabic workspace', async () => {
    await page.locator('.ProseMirror').first().evaluate((el) => el.scrollIntoView({ block: 'start' }))
    await page.evaluate(() => window.scrollTo(0, 0))
    await settle(page)
    await page.locator('.ed-statusbar-clocks').waitFor({ state: 'visible', timeout: 10_000 })
    await take(page, { ...DESK_AR, name: 'home-hero-script', subject: 'the full workspace on an Arabic project: right to left, a Latin word inside the line' })
  })
  await step('Arabic hand-off pre-flight', () => shotHandoffPreflight(page, DESK_AR))
}

export { PICTURES }
