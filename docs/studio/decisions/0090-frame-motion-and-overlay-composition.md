# ADR 0090 — Preview frame motion, and overlay composition

- Status: accepted
- Date: 2026-08-23
- Grounding: `reference/preview-frame-motion-and-overlay-composition-assessment-2026-08-23.md`
  (a DISCOVERY + ASSESSMENT pass, written the same day ADR 0085's addendum shipped the
  storyboard illustrations these problems are reported against). Built exactly to that
  assessment; no improvisation beyond it.
- Relates: ADR 0025 (Deliverables — static template frames), ADR 0046 (one pattern, one
  implementation; the elevated-surface reuse and the precedent census), ADR 0085 + its
  addendum (the seven footage-type illustrations and the serious/premium register this
  ADR's motion stays inside).

## Context

The owner reported three problems with the Preview lens's mock frame
(`apps/studio/src/pages/editor/PreviewLens.tsx`, `preview.css`, `icons.tsx`):

1. `footage.animation` and `footage.graphic` (the two storyboard illustrations ADR 0085
   drew) do not read as motion content — they are frozen pictures of a motion STUDY and a
   title-card composition, and a frozen picture cannot say "this moves."
2. Quote-card and on-screen-text overlays sit "ugly" over the frame.

The assessment traced (2) to three separate, code-confirmed causes, not one: the quote
card's text column (`.dl-frame__card-text`) has no backing surface at all; the lower-third
card (`.dl-frame__lower`) has an opaque background but no elevation (no border/shadow); and
the frame's own corner label and the lower-third both anchor bottom-left and can overlap.

## Decision

### A + B — the two motion frames

**`footage.animation`**: the drawing (the dashed arc, the three faded onion-skin trail
circles) stays exactly as ADR 0085 shipped it. Only the fourth, solid circle — already
sitting at the arc's own midpoint — gains a class (`pv-anim-dot`) and travels the SAME arc
continuously via **CSS Motion Path** (`offset-path: path('M40 86 Q96 24 152 86')`,
`offset-distance` animated 0% → 100%), **3.5s each direction (≈7s full cycle), ease-in-out,
alternate**. This completes the onion-skin technique the drawing already depicts into real
motion — the trail becomes "where the dot has been." No new artwork; `offset-distance`
rests at 50% (the arc's own midpoint), which is exactly the dot's original static position,
so the reduced-motion freeze needs no separate art.

**`footage.graphic`**: the headline rule (`<path d="M108 68 H162">`, now `.pv-graphic-bar`)
performs the real motion-graphics **"build"** convention — draw-in (`scaleX` 0→1 from its
own left edge, ease-out, ~1.4s), hold (~1.8s), fade (~0.6s), then redraws — a **3.8s loop**.
The shape cluster (circle + triangle, now wrapped `<g className="pv-graphic-shapes">`)
breathes independently — opacity 0.9↔1, scale 0.985↔1, **4s ease-in-out, infinite,
alternate** — deliberately out of sync with the bar: staggered timing between elements is
itself the professional tell (synchronized motion reads as mechanical; offset timing reads
as considered).

**No bounce, no elastic, no spring, no playful motion anywhere** — only `opacity` and
`transform: scale`/`offset-distance`, all `ease-in-out` or `ease-out`, all slow (≥1.4s per
movement). This is the same serious/premium register ADR 0085's addendum recorded as a
durable studio principle for a broad, non-US / MENA professional audience.

**The exception is bounded and named explicitly**: only `FootageAnimationIcon` and
`FootageGraphicIcon` gain motion. `FootageTalkingHeadIcon`, `FootageScreenRecordingIcon`,
`FootageStillIcon`, `FootageTextOnScreenIcon` and the shared `FootageIcon` stay exactly as
static as ADR 0085 shipped them — they depict static facts (who's on camera, what's on the
monitor, a photo, a title card, provenance), and the trade's own convention (Boords:
animate only camera MOVES, draw shot SIZES statically — already load-bearing in ADR 0085)
argues for animating exactly these two and no others. This is a narrow, evidenced exception
to ADR 0025's static-template-frame rule, not a reopening of it.

**Precedent for signalling "this is motion content" through motion itself**: asset
marketplaces for exactly this content kind (Envato Elements, Storyblocks, iStock, Pexels)
animate a stock-footage/motion-graphics-template thumbnail specifically to distinguish it
from static content; LottieFiles' marketplace autoplays animation-file cards by default,
unprompted, because a static frame does not represent a Lottie at all. The
animation-vs-motion-graphics split itself (character/narrative motion vs.
abstract/informational graphic motion — GeeksforGeeks, RMCAD, 99designs, Escape Studios,
Fireart, CK&CO, all checked 2026-08-23) confirms the studio's existing pair of drawings
already sits on the correct side of that line for each type; they only needed to move.
Sources: [MDN — CSS motion path](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_motion_path);
[RebusFarm — Onion Skinning](https://rebusfarm.net/blog/onion-skinning-in-animation-what-it-is-how-it-works-and-why-animators-use-it);
[Wikipedia — Onion skinning](https://en.wikipedia.org/wiki/Onion_skinning);
[Envato Elements — stock footage](https://elements.envato.com/stock-video/stock-footage);
[LottieFiles — Looping preview controls](https://help.lottiefiles.com/hc/en-us/articles/7912118423961-Looping);
[GeeksforGeeks — Motion Graphics vs Animation](https://www.geeksforgeeks.org/computer-graphics/difference-between-motion-graphics-and-animation/);
[99designs — Motion graphics vs animation](https://99designs.com/blog/video-animation/motion-graphics-vs-animation/);
[RMCAD — Animation vs Motion Graphics vs Graphic Design](https://www.rmcad.edu/blog/whats-the-difference-between-animation-vs-motion-graphics-vs-graphic-design/).

### C — overlay composition

Three fixes, each cut at the seam the assessment named, scoped to the Preview instance only
(the same technique the file's own quote line-clamp rule already uses, so the standalone
Deliverables `LowerThirdFrame`/`QuoteCardFrame` are untouched):

1. **Reuse the studio's own already-shipped elevated-surface recipe** —
   `.pv-settings__menu`'s `border: 1px solid var(--w-line-hairline); border-radius:
   var(--w-radius-card); box-shadow: var(--w-shadow-popover)` — rather than inventing a new
   one (ADR 0046). `.pv-overlay--lower .dl-frame__lower` gains the border+shadow it was
   missing (its background was already correct). `.pv-overlay--quote .dl-frame__card-text`
   gains the full recipe plus padding and `--w-surface-card` — it had NO backing at all
   before, unlike its sibling `.dl-frame__slot`, which already had one.
2. **Recede the frame illustration to a neutral scrim ONLY while a quote card is active.**
   `PreviewLens.tsx` already computes `activeQuotes`/`visible['quote-card']`; `FrameSlot`
   now takes a `receded` boolean and applies `.pv-frame--receded` (art opacity 0.16, label
   opacity 0.5). **Lower thirds never recede** — the trade draws these as two different
   objects (`research/on-screen-text-and-quote-graphics.md`): a lower third sits IN the
   title-safe band OVER the live shot; a quote card that needs more room becomes NBCU's own
   "fullscreen," which by definition has no footage behind it. The recede behaviour follows
   that real distinction, not an invented rule.
3. **Move `.pv-frame__label` from bottom-left to the empty top-right corner.** `.pv-camera`
   already owns top-left, the lower-third owns bottom-left, captions own bottom-centre,
   quote cards own the centre — top-right was the one zone nothing else used. This is a
   permanent layout fix, not a conditional one: the label and the lower-third can never
   collide again regardless of which layers are toggled on.

What does **not** change: SMPTE's ~5% title-safe inset on `.pv-overlay` (already correct,
per `research/video-player-and-preview-patterns.md`, second pass); the lower-third's own
position; the standalone Deliverables frames (untouched by construction of the scoping
technique); the caption box (not implicated by the owner's report).

## Consequences

- **Reduced motion**: `@media (prefers-reduced-motion: reduce) { .pv-anim-dot,
  .pv-graphic-bar, .pv-graphic-shapes { animation: none; } }`, following the studio's own
  established convention (`pulse.ts`, `clips.css:203`, `coverage.css:106`) of HOLDING the
  resting state rather than removing it. Verified directly: with `animation: none` forced,
  the dot's `offset-distance` reads exactly `50%` (its original static position, `cx=96
  cy=54`) and the bar/shapes both read `transform: none; opacity: 1` (their original
  static art) — so "off" is not a degraded state, it is the exact ADR-0085 artwork that
  already shipped and was already browser-verified.
- **Browser-verified in this worktree's own dev server** (a fresh project, a Talking-head
  section with the Frame pinned to Animation and to Graphic/motion graphic in turn, and a
  lower third + quote card added via `Insert ▸ Add on-screen text` / `Add quote card`):
  the leading dot visibly travels the arc (`offset-distance` observed moving between calls,
  e.g. 50.8% → 0.16%, confirming the animation runs on the compositor clock, not `rAF`);
  the graphic bar's `transform`/`opacity` and the shape cluster's `transform`/`opacity`
  were both observed mid-cycle, out of sync with each other; the lower third and the quote
  card's text column both read `background: var(--w-surface-card)`, `border: 1px solid
  var(--w-line-hairline)`, `box-shadow: var(--w-shadow-popover)` once rendered; scrubbing
  the whole timeline confirmed `.pv-frame--receded` is present ONLY during the quote
  card's active window and never during the lower-third's; the frame label renders
  top-right in both cases.
- **Display-only.** No exporter, packet builder, or hand-off file is touched.
  `PUBLISH_BUILDER_REVISION` is not a symbol in this codebase (already grep-confirmed by
  ADR 0085; unchanged here) — nothing to bump.
- **No `FR-U###` row moves** — a look-and-feel/motion fix to an already-shipped lens, the
  same class of change as ADR 0085's addendum.
- **Guard tables**: `vocabulary.test.ts` unchanged (no new reserved word — every new class
  name is CSS/SVG plumbing, not writer-facing prose); `patterns.test.ts` unchanged
  (`elements: ['svg']` still holds — the only markup change inside an `<svg>` is a
  `className` on existing `<circle>`/`<path>` elements and one wrapping `<g>`, still all
  inside `icons.tsx`); `precedents.test.ts`'s `PreviewLens.tsx` row stays in the census,
  its `Precedent:` line now also citing `ADR 0090` (kept short to stay inside the guard's
  4KB head-comment window); `standingProse.test.ts`'s one `PreviewLens.tsx` row
  (`.pv-estimate`) had its line number corrected after the doc-comment and `FrameSlot`
  edits shifted it — text and reason unchanged.
