# ADR 0110 — A native mobile shell for the studio, with desktop untouched

**Status:** Accepted; its phone shape is revised by ADR 0247 (2026-09-26): the stack of screens in place of the bottom bar over the five areas, and the page's view options in place of a swipe between lenses. Owner directive, 2026-08-25 ( "start making it native mobile still
studio, without breaking the desktop version… ground things first with research… research
all of these things first to define the acceptance criteria for mobile ui/ux"). Adoption per
ADR 0006 — checked against working software: the current phone experience was run and
screenshotted at 375px before this was written (the naive vertical stack; the manuscript
starts 417px down; the front-door cards break; the status bar clips).

## Context

The studio is a local-first web app that runs in an ordinary browser tab. On desktop it is a
five-container mouse/hover workspace (ADR 0013: Navigator · Canvas/Lenses · Inspector · Shelf
· Deliverables). On a phone it does the one thing Apple's and Google's design systems both
name as the textbook failure — it stacks all five panels vertically under a `max-width` media
query (`editor.css`), a fluid reflow of the desktop layout rather than a re-derived one. The
writing — the whole point — ends up buried below a full-height Navigator, the desktop menu bar
becomes six cramped targets, hover-only affordances are unreachable on touch, and the status
bar clips off the right edge. There was no mobile research in the corpus and no ADR.

The owner adopted a mobile initiative and set the order: **research the conventions first,
write the acceptance criteria, then build** — native and touch-first, staying recognizably the
same studio, with the desktop version not broken by a pixel, no inventing ("we see how it's
done right then we do it"). Three discovery-research passes were run and written to the corpus
(SHELL, TOUCH, EDITING — `research/mobile-app-shell-and-navigation.md`,
`research/touch-targets-gestures-and-responsive-strategy.md`,
`research/mobile-text-editing-and-rtl.md`), each citing Apple HIG, Material 3, WCAG 2.2, MDN
and named real apps directly.

## Decision

1. **Adopt a native mobile shell**, built to the acceptance criteria in
   [`reference/mobile-ux-acceptance-criteria-2026-08-25.md`](../reference/mobile-ux-acceptance-criteria-2026-08-25.md).
   That spec is the binding acceptance bar; this ADR records the shape and the reconciliations.

2. **The compact tier is a Layout Shifter, not a reflow.** At a phone width the studio presents
   ONE top-level area at a time. The Canvas (manuscript) is the default full-screen surface; a
   **bottom navigation bar** (a `<nav>` of buttons — a navigation landmark, deliberately NOT
   `role="tab"`) switches among the five areas, which fit inside the converged 3–5 ceiling with
   no overflow tab needed. **Inspector and Shelf** — the non-modal alongside-docks — become
   **summoned non-modal sheets** (Apple's non-modal sheet / Material's standard bottom sheet),
   peeking over the Canvas and dismissable back to it. **Navigator** and **Deliverables** are
   full-surface destinations. **Lenses** stay the Canvas's own switch, never bottom-nav tabs.

3. **The desktop menu bar redistributes by frequency** into a three-tier mobile shape: 1–2
   essential inline actions, one grouped "More" overflow (a bottom sheet at phone width), the
   command palette as a supplementary searchable home. All read the existing `commands.ts`
   registry, so a mobile command cannot drift from its menu-bar twin.

4. **Formatting becomes a keyboard accessory bar** pinned above the on-screen keyboard (the
   iA Writer / Ulysses / Notion / Word convergence), REUSING the shipped `FormattingToolbar`
   pattern, repositioned — not a new toolbar. Keyboard avoidance is the Visual Viewport API +
   CSS transform (the only cross-browser mechanism); the caret is kept visible proactively.

5. **The branching seam is the desktop-safety guarantee.** Layout shape keys on a width
   breakpoint; touch affordances (44px targets, replaced hover-reveal, gestures) key on
   `@media (pointer: coarse)`. Both structurally cannot match a full-width mouse desktop, and
   touch handling is additive — so desktop is unaffected as a PROPERTY OF THE MECHANISM, not of
   testing (AC-0.1, AC-1.x).

## Reconciliations (why this does not break the studio's own laws)

- **ADR 0013 (five containers, hard budgets):** unchanged. The mobile shell is a new
  PRESENTATION of the same five containers at the compact tier — same areas, same command
  registry, same "one fact one home." No container is added, split, or over budget; the phone
  simply shows one at a time. This ADR is a compact-tier addendum to 0013, not a replacement.
- **ADR 0003 (non-modal; no overlay that gates writing):** preserved. The summoned panels are
  **non-modal** sheets — reversible chrome the writer opens and dismisses, never a
  capability-gating mode, never a permanent overlay over the manuscript. The Canvas is always
  the reachable default; a sheet is the mobile form of a dock, not a modal.
- **ADR 0046 (one pattern / one precedent) + the precedents guard:** every new mobile surface
  cites one of the three corpus entries in its file head; mobile reuses the shipped shared
  patterns (formatting toolbar, tab strips, icons, radios) rather than re-implementing them.
- **Feature-availability-is-data (ADR 0002, owner concern 2026-08-21):** the mobile shell is a
  RENDERING/presentation concern of the app shell, universal and gated on viewport/pointer —
  NOT a per-project-type capability. It is correctly not pack data; it is not hardcoded to a
  project type because it belongs to none.
- **No-half-dropped-features (ADR 0008):** if any capability cannot be made touch-native in a
  pass, it is hidden with an honest signal and recorded in that unit's ADR — never left
  silently missing.

## Consequences

- A phased build follows (roadmap): foundation seam → front door → shell → sheets → commands →
  editing → RTL pass → (later) tablet. Each phase is one or more committed, gated, desktop-safe
  units, each citing its precedent; broad features are decomposed (the infra-stall rule).
- **A standing real-device obligation** enters the record: ProseMirror has documented Android
  software-keyboard/composition bugs tied to MARKS (bold/italic/highlight) — the studio's exact
  model — so the mobile editing unit is not "done" until typing with a mark toggled on is
  verified on a real Android device with the stock keyboard (EDITING Q5; carried into HANDOFF).
- Two forks the research left open are decided in the AC spec §10 (bottom nav over swipe;
  grouped overflow over flat), with rationale, and remain owner-revisitable.
- Two honest gaps are recorded, not papered over: no real precedent exists for a mobile
  "where am I in the structure" cue DURING editing (EDITING Q4) — treated as unprecedented, to
  be designed with its own look-pass if pursued, not transcribed; and a tablet/medium-width
  design is explicitly a later pass, not covered by this phone-first grounding (SHELL Q7).
- The owner's live decision outranks this record (owner directive 2026-08-20): if the owner
  redirects any of the above, the record is updated to match, not the reverse.
