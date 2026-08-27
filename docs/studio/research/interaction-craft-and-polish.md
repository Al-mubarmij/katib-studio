# Interaction craft and polish — the full dimension list, and where the studio stands

_Checked 2026-08-27. DISCOVERY pass (open landscape, no pre-loaded answer — the owner's own
words: "i mean EVERYTHING that has to be done that is not done well or not done or not
implemented right... if you only look for those two things [animation, hover] and not the
other things professional developers do we are going to have a problem"). Reuse this before
searching the web again; add to it — with a new date — when a dimension gets its own deep
grounding pass._

**What this entry is, and is not.** The owner asked for the LIST first — every craft
dimension that separates a shipped professional product from a generic webpage — with an
honest audit of where Katib Studio stands on each, so a later pass can pick what to ground
deeply and build. This is that list. It is not itself a build spec: per the studio's own
grounding rule, a dimension gets implementation-grounded (real source → real shipped control
→ file:line) only when it is actually about to be built. Two examples given by the owner
(animation, hover) turned out to be two of thirty-four; the method below is built to not
stop at two.

**Confidence marking, used throughout.** Every dimension is marked one of:
- **Citable** — a named, dated, first-party or widely-cited source states the convention
  directly (a design-system doc, a spec, an accessibility guideline, a named practitioner's
  published essay/course).
- **Practitioner-lore, high confidence** — no design system publishes it as a rule, but it is
  observably consistent across the real shipped products checked (the same shape the corpus's
  own [`the-fold-and-scroll-cues.md`](the-fold-and-scroll-cues.md) found for the scroll-shadow
  technique: real, widely implemented, nowhere mandated).
- **Practitioner-lore, mixed** — sources genuinely disagree, or the convention is real but
  contextual (right for some products, wrong for others).

---

## Part 1 — the dimension list

Grouped for readability, not by priority. The audit (Part 2) gives the priority.

### A. Feedback states — does the interface answer back?

**A1. Hover state (rest → hover).** The owner's own example #1. What real products do: a
resting control changes SOMETHING legible on pointer entry — background, border, or ink
color — timed fast enough to read as instant (Material's own guidance below puts
micro-interaction transitions in the 100–200ms band). **Citable**: Material 3's easing/
duration tokens name "standard" easing for exactly this class of micro-interaction, separate
from the "emphasized" easing used for content entering the viewport ([Material 3 — Easing and
duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)). Absence
reads "vibecoded" because a hover-invariant control is the single most common tell of an
unstyled `<button>` — the eye expects SOME response and gets none.

**A2. Press/active state (mouse or key down, before release).** Distinct from hover: a real
control visibly compresses, darkens, or insets on the down-stroke and springs back on
release — the "the button is a physical thing" cue. **Citable**, indirectly: Apple's HIG
motion guidance frames all such feedback as showing "what will happen when people perform an
action" ([Apple HIG — Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).
Its absence is subtler than a missing hover — most testers cannot name what's wrong, they
just feel the app is "flat" or "dead," because the only feedback loop left is the eventual
result of the click, with nothing in between.

**A3. Focus-visible treatment (keyboard-only ring).** A ring that appears for Tab-navigation
but not for a mouse click. **Citable, and settled**: `:focus-visible` is the correct
selector precisely because `:focus` alone shows a ring after every mouse click, which
"many users and designers find visually distracting," while `:focus-visible` gives keyboard
users a strong indicator "without forcing them on mouse/pointer users" ([MDN —
`:focus-visible`](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible); [W3C
WCAG Technique C45](https://www.w3.org/WAI/WCAG22/Techniques/css/C45)). A vibecoded page
either has no visible focus ring at all (keyboard users lost) or the old always-on `outline:
none` / no override at all (mouse users see a ring after every click, which reads amateurish
in the opposite direction).

**A4. Disabled-state depth.** Whether "unavailable" is legible, reachable, and explains
itself. Already has its own corpus entry — [`disabled-controls.md`](disabled-controls.md) —
covering `aria-disabled` vs native `disabled`, and the tooltip-vs-visible-explanation split
across Fluent 2 / Carbon / Adrian Roselli. **Citable**, cross-referenced, not re-derived here.

**A5. Cursor correctness.** The pointer shape matching the actual affordance: `pointer` for
clickable, `grab`/`grabbing` for a draggable handle (the two states, not just one), `col-
resize`/`row-resize` for a pane divider, `text` for an editable span, `not-allowed` for a
blocked action, `zoom-in` for a magnifiable image. **Citable**: all of these are standard,
named CSS `cursor` values ([MDN — `cursor`](https://developer.mozilla.org/en-US/docs/Web/CSS/cursor)).
A page that uses the browser's single default arrow everywhere reads as unstyled HTML, not
software — this is one of the cheapest, most-skipped signals.

**A6. Touch/tap feedback on mobile.** The mobile-equivalent of hover/press: an explicit
`:active` style (touch devices have no `:hover`) and a suppressed default tap flash.
**Citable**: `-webkit-tap-highlight-color` is the standard lever for the latter (WebKit/
Blink's own default gray-flash-on-tap, which fights any custom press state a page has
built) — see the CSS cursor/touch mechanics literature generally; the studio's own
[`touch-targets-gestures-and-responsive-strategy.md`](touch-targets-gestures-and-responsive-strategy.md)
already covers target SIZE (44px) but not this feedback question.

### B. Motion, timing, and restraint

**B1. Transition/easing discipline — durations and curves as DATA, not ad hoc numbers.**
Real systems name a small closed set of durations and easing curves and apply them via
tokens, never a bespoke `250ms cubic-bezier(...)` per component. **Citable**: Material 3
ships exactly four duration bands (short/medium/long/extra-long, `short1 = 50ms` up) and two
easing families — "emphasized" for content entering the viewport, "standard" for
micro-interactions ([Material 3, above](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)).
Emil Kowalski (design engineer, Linear; formerly Vercel; author of Sonner/Vaul) teaches the
same closed-set instinct from the practitioner side: animations "should usually be shorter
than 300ms," and the craft is choosing from a small reusable easing library rather than
inventing one per case ([Emil Kowalski — Great animations](https://emilkowal.ski/ui/great-animations)).
A page with a different duration on every element reads as assembled, not designed — the eye
registers the inconsistency even when it can't name it.

**B2. What NEVER animates — restraint as a stated position, not an omission.** The
disciplined half of B1: knowing which state changes should be an instant, hard cut (an error
appearing, a destructive confirmation, anything safety-critical) versus which should ease.
**Citable, from the top of the canon**: Apple's HIG states motion should be added
"purposefully, supporting the experience without overshadowing it" and warns that "gratuitous
or excessive animation can distract people and may make them feel disconnected or physically
uncomfortable" ([Apple HIG — Motion, above](https://developer.apple.com/design/human-interface-guidelines/motion)).
Rauno Freiberg (staff design engineer, Vercel) makes the craft argument for the same
restraint from the opposite direction — that the INVISIBLE details (the ones nobody
consciously notices) are what separate considered interaction design from decoration
([Rauno Freiberg — Invisible Details of Interaction Design](https://every.to/p/invisible-details-of-interaction-design)).
Vercel's own Geist system is a shipped example of restraint as an explicit stance: "restraint
as a feature," a near-monochrome palette where "the ink IS the brand" ([Geist design system
survey](https://vercel.com/geist/introduction)) — the same posture this studio's own "calm,
serious register" rule already takes (owner directive 2026-08-20, memory:
`owner-serious-premium-register`). This is the one dimension where the studio's OWN stated
position bounds what "more professional" can mean here: the goal is not to animate more, it
is to animate exactly the right amount and never more.

**B3. Micro-interactions and their four honest parts.** Dan Saffer's canonical framing
(_Microinteractions: Designing with Details_, 2013): every small interaction has a **trigger**
(what starts it — manual or system), **rules** (what it's allowed to do), **feedback** (how
it tells the user it happened), and **loops/modes** (does it repeat, does context change it)
([summary via Prototypr/ZURB — The 4 Components of a Microinteraction](https://blog.prototypr.io/the-4-components-of-a-microinteraction-836732173c7c)).
**Citable.** Useful less as a checklist and more as a diagnostic: most "this feels half-built"
complaints are one of the four parts missing — usually feedback (the action did something but
nothing on screen said so).

**B4. Motion choreography — staggering as a deliberate signal.** Synchronized motion across
multiple elements reads as mechanical; slightly offset timing reads as considered. **This is
practitioner-lore, high confidence, but the studio has already independently arrived at it
and said so in its own code** — `preview.css:246-248` has the shape animation deliberately
running "on its own, slower clock" than the neighbouring bar animation, with the comment
"staggered timing is itself the professional tell (synchronized motion reads as mechanical;
offset timing reads as considered)." No external design-system doc states this as a numbered
rule (checked: Material's motion-choreography guidance discusses SEQUENCING between related
elements but not a numeric offset target), so it is recorded here as the studio's own
correctly-reasoned position, not an outside citation.

**B5. `prefers-reduced-motion` — the cross-cutting a11y floor under every dimension in Part B.**
**Citable, and load-bearing**: WCAG 2.3.3 "Animation from Interactions" (AAA) exists because
non-essential motion can trigger real physical reactions in people with vestibular disorders —
"distraction, dizziness, headaches and nausea" — and the `prefers-reduced-motion` media query
is the primary implementation lever, reading an OS-level (not browser-level) user preference
([W3C — Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html);
[W3C Technique SCR40](https://www.w3.org/WAI/WCAG21/Techniques/client-side-script/SCR40)).
This is not optional polish — it is an accessibility obligation, already the studio's own
standing rule (CLAUDE.md, this pass's own brief). Every dimension in this section (B1–B4)
inherits this requirement: any duration, any keyframe, any staggered timing must have a
reduced-motion answer.

**B6. View transitions between routes/views.** Native browser support for animating the
change from one screen state to another without hand-rolled JS, letting a screen change read
as "morphing" instead of a hard cut. **Citable**: the View Transitions API is shipped across
Chrome/Edge (since v111), Safari (v18+), and Firefox (v129+) as of 2026, both for
single-page-app state changes (`document.startViewTransition(...)`) and, newer,
cross-document navigation via `@view-transition { navigation: auto; }`
([DEV/Spectrum UI overviews](https://dev.to/linou518/view-transitions-api-native-browser-page-transitions-no-more-framer-motion-3g7d);
[MDN's own examples ship a `@supports` fallback idiom](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_conditional_rules/Container_scroll-state_queries) —
matching the pattern the studio's own fold-cue entry already flagged as the way to adopt an
unverified-support feature safely). This is the one dimension in the whole list that is
GENUINELY NEW-ISH (browser support settled only in the last two years) — worth naming because
its absence would NOT have read as vibecoded two years ago and does increasingly now.

### C. Perceived performance and loading

**C1. Loading feedback: skeleton vs. spinner vs. honest text.** **Citable, and there is real
research behind the choice, not just taste**: the "skeleton screen" term was coined in 2013 by
Luke Wroblewski, and skeleton screens are measured to be PERCEIVED as shorter than the same
wait shown as a blank screen or a spinner — "the key insight is that skeleton screens do not
reduce actual load time... they improve PERCEIVED performance" ([Tim Kadlec — Effective
Skeleton Screens](https://timkadlec.com/remembers/2020-11-02-skeleton-screens/); origin
attributed to Wroblewski across multiple secondary sources). **The studio's own position here
is a deliberate THIRD option**, not a gap: its code comments name an explicit no-spinner,
no-guess policy — an honest status word instead ("the item renders nothing rather than a
spinner or a guess," `EditorPage.tsx:406`; `AppShell.tsx:475-477`'s "Opening…" label). This is
a real, defensible alternative to both named options above (skeleton screens still imply a
shape the real content might not match; a spinner implies indefinite waiting) — recorded, not
adjudicated, because CLAUDE.md's no-invented-visual rule and the studio's honesty-over-guess
convention both point the same direction the code already took.

**C2. Optimistic UI — the interface updates before the async operation confirms.**
**Practitioner-lore, high confidence**: near-universal in professional apps for reversible,
low-risk actions (a checkbox ticking instantly, a comment appearing before the network round
trip finishes) — no single canonical source states it as a rule the way WCAG does for
accessibility, but it is the default assumption in modern frontend practice (React Query,
SWR, and most state libraries ship a documented optimistic-update pattern for exactly this).
Absence reads as "vibecoded" specifically as LATENCY: every action feels like it goes through
a server round-trip even when the app is local-first and there is no real reason to wait.

**C3. Debounce/throttle discipline on expensive interactions.** Search-as-you-type, live
validation, and resize-driven recalculation should not fire on every keystroke/frame.
**Practitioner-lore, high confidence** — a settled engineering practice, not itself a
design-system citation; the studio's own `editor-large-document-performance.md` corpus entry
already covers the adjacent question (viewport culling, `useDeferredValue`) for the editor's
big-document case specifically.

### D. Scroll and viewport

**D1. Scrollbar treatment.** Whether the platform's own default scrollbar is honored,
subtracted from, or replaced. **Citable and already deeply researched IN this repo** — see
`apps/studio/src/app/scrollbars.css`'s own extensive header comment and the audit below;
cites the CSS Scrollbars spec, MDN, and the W3C accessibility group directly on why `::-
webkit-scrollbar` and `scrollbar-width: none` are both traps.

**D2. Overscroll containment and momentum.** Whether a scroll at the edge of one pane leaks
into the browser's own pull-to-refresh or back-navigation gesture. **Citable**: `overscroll-
behavior: contain` is the standard, documented lever (Chrome for Developers; already cited
directly in the studio's own `mobile.css:28-38`).

**D3. Scroll anchoring / position preservation.** Whether inserting content above the visible
viewport (a new row loading in, a live update) yanks the reader's scroll position.
**Citable**: CSS Scroll Anchoring is a real, specified browser behavior (on by default in
Chromium/Firefox) that developers can opt individual containers out of via `overflow-anchor:
none` when it fights a custom scroll mechanism — not independently checked against the studio
in this pass; flagged as an open item for the next audit rather than guessed at.

**D4. The fold and scroll cues — does the reader know there is more below?** Already has its
own deep corpus entry: [`the-fold-and-scroll-cues.md`](the-fold-and-scroll-cues.md) (NN/g's
"illusion of completeness," the peeking-content convention, the deliberate NON-adoption of a
scroll-shadow because no design system mandates it). **Citable**, cross-referenced, not
re-derived here.

**D5. Scroll-snap for paged/carousel content.** `scroll-snap-type`/`scroll-snap-align` for
horizontally-paged content (a filmstrip, a carousel). **Citable** (a standard, named CSS
mechanism) but likely **not applicable** to this studio's own surfaces — flagged for
completeness, not because a gap was found.

### E. Text and selection

**E1. Text-selection styling (`::selection`).** Whether the app's own accent color appears
when text is selected, or the browser's OS-default blue. **Citable, with a real caveat**:
`::selection` is a standard pseudo-element for exactly this ([MDN —
`::selection`](https://developer.mozilla.org/en-US/docs/Web/CSS/::selection)); the same
sources also carry a genuine caution — "avoid overriding selected-text styles for purely
aesthetic reasons," keep 4.5:1 contrast, and define it separately for light/dark themes
rather than assuming one value works in both ([CSS-Tricks — `::selection`](https://css-tricks.com/almanac/pseudo-selectors/s/selection/);
various sources converge on the same contrast + dark-mode caveats). For a WRITING app —
where selecting text is one of the single most common interactions in the whole product — the
default browser blue clashing against a warm paper palette is a specific, high-frequency tell.

**E2. Native text-editing feel.** Double-click word-select, caret blink rate, IME composition
handling, and — specific to this studio — bidi caret behavior in mixed EN/AR text. Largely
inherited from the browser and ProseMirror rather than hand-built; **practitioner-lore,
mixed** on how much a professional app should override vs. trust the platform. The studio's
own `rtl-chrome-hardening-and-logical-css.md` and `mobile-text-editing-and-rtl.md` corpus
entries already cover the RTL-specific edges of this; not re-derived here.

**E3. Autofill/form-state styling.** Whether a browser-autofilled field (Chrome's forced
yellow background being the canonical offender) is restyled to match the app's own palette.
**Citable**: the fix is a documented `:-webkit-autofill` + inset `box-shadow` override, needed
because browser autofill styles carry implicit `!important` weight that a plain
`background-color` cannot beat ([CSS-Tricks — Change Autocomplete Styles in WebKit
Browsers](https://css-tricks.com/snippets/css/change-autocomplete-styles-webkit-browsers/)).
**Likely low-relevance here** — flagged honestly: this is a local-first writing app with few
login/address-shaped fields a browser would autofill (project/document names, search boxes);
recorded for completeness rather than as a likely priority.

### F. Transient UI and overlays

**F1. Tooltip timing/delay conventions.** The owner's own example #2 (hover). **Citable, with
real numbers**: Nielsen Norman Group's own guidance is specific — feedback within 0.1s of
entering the target, THEN a 0.3–0.5s pause before the tooltip appears (so a cursor merely
passing over on its way elsewhere never triggers one), plus a similar small delay before
hiding on mouseout to tolerate an unintentional exit ([NN/g — Timing Guidelines for Exposing
Hidden Content](https://www.nngroup.com/articles/timing-exposing-content/); [NN/g — Tooltip
Guidelines](https://www.nngroup.com/articles/tooltip-guidelines/)). A native `title=`
attribute cannot express any of this — its delay and appearance are entirely browser- and
OS-controlled, inconsistent across platforms, and absent on touch.

**F2. Toast/notification stacking and motion.** How multiple simultaneous notifications
layer, and how one enters/exits. **Citable, from a real, widely-used implementation**:
Sonner (built by Emil Kowalski, cited above) stacks new toasts with a hover-to-expand
interaction and supports swipe-to-dismiss restricted to the direction the toast arrived from
([Sonner via DeepWiki summary](https://deepwiki.com/emilkowalski/sonner); [GitHub —
swipe-to-dismiss discoverability issue](https://github.com/emilkowalski/sonner/issues/460)
confirms the feature's real shape and its own known rough edge). The pattern generalizes:
a toast that merely materializes with no transition is the tell.

**F3. Context menu native-feel.** Whether a right-click / long-press menu matches the
platform's own visual and positional conventions (edge-of-screen flipping, keyboard
mnemonics, a11y role) rather than reading as a bespoke dropdown. **Practitioner-lore, high
confidence** — governed in practice by the ARIA APG menu pattern the studio already cites
elsewhere (`keyboard-and-popover-contracts.md`) rather than a single named "context menu"
spec; not re-derived here.

**F4. Popover/menu positioning and dismiss conventions.** Already covered by
[`keyboard-and-popover-contracts.md`](keyboard-and-popover-contracts.md). **Citable**,
cross-referenced.

**F5. Drag-and-drop feedback.** Three real sub-parts: the dragged element's own visual state
(fade, ghost/clone, or a placeholder left behind), a drop-target indicator (a line, a
highlighted zone), and the cursor switching from `grab` to `grabbing` for the duration of the
drag. **Citable**: dnd-kit's own Feedback plugin names the first as a real, chosen
DESIGN decision with multiple named modes (`default`/`clone`/`move`/`none`) rather than one
correct answer ([dnd-kit — Feedback plugin](https://dndkit.com/extend/plugins/feedback/));
general guidance converges on visible drop indicators over asking the user to guess where an
item will land ([Pencil & Paper — Drag & Drop UX Design Best Practices](https://www.pencilandpaper.io/articles/ux-pattern-drag-and-drop);
[Smart Interface Design Patterns — Drag-and-Drop UX](https://smart-interface-design-patterns.com/articles/drag-and-drop-ux/)).

### G. Structural and system-level polish

**G1. Density and spacing rhythm.** Whether spacing values are drawn from a small, named
scale (an "8pt grid" family: 8/16/24/32/48/64) or are ad hoc per-component numbers.
**Citable, and near-universal**: "the 8pt convention dominates because Material Design's
massive distribution made it the de-facto industry standard," and both Apple and Google
recommend it ([multiple convergent design-system sources](https://www.rejuvenate.digital/news/designing-rhythm-power-8pt-grid-ui-design);
[Cieden — spacing best practices](https://cieden.com/book/sub-atomic/spacing/spacing-best-practices)).
Inconsistent spacing is one of the fastest tells a trained eye names, even when it can't say
which number is wrong.

**G2. Elevation/shadow system as a depth cue.** A small, named set of shadow values
(popover vs. overlay vs. resting card) rather than one bespoke `box-shadow` per surface.
**Practitioner-lore, high confidence** — Material's own elevation system is the most-cited
canonical example, though this pass did not re-derive its exact values since the studio
already has its own two-shadow token pair (see audit).

**G3. Dark-mode/theme transition — no flash, and a smooth token swap.** Two separable
problems: (a) the FIRST PAINT not briefly showing the wrong theme before JS corrects it
("FOUC" for theme), and (b) an explicit theme TOGGLE mid-session animating rather than
snapping. **Citable for (a)**: the fix is running theme-detection synchronously before first
paint (an inline script in `<head>`, or reading storage before React hydrates) — a
well-documented flicker class ([Cruip — Tailwind Dark Mode Toggle with No
Flicker](https://cruip.com/implementing-tailwind-css-dark-mode-toggle-with-no-flicker/); [Jim
Nielsen's Blog — Avoiding Flash of Inaccurate Theme Color](https://blog.jim-nielsen.com/2022/avoiding-flash-of-inaccurate-theme-color/)).
(b) is **practitioner-lore, mixed** — some professional apps animate the swap, many simply
snap; not a settled convention either way.

**G4. Print styles.** A dedicated `@media print` treatment: chrome (nav, toolbars, buttons)
hidden, backgrounds stripped, colors simplified, animations/transitions zeroed.
**Citable**: MDN's own printing guidance and multiple convergent guides name this exact set —
hide non-content chrome, minimize color/ink use, set `animation-duration`/`transition-
duration` to `0s` for print ([MDN — Printing](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Printing);
[CodeLucky — CSS Print Media Queries](https://codelucky.com/css-print-media-queries/)).

**G5. Empty/error/disabled state depth.** Whether an empty view says WHY it's empty (not just
"nothing here"), an error state offers real recovery, and a disabled control explains itself.
Already three separate corpus entries: [`empty-states-and-honest-absence.md`](empty-states-and-honest-absence.md),
[`error-boundaries-and-recovery-ui.md`](error-boundaries-and-recovery-ui.md),
[`disabled-controls.md`](disabled-controls.md). **Citable**, cross-referenced, not re-derived.

**G6. RTL/bidi motion mirroring — specific to this studio.** Not a dimension found in any
general craft source (checked directly — the general canon above is written for LTR-only
products and is silent on this). This studio's own audience is bilingual EN/AR with real bidi
text, so any dimension above that involves DIRECTION — a slide-in transition, a drag-reorder
arrow, a resize-handle cursor, a swipe-to-dismiss direction on a toast — needs a logical
(start/end) rather than physical (left/right) answer, the same discipline the codebase
already enforces for layout via `tools/lint-logical-css.mjs`. **Practitioner-lore, but the
studio's OWN prior finding sharpens it into a real warning**: the `inline-slash-commands.md`
corpus entry already found a documented, dated bug class in exactly this family — a GitHub
issue (Pachli/Mastodon #870) where an `@`-mention flipped a whole RTL paragraph's rendering
direction. Motion and gesture direction carry the same class of risk and were not found
addressed by name in any source checked.

---

## Files written / next section

Continues in the same file with the audit (Part 2, below) and closes with a short "what this
pass did not do" note. The cross-reference into
[`../reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
(section G23) carries the proposed grounding order for the NEXT pass — this entry stops at
the list and the audit, per the brief's own instruction not to fully ground every dimension
now.

---

## Part 2 — the audit: where the studio stands, dimension by dimension

Read directly from the running CSS/TSX (grepped and read, not guessed), 2026-08-27. Verdict
key: **DONE WELL** / **DONE PARTIALLY** / **NOT DONE** / **DONE WRONG** (shipped, but
inconsistent with the codebase's own stated rule — the standing register's own definition,
CLAUDE.md, applied literally here for `prefers-reduced-motion` gaps).

| # | Dimension | Verdict | Evidence |
|---|---|---|---|
| A1 | Hover state | **DONE WELL** | `:hover` present in 19 of 29 studio CSS files; token-driven (`.ed-row:hover`, `editor.css:973`; `.ed-add-section:hover`, `editor.css:1372`). |
| A2 | Press/active state | **DONE PARTIALLY** | Only 3 of 29 files define `:active` at all (`library.css`, `editor.css`, `mobileMenu.css`) against 19 with `:hover` — most controls have no distinct press-down feedback; click feedback is whatever the hover state already shows, not a separate down-stroke. |
| A3 | Focus-visible | **DONE WELL** | Present in 22 of 29 CSS files; the scrollbar file even keys its own reveal off `:has(:focus-visible)` specifically to serve keyboard users (`scrollbars.css:67-72`). |
| A4 | Disabled-state depth | **DONE WELL** | `aria-disabled` pattern with reachable tooltip via `title`, specificity ordering explained in a comment (`editor.css:1493-1518`); matches the corpus's own researched convention. |
| A5 | Cursor correctness | **DONE WELL, one gap** | Pane-divider `Resizer` correctly uses `col-resize`/`row-resize` with both hover AND active/focus-visible states (`editor.css:826, 870, 850-858`). Drag handles use `cursor: grab` (`editor.css:1000`) but **never switch to `grabbing` during an active drag** — grepped for `grabbing` across the whole app: zero matches. |
| A6 | Touch/tap feedback | **NOT DONE** | No `-webkit-tap-highlight-color` anywhere in the codebase (grepped, zero matches), despite a dedicated `mobile.css` foundation file (ADR 0110) already gating other touch-only rules behind `@media (pointer: coarse)`. Default OS tap-flash will show on every mobile tap. |
| B1 | Transition/easing discipline | **DONE PARTIALLY** | 21 of ~23 `transition:` declarations use `var(--w-motion-*)` tokens consistently. Two do not: `teleprompter.css:179` (`transition: opacity 150ms ease`) and `teleprompter.css:335` (`transition: opacity 200ms ease`) — hardcoded, bypassing the shared token. |
| B2 | Restraint as a position | **DONE WELL** | ADR 0090's two-motion-frames exception is the studio's own explicit, narrow carve-out from ADR 0025's static-template rule, argued from the trade's own static-for-static/motion-for-motion convention (`preview.css:184-192`). |
| B3 | Micro-interaction completeness | **not separately auditable** | Diagnostic frame, not a single surface; folds into A1–A2's findings above (feedback is the part most often missing). |
| B4 | Motion choreography/staggering | **DONE WELL** | `preview.css:246-248` deliberately offsets two animations' clocks (3.5s vs. 4s) with the comment naming exactly why. |
| B5 | `prefers-reduced-motion` | **DONE WRONG (the one real accessibility regression found)** | The mechanism is genuinely elegant where it's used: `warraq.css:324-331` zeroes `--w-motion-overlay`/`--w-motion-drawer`/`--w-motion-pulse` in ONE place under `@media (prefers-reduced-motion: reduce)`, so every token-based transition/animation across the app respects it automatically with no per-component media query — confirmed working for `preview.css:266-271`, `clips.css:203-206`, `coverage.css:106-108`. **But the same two hardcoded `teleprompter.css` transitions found in B1 sit entirely outside this mechanism** — `grep -n "prefers-reduced-motion" teleprompter.css` returns zero matches. A user with the OS reduced-motion preference set will still get these two opacity fades; every other motion in the file (the JS-driven scroll itself) is untouched by this finding since it is not CSS transition/animation. |
| B6 | View transitions | **NOT DONE** | `grep -rn "startViewTransition\|view-transition"` across the app: zero matches. Every lens/view switch is a hard DOM swap. Flagged as the one genuinely newer dimension (browser support settled only recently) rather than a longstanding gap. |
| C1 | Loading feedback | **DONE WELL, deliberate** | No spinner anywhere by policy — `EditorPage.tsx:406` and `AppShell.tsx:475-477` both carry comments naming the honest-text choice explicitly, over "a spinner or a guess." This is the studio's own considered THIRD option against C1's two named industry patterns (skeleton/spinner), not an omission. |
| C2 | Optimistic UI | **not independently audited this pass** | Would need per-action tracing across `StudioProvider.tsx`'s ~28 `setNotice` call sites; flagged for the next pass rather than guessed. |
| C3 | Debounce/throttle discipline | **out of this pass's scope** | Covered adjacently by `editor-large-document-performance.md` for the editor's big-document case; not re-audited here. |
| D1 | Scrollbar treatment | **DONE WELL, the deepest craft found in the whole audit** | `scrollbars.css` is a fully-reasoned, standards-only (`scrollbar-width`/`scrollbar-color`, never `::-webkit-scrollbar`) implementation: gutter kept in layout (never `scrollbar-width: none`, cites MDN/W3C directly on why), revealed on hover/scroll-activity/keyboard-focus via `:has(:focus-visible)` rather than sticky `:focus-within`, and its own comment notes reduced motion needs no separate rule because the shared token already zeroes it. |
| D2 | Overscroll containment | **DONE WELL** | `mobile.css:33-39`, gated behind `@media (pointer: coarse)` so desktop is structurally unaffected, cites Chrome for Developers directly. |
| D3 | Scroll anchoring | **not audited this pass** | Flagged as an open item — no targeted check made. |
| D4 | The fold / scroll cues | **DONE WELL, already its own deep entry** | See `the-fold-and-scroll-cues.md` directly; shipped as `scrollport.css`, guarded by a dedicated test. |
| D5 | Scroll-snap (paged/carousel content) | **N/A — assessed, not a gap** | No horizontally-paged or carousel surface was found in the studio to apply this to; listed in Part 1 for completeness, not because a real gap exists. |
| E1 | Text-selection styling | **NOT DONE** | `grep -rn "::selection"` across the whole app: the only match is `canvas.css:29`, which HIDES the native selection during a ProseMirror node-selection — not a style. No `::selection` rule anywhere sets a color. In a writing app, where selecting text is one of the single most frequent interactions, the browser's default OS-blue is what appears against the studio's own warm paper/dark-ink palettes in both themes — never restyled in either. |
| E2 | Native text-editing feel | **out of this pass's scope** | Covered by `rtl-chrome-hardening-and-logical-css.md` / `mobile-text-editing-and-rtl.md`; not re-audited here. |
| E3 | Autofill styling | **NOT DONE, likely low-priority** | `grep -rn "autofill"`: zero matches anywhere. Honest caveat: the app has few browser-autofillable fields (project/document name, search) — flagged, not urgent. |
| F1 | Tooltip timing | **NOT DONE, the largest single surface-count gap found** | No dedicated Tooltip component exists anywhere in `apps/studio/src` or `packages/ui/src` (searched by filename and by import). The native `title=` attribute is used at **76 call sites** across the app (`grep -c`, excluding tests) — every one of them inherits the browser's own uncontrolled delay, styling, and touch behavior, despite the app having built custom overlay primitives for everything else (`CommandPalette`, `ContextMenu`, `MenuDropPortal`). |
| F2 | Toast stacking/motion | **NOT DONE** | `noticeToast.css` (the studio's single, shared toast component, C-027) has **zero `transition` or `animation` declarations** — confirmed by direct grep. A toast appears and disappears with a hard cut; no entrance slide/fade, no stacking choreography, despite the app's own `--w-motion-overlay` token existing for exactly this and being used correctly elsewhere. |
| F3 | Context menu native-feel | **DONE WELL (by inheritance)** | A real custom `ContextMenu.tsx` component exists (not a browser-default `oncontextmenu`), and the studio's own `keyboard-and-popover-contracts.md` already grounds the shared popover contract it and every other overlay (`CommandPalette`, `MenuDropPortal`) follow. |
| F4 | Popover/menu positioning | **DONE WELL, already grounded** | See `keyboard-and-popover-contracts.md` directly. |
| F5 | Drag-and-drop feedback | **DONE PARTIALLY** | Real drag-reorder exists in two places (`ProjectTree.tsx`, `Binder.tsx`) with a fade on the dragged row (`opacity: 0.45`/`0.5`) and a hairline drop-before/drop-after indicator (`editor.css:986-993`; `projectTree.css:289-300` — its own comment explains the choice). Missing the third named part (F5 above): the cursor never switches to `grabbing` during the active drag (same gap as A5). |
| G1 | Density/spacing rhythm | **DONE WELL** | `warraq.css:13-21` — `--w-space-0` through `--w-space-16` is a clean 4/8-multiple scale (0/4/8/12/16/24/32/48/64), used consistently through every file grepped in this pass; a real `[data-density='compact']` variant exists too (`warraq.css:313-322`). |
| G2 | Elevation/shadow system | **DONE WELL** | Exactly two named shadow tokens, `--w-shadow-overlay` and `--w-shadow-popover` (`warraq.css:123-124`), each with its own light/dark-theme value — a small, closed set, not a bespoke shadow per surface. |
| G3 | Dark-mode transition (no flash) | **not audited this pass** | Would need tracing the theme-application path at first paint (inline head script vs. post-hydration React); flagged as an open item, not guessed. |
| G4 | Print styles | **NOT DONE** | `grep -rn "@media print"`: zero matches anywhere. The app already ships a Script Export to PDF/Word feature (per `script-export-pdf-word.md`) as the intended path for a finished document, which may make this a deliberately-out-of-scope gap rather than an oversight — flagged for the owner to confirm, not assumed either way. |
| G5 | Empty/error/disabled depth | **DONE WELL, already three corpus entries** | See the three cross-referenced entries directly. |
| G6 | RTL/bidi motion mirroring | **not independently audited this pass** | No motion/gesture-direction defect was found IN THIS PASS's spot-checks (the drag-reorder hairlines use `inset 0 2px 0 0`/logical block-start/end, not left/right), but this pass did not exhaustively check every animated element for a hardcoded `left`/`right` in a transform. Flagged as a real open question for whichever dimension gets deep-grounded next, given the studio's own prior finding (`inline-slash-commands.md`) that this exact family already produced one dated, real bug elsewhere in the ecosystem. |

### The five worst findings, ranked by owner-visible impact

1. **F1 — no tooltip system, 76 native `title=` call sites.** The single largest surface-area
   gap: every one of those 76 places inherits inconsistent, uncontrolled browser behavior in
   an app that otherwise builds its own overlay primitives for everything else.
2. **F2 — the toast has zero motion.** A hard-cut appear/disappear on the ONE component every
   async action in the app surfaces through, while the token this exact case needs
   (`--w-motion-overlay`) already exists and is used correctly elsewhere in the same app.
3. **B5 — `prefers-reduced-motion` bypassed in `teleprompter.css`.** The one genuine
   accessibility regression found: two hardcoded transitions sit outside the otherwise-elegant
   central token-zeroing mechanism the rest of the app correctly relies on.
4. **E1 — no `::selection` styling anywhere, in a writing app.** Text selection is arguably
   the single most frequent interaction in the whole product, and it renders in the browser's
   unstyled default in both themes.
5. **A6 — no tap-highlight suppression, in an app with a real mobile foundation.** `mobile.css`
   already exists and already gates other touch-only rules correctly (ADR 0110) — this is a
   small, mechanically simple addition to a seam that's already built, not a new one.

### What this pass did not do (honest scope limit)

No app code was touched, no browser was opened to visually confirm any finding beyond what
grep/read could establish (D3 scroll anchoring, G3 theme-flash timing, and the full sweep for
G6 hardcoded-direction motion are named above as open rather than checked), and no dimension
above was implementation-grounded (real source → exact shipped control → file:line spec) —
that is the next pass's job, scoped by the proposed order in
[`../reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
§G23.

---

_Extended 2026-08-27 (F1's own implementation-grounding pass, for ADR 0142 — the one
dimension from the list above that was actually built next). Corpus checked first: no
existing entry held the APG's tooltip pattern or any real tooltip implementation's
timing API; `keyboard-and-popover-contracts.md` covers menus, popovers and dialogs and
stops short of tooltips._

## F1 (deep). What is the tooltip's real contract — the accessibility half and the timing half?

**Verdict: CONFIRMED on both halves, with one honest caveat about the a11y source's own
status, and one place where the two halves' numbers disagree and a choice had to be made.**

### The accessibility half — the APG Tooltip pattern (fetched 2026-08-27)

Quoted directly from [the W3C's APG Tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/):
the container "has role `tooltip`"; "the element that triggers the tooltip references the
tooltip element with `aria-describedby`"; "tooltip widgets do not receive focus"; a hover
surface "that contains focusable elements can be made using a non-modal dialog" (i.e. a
tooltip must hold no controls — if it needs one, it is a different pattern); **Escape**
"dismisses the tooltip"; and focus stays on the triggering element the whole time it is up.

**The caveat, stated rather than glossed:** that same page says of itself, verbatim, "this
design pattern is work in progress; it does not yet have task force consensus." So it is
the best available published contract for this widget and NOT a settled normative one —
cite it as the pattern, never as a requirement. Every real implementation checked below
matches it anyway, which is the stronger evidence.

**One consequence the pattern does not spell out, and that the studio had to decide.** The
APG says `aria-describedby`, full stop; it does not address the very common case where the
tooltip's text IS the control's accessible name (an icon-only button labelled "Navigator"
whose tooltip also says "Navigator"). Describing a control with a string identical to its
own name makes a screen reader say it twice. The studio's answer: wire `aria-describedby`
only when the tooltip says something the `aria-label` does not already say. Recorded as
the studio's own reading of the pattern, not as something APG states.

### The timing half — NN/g's numbers, and a real shipped implementation's numbers

NN/g's band is already recorded above (F1, Part 1): feedback within 0.1s of entering the
target, then a **0.3–0.5s** pause before the tooltip appears, plus a similar small delay
before hiding to tolerate an unintentional exit.

**[Radix UI's Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip)**
(fetched 2026-08-27) is the named real implementation, and it supplies the number NN/g
does not have:

| Radix prop | Default | What it is |
|---|---|---|
| `delayDuration` (Provider and Root) | **700ms** | how long a pointer must rest before the tooltip opens |
| `skipDelayDuration` (Provider) | **300ms** | how long the app stays "warm" — the window in which moving to ANOTHER trigger opens it with no delay at all |

Radix's own behaviour table, quoted: the tooltip "opens when the trigger is focused or
hovered" and "closes when the trigger is activated or when pressing escape"; **Tab**
"opens/closes the tooltip without delay"; **Escape** "if open, closes the tooltip without
delay." That is the APG contract plus two behaviours the APG never mentions: the
skip-delay window, and closing on activation.

**Where the two sources disagree, and what was chosen.** Radix's 700ms open delay is
outside NN/g's 0.3–0.5s band — more than double its top. The studio took **NN/g's middle,
400ms**, because NN/g's figure is a usability finding with reasoning behind it and Radix's
is one library's default; and took **Radix's 300ms skip window verbatim**, because NN/g
has no equivalent finding and Radix's is a real shipped number. Both are recorded in the
component's own header beside their sources, so neither reads as a taste call. A hide
delay of 150ms implements NN/g's "similar small delay" — that one is a judgement inside
the band NN/g describes qualitatively rather than a quoted figure, and says so.

### Touch — the honest answer, which is that there is no answer to fake

Neither source prescribes touch behaviour; Radix's docs do not address it at all. The
relevant fact is the one the audit above already established about the attribute being
replaced: **a native `title` shows nothing on a touch device either.** So there is no
regression to protect against and no fallback worth building — a tooltip is hover-and-
focus furniture, and anything a touch user MUST have belongs in the control's visible
label or its accessible name. Recorded as a stated limit rather than a gap.

### Found along the way, and kept

- **The APG's `aria-describedby`-vs-a-name split has a sharper consequence than it looks**:
  because the tooltip element only exists while it is showing, wiring the attribute
  permanently would point at a missing id — which axe flags (`aria-valid-attr-value`). The
  attribute has to appear and disappear with the bubble. Neither source says this; it falls
  out of the two together.
- **Radix closes its tooltip when the trigger is ACTIVATED** — a real behaviour worth
  copying and easy to miss: after a click, the answer the tooltip was offering has been
  taken, and leaving it hanging over the result is noise.
- **A grep for `title=` in a React codebase is roughly two-thirds false positives.** The
  audit above counted 76; the real number of native HTML `title` attributes on DOM elements
  was **52**, the difference being component props named `title` (`<Head title=…>`,
  `<StudioWindow title=…>`, `<SectionCard title=…>`). Recorded because the same mistake is
  available to any future count made the same way.
