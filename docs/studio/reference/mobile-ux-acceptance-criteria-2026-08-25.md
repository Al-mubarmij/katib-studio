# Mobile UI/UX acceptance criteria — Katib Studio on a phone

_Banner, 2026-09-11 (ADR 0221): do not build to this yet. Its target is the native mobile shell of ADR 0110, and what ships is the phone wall of ADR 0150. Whether 0110 is still the plan is an owner decision that has not been made (ADR 0221 §4)._

_Written 2026-08-25. The grounded specification of what "native, mobile, still the studio,
desktop untouched" MEANS as a set of testable criteria, before any mobile code is written.
Owner directive (2026-08-25): "start making it native mobile still studio, without breaking
the desktop version… ground things first with research… research all of these things first
to define the acceptance criteria for mobile ui/ux." This is that definition._

**Authority.** This is a grounding spec (like `reference/p8-grounding-2026-08-23.md`), not a
decision record — [ADR 0110](../decisions/0110-native-mobile-shell.md) is the decision that
adopts the mobile initiative and points here for its acceptance bar. Sequence lives in
[`roadmap.md`](../roadmap.md); state in [`NOW.md`](../NOW.md).

**Every criterion below traces to verified research**, in three corpus entries checked
2026-08-25:
- [`research/mobile-app-shell-and-navigation.md`](../research/mobile-app-shell-and-navigation.md) — SHELL (collapsing a five-panel workspace onto a phone: bottom nav, sheets, overflow menus, real-app precedents).
- [`research/touch-targets-gestures-and-responsive-strategy.md`](../research/touch-targets-gestures-and-responsive-strategy.md) — TOUCH (target sizes, pointer/hover branching, viewport/safe-area, gestures, breakpoints).
- [`research/mobile-text-editing-and-rtl.md`](../research/mobile-text-editing-and-rtl.md) — EDITING (keyboard accessory bar, keyboard-avoidance, bidi on touch, long-document editing, the ProseMirror/Android risk).

They in turn cite Apple HIG, Google/Material 3, WCAG 2.2, MDN, WebKit/Chrome, and named real
apps directly. This spec does not re-quote them; it states the acceptance bar and points.

---

## 0. The two hard constraints (every criterion is subordinate to these)

- **AC-0.1 — Desktop is untouched, provably.** No mobile change may alter the wide-viewport,
  fine-pointer (mouse/keyboard) experience by so much as a pixel or a behaviour. This is a
  PROPERTY OF THE MECHANISM, not of careful testing: mobile styling/behaviour is gated behind
  `@media (pointer: coarse)` and/or a compact width breakpoint, both of which structurally
  cannot match a mouse-and-keyboard desktop at full width (TOUCH §2). Touch handling is
  **additive, never exclusive** — a touch branch never removes the mouse/click/keyboard path
  (TOUCH §2, confirmed three ways: CSS-Tricks, Mozilla Hacks, Smashing). _Check:_ the full
  existing desktop test suite stays green; a desktop walkthrough shows zero visible change.
- **AC-0.2 — No inventing; every mobile surface cites a real precedent.** Same law as
  desktop (`precedents.test.ts`, ADR 0046 addendum): each new writer-facing mobile surface
  carries a `Precedent:` line in its file head citing one of the three corpus entries above
  (or a more specific one). A control that is not already shipped or transcribed from a
  checked precedent does not ship. Mobile reuses the studio's existing shared patterns
  (`patterns.test.ts`) — the formatting toolbar, tab strips, icons, radios — repositioned,
  not re-implemented.

---

## 1. Detection and branching — the desktop-safe seam

- **AC-1.1 — Two independent gates, for two different questions.** Layout SHAPE keys on a
  **width breakpoint** (how much space is there); touch AFFORDANCES key on **`pointer:
  coarse` / `hover: none`** (what input is this). They are complementary, never substitutes:
  a narrow desktop window gets the space-appropriate layout but keeps mouse affordances; a
  wide touch tablet keeps touch affordances (TOUCH §5). _This is exactly Apple's convertible
  tab bar and Material's breakpoint model._
- **AC-1.2 — The gates are live, never sampled once.** Media queries (CSS, or `matchMedia` +
  `change`) re-evaluate on dock/undock and rotation; no one-time JS check at load decides the
  branch (TOUCH §2, the Surface 2-in-1 case).
- **AC-1.3 — Primary pointer, not `any-pointer`.** The touch gate uses `pointer`/`hover`
  (primary input), so attaching a mouse to a tablet correctly flips it OUT of touch mode;
  `any-*` would wrongly keep touch affordances after a mouse is attached (TOUCH §2).
- **AC-1.4 — No device sniffing.** No `navigator.userAgent` "is this an iPad" branching for
  layout; a browser-tab app cannot know the device and must not guess (TOUCH §5). The one
  existing UA read (Mac-vs-PC for the ⌘/Ctrl shortcut LABEL) is unrelated and stays.

## 2. The shell — one surface at a time, the studio's five areas intact

The failure mode to kill: "stack all five panels vertically," which Apple and Material both
name as the textbook definition of a shrunk desktop site (SHELL Q6). The native answer is a
**Layout Shifter** — a genuinely different arrangement at the compact tier — not a reflow.

- **AC-2.1 — The manuscript is the default full-screen surface.** On a phone the writer lands
  in the Canvas, full width, chrome minimal — not below a stacked Navigator. _Precedent:
  Scrivener iOS (Editor is home; Binder/Inspector summoned), the closest structural match to
  the studio (SHELL Q5)._ _Check:_ at 375px the first line of the manuscript is reachable
  without scrolling past a full panel (today it starts 417px down).
- **AC-2.2 — A bottom navigation bar switches the top-level areas.** A persistent bar at the
  bottom, one active destination at a time, labelled, non-scrolling — the studio's five areas
  (Navigator · Canvas · Inspector · Shelf · Deliverables) fit inside the 3–5 ceiling Apple
  and Material independently converge on, so **no "More"/overflow tab is needed** (SHELL Q2).
  It is a `<nav>` of buttons, a navigation landmark — **NOT** `role="tab"` (which would
  collide with `TabStrip` and mislabel the semantics). _Precedent: Notion mobile's four-tab
  bar; Material Navigation bar; Apple Tab bars._
- **AC-2.3 — Inspector and Shelf are summoned non-modal sheets, not full-screen takeovers.**
  They are selection/time annotations of the canvas; on desktop they are non-modal alongside
  docks, so on phone they become the **non-modal "standard bottom sheet" / peek** (Apple's
  non-modal sheet, Material's standard bottom sheet) — summoned, dismissable, never blocking,
  reverting to the canvas (SHELL Q4). This preserves ADR 0003/0013's "non-modal, no overlay
  that gates writing" law: the sheet is reversible chrome the writer summons, not a mode.
  _Precedent: Scrivener iOS Inspector (summoned by an "i" tap/long-press)._ Navigator (a
  jump-from list) and Deliverables (a full view) are full-surface destinations.
- **AC-2.4 — A sheet honours the converged sheet contract.** Preset heights/detents, a drag
  grabber that ALSO responds to tap-to-cycle and screen-reader expand/collapse (both design
  systems require the non-drag path — dragging alone excludes VoiceOver/TalkBack; this meets
  the studio's strict a11y bar, ADR 0046), swipe-to-dismiss paired with a visible close
  control, scrim/tap-to-close for any modal variant (SHELL Q4). A modal (blocking) sheet is
  used only for a genuine full-attention step, and is a distinct control from the non-modal
  peek — the two are not one control at different heights.
- **AC-2.5 — When space is scarce, the least-primary pane yields first.** If even the mobile
  shell must drop a pane at the smallest sizes, the order is Apple's: Inspector/Properties
  before Navigator or Shelf (SHELL Q6). No pane is silently deleted; a dropped capability is
  signalled honestly (AC-8.2).
- **AC-2.6 — The Lenses stay the Canvas's own switch.** Alternate reads of the same script
  (teleprompter, preview, skim…) remain Canvas-scoped, switched within the Canvas surface
  (swipe and/or an in-canvas control), not promoted to bottom-nav destinations — they are
  ways of SEEING the manuscript, not separate areas (ADR 0013). Horizontal swipe between
  lenses, if used, must claim its gesture with `touch-action` and guard the browser's
  edge-swipe (AC-5.4).

## 3. Commands and menus — the three-tier redistribution

The desktop menu bar (File · Edit · Insert · Markers · View · Help) has no phone equivalent
surface; the converged answer is a triage by **frequency of use** (SHELL Q3/GAP-1).

- **AC-3.1 — Tier 1: 1–2 essential, page-scoped actions stay inline** in the mobile top bar
  as icons (Material's "1–2 essential actions"; Apple's "prioritize only the most important").
- **AC-3.2 — Tier 2: everything else funnels into ONE "More"/overflow entry point** — the
  guaranteed fallback surface (iOS pull-down button / Material kebab), presented at phone
  width as a **bottom sheet**, because a popover/menu adapts to a sheet at compact width
  (both Apple and Material, SHELL GAP-2).
- **AC-3.3 — Tier 3: inside the overflow, commands stay grouped by their original menu
  category** (File/Edit/Insert/Markers/View/Help), not flattened by importance — Apple's
  explicit grouping rule, confirmed by Google Docs mobile keeping a named "File" sub-menu
  (SHELL GAP-1). The studio's command registry (`commands.ts`) already carries this grouping;
  the mobile surface reads the SAME registry, so a mobile command can never drift from its
  menu-bar twin (the `AppShell` single-source-of-actions design).
- **AC-3.4 — The command palette (⌘K) is supplementary, not the primary command home.** It
  stays available (a searchable "large" menu) but does not replace the overflow, since no
  surveyed real app leads with a palette on phone (SHELL GAP-1). On touch it needs a visible
  entry point (no ⌘K keyboard on a phone).

## 4. Editing on a phone — the keyboard accessory bar and keyboard avoidance

- **AC-4.1 — Formatting lives in a bar pinned directly above the on-screen keyboard** (the
  "keyboard accessory bar"), not an unprompted floating selection bubble. Every serious
  long-form writing app converges here — iA Writer's Keyboard Bar, Ulysses' Markup Bar, Apple
  Notes' "Aa" panel, Notion's editing toolbar, Word's mobile ribbon (EDITING Q1). _Precedent:
  iA Writer + Ulysses (closest genre peers)._ This REUSES the studio's existing
  `FormattingToolbar` (`role="toolbar"`, the `patterns.test.ts` home) — repositioned above
  the keyboard on coarse pointers, not a second toolbar.
- **AC-4.2 — The unprompted on-selection bubble is not the primary mobile mechanism.** Even
  Medium (the one bubble-first app) anchors it to the screen bottom on mobile; the studio's
  own desktop selection bar is already on record as heavier than any precedent (EDITING Q1) —
  mobile must not compound that.
- **AC-4.3 — Keyboard avoidance uses the Visual Viewport API, not `position: fixed` alone.**
  Any bottom-anchored bar (the accessory bar, the bottom nav) repositions from
  `visualViewport` `height`/`offsetTop` via its `resize`/`scroll` events, with a CSS
  `transform` — because both iOS Safari and Android Chrome resize only the VISUAL viewport, so
  a `fixed` bar can sit under the keyboard (EDITING Q2). `interactive-widget=resizes-content`
  is a Chromium-only progressive enhancement, never the sole mechanism (Safari ships neither
  it nor the VirtualKeyboard API as of 2026-08-25).
- **AC-4.4 — The caret is kept visible proactively, not via bare `scrollIntoView`.** On focus,
  the editor scrolls the active line to a comfortable position (~⅓ down, "typewriter"-style)
  BEFORE the OS runs its own unreliable auto-scroll — because `scrollIntoView` is keyboard-
  blind and iOS Safari has a standing `contenteditable` caret-scroll bug (EDITING Q2/Q4).
- **AC-4.5 — Prose-favourable input attributes are set explicitly on the canvas root**:
  `autocapitalize="sentences"`, autocorrect/spellcheck on, `inputmode` appropriate per field
  (`search` for the find field), `enterkeyhint` where a specific action label helps — never
  left to per-browser defaults (EDITING Q5).
- **AC-4.6 — The ProseMirror marks + Android IME risk is tested on a real device, not
  assumed away.** ProseMirror has a documented history of Android software-keyboard/composition
  bugs tied specifically to MARKS (bold/italic/highlight) — exactly the studio's model.
  Acceptance for the editing unit REQUIRES typing with a mark toggled on, on a real Android
  device with the stock keyboard (not DevTools emulation, which does not reproduce IME timing)
  (EDITING Q5). This is a stated testing obligation, carried into HANDOFF.

## 5. Touch targets, gestures, and what must never be hijacked

- **AC-5.1 — Minimum interactive target is 44×44 CSS px under `pointer: coarse`**, with ≥8px
  spacing between adjacent targets — the figure three sources converge on (Apple default,
  WCAG 2.5.5 AAA, ≈Material 48dp) (TOUCH §1). Visual icon may be smaller inside a padded
  44px hit area. Desktop sizes are unchanged (gate is coarse-only).
- **AC-5.2 — Hover-reveal is replaced, additively, on coarse pointers.** Every action that is
  hover-revealed on desktop (project-row actions, dock toggles) becomes persistent or
  tap-revealed under `pointer: coarse` — never dropped for mouse (TOUCH §2). _Check:_ on a
  phone, a project card's Open/Rename/Delete are reachable without hover; the desktop hover
  behaviour is byte-for-byte unchanged.
- **AC-5.3 — The conventional gesture vocabulary only.** Tap (activate), long-press
  (contextual actions — the touch right-click), swipe-to-dismiss on a sheet/row, swipe
  between lenses; pinch/zoom only where content manipulation is genuinely offered. No
  pull-to-refresh (a local document has nothing to refresh — a false affordance) (TOUCH §4).
- **AC-5.4 — OS/browser-reserved gestures are left to the browser.** No custom gesture starts
  in the outer edge zones that own iOS/Android back-swipe or in the home-indicator strip
  (= `safe-area-inset-bottom`); `overscroll-behavior: contain` prevents Android pull-to-refresh
  and edge-swipe navigation from stealing the studio's own scroll/swipe; a custom horizontal
  swipe (between lenses) claims its axis with `touch-action: pan-y` (TOUCH §4).
- **AC-5.5 — Real semantic elements under any gesture layer.** Controls are `<button>`/`<a>`,
  so VoiceOver/TalkBack double-tap-to-activate keeps working; no unconditional
  `preventDefault()` on raw touch handlers that would suppress screen-reader gestures (TOUCH §6).

## 6. Viewport, safe areas, and dynamic units

- **AC-6.1 — `viewport-fit=cover` + `env(safe-area-inset-*)` are added as a pair.** The meta
  viewport gains `viewport-fit=cover`; every edge-anchored surface (top bar, bottom nav,
  accessory bar, sheets) pads by the matching `env(safe-area-inset-*)` so nothing hides under
  a notch or the home indicator (TOUCH §3). Neither ships without the other.
- **AC-6.2 — No bare `100vh` for full-height phone layout.** Use `100dvh` for surfaces that
  should track the live visible area, `100svh` for anything that must never require scrolling
  worst-case (e.g. a sheet's dismiss control). None of dvh/svh/lvh substitute for keyboard
  avoidance (that is AC-4.3) (TOUCH §3).

## 7. RTL and Arabic on a phone

- **AC-7.1 — The UI mirrors with the DISPLAY language, never with the content's direction** —
  the studio's existing rule (`research/rtl-and-localization.md`) holds unchanged on mobile;
  mobile OSes only make it more systemic (EDITING Q3). Bottom-nav order, back affordances, and
  swipe direction mirror in an RTL UI.
- **AC-7.2 — Input surfaces carry `dir="auto"`** (the UAX #9 first-strong-character algorithm)
  so a bilingual writer's per-field direction is detected live (EDITING Q3).
- **AC-7.3 — RTL gesture/mirroring is verified on a real RTL run, not trusted to the platform**
  — even Apple's own SwiftUI has an unpatched RTL swipe-mirroring gap, so the studio checks its
  own swipe/nav surfaces in an Arabic UI rather than assuming automatic mirroring (EDITING Q3).

## 8. Native-not-shrunk, and honest capability scope

- **AC-8.1 — The layout changes SHAPE at the compact tier**, not density alone: a different
  navigation affordance (bottom nav), different pane visibility (summoned sheets), different
  information density — the design-system definition of "native" vs "shrunk" (SHELL Q6). A
  fluid reflow of the desktop grid fails this criterion by definition.
- **AC-8.2 — A capability that cannot be made touch-native in a given pass is HIDDEN with an
  honest signal, not half-shrunk** — real tools do this (Figma mobile view-only; Final Cut
  iPad drops features; Descript ships no mobile editor) and SIGNAL it plainly (SHELL Q5). Any
  such drop is recorded in its unit's ADR (ADR 0008: a capability ships with its complement or
  is cut on purpose in an ADR) — never left silently missing. The studio's INTENT is a fully
  capable phone editor; a drop is the exception that must be argued.

## 9. Verification — how these are checked

- **AC-9.1 — Automated, desktop-safety:** the existing `pnpm -r typecheck` · core tests ·
  studio tests · lint · build · `studio:feature-register` · a11y gate all stay green after
  every mobile unit. The a11y guard (`jsx-a11y` strict + patterns/precedents) covers new
  surfaces. Where a mobile behaviour is verifiable in jsdom (a computed gate, an attribute set,
  a class present), it gets a test.
- **AC-9.2 — Live coarse-pointer walkthrough:** each mobile unit is checked at a real phone
  viewport (375px, `pointer: coarse`) in a fresh browser tab — knowing the harness blindnesses
  (HANDOFF constraint 7). Screenshots are the evidence.
- **AC-9.3 — Real-device obligation for editing:** AC-4.6 (ProseMirror marks + Android IME)
  requires a real Android device with the stock keyboard before the mobile editing unit is
  called done; DevTools emulation is insufficient. This is a named, standing testing task.
- **AC-9.4 — The owner's look-pass is the final gate**, as ever: the automated guards prove a
  precedent is CITED; only the owner (native Arabic speaker, the audience) looking at each
  mobile surface beside its precedent proves the transcription is TRUE, and that it feels
  native. This spec front-loads the grounding so that look-pass finds a match, not an invention.

## 10. Forks the research left open — decided here, per "recommend what is genuinely best"

Two genuine forks surfaced; the owner is away and asked not to be stopped, so they are decided
now with rationale and remain owner-revisitable (the record bows to the owner's later call).

- **10.1 — Bottom nav (Notion/Material) vs swipe-between-panes (Ulysses).** _Decision: bottom
  nav for the top-level areas; swipe reserved for lens-switching within the Canvas._ Rationale:
  a persistent, labelled bar is the more discoverable and self-describing of the two (Ulysses'
  swipe has no visible affordance), and the studio's five areas map cleanly onto it within the
  3–5 ceiling; swipe is kept for the Canvas's own lenses, where the set is small and the
  gesture is a natural "next view." Reversible if the owner prefers Ulysses' model.
- **10.2 — Overflow contents: grouped vs flattened.** _Decision: grouped by original menu
  category (Apple's rule)._ Rationale: the studio's command set is large (six menus, dozens of
  commands) — the Docs/Notion contrast in the research says flatten only when the set is small,
  which the studio's is not (SHELL GAP-1).

---

## Appendix — the phased build these criteria will be checked against

The sequence lives in [`roadmap.md`](../roadmap.md); summarised here so the AC and the plan sit
together. Each phase is one or more committed units, each gated, each desktop-safe, each citing
its precedent:

1. **Foundation** — the branching seam (AC-1.x), `viewport-fit=cover` + safe-area tokens
   (AC-6.1), `overscroll-behavior` guards (AC-5.4), a 44px coarse-pointer target baseline
   (AC-5.1). No visible restructure yet; proves desktop untouched.
2. **Front door** — fix the broken library on phone (AC-5.1/5.2): project cards stack
   title-over-actions, actions reachable without hover.
3. **The shell** — bottom nav + single-surface Canvas + the top bar (AC-2.1/2.2, AC-8.1),
   replacing the naive vertical stack.
4. **Summonable panels** — Inspector and Shelf as non-modal sheets (AC-2.3/2.4); status-bar
   overflow resolved.
5. **Commands** — the three-tier overflow menu reading the registry (AC-3.x).
6. **Editing** — the keyboard accessory bar (AC-4.1), Visual-Viewport keyboard avoidance
   (AC-4.3/4.4), input attributes (AC-4.5), and the real-device Android pass (AC-4.6).
7. **RTL pass** — verify every mobile surface in an Arabic UI (AC-7.x).
8. **Tablet follow-on** — the research is phone-first; the wider/medium tier is a later pass
   the same breakpoint machinery answers (SHELL Q7), not designed here.
