#!/usr/bin/env node
/**
 * Real product screenshots, captured from the real, built studio.
 *
 * THE SUBJECT IS NOT INVENTED. It is the tutorial project the app itself seeds —
 * `apps/studio/src/features/session/tutorialSeed.ts` performs a real, finished,
 * bilingual six-section YouTube-video script (the word "coffee", across Arabic,
 * Ottoman Turkish, Dutch and English) through the studio's OWN action closures
 * (`StudioProvider.createProjectOfType('project.tutorial')`, the command
 * `help.tutorial` in `apps/studio/src/app/commands.ts`). This script reaches it
 * through the ⌘K command palette — the app's own everywhere-route, since the
 * library view the app opens on has no menu bar — and never writes fixture data
 * of its own. Everything captured is something the shipped
 * app actually does, on words the app actually wrote.
 *
 * THE SHOT LIST IS THE `label` PROP ON EVERY `ShotSlot` IN apps/web/src/pages/en/.
 * Each label is a capture instruction the page author wrote for whoever runs this
 * script. Grep confirms the full set (11 `<ShotSlot>` occurrences, 10 distinct
 * subjects — the phone-browser shot is asked for on two pages with near-identical
 * wording and is genuinely the same capture, so it is taken once and the manifest
 * points both labels at the one file):
 *
 *   home        "the Script page mid-edit, a real bilingual project, English chrome."
 *   home        "00-START-HERE.html open in a phone browser, showing the file index."
 *   product #1  "the brief, filled in, on a real project."
 *   product #2  "the Script page showing an Arabic passage and an English passage
 *                in the same document."
 *   product #3  "the section roles and both clocks, with an estimate showing its ~
 *                marker."
 *   product #4  "a passage carrying a shot mark, an on-screen text mark and a
 *                delivery cue."
 *   product #5  "the version list beside a comment anchored to its sentence."
 *   product #6  "the Packaging panel with a real platform limit being counted
 *                against."
 *   product #7  "the Hand off screen with its pre-flight, before the folder is
 *                written."
 *   product #8  "the storage surface, showing where the work lives and the backup
 *                control."
 *   handoff     "00-START-HERE.html open in a phone browser, index and manifest
 *                visible."
 *
 * ONE HONEST GAP, stated rather than faked: product #4 asks for a single passage
 * carrying THREE kinds of mark (shot, on-screen text, delivery/breath cue). In the
 * real seed those live on two different sections — the on-screen-text anchor is in
 * "context", the shot and breath/delivery marks are on "section" (role name, not a
 * meta-reference), two sections apart with "payoff" between them. Manufacturing their
 * co-presence would mean inventing a passage the product does not show, which the
 * claim ledger (docs/studio/reference/website-build-plan-2026-08-30.md Part 1)
 * forbids. This script captures the "section"-role passage instead — a real shot mark
 * (`.pc-shot-passage`) beside a real delivery/breath cue (`.ed-breath-marker`), two of
 * the three, both genuinely there. See "STOPPED ON" in the delivering agent's report;
 * the owner may want the label adjusted rather than the capture stretched.
 *
 * SCREENSHOT CONVENTION: bare cropped UI, not a device frame. The spec
 * (docs/studio/reference/website-spec-pages-2026-08-30.md §HOME) measured BOTH as
 * real, shipped conventions — Apple and iA Writer frame in a device, Descript and
 * Linear crop bare — and says whichever is picked must be applied identically down
 * every page. Bare cropped UI is the lower-risk default: it adds no invented chrome
 * (a device bezel the studio does not ship), and it is what this script does
 * everywhere. If the owner prefers the framed convention, redo EVERY shot the same
 * new way — never mix the two on one site.
 *
 * SERVES THE BUILT APP, NEVER THE DEV SERVER. `apps/studio/e2e/playwright.config.ts`
 * states why in its own header: the dev server's service worker is deliberately
 * disabled (vite.config.ts), so only `vite build` + `vite preview` shows what a
 * writer actually gets. This script runs that exact two-step, matching the e2e
 * config's own command, on its own port.
 *
 * PORT 4301. Checked against every port already claimed: `.claude/launch.json` holds
 * 8787 (api), 5173 (legacy web), 5175 (studio dev), 4173 (studio-preview), 4322
 * (katib-web astro dev) and 5176 (studio-verify); `apps/studio/e2e/playwright.config.ts`
 * additionally claims 4300 for its OWN preview server while `pnpm run studio:e2e` is
 * running. 4301 is free of all of them and reads as "the studio preview family, one
 * over".
 *
 * VIEWPORT 1512×982, deviceScaleFactor 2 — the 14-inch MacBook Pro's default
 * logical resolution (Apple's own tech specs), i.e. a real laptop's real browser
 * window, maximised. The first capture run used the e2e suite's 1280×720 and the
 * owner rejected it on sight (2026-08-30 look-pass): the chrome read narrow and
 * the workspace was not shown in its standard width. The owner's ruling is the
 * spec here — the app's standard presentation is the WIDE workspace with the
 * Properties panel open — so every desktop capture below opens Properties first
 * and stays at this width. deviceScaleFactor 2 is the ordinary retina baseline;
 * 1512×982 at 2x is 3024×1964 physical pixels.
 *
 * THE PHONE SHOTS use Playwright's built-in `devices['Pixel 7']` — the SAME device
 * descriptor `apps/studio/e2e/mobile.spec.ts` already standardises on for this app's
 * own mobile coverage. Reusing a device this codebase already picked beats inventing
 * a second phone profile nobody asked for.
 *
 * DETERMINISM. No `page.waitForTimeout`, anywhere. Every wait is either Playwright's
 * own actionability polling (`.click()`, `.screenshot()`) or an explicit
 * `waitFor` / `waitForFunction` against a real DOM condition. The one genuinely
 * awkward wait — "has the tutorial finished being born?" — is explained in
 * `waitForTutorialSettled` below: `createProjectOfType` is fired-and-forgotten by the
 * command (`ctx.openTutorial()` calls `void studio.createProjectOfType(...)`), so
 * there is no promise to await from the click; the wait has to read the DOM. Output
 * carries no timestamps and no randomness, so two captures against the same commit
 * are byte-comparable.
 *
 * FAILS FAST, NOT COLLECTED. `parity-gate.mjs` and its siblings collect every problem
 * before reporting, because their checks are independent. This script's steps are
 * NOT independent — each shot depends on the app state the previous one left behind
 * (the same open tutorial project, the same browser tab) — so a failure partway
 * through would make every later "problem" noise on top of the real one. It stops at
 * the first failure and names exactly which shot and which condition it was waiting
 * on, per the brief's instruction: a capture script that silently produces a blank or
 * wrong screenshot is worse than one that stops.
 *
 * RE-CAPTURE POLICY. Taken against commit 8742768 (2026-08-30). Redo these captures
 * when: `tutorialSeed.ts` or `tutorialProject.ts` change what the tutorial contains or
 * says; the editor's visual chrome changes (CSS, layout, the status bar cluster, the
 * Properties dock, Packaging/Brief/Hand off views); the Format's `structureTemplate`
 * role set changes (`packages/packs/src/formats.ts`, `format.long-video`); or a
 * `ShotSlot` label in `apps/web/src/pages/en/**` is reworded — the label IS the spec
 * this script was written against, so a changed label may mean a changed shot.
 *
 * Requires: `@playwright/test` (already a devDependency here), a Chromium browser
 * installed for it (`pnpm --filter @katib/web exec playwright install chromium` if
 * this is a first run on this machine), and macOS's own `/usr/bin/ditto` for the one
 * shot that opens a real extracted Hand-off folder (this repo is local-only on a Mac,
 * CLAUDE.md; `apps/studio/e2e/coreflow.spec.ts` uses the same tool the same way).
 */
import { chromium, devices } from '@playwright/test'
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = resolve(HERE, '..')
const REPO_ROOT = resolve(WEB_ROOT, '../..')
const OUT_DIR = resolve(WEB_ROOT, 'src/assets/shots')
const MANIFEST_PATH = resolve(OUT_DIR, 'manifest.json')

const PORT = 4301
// `localhost`, matching `apps/studio/e2e/playwright.config.ts`'s own
// `http://localhost:4300` — vite preview binds the loopback interface either way.
const BASE_URL = `http://localhost:${PORT}`

const DESKTOP_VIEWPORT = { width: 1512, height: 982 }
const DESKTOP_SCALE = 2

/** Every capture, in the order this script takes it. `sitePage` is which site page
 * the slot lives on — carried into the manifest so the wiring step is mechanical. */
const MANIFEST = []
function record(label, file, sitePage) {
  MANIFEST.push({ label, file, page: sitePage })
}

/** Fail loudly with the step name attached, per the brief: a wrong or blank capture
 * must never pass silently. */
async function step(label, fn) {
  try {
    return await fn()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    throw new Error(`Capture step failed — ${label}: ${message}`)
  }
}


function outPath(file) {
  return resolve(OUT_DIR, file)
}

/**
 * A full-VIEWPORT screenshot only shows what is actually scrolled into the
 * viewport's fixed window — Playwright's `visible` actionability state does NOT
 * imply that (it only means "rendered, non-zero size, not display:none"), so a shot
 * that depends on "this element happens to still be on screen at the current scroll
 * position" needs this stronger, explicit check. An element-scoped `.screenshot()`
 * (used elsewhere in this file) does not need it — Playwright auto-scrolls to and
 * captures the FULL element regardless of viewport bounds, by construction.
 */
async function assertInViewport(page, locator, label) {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) {
    throw new Error(`${label}: the element has no bounding box — it did not render`)
  }
  const fits =
    box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height
  if (!fits) {
    throw new Error(
      `${label}: the element sits outside the ${viewport.width}×${viewport.height} viewport ` +
        `(box ${JSON.stringify(box)}) — a full-viewport screenshot would not show it`,
    )
  }
}

/* ---------------------------------------------------------------------------------
 * 1. BUILD AND SERVE THE REAL STUDIO — never the dev server (see header).
 * ------------------------------------------------------------------------------- */

function buildStudio() {
  console.log('Building the studio (pnpm --filter @katib/studio build)…')
  const result = spawnSync('pnpm', ['--filter', '@katib/studio', 'build'], {
    cwd: REPO_ROOT,
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    throw new Error(
      `studio build failed (exit ${result.status ?? 'unknown'}) — fix the build before capturing screenshots.`,
    )
  }
}

/** Start `vite preview` in the background and wait for it to actually answer, rather
 * than sleeping a guessed number of seconds. */
async function startPreview() {
  const child = spawn(
    'pnpm',
    ['--filter', '@katib/studio', 'exec', 'vite', 'preview', '--port', String(PORT), '--strictPort'],
    { cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  let output = ''
  child.stdout?.on('data', (chunk) => (output += chunk.toString()))
  child.stderr?.on('data', (chunk) => (output += chunk.toString()))

  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`vite preview exited early (code ${child.exitCode}). Output:\n${output}`)
    }
    try {
      const res = await fetch(BASE_URL)
      if (res.ok || res.status === 404) return child // any real HTTP response means the server is up
    } catch {
      // not up yet — poll again
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  child.kill()
  throw new Error(`vite preview never answered at ${BASE_URL} within 30s. Output:\n${output}`)
}

function stopPreview(child) {
  if (child && child.exitCode === null) child.kill()
}

/* ---------------------------------------------------------------------------------
 * 2. OPEN THE TUTORIAL AND WAIT FOR IT TO BE REALLY DONE.
 *
 * `Help ▸ Open the tutorial project` runs `ctx.openTutorial()` →
 * `void studio.createProjectOfType('project.tutorial')` (AppShell.tsx) — a
 * fire-and-forget call the click handler never awaits, so there is no promise this
 * script can wait on. The routine itself (StudioProvider.tsx `createProjectOfType`)
 * does, in order: create the project, create the Script document, run every
 * `tutorialSeed.ts` act on it (synchronous), save it, promote the marked Short
 * (`promoteShortAction` — does NOT change the active document), derive the Newsletter
 * (`newFromScriptAction` — DOES change the active document, to the Newsletter), and
 * only then reopen the Script (`openDocument(script.id)`).
 *
 * That last step matters: the document's own `<h1>` (visually hidden, but real —
 * `EditorPage.tsx`) reads "The word for coffee" BOTH early (right after the acts run,
 * long before the Short/Newsletter exist) AND at the very end. A naive wait for that
 * text alone could resolve during the EARLY window and then get pulled out from under
 * this script when the app briefly switches to the Newsletter a moment later. The fix
 * is one atomic condition, checked in the page itself, that can only be true at the
 * very end: the Project tree already lists all three documents (Script, the promoted
 * Short, the derived Newsletter — which only happens after `newFromScriptAction` has
 * fully run) AND the visible document is the Script again. Those two facts cannot
 * both hold during the early window, because the Newsletter doesn't exist yet then.
 */
async function waitForTutorialSettled(page) {
  await page.locator('.ProseMirror').first().waitFor({ state: 'visible', timeout: 30_000 })
  await page.waitForFunction(
    () => {
      const h1 = document.querySelector('h1')
      const onScript = !!h1 && h1.textContent?.trim() === 'The word for coffee'
      const tree = document.querySelector('[role="tree"][aria-label="Project"]')
      const rows = tree ? Array.from(tree.querySelectorAll('[role="treeitem"]')) : []
      const names = rows.map((el) => el.textContent || '')
      const hasScript = names.some((n) => n.includes('The word for coffee'))
      const hasShort = names.some((n) => n.includes("Where the word 'coffee' comes from"))
      const hasNewsletter = names.some((n) => n.toLowerCase().includes('newsletter'))
      return onScript && hasScript && hasShort && hasNewsletter
    },
    undefined,
    { timeout: 30_000, polling: 100 },
  )
  // Belt and braces: the three teaching comments (hook, payoff, sponsor) are the
  // birth routine's own proof it actually ran, not just that the document exists.
  const comments = await page.locator('.ProseMirror .pc-comment').count()
  if (comments < 3) {
    throw new Error(
      `the tutorial opened but only ${comments} comment(s) rendered (expected 3) — the birth routine may not have completed`,
    )
  }
}

async function openTutorial(page) {
  await page.goto('/')
  // The app OPENS ON THE LIBRARY VIEW, which has no menu bar at all — AppShell.tsx
  // renders <MenuBar> only when `studio.view === 'editor'`, so the original
  // Help-menu route here waited on a menu that never exists at this point (the
  // first run of this script timed out on exactly that). The studio's own
  // everywhere-route is the ⌘K command palette (LibraryPage.tsx: "the ⌘K palette
  // works everywhere"), and helpAndPreferences.test.ts proves `help.tutorial` is
  // enabled with `view: 'library', editor: null`. So: open the palette with the
  // real chord, type into its combobox, and run the command by its own label.
  await page.locator('body').press('ControlOrMeta+k')
  const palette = page.getByRole('dialog', { name: 'Command palette' })
  await palette.waitFor({ state: 'visible', timeout: 10_000 })
  await palette.getByRole('combobox').fill('tutorial')
  await palette.getByRole('option', { name: 'Open the tutorial project' }).click()
  await waitForTutorialSettled(page)
}

/* ---------------------------------------------------------------------------------
 * 3. THE STATUS BAR — trailing cluster toggle buttons (Brief, Packaging, Properties,
 * …). Names lifted verbatim from `apps/studio/e2e/statusBar.spec.ts`'s own CLUSTER
 * list and coreflow.spec.ts's "Hand off" button, so this script breaks the same way
 * the app's own e2e suite would if these names ever moved.
 * ------------------------------------------------------------------------------- */

const statusBar = (page) => page.locator('.ed-statusbar')

/** Properties is a TOGGLE (aria-pressed) beside the canvas, not a view that replaces
 * it — set it to the wanted state rather than blindly clicking, since this script
 * does not know for certain whether a fresh tutorial opens with it shown or hidden. */
async function setPropertiesOpen(page, wantOpen) {
  const button = statusBar(page).getByRole('button', { name: 'Properties', exact: true })
  await button.waitFor({ state: 'visible', timeout: 10_000 })
  const pressed = (await button.getAttribute('aria-pressed')) === 'true'
  if (pressed !== wantOpen) await button.click()
  const dock = page.locator('.ed-dock--right[aria-label="Properties"]')
  if (wantOpen) await dock.waitFor({ state: 'visible', timeout: 10_000 })
}

/* ---------------------------------------------------------------------------------
 * 4. THE SHOTS.
 * ------------------------------------------------------------------------------- */

async function shotRolesAndClocks(page) {
  // Default landing scroll position: the hook section (first) is at the top, its
  // role marker (`.pc-marker`) on screen together with the always-visible footer
  // status bar's two-clock readout (`formatTwoClocks` — "Reading ≈ N min · Speaking
  // ≈ N min", `packages/core/src/document.ts`). "~" in the label is this app's own
  // "≈" — the same estimate glyph, not a literal tilde anywhere in the UI.
  const marker = page.locator('.ProseMirror .pc-marker').first()
  await marker.waitFor({ state: 'visible', timeout: 10_000 })
  await page.locator('.ed-statusbar-clocks').waitFor({ state: 'visible', timeout: 10_000 })
  await assertInViewport(page, marker, 'roles + clocks: the hook role marker')
  await page.screenshot({ path: outPath('product-roles-clocks.png') })
  record(
    'Capture: the section roles and both clocks, with an estimate showing its ~ marker.',
    'product-roles-clocks.png',
    'apps/web/src/pages/en/product.astro',
  )
}

async function shotVersionsAndComment(page) {
  // The hook's own comment (`.pc-comment`) is still on screen from the default
  // landing scroll. Properties → History is a SIDE dock, not a canvas-replacing
  // view (ADR 0013), so it sits beside the manuscript rather than covering it —
  // this is why this shot can show both facts (a real anchored comment, a real named
  // version) in one honest screenshot.
  await setPropertiesOpen(page, true)
  const tablist = page.getByRole('tablist', { name: 'Properties' })
  await tablist.getByRole('tab', { name: 'History' }).click()
  // "First full draft" is the exact label `tutorialSeed.ts` gives the locked version
  // (`VERSION_LABEL`) — the most specific real signal that the History tab actually
  // rendered its content rather than an empty or loading state.
  await page.getByText('First full draft').waitFor({ state: 'visible', timeout: 10_000 })
  const comment = page.locator('.ProseMirror .pc-comment').first()
  await comment.waitFor({ state: 'visible', timeout: 10_000 })
  // Opening the right-hand dock narrows the canvas, which can reflow the hook's
  // paragraph enough to push the commented phrase below the fold — the whole reason
  // this check exists rather than trusting `visible` alone (see `assertInViewport`).
  await assertInViewport(page, comment, 'versions + comment: the hook comment')
  await page.screenshot({ path: outPath('product-versions-comment.png') })
  record(
    'Capture: the version list beside a comment anchored to its sentence.',
    'product-versions-comment.png',
    'apps/web/src/pages/en/product.astro',
  )
  // Properties stays open — the workspace's standard presentation (owner ruling).
  // Put the dock back on its default tab so later shots do not inherit History.
  const firstTab = page.getByRole('tablist', { name: 'Properties' }).getByRole('tab').first()
  await firstTab.click()
}

async function shotHeroAndBilingualPassage(page) {
  const context = page.locator('.ProseMirror .pc-section[data-role="context"]')
  await context.scrollIntoViewIfNeeded()
  // A real caret placement — a genuine "mid-edit" state, not a staged one — by
  // clicking into the context section's own prose. Deliberately NOT on the
  // do-not-translate span itself (`.pc-do-not-translate`, the قهوة anchor): that span
  // has no special click behaviour today, but clicking the ordinary paragraph text
  // beside it is the more conservative choice for a script that must not depend on
  // guessing another element's click semantics.
  const firstPara = context.locator('.pc-para').first()
  await firstPara.click()
  // The click places a real caret, and ProseMirror re-renders the section around
  // it — which DETACHES the element the locator resolved a moment ago (the first
  // run of this script failed exactly there, "Element is not attached to the
  // DOM"). Wait for the re-render to settle by waiting for its OBSERVABLE result:
  // the selection anchored inside the context section. waitForFunction polls on
  // rAF, so it resolves only after a paint, and the locators below re-resolve to
  // the settled elements.
  await page.waitForFunction(
    () => {
      const sel = document.getSelection()
      const anchor = sel?.anchorNode
      const el = anchor && (anchor.nodeType === 1 ? anchor : anchor.parentElement)
      return !!(el && el.closest?.('.pc-section[data-role="context"]'))
    },
    undefined,
    { timeout: 10_000 },
  )
  await assertInViewport(page, firstPara, 'hero: the context section, after scrolling it into view')

  // Shot 1 (home hero) — the whole viewport, chrome and canvas together: "the Script
  // page mid-edit, a real bilingual project, English chrome." Framed on the context
  // section on purpose so the bilingual claim is not just asserted by copy — the
  // Arabic word (قهوة, a real do-not-translate anchor) is actually in frame, while
  // every visible control (menus, buttons, status bar) is English, honestly matching
  // "do not claim an Arabic interface".
  await page.screenshot({ path: outPath('home-hero-script.png') })
  record(
    'Capture: the full workspace mid-edit — project tree, bilingual script, Properties panel — English chrome.',
    'home-hero-script.png',
    'apps/web/src/pages/en/index.astro',
  )

  // Shot 2 (product station 2) — the SAME real bidi passage, as a full-workspace
  // screenshot framed one scroll lower than the hero (the context section at the
  // top of the canvas, the sections after it following), so the two frames are
  // genuinely different pictures of the same honest state. The first run cropped
  // tight to the section element; the owner rejected the cropped style on sight
  // (2026-08-30 look-pass), so every desktop capture is the whole workspace, one
  // convention down the page.
  await context.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await page.screenshot({ path: outPath('product-script-bilingual.png') })
  record(
    'Capture: the Script page showing an Arabic passage and an English passage in the same document.',
    'product-script-bilingual.png',
    'apps/web/src/pages/en/product.astro',
  )
}

async function shotProductionMarks(page) {
  // The "section"-role passage (role name, not a meta-reference — see the header's
  // "ONE HONEST GAP" note) carries a real shot mark and a real delivery/breath cue
  // together. The on-screen-text mark lives two sections away (in "context") and is
  // not co-located here in the real seed; the frame shows exactly what is really
  // co-located, nothing invented to fill the gap. Full workspace, not a crop —
  // the owner rejected the cropped style on sight (2026-08-30 look-pass).
  const body = page.locator('.ProseMirror .pc-section[data-role="section"]')
  await body.scrollIntoViewIfNeeded()
  await body.locator('.pc-shot-passage').first().waitFor({ state: 'visible', timeout: 10_000 })
  await body.locator('.ed-breath-marker').first().waitFor({ state: 'visible', timeout: 10_000 })
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await page.screenshot({ path: outPath('product-production-marks.png') })
  record(
    'Capture: a passage carrying a shot mark, an on-screen text mark and a delivery cue.',
    'product-production-marks.png',
    'apps/web/src/pages/en/product.astro',
  )
}

async function shotBrief(page) {
  await statusBar(page).getByRole('button', { name: 'Brief', exact: true }).click()
  const title = page.locator('.br-head__title')
  await title.waitFor({ state: 'visible', timeout: 10_000 })
  // A fresh view switch starts scrolled to its own top, but that is an assumption
  // about the app, not a guarantee this script can take for granted — checked, not
  // trusted (see `assertInViewport`).
  await assertInViewport(page, title, 'brief: the view title')
  await page.screenshot({ path: outPath('product-brief.png') })
  record(
    'Capture: the brief, filled in, on a real project.',
    'product-brief.png',
    'apps/web/src/pages/en/product.astro',
  )
}

async function shotPackaging(page) {
  await statusBar(page).getByRole('button', { name: 'Packaging', exact: true }).click()
  await page.getByRole('heading', { name: 'Packaging', level: 1 }).waitFor({ state: 'visible', timeout: 10_000 })
  // `#pk-description-count` is the real `CharacterCount` readout counted against the
  // destination profile's actual limit (`PackagingView.tsx` `packagingCount`) — a
  // real platform limit, never an invented number.
  const count = page.locator('#pk-description-count')
  await count.scrollIntoViewIfNeeded()
  await count.waitFor({ state: 'visible', timeout: 10_000 })
  await assertInViewport(page, count, 'packaging: the description character count')
  await page.screenshot({ path: outPath('product-packaging-limit.png') })
  record(
    'Capture: the Packaging panel with a real platform limit being counted against.',
    'product-packaging-limit.png',
    'apps/web/src/pages/en/product.astro',
  )
}

async function shotStorage(page) {
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor({ state: 'visible', timeout: 10_000 })
  await page.getByRole('tab', { name: 'Backups' }).click()
  await page.getByText('Storage used').waitFor({ state: 'visible', timeout: 10_000 })
  await dialog.screenshot({ path: outPath('product-storage-backup.png') })
  record(
    'Capture: the storage surface, showing where the work lives and the backup control.',
    'product-storage-backup.png',
    'apps/web/src/pages/en/product.astro',
  )
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden', timeout: 10_000 })
}

/**
 * THE MULTI-FORMAT PROOF (owner ruling, 2026-08-30: never confuse the studio with
 * the YouTube project type). The tutorial project's own tree holds three documents
 * in three formats — the video Script, a promoted Short, a derived Newsletter —
 * and this shot opens the NEWSLETTER in the same studio: the one image that says
 * "not a video app" without a word. Navigates via the project tree (a real
 * click), shoots the full workspace, then returns to the Script so the shots
 * after this one see the state they expect.
 */
async function shotNewsletter(page) {
  const tree = page.getByRole('tree', { name: 'Project' })
  await tree.getByRole('treeitem', { name: /Newsletter/ }).click()
  await page.waitForFunction(
    () => {
      const h1 = document.querySelector('h1')
      return !!h1 && /newsletter/i.test(h1.textContent ?? '')
    },
    undefined,
    { timeout: 15_000 },
  )
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await page.screenshot({ path: outPath('product-derived-newsletter.png') })
  record(
    'Capture: the derived Newsletter document open in the same studio.',
    'product-derived-newsletter.png',
    'apps/web/src/pages/en/product.astro',
  )
  await tree.getByRole('treeitem', { name: 'The word for coffee', exact: false }).first().click()
  await page.waitForFunction(
    () => document.querySelector('h1')?.textContent?.trim() === 'The word for coffee',
    undefined,
    { timeout: 15_000 },
  )
}

/** Returns the Hand-off button, and opens the view. Left open afterwards on purpose:
 * `runHandoffAndExtract` immediately reuses this same view to trigger the real
 * download. */
async function shotHandoffPreflight(page) {
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await page
    .getByRole('heading', { name: 'Hand off', exact: true, level: 1 })
    .waitFor({ state: 'visible', timeout: 10_000 })
  // "Before you hand off" is the pre-flight section's own real heading
  // (`PublishView.tsx` `pb-preflight-title`) — literally named "preflight" in the
  // component's own class, which is why the shot label's wording lines up exactly.
  // It sits well below the page's own header (language switch, archive-name field),
  // so it is scrolled into view explicitly rather than assumed to be above the fold.
  const preflight = page.getByRole('heading', { name: 'Before you hand off' })
  await preflight.waitFor({ state: 'visible', timeout: 10_000 })
  await preflight.scrollIntoViewIfNeeded()
  await assertInViewport(page, preflight, 'hand-off pre-flight: the "Before you hand off" heading')
  await page.screenshot({ path: outPath('product-handoff-preflight.png') })
  record(
    'Capture: the Hand off screen with its pre-flight, before the folder is written.',
    'product-handoff-preflight.png',
    'apps/web/src/pages/en/product.astro',
  )
}

/* ---------------------------------------------------------------------------------
 * 5. THE REAL HAND-OFF FOLDER, OPENED ON A REAL PHONE VIEWPORT.
 *
 * Same mechanism as `apps/studio/e2e/coreflow.spec.ts`: a real browser download, a
 * real ZIP, extracted with macOS's OWN `ditto` (never the app's own zip reader —
 * this repo's hand-rolled writer, `packages/core/src/zip.ts`, is proven correct only
 * by an independent, real-world extractor, per that spec's header). The result is a
 * real `00-START-HERE.html` on disk, which a second Playwright context then opens at
 * a real phone viewport — not a resized desktop screenshot.
 * ------------------------------------------------------------------------------- */

async function runHandoffAndExtract(page) {
  const button = page.getByRole('button', { name: 'Make the folder' })
  await button.waitFor({ state: 'visible', timeout: 10_000 })
  const blocked = (await button.getAttribute('aria-disabled')) === 'true'
  if (blocked) {
    throw new Error(
      'the "Make the folder" button is aria-disabled on the tutorial project — PublishView considers the hand-off blocked; this should not happen on a fully-seeded tutorial, so check `blockedWhy` in PublishView.tsx before re-running',
    )
  }
  const downloadPromise = page.waitForEvent('download', { timeout: 30_000 })
  await button.click()
  const download = await downloadPromise

  const workDir = mkdtempSync(join(tmpdir(), 'katib-web-shots-'))
  const zipPath = join(workDir, download.suggestedFilename())
  await download.saveAs(zipPath)

  const extractDir = join(workDir, 'out')
  mkdirSync(extractDir, { recursive: true })
  execFileSync('/usr/bin/ditto', ['-x', '-k', zipPath, extractDir])

  const indexPath = findFile(extractDir, '00-START-HERE.html')
  if (!indexPath) {
    throw new Error(`the extracted hand-off folder has no 00-START-HERE.html anywhere under ${extractDir}`)
  }
  return indexPath
}

function findFile(dir, name) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      const found = findFile(full, name)
      if (found) return found
    } else if (entry.name === name) {
      return full
    }
  }
  return null
}

async function shotPhoneIndex(browser, indexPath) {
  const context = await browser.newContext({ ...devices['Pixel 7'] })
  const page = await context.newPage()
  await page.goto(`file://${indexPath}`)
  await page.waitForLoadState('load')
  // A real content check, not just "the navigation resolved" — a blank or
  // about:blank-ish load must fail loudly rather than produce an empty screenshot.
  const bodyText = (await page.locator('body').innerText()).trim()
  if (bodyText.length < 40) {
    throw new Error(
      `00-START-HERE.html loaded but its body has almost no text (${bodyText.length} chars) — likely blank`,
    )
  }
  const file = outPath('handoff-index-phone.png')
  await page.screenshot({ path: file })
  record(
    'Capture: 00-START-HERE.html open in a phone browser, showing the file index.',
    'handoff-index-phone.png',
    'apps/web/src/pages/en/index.astro',
  )
  record(
    'Capture: 00-START-HERE.html open in a phone browser, index and manifest visible.',
    'handoff-index-phone.png',
    'apps/web/src/pages/en/handoff.astro',
  )
  await context.close()
}

/* ---------------------------------------------------------------------------------
 * MAIN
 * ------------------------------------------------------------------------------- */

async function main() {
  mkdirSync(OUT_DIR, { recursive: true })
  buildStudio()
  const previewProcess = await startPreview()

  let browser
  try {
    browser = await chromium.launch()
    const context = await browser.newContext({
      viewport: DESKTOP_VIEWPORT,
      deviceScaleFactor: DESKTOP_SCALE,
      baseURL: BASE_URL,
    })
    const page = await context.newPage()

    await step('open the tutorial project', () => openTutorial(page))
    // The workspace's standard presentation (owner ruling): Properties open. Every
    // manuscript shot below carries it; view-level shots (Brief, Packaging, Hand
    // off) replace the canvas and are unaffected.
    await step('open the Properties dock', () => setPropertiesOpen(page, true))
    await step('roles + both clocks', () => shotRolesAndClocks(page))
    await step('version list + anchored comment', () => shotVersionsAndComment(page))
    await step('hero + bilingual passage', () => shotHeroAndBilingualPassage(page))
    await step('production marks (shot + delivery cue)', () => shotProductionMarks(page))
    await step('brief', () => shotBrief(page))
    await step('packaging limit', () => shotPackaging(page))
    await step('storage + backup', () => shotStorage(page))
    await step('the derived newsletter (multi-format proof)', () => shotNewsletter(page))
    await step('hand-off pre-flight', () => shotHandoffPreflight(page))

    const indexPath = await step('make the folder + extract with ditto', () => runHandoffAndExtract(page))
    await step('00-START-HERE.html on a phone viewport', () => shotPhoneIndex(browser, indexPath))

    await context.close()
  } finally {
    if (browser) await browser.close()
    stopPreview(previewProcess)
  }

  writeFileSync(MANIFEST_PATH, JSON.stringify(MANIFEST, null, 2) + '\n')
  console.log(`Captured ${MANIFEST.length} shot(s) into ${OUT_DIR}`)
  console.log(`Manifest written to ${MANIFEST_PATH}`)
}

main().catch((err) => {
  console.error('\nScreenshot capture FAILED.\n')
  console.error(err instanceof Error ? err.stack ?? err.message : err)
  process.exit(1)
})
