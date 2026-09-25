# ADR 0126 — The real-browser acceptance harness, and what three engines actually said

- **Status:** Accepted; revised 2026-09-26 by ADR 0246: a unit's own checks also run with its build and in its landing gate.
- **Date:** 2026-08-26
- **Phase:** a11y-hardening unit 4 (ADR 0122) — the last of the four units.
- **Built by the orchestrator directly** (the phase directive assigns real-browser
  verification to the orchestrator, not a delegated agent).

## What shipped

`apps/studio/playwright.config.ts` + `apps/studio/e2e/` — a Playwright suite over
**Chromium, Firefox, and WebKit**, plus a Pixel-7 profile for the mobile layout, run
with `pnpm run studio:e2e` from the repo root. The webServer builds the real bundle and
serves it with `vite preview` (never the dev server — its service worker is deliberately
off). The harness shape, tag set (`wcag2a/2aa/21a/21aa/22aa`) and readable axe-failure
format are transcribed from this repo's own shipped precedent,
`app/e2e/wp0-a11y.spec.ts`; `@playwright/test@^1.62.1` + `@axe-core/playwright@^4.13.0`
join `apps/studio`'s devDependencies (axe-core itself was already resolved in the
lockfile). Playwright artifacts are `.gitignore`d from birth — ADR 0118's lesson is not
repeated.

Six specs: the core flow (project → really-typed script → Hand off → a real download
extracted with macOS's own `ditto`), full-page axe over eight surface states, the real
keyboard walk (traps, menus, focus rings, and OPEN-QUESTIONS B3's Enter), PWA/service
worker + the storage-honesty contract, the Arabic/RTL fixtures, and the mobile sheet's
keyboard contract.

**Deliberately NOT in the per-commit gate** (ADR 0122's recorded split): the suite runs
per-phase / pre-release by hand. **The honesty caveat stands in the config's own
header:** Playwright's WebKit is Apple's engine, not the Safari app; a `safaridriver`
pass would need sudo enablement and is out of scope, stated rather than implied covered.

## Final result

**54 passed, 1 deliberate skip, across all four projects** — after the findings below
were fixed. The suite closed B3 on a real keyboard in all three engines: Enter in the
Lock-draft field performs HTML implicit submission and the named draft appears (the
studio's own harness could never dispatch that; HANDOFF blindness 4).

## The real defects the engines surfaced — each fixed and re-proven

1. **WebKit walked Tab straight out of the "modal" Preferences window.** Safari's
   native Tab policy visits only text fields and tabindexed elements, so ADR 0124's
   keydown Tab-trap — which wraps when focus stands on the LAST focusable — never saw
   the boundary: WebKit stepped from the second text field to `<body>`, then into the
   menubar, the tree, and the canvas BEHIND THE SCRIM (traced element by element).
   **Fix: the `inert` shell** — the stronger alternative ADR 0124 recorded and
   deliberately did not take is now taken on this evidence: while any of the three
   aria-modal dialogs is open, `AppShell` sets `inert` on the menubar/mobile bar and
   `.app-shell__view`, exactly what native `<dialog>.showModal()` does to outside
   content ([MDN `inert`]). The keydown trap stays as the in-dialog wrap. The mobile
   sheet keeps its own containment (its trap + its scrim) and is deliberately not in
   the inert list — its bar hosts the sheet itself.
2. **The inert shell then exposed a latent close-restore bug in two engines:**
   `StudioWindow.close()` and `CommandPalette.close()` called
   `previouslyFocused.focus()` SYNCHRONOUSLY — before the close re-render lifts
   `inert` from the target's subtree. Chromium forgives focusing an inert element;
   Firefox and WebKit correctly refuse, dropping focus on `<body>`. **Fix:** the
   restore defers one frame (`requestAnimationFrame`), the app's own established
   rAF-focus convention. The two jsdom focus-return tests flush that frame.
3. **Both `<summary>` disclosures wore the browser's default 1px focus ring** instead
   of the house 2px `--w-focus-ring` (the Inspector's Held-beats card,
   `InspectorTab.tsx`; the BasisCard trigger) — found by the real keyboard walk,
   invisible to jsdom AND to axe (focus style is 0% automated, per Deque's own
   coverage figures in the corpus). **Fix:** the same per-class declaration every
   other control carries, in each component's own CSS file.
4. **Firefox scatters per-key Arabic typing in the canvas** — after a space in an RTL
   run the caret jumps past the next section heading, so words land in different
   sections with characters dropped. Isolated precisely, with positive controls
   beside every negative (HANDOFF constraint 7's own rule): a plain `<input>` types
   Arabic intact; no-space Arabic types intact; English-with-spaces types intact;
   one-shot `insertText` lands intact; Chromium and WebKit are clean. Only
   ProseMirror + Firefox + Arabic-with-spaces fails — the known ProseMirror/Firefox
   bidi-caret family. **Recorded, not patched blind** (no precedented in-app fix
   exists; an invented selection-correction is exactly what the no-inventing rule
   refuses): OPEN-QUESTIONS **B12** tracks it, and the rtl spec marks it
   `test.fixme(firefox)` so the day an upstream fix arrives, the test flags itself.
   Honest limit: whether a physical Arabic keyboard layout reproduces it is
   UNVERIFIED — this harness has no real Arabic layout.

## Findings about the harness itself, kept for the next session

- **`devices['Desktop Chrome']` pins a WINDOWS user-agent**, and the studio maps its
  Mod key from the platform — every ⌘-chord silently missed until the desktop projects
  were switched to each browser's own identity. The suite assumes the macOS host this
  local-only repo lives on.
- **The service worker registers and activates in ALL THREE engines** under
  Playwright (measured) — the docs' "Chromium-only" SW caveat concerns Playwright's SW
  network-interception API, not in-page registration. WebKit's post-reload
  `controller` timing is recorded as an annotation rather than asserted.
- **`navigator.storage.persist()` is never asserted true** — Firefox gates it behind a
  real prompt no automation can accept. What the suite asserts instead is ADR 0114's
  honesty contract: the status bar says "Storage at risk" exactly when
  `navigator.storage.persisted()` is false. That assertion passes in all three.
- The per-scan `scrollable-region-focusable` disable on menu-open scans carries its
  upstream citations (axe-core #4914/#4830) in the spec file itself.
- **The corollary of finding 1, needed again and confirmed 2026-08-27** (ADR 0142
  addendum, a WebKit-only e2e failure on a Tab-then-check-focus test): when a spec
  needs to reach a plain `<button>` by keyboard specifically — not just stay clear of
  the shell, which the `inert` fix above already guarantees — a bare `Tab` does
  nothing in WebKit. Real Safari's own way to reach a button without "Full Keyboard
  Access" on is Option+Tab (`page.keyboard.press('Alt+Tab')`); it does not reach links,
  only buttons and text fields, which is enough for every control this app tabs to in
  its status bar and toolbars. `microsoft/playwright#2114` is the same community report;
  maintainer @pavelfeldman's answer there is the source for "we stick with the browser
  defaults for testing."

## Consequences

- OPEN-QUESTIONS **B3 is closed** (the single smallest open item in the studio wanted
  one real Enter; it got three engines' worth). **B12 opens** (the Firefox Arabic
  finding). §B6's runtime-testing bullet was closed by ADR 0123; its CSS bullet by
  ADR 0125; its pattern-rows bullet is closed for the focus trap (ADR 0124) and
  remains deliberately open for tree/menu/dialog/live-region canonicalization — a
  design decision, ADR 0046's own reasoning, restated rather than quietly absorbed.
- ADR 0124 gains an addendum: its recorded `inert` alternative is now shipped, on
  WebKit evidence, with the trap kept.
- The studio's harness-blindness list (HANDOFF constraint 7) still binds the BROWSER
  PANE — but timing/keys/focus claims now have a real home: this suite.
- No `FR-U###` row moves (verification is not a capability).

## 2026-09-05 — the PWA storage assertion follows the shipped flow and placement

The storage test retained two retired assumptions: pressing New project opened the
canvas immediately, and persistence appeared in the status bar. ADR 0158 introduced
the project-type chooser; ADR 0162 deliberately moved the storage fact to Preferences
▸ Backups. This is a test correction under those decisions, not a new product decision.

Reproduced on `9e2aa37` in Chromium: the original test stopped waiting for the canvas;
its page snapshot showed the open New project menu, YouTube video and Campaign, and
no projects. The corrected test uses the existing `newProject` helper, confirms that
the visible status bar carries neither retired storage label, opens Preferences ▸
Backups through the menu, and checks that the named storage fact agrees with the real
`navigator.storage.persisted()` answer. The assertion waits for the rendered sentence
rather than sampling its text before the browser's answer has reached the UI.

The complete `e2e/pwa.spec.ts` passed all nine cases in Chromium, Firefox and WebKit
against a fresh production build on macOS, using Node 22.23.1 and pnpm 10.33.0.
The original Chromium failure was reproduced with a 15-second test timeout; the fixed
suite passed with the committed configuration's normal timeout. No persistence grant
is forced, and WebKit's controller annotation remains as before. This does not prove
physical-device persistence, branded Safari behavior, or the full browser suite.

The change touches only the PWA spec and its records. PR #70 changes other browser
specs and adds helpers; its shared `newProject` flow is unchanged. No Feature Register
row moves and no application behavior changes.
