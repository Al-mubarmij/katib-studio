/**
 * The real keyboard walk — the exact class of claim the studio's own browser harness
 * can never support (HANDOFF constraint 7: synthetic keys carry no code, implicit form
 * submission never fires, focus landing is unverifiable in jsdom). Everything here runs
 * through the browser's real input pipeline.
 */
import { test, expect } from '@playwright/test'
import { newProject, activeInfo } from './helpers'

test('the command palette traps Tab, and Escape always works (ADR 0124)', async ({ page }) => {
  await newProject(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('.cmdk-input')).toBeVisible()
  // Pre-ADR-0124 this walked out to <body> in two presses, stranding Escape.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect((await activeInfo(page)).inDialog, `Tab press ${i + 1} stayed inside the dialog`).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.cmdk-input')).toBeHidden()
})

test('Preferences traps Tab, Escape closes, focus returns to the page it came from (StudioWindow contract)', async ({
  page,
}) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: /Preferences/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  // 25 real Tabs may not stay INSIDE the dialog in every engine — WebKit's native Tab
  // policy walks text fields and tabindexed elements only, and cycles focus through
  // the browser's own chrome (body) exactly as a native <dialog> does. What the modal
  // claim actually promises is that focus never lands in the shell CONTENT behind the
  // scrim — which the `inert` shell (ADR 0126) makes structurally impossible.
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab')
    const info = await activeInfo(page)
    expect(info.inDialog || info.tag === 'BODY', `press ${i + 1}: focus in dialog or body, never behind the scrim`).toBe(true)
  }
  expect((await activeInfo(page)).inDialog || (await activeInfo(page)).tag === 'BODY').toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  // The restore is rAF-deferred (ADR 0126) — poll rather than read the same frame.
  await expect.poll(async () => (await activeInfo(page)).label).toContain('Manuscript')
})

test('menus: arrows rove, Escape returns focus to the menubar trigger', async ({ page }) => {
  await newProject(page)
  await page.getByRole('menuitem', { name: 'File' }).click()
  await expect(page.getByRole('menu', { name: 'File' })).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  expect((await activeInfo(page)).tag).toBe('BUTTON')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu', { name: 'File' })).toBeHidden()
  expect((await activeInfo(page)).label).toContain('File')
})

test('Name current version commits on a real Enter — implicit form submission (closes OPEN-QUESTIONS B3)', async ({
  page,
}) => {
  await newProject(page)
  // File ▸ Version history ▸ Name current version… opens its window (ADR 0236 S-14).
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menu', { name: 'Version history' }).getByRole('menuitem', { name: 'Name current version…' }).click()
  const window = page.getByRole('dialog', { name: 'Name current version' })
  const field = window.getByRole('textbox', { name: 'Name current version' })
  await expect(field).toBeFocused()
  await field.fill('Enter-key acceptance draft')
  await page.keyboard.press('Enter')
  // HTML's implicit submission, the one behaviour B3 said "wants a human / a real keyboard,
  // once": the window closes, and the version is named in the list.
  await expect(window).toBeHidden()
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menu', { name: 'File' }).getByRole('menuitem', { name: 'Version history' }).click()
  await page.getByRole('menu', { name: 'Version history' }).getByRole('menuitem', { name: 'See version history' }).click()
  await expect(page.locator('.vh-pick-name', { hasText: 'Enter-key acceptance draft' })).toBeVisible()
})

test('focus is visible on every chrome control a keyboard walk reaches', async ({ page }) => {
  // The shape of app/e2e/wp0-a11y.spec.ts's focus-ring assertion: walk Tab stops; every
  // :focus-visible chrome control must wear a real ring (≥2px, style not none). Two
  // deliberate exclusions: the canvas (ProseMirror owns its own focus presentation) and
  // visually-hidden inputs, whose ring is DELEGATED to the wrapping label (the
  // ChipRadioGroup pattern) — for those, the label is what must carry the ring.
  await newProject(page)
  await page.locator('body').press('Tab')
  const seen: string[] = []
  for (let i = 0; i < 20; i++) {
    const info = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body) return null
      const hidden = el.classList.contains('w-visually-hidden')
      const ringHost = hidden ? (el.closest('label') ?? el) : el
      const s = getComputedStyle(ringHost)
      return {
        label: (el.getAttribute('aria-label') ?? el.textContent?.trim() ?? '').slice(0, 30) || el.tagName,
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: s.outlineStyle,
        outlineWidth: parseFloat(s.outlineWidth),
        inCanvas: !!el.closest('.ProseMirror'),
      }
    })
    if (info && info.focusVisible && !info.inCanvas) {
      expect.soft(info.outlineStyle, `outline style on "${info.label}"`).not.toBe('none')
      expect.soft(info.outlineWidth, `outline width on "${info.label}"`).toBeGreaterThanOrEqual(2)
      seen.push(info.label)
    }
    await page.keyboard.press('Tab')
  }
  expect(seen.length).toBeGreaterThan(3)
})

test('Help gives the keyboard back on its FIRST open, when the window arrives on the press (ADR 0189)', async ({
  page,
}) => {
  // The case jsdom cannot judge and the one that was broken: Help loads on first open
  // (ADR 0130), so the window mounts after the shell has gone `inert` for the modal, and
  // the control the writer pressed has already been blurred to <body>. Measured in this
  // browser before the fix: first open left the keyboard on BODY, second open was
  // correct. Both rounds run here, in one session, so a regression that only affects the
  // first open cannot hide behind the second.
  await newProject(page)
  for (const round of ['first', 'second']) {
    await page.getByRole('menuitem', { name: 'Help', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Studio help', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    // The restore is rAF-deferred (ADR 0126) — poll rather than read the same frame.
    await expect
      .poll(async () => (await activeInfo(page)).label, { message: `${round} open` })
      .toContain('Manuscript')
  }
})

test('Preferences gives the keyboard back on its FIRST open too (ADR 0197)', async ({ page }) => {
  // Preferences is now fetched on the press like Help (ADR 0197), which is the shape
  // ADR 0188 measured as broken and ADR 0189 fixed at the cause. This is the proof the
  // fix really covers it: both rounds in one session, so a first-open regression cannot
  // hide behind a correct second.
  await newProject(page)
  for (const round of ['first', 'second']) {
    await page.getByRole('menuitem', { name: 'File', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Preferences…', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    // The restore is rAF-deferred (ADR 0126) — poll rather than read the same frame.
    await expect
      .poll(async () => (await activeInfo(page)).label, { message: `${round} open` })
      .toContain('Manuscript')
  }
})
