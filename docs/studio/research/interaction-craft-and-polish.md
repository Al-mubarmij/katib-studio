# Interaction craft and polish — the full dimension list, and where the studio stands

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the owner's "animation and hover... i mean EVERYTHING... professional developers do," widened per the discovery rule past the two named examples. **34 craft dimensions** across seven families (feedback states, motion/timing/restraint, perceived performance, scroll/viewport, text/selection, transient UI/overlays, structural polish — plus a bidi-motion dimension specific to this studio's own EN/AR audience), each cited to a real source (Material 3's duration/easing tokens, Apple HIG's motion guidance, NN/g's tooltip-delay numbers, WCAG 2.3.3, Rauno Freiberg/Emil Kowalski/Dan Saffer's practitioner canon, Sonner/dnd-kit as real shipped precedents) or honestly marked practitioner-lore where no design system states it as a rule. Paired with a file:line audit of the real CSS: **15 dimensions DONE WELL** (the scrollbar treatment, the token-based reduced-motion mechanism, the no-spinner policy, and ADR 0090's motion restraint all read as MORE deeply reasoned than the general canon this pass surveyed), **1 DONE WRONG** (`teleprompter.css:179,335` — two hardcoded transitions bypass the shared reduced-motion token, the one real accessibility regression found), and real gaps at **F1 (no tooltip system, 76 native `title=` sites)**, **F2 (the shared toast has zero motion)**, **E1 (no `::selection` styling anywhere, in a writing app)**, and **A6 (no tap-highlight suppression despite an existing mobile foundation)**. Grounding order for the next pass proposed, not decided, in [`../reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md) §G23. Checked 2026-08-27. **Extended 2026-08-27 (continuation grounding, §Q1 — A2/F5 implementation grounding):** the few existing `:active` rules (`mobileMenu.css`, `library.css`, `editor.css`) turn out to use THREE different, non-token recipes that don't even agree with each other, sharpening "mostly missing" into "inconsistent where attempted too" — Adobe Spectrum's own state registry (fetched directly) confirms "Active/Down" as a formally distinct state from hover in a real shipped design system, though without numeric values. And a load-bearing platform-limit finding for the drag-cursor half: both real drag-reorder surfaces (`ProjectTree.tsx`, `Binder.tsx`) use NATIVE HTML5 drag-and-drop, under which a real, dated practitioner source confirms browsers largely ignore a CSS `cursor` override during the active drag (Firefox/Safari/Edge reliably; Chrome inconsistently) — a genuine technical ceiling, not a studio oversight, distinct from the Resizer's own POINTER-based drag (`body.ed-resizing`), which already proves the fix works perfectly once native HTML5 DnD is not in the way. **Extended 2026-08-28 (native desktop-app motion, beyond the web design systems Part 1 cites):** Fluent/WinUI's own exact numbers (83/167/250ms durations; `cubic-bezier(0,0,0,1)` decelerate-in / `cubic-bezier(1,0,1,1)` accelerate-out, both purpose-labeled) — a second independent confirmation of the enter/exit-curve-split idea Material 3 already showed. GTK's reduced-motion feature added specifically "to follow macOS, Windows & others" (three-platform convergence). macOS Reduce Motion CONFIRMED concretely scoped (parallax, app-open animations, Dock magnification, window/Spaces transitions — degrading slide-to-fade, never removing state feedback). Native OS tooltip delays bracketing the studio's own F1 choice (Windows 500ms, first-party doc; macOS ~1000ms, lower-confidence). Answers "do desktop tools animate view switches" honestly as under-sourced at the per-app level (no first-party statement found for Premiere/Photoshop/Final Cut/Xcode specifically, a genuine checked negative result), with Apple's own frequency-based restraint principle as the strongest real signal, corroborating the studio's already-audited no-view-animation stance.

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

---

_Extended 2026-08-27 (continuation grounding, §Q1 — A2 press states and F5 drag
cursors, register row 44's craft tail item 1). The audit above already found BOTH
DONE PARTIALLY with file:line evidence; this pass grounds the fix shape._

## A2 (press states) — the census goes deeper: the few `:active` rules that DO exist do not agree with each other

The original audit counted 3 of 29 files defining `:active` at all. Read directly, the
three do not share a recipe — they are three genuinely different ideas of what "pressed"
means, none token-driven:

- `mobileMenu.css:161` — `.mobile-menu__item:active { background: var(--w-surface-sunken) }`
  — the IDENTICAL value `.ed-row:hover` uses elsewhere in the app, so pressed reads as
  hover, not as a distinct state.
- `library.css:272` — `.library__new:active { transform: translateY(1px) }` — a physical
  "sinks under the finger" cue, the one place in the app that already does this.
- `editor.css:860-864` — `.ed-resizer:hover::after, .ed-resizer:active::after,
  .ed-resizer:focus-visible::after { background-color: var(--w-accent-nile) }` — hover,
  active and focus-visible are all given the SAME treatment, so "active" adds nothing
  distinguishable from "hover" here either.

**So the real finding is sharper than "most controls have no press state": the few that
attempted one did not converge on a shared answer even by accident**, which is exactly
the shape a TOKEN is for (the same reasoning `--w-motion-*` already applies to timing).

**Published guidance, checked directly this pass.** Apple's HIG motion guidance (already
in the corpus, cited above) frames all interaction feedback as showing "what will happen
when people perform an action" — the general principle, not a numeric recipe. Adobe's
own Spectrum design system (fetched directly,
[opensource.adobe.com/spectrum-design-data/registry/states](https://opensource.adobe.com/spectrum-design-data/registry/states),
2026-08-27) formally names **"Active"** ("Active or pressed state") and **"Down"**
("Pressed or down state (mouse button down)") as states DISTINCT from hover in a real,
shipped design system's own state registry — confirming "pressed is its own named
state, not a hover variant" as a real, cross-vendor convention, though Spectrum's own
page gives no specific colour/opacity/transform numbers (an honest gap, not a
contradiction). Material 3's own "state layer" concept (hover/focus/pressed/dragged, each
a named opacity over the content colour) is the closest published NUMERIC recipe, but
this pass could not independently re-confirm the exact percentages by direct fetch
(`m3.material.io` did not return readable content to this pass's fetch tool) — recorded
as a real gap rather than asserted from memory.

**The fix shape, matching the brief's own root-not-patch requirement.** Given the studio
has NO existing global button reset (checked: no `reset.css`/`base.css`, no bare
`button {}` rule anywhere; every hover/focus-visible rule is written per-component but
draws from shared TOKENS — `--w-surface-sunken`, `--w-focus-ring`), the evidenced,
architecture-matching fix is the SAME shape as B1's motion tokens and D1's scrollbar
tokens: **new pressed-state tokens in `packages/ui/src/tokens/warraq.css`** (a
`--w-press-*` family — at minimum a value distinct from `--w-surface-sunken` so pressed
does not collapse back into hover, and reusing `library.css`'s own already-shipped
`translateY(1px)` physical cue as the one precedent already in the codebase, promoted to
a shared `--w-press-shift` token rather than three components each re-deriving their own
answer), then each component's own `:active` rule is written (or rewritten) to consume
those tokens, exactly the way every `:hover` rule already consumes `--w-surface-sunken`
today. This is a many-small-edits pattern-level sweep across existing CSS files, not one
new component — consistent with §G23's own note that A2/F5 are "pattern-level fixes
across many existing controls rather than one surface."

**The guard obligation, honestly stated.** `patterns.test.ts` parses only `.ts`/`.tsx`
source (JSX roles, class names, style OBJECT literals, drawn elements, key comparisons)
— it does not read `.css` files at all, so it cannot directly guard a CSS custom-
property convention the way it guards a shared REACT component. The studio's own
precedent for guarding a CSS-only convention is NOT `patterns.test.ts` — it is
`apps/studio/src/pages/editor/teleprompterReducedMotion.test.ts` (built for B5's own
fix, ADR 0132 addendum 3), which reads a `.css` file's TEXT directly in a vitest test and
asserts no hardcoded duration literal remains outside the shared token. The honest,
evidenced guard for this fix is a sibling test in that same shape — reading
`warraq.css`/the touched component stylesheets as text and asserting every `:active`
rule this pass touches references the new `--w-press-*` token(s) rather than a literal
value — not a new `patterns.test.ts` row, because the mechanism that guard actually
checks (JSX markup and TS object literals) is the wrong tool for a plain CSS declaration.
If a FUTURE version of this fix introduces a shared REACT wrapper (e.g. a
`usePressable`/`.w-pressable` class applied via `className`), THAT would be the moment a
`patterns.test.ts` classes-row becomes the right additional guard, mirroring the
`ed-resizer`/`w-tooltip`/`ed-list-more` rows already in the table — but it is not a
prerequisite for the token-only fix described above.

## F5 (drag cursors) — a real, load-bearing technical limit the brief did not anticipate

**The census.** Two real drag-reorder surfaces exist, `ProjectTree.tsx` and
`Binder.tsx`, and they are not equally equipped: `Binder.tsx:85` renders a dedicated
`<span className="ed-grip">` with `cursor: grab` at rest (`editor.css:1005-1011`), while
`ProjectTree.tsx` has **no grip element at all** — the whole row is `draggable` with
`className="pt-row"`, which carries `cursor: pointer` (`projectTree.css:169`) at rest,
never `grab`. Neither surface's dragged state (`.ed-row.is-dragging` /
`.pt-row.is-dragging`, both `opacity` fades only) switches to `grabbing` during the
active drag — confirmed by a repo-wide grep for `grabbing`: zero matches anywhere.
**The Resizer splitter is correctly NOT part of this gap** — `editor.css:831-894` (and
`body.ed-resizing`/`body.ed-resizing-rows`) correctly use `col-resize`/`row-resize`,
which is the right cursor family for a two-way pane divider, not `grab`/`grabbing` (that
pair is for picking an object UP and moving it, a different affordance).

**The load-bearing finding: both drag surfaces use NATIVE HTML5 drag-and-drop, and
native HTML5 drag-and-drop does not reliably honour a CSS `cursor` override during the
active drag.** Confirmed directly in the code: both `ProjectTree.tsx:292-312` and
`Binder.tsx`'s row (`draggable`, `onDragStart` setting
`event.dataTransfer.effectAllowed = 'move'`) use the browser's native drag protocol, not
pointer/mouse events. A real, dated practitioner source
([xjavascript.com — Custom Grab & Grabbing Cursors for HTML Drag and
Drop](https://www.xjavascript.com/blog/custom-cursor-with-drag-and-drop-an-html-element-without-libraries/),
fetched 2026-08-27) states the concrete, cross-browser behaviour: "during active drag
operations, browsers force their internal cursor implementation and ignore dynamic
`style.cursor` modifications on the dragged element" — Chrome may occasionally honour an
inline style, but Firefox, Safari and Edge consistently show their own drag cursor
regardless. This is NOT a gap in the studio's CSS; it is a platform limit that would
affect ANY fix applied the naive way (adding `cursor: grabbing` to `.is-dragging`).
**The studio's OWN Resizer already proves the correct escape**, for a DIFFERENT reason
than F5 names: `EditorPage.tsx:1522-1554`'s `startResize` drives the pane-divider drag
with `pointermove`/`pointerup` on `window` (never native HTML5 `dragstart`), and
`body.ed-resizing { cursor: col-resize }` (`editor.css:888-895`) reliably locks the
cursor for the WHOLE drag because no native browser drag operation is ever in progress
to override it. **The honest conclusion: `cursor: grabbing` is a fully reliable fix only
for a POINTER-based drag (the Resizer's own shape); for the two NATIVE-HTML5-DnD
surfaces (`ProjectTree.tsx`, `Binder.tsx`), it is worth shipping (harmless, correct
where the browser does honour it, matches convention) but must not be the ONLY claim a
test makes, since it will not reproduce in every real browser.**

**The fix shape.** (1) Give `ProjectTree.tsx`'s row a rest-state `cursor: grab` — either
by adding a grip element matching `Binder.tsx`'s own `.ed-grip` (the "roots, not
patches" answer: one shared drag-handle treatment for both surfaces, closing a second,
previously unnoticed gap — `ProjectTree.tsx` has no visual drag affordance at all today,
a bigger gap than Binder's missing `grabbing`), or at minimum a `cursor: grab` rule on
the row itself scoped to `[draggable="true"]` so it does not fight the row's own
`cursor: pointer` click affordance. (2) Add `cursor: grabbing` to both `.is-dragging`
rules (`editor.css`, `projectTree.css`) for the browsers/moments it does apply. (3)
Record the platform limit in a code comment beside the change, the same way
`teleprompterView.ts`'s Safari-rounding fix documents ITS platform quirk, so a future
pass does not "fix" the remaining Firefox/Safari/Edge behaviour as if it were a bug.

**The test obligation, honestly scoped.** The REST-state `cursor: grab` is a plain,
reliable CSS fact, testable with a real positive control (assert `grab` before drag
starts; this is the same class of claim `e2e/toolbar.spec.ts` already makes about
computed styles). The ACTIVE-drag `cursor: grabbing` claim must NOT be asserted as a
cross-browser DOM/computed-style fact in the e2e suite — per the finding above, a
passing `getComputedStyle().cursor === 'grabbing'` assertion during a simulated native
drag could pass in the test harness while showing something else entirely on a real
screen, which is exactly the harness-blindness trap `HANDOFF.md` constraint 7 already
warns about for other reasons. The honest e2e claim is scoped to what the platform
actually guarantees: the CSS rule exists and is reachable (a jsdom/vitest assertion
reading the stylesheet, not a live-drag screenshot), plus a code comment stating the
real per-browser limit rather than a test that would quietly stop meaning anything.

---

## Audit completed 2026-08-27 — B3, C2, C3, D3, E2, G3, G6, and the G4 re-check

_Closes the "not audited this pass" row this entry's own Part 2 table left open, per
`../reference/build-wave-grounding-2026-08-27.md` §G23. Corpus-first checked: Part 1 above
already carries a dated, cited canon statement for every one of these seven dimensions — the
gap was always the STUDIO-SIDE half (real CSS/components, file:line), never the canon-side
half. No new web research was performed for this pass: nothing here needed it. The one new
fact this pass adds beyond Part 1's own citations is the confirmation, read directly from
`preferences.ts`/`PreferencesProvider.tsx`, that the studio already has the resolveTheme/
prefersDark plumbing G3's fix would need — cited inline below, not fetched from the web._

**Also folded in here, because reading the real CSS while auditing these seven surfaced it
directly:** since the original 2026-08-27 discovery pass, five of its own "worst findings" —
F1 (tooltip), F2 (toast motion), B5 (reduced-motion bypass), E1 (text selection), A6
(tap-highlight) — have already been built and shipped (commits `bf6b633`, `29cc703`,
`9834184`, all 2026-08-27, all visible in `git log`). This pass did not re-verify or re-score
those five — they are outside its assignment — but leaving them unmentioned here would be
misleading given how directly it bears on reading the rest of this audit. Confirmed by
reading the shipped code: `apps/studio/src/shared/tooltip.css`, `noticeToast.css`'s
`toast-enter` keyframe, `teleprompter.css:183,356` (now token-driven, no hardcoded ms),
`apps/studio/src/app/selection.test.ts` + `base.css:409`'s `::selection` rule, and
`apps/studio/src/app/mobile.css:41`'s `-webkit-tap-highlight-color: transparent`.

### B3 — Micro-interactions and their four honest parts (Saffer's trigger/rules/feedback/
loop framework)

**Verdict: N/A as a standalone build surface — CONFIRMED diagnostic-only, by actually running
it, not just asserting it.** The canon (Saffer 2013, cited in Part 1) was applied to three
real, current studio interactions to see whether it surfaces anything A-letter/F-letter
dimensions had not already caught:

1. **Press/active state (A2).** Trigger = pointer/key down (real). Rules = whatever the 3 of
   29 CSS files with `:active` define. **Feedback is the missing part** in the other 26 —
   exactly Saffer's own most common failure mode, named in Part 1. This is not a new finding;
   it is A2's own already-recorded gap, restated in Saffer's vocabulary.
2. **Drag-reorder cursor (A5/F5).** Trigger = mousedown+move on a drag handle. Rules = reorder
   is allowed. Feedback = an opacity fade + a hairline drop indicator (`editor.css:986-993`) —
   present — but the cursor never switches `grab`→`grabbing` for the ongoing drag (loop/mode),
   confirmed still zero matches for `grabbing` anywhere in the app. Again, this is A5/F5's own
   already-recorded gap, not a new one.
3. **The toast's repeat-trigger behavior (a genuine "loop/mode" question Saffer's framework
   asks that no A/F dimension names directly).** `StudioProvider.tsx:1091` holds `notice` as a
   single `useState<Notice | null>` slot, not a queue — a second notice arriving while the
   first is showing REPLACES it. Read in isolation this looks like a gap (Sonner's own
   stacking, cited in F1/F2's own Part 1 entries, is the named alternative). But reading
   `NoticeToast.tsx:33-41` shows this was a considered choice, not an oversight: a `children`
   slot exists specifically "for the editor's per-removal Undo rows," the one real case that
   needs more than one row at once, while the general system notice stays singular because
   only one current-status message makes sense at a time. Applying the diagnostic here does
   not find a gap; it finds a already-reasoned design once actually read.

**Conclusion:** exactly as flagged going in, B3 is a lens for explaining WHY a gap feels
unfinished, not a lever that finds new gaps on its own. It folds into A2 and F5 (both still
open, unchanged by this pass) and confirms one apparent gap (the toast's single slot) is not
one. **In scope:** trivially — it is a diagnostic method, not a UI to build, so none of the
studio's standing boundaries (pre-production, no-invented-UI, the motion mechanism, bidi)
apply to it directly; they apply to whatever A2/F5 eventually build. **Cost to close:** none —
there is nothing to close; A2/F5 already carry the real cost.

### C2 — Optimistic UI (the interface updates before the async operation confirms)

**Canon (Part 1, unchanged):** practitioner-lore, high confidence — near-universal for
reversible, low-risk actions in modern frontend practice (React Query/SWR's documented
optimistic-update pattern); no single canonical source states it as a rule.

**Where the studio stands, read directly from `StudioProvider.tsx`:**
- **The highest-frequency case — typing — is already optimistic by construction.** ProseMirror
  holds the document in memory and renders every keystroke synchronously; there is no async
  step in the loop the writer feels at all. Durable persistence happens on a **400ms debounce
  in the background** (`StudioProvider.tsx:1763-1768`: `setTimeout(() => writeBackup(doc,
  doc.updatedAt), 400)`, cancelled via the effect's own cleanup on every keystroke) — the
  writer never waits for it.
- **Discrete storage actions (create/rename/delete/list-refresh) are deliberately NOT
  optimistic — they wait, verify, and roll back on failure.** `StudioProvider.tsx:1580-1585`
  states the reasoning directly in a comment: "a storage call CAN fail (a full disk, a blocked
  or evicted database) and the writer must never be left with a spinner that never stops or a
  button that silently does nothing." `persistBackCatalogueDocument`/
  `rollbackBackCatalogueDocument` (`StudioProvider.tsx:352-420`) save, then read back to
  verify, then roll back and surface a notice if either step disagrees.

**Verdict: DONE WELL.** The split matches the convention better than a blanket "always
optimistic" reading of it would: the one truly high-frequency, reversible action (typing) is
instant by construction, and the discrete actions that use real persistence and CAN fail get a
confirm-then-reflect contract with rollback — the same honesty-over-guess posture the corpus
already recorded for C1's no-spinner policy, applied consistently to a second dimension.
Because the persistence layer here is local IndexedDB, not a network round trip, "wait for
confirm" costs single-digit milliseconds, not the network latency C2's canon is normally
warning about. **In scope:** yes, ordinary local-first architecture question, no pre-production
or invented-UI issue. **Cost to close:** none — nothing here needs building.

### C3 — Debounce/throttle discipline on expensive interactions

**Canon (Part 1, unchanged):** practitioner-lore, high confidence, settled engineering
practice.

**Where the studio stands:** two real, confirmed debounce sites beyond the C2 one above:
- `StudioProvider.tsx:1763-1768` — the same 400ms crash-backup debounce cited under C2 is
  itself a direct instance of this dimension (a storage write that must not fire on every
  keystroke).
- `apps/studio/src/pages/editor/packaging/CharacterCount.tsx:75` —
  `setTimeout(() => setAnnounced(latest.current), ANNOUNCE_PAUSE_MS)`: the character-count
  screen-reader announcement is paused rather than firing on every keystroke, so `aria-live`
  does not spam a screen reader mid-sentence.
- Checked and confirmed absent: `useDeferredValue`/`useTransition` — zero matches anywhere in
  `apps/studio/src` (grepped directly). The one BIG-document recommendation the corpus already
  carries (`editor-large-document-performance.md`'s viewport-culling/`useDeferredValue`
  finding) remains a recorded recommendation, not shipped code — no measured perf problem is
  on record forcing it yet.

**Verdict: DONE WELL**, with one honestly-named residual: the large-document techniques
`editor-large-document-performance.md` already researched are not yet built, but that entry
never claimed they were — this pass just confirms the gap between "researched" and "shipped"
is real and unclosed, not a new finding. **In scope:** yes. **Cost to close:** none for the
confirmed-done half; the large-document techniques' own cost is already stated in that entry,
not repeated here.

### D3 — Scroll anchoring / position preservation

**Canon (Part 1, unchanged):** CSS Scroll Anchoring is a real, specified, on-by-default
browser behavior (Chromium/Firefox); a page opts a container out via `overflow-anchor: none`
when it fights a custom scroll mechanism. No new source fetched for this pass — Part 1's
statement is not in dispute and nothing about the studio's own code requires re-checking it
against a fresh citation.

**Where the studio stands:** `grep -rn "overflow-anchor"` across `apps/studio/src` and
`packages/ui/src` returns zero matches — the browser default is inherited, untouched, in every
container. Checked for the one scenario that actually stresses this mechanism — content being
inserted ABOVE a viewport the reader is not actively scrolling, from a source other than their
own typing — and found none: this is a single-writer, local-first editor with no live
collaboration and no shipped virtualization/viewport-culling (confirmed under C3 above), so
the only thing that ever changes height above the fold is the writer's own typing at the
position they are already looking at, which is not the failure mode this mechanism guards
against.

**Verdict: DONE WELL, by a correct default with nothing to override.** Not scored N/A (unlike
D5) because the mechanism is genuinely live and doing its job, just never called on to do
anything — the moment a live-collaboration or content-streaming feature ships (neither exists
today, and both would be new architecture, not open questions this pass answers), this
dimension needs a second look, named here so it is not forgotten. **In scope:** yes, and
nothing here touches the pre-production boundary or invents UI. **Cost to close:** none today.

### E2 — Native text-editing feel

**Canon:** already fully covered by two existing corpus entries this pass reused rather than
re-derived — `rtl-chrome-hardening-and-logical-css.md` and `mobile-text-editing-and-rtl.md` —
plus `rtl-and-localization.md`'s own bidi-caret finding (Murray Sargent, Microsoft RichEdit:
caret direction at a mixed-run boundary follows the KEYBOARD language, not the surrounding
text).

**Where the studio stands, read directly:**
- `apps/studio/src/pages/editor/canvas/canvas.css:16-27` — the canvas draws NO custom caret
  and NO custom focus outline; the native caret IS the focus indicator, "the way it is in iA
  Writer, Ulysses and any word processor" (the file's own comment, ADR 0013) — correctly
  deferring to the platform exactly as `rtl-and-localization.md` already concluded is the right
  call ("we do not draw our own caret... nothing here is actionable today").
- `canvas.css:29-34` — `caret-color: transparent` exists, but is correctly SCOPED to
  `.ProseMirror-hideselection` (ProseMirror's own node-selection state, where there is no text
  caret to show) — not a general override. This is the one place a naive reading might call a
  bug; reading the selector shows it is not.
- No `caret-color` override anywhere else — the native caret inherits `currentColor` by
  default, which already tracks the studio's own themed ink tokens with no extra work.
- Two real platform risks are already documented (not code gaps, testing risks):
  `mobile-text-editing-and-rtl.md` Q5's ProseMirror/Android IME-plus-marks composition-bug
  history (three named GitHub issues against exactly this studio's own bold/italic/highlight
  mark model), and Q2's confirmed-open iOS `contenteditable` scrollable-container caret-
  ghosting bug (`ueberdosis/tiptap#2629`, no known public workaround as of filing).

**Verdict: DONE WELL** — correctly and deliberately inherited from the platform, which is
itself the right call for this dimension (drawing a custom caret would be inventing UI over a
mechanism the browser and ProseMirror already own correctly). The two named platform bugs stay
open risk items for real-device testing, already recorded in the corpus, not re-scored here.
**In scope:** yes — and the "no invented UI" rule is exactly why deferring to the platform here
is the RIGHT answer, not a gap dressed up as one. **Cost to close:** none for the studio's own
code; the two platform bugs' cost (if they ever bite) belongs to real-device QA, not a CSS/
component fix.

### G3 — Dark-mode/theme transition: no first-paint flash, and a smooth toggle

**Canon (Part 1, unchanged):** (a) the first-paint flash is fixed by resolving the theme
SYNCHRONOUSLY before first paint (an inline `<head>` script, or reading storage before React
hydrates) — a well-documented flicker class (Cruip; Jim Nielsen's blog, both already cited in
Part 1). (b) an explicit toggle animating vs. snapping is practitioner-lore, mixed — no settled
convention either way.

**Where the studio stands, read directly:**
- `apps/studio/index.html:7` — `<html lang="en" dir="ltr" data-theme="paper">` is a STATIC,
  hardcoded value. There is no inline script anywhere in `index.html`'s `<head>` that reads a
  persisted theme or the OS preference before paint.
- `apps/studio/src/main.tsx` — mounts React with no pre-render theme step of any kind; the
  first thing that touches `data-theme` is inside a provider, after mount.
- `apps/studio/src/features/preferences/PreferencesProvider.tsx:80-86` — the ONLY place
  `data-theme` is ever set: inside a `useEffect`, which runs after React commits and the
  browser has already painted the static `"paper"` value from the HTML.
- **The consequence, confirmed by reading the code, not observed in a browser (this pass is
  docs-only, no browser was opened):** a writer who has persisted `'ink'`, or whose preference
  is `'auto'` with a dark OS, will see the light "paper" theme flash for one frame (or more,
  depending on hydration timing) on every load, before the effect corrects it.
- (b) is confirmed DONE: `warraq.css`'s `[data-theme='paper']`/`[data-theme='ink']` blocks
  carry no transition tied to the swap, so a mid-session toggle snaps — an accepted choice
  under the "mixed" convention, not a gap.
- **The fix would be cheap, and the pieces already exist**: `preferences.ts:286`'s
  `resolveTheme(choice, prefersDark)` and `PreferencesProvider.tsx:58-61`'s `prefersDarkNow()`
  are pure, synchronous functions already reading `localStorage`/`matchMedia` — the same logic
  an inline pre-paint script would need is already written, just not called early enough.

**Verdict: DONE PARTIALLY** — (b) is a real, correct, deliberate choice; (a) is **NOT DONE**, a
genuine, citable, confirmed defect (not merely unaudited, as the original table had it) that a
writer using the dark theme will see on every single load. **In scope:** yes, and this fix
touches neither the reduced-motion mechanism (nothing here is an animation — it is attribute
timing) nor the pre-production boundary nor invented UI — it reuses functions that already
ship. **Cost to close:** small — one inline synchronous script in `index.html`'s `<head>`
(or an equivalent early synchronous read before `createRoot().render()` in `main.tsx`) calling
the same `resolveTheme`/`prefersDarkNow`-shaped logic and setting `data-theme` before paint.

**Incidental finding, flagged not scored (outside G3's own definition, which is about theme,
not language direction):** `index.html`'s own head comment claims "dir + lang default to
English chrome... the real app will set them from a persisted preference before first paint,
as the Deewan app does" — but no inline script exists in `index.html` to do that either, for
`dir`/`lang` any more than for `data-theme`. Whether this is a broken promise or a
forward-looking comment for a UI-language switch that has not shipped yet was not checked (it
belongs to `rtl-and-localization.md`'s territory, not G3's), and is reported here for the
orchestrator to route rather than scored under this dimension.

### G6 — RTL/bidi motion mirroring

**Canon (Part 1, unchanged):** not covered by any general craft source (checked directly in
the original pass); the studio's own bilingual EN/AR reality makes any DIRECTIONAL motion (a
slide, a swipe, a drag arrow) a logical/physical hazard class, sharpened by the corpus's own
prior finding of a real, dated bug in exactly this family
(`inline-slash-commands.md`'s Pachli/Mastodon #870).

**Where the studio stands — every shipped motion/transform in the app was checked for a
directional (left/right-carrying) component:**
- `noticeToast.css:10`, `mobileMenu.css:79`, `canvas.css:484` — the app's only three
  `translateX` uses are all `translateX(-50%)` paired with `inset-inline-start: 50%`, i.e.
  horizontal CENTERING. This is direction-symmetric by construction (-50% centers a
  center-anchored element the same way regardless of LTR/RTL) — not a directional slide.
- `apps/studio/src/shared/tooltip.css:34-52` (the newly-shipped tooltip, F1) — a plain opacity
  fade, no transform at all; positioned via `inset-inline-start`/`inset-block-start` (already
  logical, per the file's own comment: "the logical inset properties keep RTL correct without
  a mirrored rule").
- `noticeToast.css:41-48` (the newly-shipped toast motion, F2) — `opacity` +
  `translateY(var(--w-space-2))` → `translateY(0)`: vertical only, direction-neutral regardless
  of language.
- `apps/studio/src/pages/editor/mobileMenu.css` — grepped for `transition`/`transform`/
  `left`/`right`: the only match is the same centering rule above; there is no slide-in/
  drawer-open animation shipped for the mobile menu at all.
- The drag-reorder hairline indicators (`editor.css:986-993`, `projectTree.css:289-300`) were
  already confirmed logical (block-start/end, not left/right) in the original 2026-08-27 pass;
  not re-derived here.
- No swipe-to-dismiss, no view-transition (B6, confirmed NOT DONE, zero matches for
  `startViewTransition`), and no other directional gesture ships anywhere in the app today.

**Verdict: N/A — assessed, not a real gap, TODAY.** Every motion and every positioning rule
currently shipped is either symmetric (centering), vertical, opacity-only, or already logical —
there is currently NO directional motion anywhere in the app for bidi to mirror incorrectly.
This is a genuine, checked negative result, not an assumption. **The standing caution stays
live, not resolved**: the FIRST feature that ships a slide-in drawer, a swipe-dismiss, or a
direction-carrying drag affordance is the one that needs this dimension re-audited against
real code, not assumed safe by extension from this finding. **In scope:** yes, definitionally —
this is the studio's own bilingual/bidi reality. **Cost to close:** none today; the cost
belongs to whichever future feature introduces the first directional motion.

### G4 (re-check) — Print styles

**Original verdict (this same entry, same date, earlier in this file): NOT DONE** — "no
`@media print` rule anywhere," written before ADR 0143 shipped the same day.

**What shipped since, read directly:**
- `apps/studio/src/shared/printSheet.css` — a full, real `@media print` block (line 33
  onward): hides every app element except the print sheet
  (`body > *:not(.pr-sheet) { display: none !important; }`), sets `@page { margin: 20mm; }`
  (deliberately not forcing A4/Letter — "the print dialog already asks; forcing one would
  override a choice the writer has made," per the file's own comment), and applies
  `print-color-adjust: exact` to keep the writer's own highlight/text-colour marks instead of
  letting the browser strip backgrounds by default.
- `docs/studio/decisions/0143-the-script-leaves-as-pdf-and-word.md` — ADR 0143, Accepted,
  2026-08-27: `File > Export > PDF (.pdf)` builds this print sheet and calls `window.print()`;
  the browser's own print driver is the actual PDF mechanism (MDN's Printing guide, already
  the named precedent in `research/script-export-pdf-word.md`, reused not re-derived here).
- G4's own citable canon (Part 1, unchanged) named three things a print stylesheet should do:
  hide non-content chrome (done, the `display: none !important` rule), minimize color/ink use
  (the studio makes a DELIBERATE, reasoned exception here — `print-color-adjust: exact` keeps
  colour ON, because the writer's own highlight/text marks are content, not decoration, and the
  file's own comment states the reasoning explicitly), and zero `animation-duration`/
  `transition-duration` for print (no explicit zeroing rule exists, but none is needed: the
  print sheet itself defines no animations or transitions, and every element that DOES animate
  in the app is inside the hidden `body > *:not(.pr-sheet)` subtree, so nothing animated is
  ever in the print render tree to begin with).

**Verdict: DONE WELL** (revised from NOT DONE). The one canon point the studio's shipped sheet
diverges from on its face — color use — is a considered, reasoned, in-comment exception for a
content reason (preserving the writer's own marks), not an oversight; the other two canon
points are met exactly. **In scope:** confirmed cleanly — this is squarely a pre-production
hand-off artifact (the writer's script leaving as a document another person reads, marks up,
or reads aloud), consistent with ADR 0027's defer-at-the-hand-off-boundary rule, not a
post-production feature. **Cost to close:** none — already shipped and accepted.

### Summary table — the eight verdicts this pass produced

| # | Dimension | Verdict (this pass) | Was (before this pass) |
|---|---|---|---|
| B3 | Micro-interaction completeness | N/A (diagnostic, confirmed by running it) | Not audited |
| C2 | Optimistic UI | DONE WELL | Not audited |
| C3 | Debounce/throttle discipline | DONE WELL | Not audited |
| D3 | Scroll anchoring | DONE WELL (correct default, unused) | Not audited |
| E2 | Native text-editing feel | DONE WELL (correctly deferred to platform) | Not audited |
| G3 | Theme transition | DONE PARTIALLY ((a) NOT DONE, real flash; (b) DONE) | Not audited |
| G6 | RTL/bidi motion mirroring | N/A (no directional motion ships today) | Not audited |
| G4 | Print styles | DONE WELL (ADR 0143 shipped it same day) | NOT DONE (stale) |

No app code was touched to produce this section; no browser was opened (G3's first-paint flash
is confirmed by reading `index.html`/`main.tsx`/`PreferencesProvider.tsx` directly, not by
observing it render). The one real, newly-confirmed gap is G3(a) — everything else in this
pass either confirms a deliberate, reasoned studio choice or finds nothing to fix.

---

## Extended 2026-08-28 — native DESKTOP-app motion conventions (Fluent/WinUI, GTK, macOS
Reduce Motion's real scope, and native OS tooltip delays), beyond the web design systems
Part 1 already cites

_DISCOVERY pass, docs-only, no app code touched. Corpus checked first: everything above (B1,
B5, B6, F1) cites WEB design systems and WEB component libraries — Material 3, Apple's
general HIG Motion page, Radix UI, Sonner, WCAG. None of it is drawn from a native desktop
toolkit's OWN published spec. This section adds that half: what Windows' own WinUI/Fluent
motion system publishes as EXACT numbers, what GNOME/GTK's own HIG says, what macOS's "Reduce
Motion" setting is concretely SCOPED to (a citable answer to "what does reduced motion turn
off" that Part 1 stated as a media-query mechanism but never as OS behavior), and how native
OS tooltip delay compares to the web numbers the studio already adopted (F1 deep, above). Also
answers the brief's specific "do professional desktop tools animate switching views" question
— honestly, including where the source trail runs out._

### What Fluent/WinUI actually publishes as numbers (Microsoft, fetched 2026-08-28)

**[Microsoft Learn — Timing and easing (Windows apps)](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing)**,
last updated 2024-09-18, quoted directly. WinUI 3 ships three NAMED duration resources, used
throughout the platform's own controls:

| `ThemeResource` name | Value |
|---|---|
| `ControlFasterAnimationDuration` | **83ms** |
| `ControlFastAnimationDuration` | **167ms** |
| `ControlNormalAnimationDuration` | **250ms** |

And two named easing curves, given as exact `cubic-bezier` values, each with a stated PURPOSE
(not just a shape):

- **"Fast Out, Slow In"** — `cubic-bezier(0, 0, 0, 1)` — "Use for objects or UI entering the
  scene, either navigating or spawning." The doc's own description: "the object is met with
  extreme friction, which slows the object to rest... the velocity of the incoming object has
  the effect of feeling fast and responsive." This is Microsoft's DECELERATE curve.
- **"Slow Out, Fast In"** — `cubic-bezier(1, 0, 1, 1)` — "Use for UI or objects that are
  exiting the scene... objects become powered and gain momentum until they reach escape
  velocity." This is Microsoft's ACCELERATE curve.

**Verdict: CONFIRMED, exact numbers, a genuinely different source family from Material 3's**
(Material's four bands run `short1=50ms` up through `extra-long4`; Fluent's three bands are
83/167/250ms — same order of magnitude, not identical steps, both real). The **enter-vs-exit
curve split is the load-bearing shared idea** across every source this pass and Part 1 have
now checked — Material's own "emphasized" (content entering) vs "standard" (micro-interaction)
split, and Fluent's decelerate-in/accelerate-out pair, are the same instinct from two
unrelated vendors: an entering element should feel like it's ARRIVING (fast start, gentle
stop), an exiting one should feel like it's LEAVING (gentle start, fast finish). The studio's
own `--w-motion-easing: cubic-bezier(0.16, 0.84, 0.44, 1)` (single curve, `warraq.css:56`) is
closer in SHAPE to Fluent's decelerate curve (both end nearly flat) than to a symmetric
ease-in-out, but the studio does not yet split enter vs. exit into two named curves the way
either cited vendor does — flagged as a real, evidenced gap for whoever next touches
`--w-motion-*`, not a defect (nothing said the studio had to match this, but nothing in the
studio's own comments explains why it chose one curve over two either).

**Fluent 2's own newer page** ([fluent2.microsoft.design/motion](https://fluent2.microsoft.design/motion),
fetched 2026-08-28) restates the philosophy qualitatively — "keep durations short," "aim for
fast and smooth motion without making people wait," a stated WCAG-aligned "no motion" setting
requirement — but does NOT republish the WinUI numbers above; the numbers only live on the
older Windows-apps docs page. Recorded as a real gap in Microsoft's OWN current documentation,
not a search failure: the two Microsoft pages disagree in DEPTH, not in direction.

### GNOME/GTK's own Human Interface Guidelines (checked 2026-08-28)

**Verdict: CONFIRMED at the qualitative level, no numeric duration/easing table found.**
GNOME's HIG (`developer.gnome.org/hig/`) is written for GTK 4/Libadwaita and covers the same
territory as Apple/Microsoft's guides — icons, app identity, input handling — but this pass's
search did not surface a numeric timing table the way Fluent's does. What IS confirmed,
independently, from a dated trade report: **GTK added a first-class "reduced motion"
accessibility option specifically to match macOS and Windows already having one**
([Phoronix — "GTK Adds 'Reduced Motion' Accessibility Option To Follow macOS, Windows &
Others"](https://www.phoronix.com/news/GTK-Reduced-Motion)), toggled via the
`gtk-enable-animations` setting (exposed through GNOME Tweaks). This is the THIRD independent
desktop platform (after the web's `prefers-reduced-motion` and the OS-level settings below) to
treat "an app must be able to turn its own motion off" as a baseline platform contract, not an
app-by-app nicety — strengthening B5's own citation with a genuinely different kind of source
(a platform accessibility feature being ADDED specifically for parity, not a design-system
recommendation).

### What macOS "Reduce Motion" is actually SCOPED to (a concrete answer Part 1 didn't have)

Part 1 (B5) already cites WCAG 2.3.3 and the `prefers-reduced-motion` media query as the
MECHANISM. What was missing — and is now confirmed from Apple's own support documentation and
cross-checked reporting — is what the OS-level setting actually TURNS OFF on a real desktop:

- **[Apple Support — "Customise onscreen motion on Mac"](https://support.apple.com/guide/mac-help/stop-or-reduce-onscreen-motion-mchlc03f57a1/mac)**
  and independent reporting ([How-To Geek — "How To Reduce Desktop Animations on a Mac with
  Reduce Motion"](https://www.howtogeek.com/402725/how-to-reduce-desktop-animations-on-a-mac-with-reduce-motion/))
  agree on the concrete scope: **parallax effects, app-OPENING animations, Dock magnification,
  and WINDOW transitions.** Specifically named: switching between Spaces and entering Mission
  Control — normally a sliding-pane animation — instead shows an immediate **fade**, not a
  hard instant cut. **This is the single most directly relevant fact for the brief's "do
  professional desktop tools animate switching between views" question**: macOS's OWN answer,
  at the system level, is neither "always animate" nor "never animate" — it is "animate with a
  slide by default, and substitute a FADE (not a snap) under reduced motion," i.e. the
  preference degrades the motion's INTENSITY, not its EXISTENCE. This is the same idea the
  studio's own `--w-motion-*` tokens already implement for its own overlay/drawer/pulse
  timings (zeroed to `0ms` under the media query, `warraq.css:392-398`) — but zeroing to
  `0ms` is a HARDER cut than macOS's own system convention of fade-instead-of-slide.
  **Recorded as an honest, non-blocking observation, not a contradiction**: the studio's own
  reduced-motion mechanism is still correct per WCAG (an instant change is always
  reduced-motion-compliant; a substituted fade is a stronger but non-required choice some
  platforms happen to make) — this is additional context for anyone choosing HOW FAR to
  reduce a specific animation, not a defect in what already ships.
- **Also confirmed, a genuinely reassuring finding for anyone worried reduced motion strips
  affordances**: "disabling animations does not reduce visual feedback — macOS retains all
  state indicators: window title highlights, menu bar pulsing, and keyboard focus rings remain
  fully functional." Reduced motion removes the CHOREOGRAPHY, never the STATE information —
  the same principle the studio's own `prefers-reduced-motion` block already follows (it
  zeroes durations; it does not remove the state class that triggers a style change).

### Native OS tooltip delay — how it compares to what the studio already shipped (F1 deep,
above)

The F1 deep-grounding section above already settled the studio's OWN tooltip timing (NN/g's
0.3–0.5s band, Radix's 700ms/300ms numbers, landed on 400ms open / 300ms skip-window / 150ms
hide). This pass adds the NATIVE OS numbers as a comparison point, not a replacement:

- **Windows: 500ms**, confirmed from TWO independent, dated Microsoft sources: the native
  Win32 `CToolTipCtrl::SetDelayTime` documentation states plainly "the default delay time is
  500 milliseconds" ([Microsoft Learn — `CToolTipCtrl::SetDelayTime`](https://learn.microsoft.com/en-us/previous-versions/visualstudio/visual-studio-2008/2e60zs4d(v=vs.90)),
  archived but a first-party API reference, not a blog); and .NET WinForms' own `ToolTip`
  component ships the same convention as a named, documented property (`AutomaticDelay`
  defaulting to 500ms, with `InitialDelay`/`AutoPopDelay`/`ReshowDelay` derived from it by
  documented multipliers) per Microsoft's own WinForms ToolTip docs. **This is inside NN/g's
  own 0.3–0.5s band** (at the fast edge) — a real, first-party confirmation that the
  studio's chosen 400ms sits between the two real precedents it already cites (NN/g's
  qualitative research and Radix's 700ms default) rather than picking an arbitrary number.
- **macOS: reported as ~1000ms (1 second)** by multiple independent but SECONDARY sources
  (an Apple Community discussion thread and a long-standing Macworld utility article about
  changing it) — **lower confidence than the Windows figure**: no first-party Apple API
  documentation was found stating this number directly (unlike Windows' own
  `CToolTipCtrl` reference), only third-party/community reports converging on the same
  figure. Recorded honestly as PRACTITIONER-CONSENSUS, not CITABLE-FIRST-PARTY, the same
  confidence distinction Part 1 already uses elsewhere in this file.
- **Reading the two together**: native OS tooltip delays (500ms Windows, ~1000ms macOS) both
  sit at or above the SLOW end of NN/g's usability-research band (300–500ms) and Radix's own
  shipped default (700ms) sits between them — no source anywhere in this pass or Part 1 uses
  a number under 300ms for a HOVER-triggered tooltip. This corroborates F1's own choice from
  the opposite direction: **400ms was already a defensible middle point BEFORE this pass**,
  now bracketed by real OS-level precedent on both sides rather than only web-library
  precedent.

### Does a professional native desktop CREATIVE tool actually animate a workspace/panel
switch? — the honest answer, including where the trail runs out

This is the brief's most direct "desktop apps specifically" question, and it deserves the
same honesty the rest of this corpus applies: **the search for a first-party, dated source
naming Adobe Premiere Pro's, Photoshop's, Final Cut Pro's, Xcode's, or VS Code's own stated
design decision on this did NOT surface one.** Adobe's own Premiere help pages
([helpx.adobe.com — "Change, create, and reset workspaces in Premiere"](https://helpx.adobe.com/premiere/desktop/get-started/tour-the-workspace/change-create-reset-workspaces.html))
document HOW to switch/save workspaces but say nothing about whether the switch animates.
Apple's Final Cut Pro support pages document VIDEO transitions (a content feature, a different
thing entirely) but nothing about the app's OWN chrome switching panels. **This is a genuine,
checked negative result, not a shortcut past the research** — recorded so a future pass does
not re-spend a search cycle on the same dead end.

What DOES exist, and answers the SAME underlying question from the accessibility/restraint
angle rather than a direct "yes/no, do they animate" statement:

- **Apple's HIG Motion page states the general principle directly** (already partially
  quoted in Part 1's B2, extended here): "avoid using animations for interactions that occur
  frequently, as repetitive animations that occur often can lead to the perception that
  efficiency is being compromised for the sake of animation." A workspace/panel switch in a
  professional tool is, by construction, exactly the kind of HIGH-FREQUENCY interaction this
  sentence describes (an editor switches panels dozens of times an hour) — which is
  citable, indirect evidence for why real creative tools tend NOT to animate this particular
  transition, even though no vendor states it as a rule about panel-switching specifically.
- **The one CONFIRMED, first-party, desktop-native example of a real view switch that DOES
  animate is macOS's own Spaces/Mission Control transition** (previous section) — but that is
  a system-level, INFREQUENT (once per context-switch, not once per click) transition between
  whole virtual desktops, not an in-app panel/tab switch happening many times a minute. The
  frequency distinction is likely the resolving variable: infrequent, spatially-meaningful
  transitions (Spaces, opening an app, a modal appearing) earn motion; frequent,
  utilitarian ones (switching a tab you'll switch again in ten seconds) do not — consistent
  with, though not identical to, the studio's own already-audited B6 finding (zero
  `startViewTransition` usage anywhere in the app today).
- **What one general web-UX source claims should be treated with real skepticism for THIS
  question**: a search on generic "tab switch animation" UX advice returned web-dev-blog
  consensus recommending 200–300ms slide/fade transitions for web TABS — but every example
  found (a Figma prototype-panel effect, generic component-library demos) is drawn from WEB
  UI patterns, not from a professional native desktop tool's OWN documented behavior, and
  general tab-switching (a browser-style content tab) is a different interaction from a
  CREATIVE TOOL's workspace/panel layout switch. **This pass explicitly declines to launder
  that generic web advice into a "this is what desktop apps do" claim** — flagged so a later
  pass does not cite it as if it were the same thing.

**Verdict for the brief's own question: MIXED, honestly under-sourced on the desktop-native
side specifically, with the strongest real signal being Apple's own frequency-based
restraint principle (already in Part 1) rather than any per-app documented behavior.** The
studio's own B2 (restraint as a stated position) and B6 (no view transitions shipped) already
land on the same side this new evidence points to — this pass corroborates the existing
stance from a new angle rather than overturning it.

### Found along the way, kept

- **The enter/exit curve split (Fluent's decelerate-in / accelerate-out pair, Material's
  emphasized/standard pair) is a genuinely convergent, cross-vendor idea this corpus had not
  named as a PATTERN before** — both Part 1 (Material) and this section (Fluent) state it
  independently; worth surfacing explicitly as "two curves, not one" the next time
  `--w-motion-easing` is revisited, distinct from the reduced-motion question this pass was
  actually sent to check.
- **GTK's reduced-motion feature being added specifically "to follow macOS, Windows &
  others"** (the Phoronix headline, quoted above) is itself evidence that a working
  `prefers-reduced-motion`-equivalent is now considered a baseline desktop-platform
  expectation across all three major desktop ecosystems, not a web-only or accessibility-
  niche concern — strengthens the "this is not optional polish" framing B5 already uses.
- **Windows' AutomaticDelay-derived multiplier family (`InitialDelay`/`AutoPopDelay`/
  `ReshowDelay` as named ratios of `AutomaticDelay`)** is a real, first-party example of a
  SINGLE base number generating a whole small family of related timings by formula rather
  than four independently-chosen constants — the same "small closed set, not ad hoc numbers"
  instinct B1 already cites from Material/Kowalski, now with a native-desktop precedent for
  doing it by DERIVATION specifically (multiply a base) rather than by naming four values
  separately the way the studio's own `--w-motion-*` family does today.

Checked 2026-08-28. No app code touched; no browser opened.
