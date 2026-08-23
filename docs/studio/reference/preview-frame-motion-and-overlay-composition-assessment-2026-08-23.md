# Preview lens — frame motion and overlay-composition assessment

_Checked 2026-08-23. A DISCOVERY + ASSESSMENT pass on three owner-reported problems with the
Preview lens's mock frame (`apps/studio/src/pages/editor/PreviewLens.tsx`, `preview.css`,
`icons.tsx`), written the same day ADR 0085's addendum shipped the storyboard-style
illustrations these problems are reported against. This is a spec for the NEXT session to
build from — no code was changed to produce it._

## Summary (read this first)

- **A — `footage.animation` does not read as animation.** Recommend: **animate it.** A single
  filled dot travels along the frame's own dashed motion-path curve, continuously, slow and
  eased — completing the onion-skin trail the drawing already shows into real motion. Grounded
  in the CSS Motion Path spec (the real, purpose-built mechanism for exactly this) and onion
  skinning (the real animation-industry technique the drawing already depicts).
- **B — `footage.graphic` (motion graphic) shows no motion.** Recommend: **animate it too.**
  The headline bar performs a slow draw-in, holds, fades, redraws — the real motion-graphics
  "build" convention (After Effects keyframing scale/opacity/position on graphic elements,
  not characters) — with the shape cluster breathing gently out of sync with the bar so the
  composition doesn't move in lockstep.
- **Both motions are a bounded, owner-approved exception to ADR 0025's static-template-frame
  rule** — and the exception is not arbitrary: the studio's OWN corpus already establishes
  "static facts get static depiction, motion facts get motion depiction" (Boords animates only
  camera moves, never shot types). Animation and motion graphic are the two footage types whose
  entire nature IS motion; every other frame (talking-head, screen-recording, still,
  text-on-screen, the shared provenance `FootageIcon`) stays fully static.
- **C — overlays sit ugly on the frame.** Three distinct, code-confirmed root causes, not one:
  (1) the quote card's text portion has **no backing surface at all** — it floats directly on
  the illustration's linework; (2) the lower-third's card has a flat background but **no
  elevation** (no border/shadow), so it reads as pasted flat onto the drawing rather than
  layered above it; (3) the frame's own corner label and the lower-third overlay **both anchor
  bottom-left** and can physically overlap. Recommend: give overlay content the studio's own
  already-shipped elevated-surface treatment (reused from `.pv-settings__menu`, not invented);
  recede the busy illustration to a neutral backdrop when a quote card is active (matching the
  real broadcast "fullscreen" object, which by definition has no footage behind it); move the
  frame's corner label to the one empty corner (top-right).
- **Display-only throughout.** No exporter, packet builder, or hand-off file is touched.
  `PUBLISH_BUILDER_REVISION` is not involved — confirmed not a symbol in this codebase
  (ADR 0085 already grep-confirmed this; nothing here changes that).

---

## A + B — depicting animation and motion graphics

### Current state (read directly from the shipped code)

`icons.tsx`'s `FootageAnimationIcon` (lines ~490–507) draws a **static** motion STUDY: a
dashed arc path, four faded circles at fixed opacities (0.2 → 0.85) tracing the arc, and one
filled circle at the peak. It is an onion-skin diagram — a real animation-industry technique
(see below) — but frozen. Nothing moves. This is why the owner cannot tell it is animation: the
picture of "motion recorded over time" reads as an abstract chart, not as movement, because nothing
on screen actually moves.

`FootageGraphicIcon` (lines ~476–488) draws a static title-card composition: two small
corner marks, a circle, a triangle (outlined + faint fill), a rectangular "headline" block, and
a rule beneath it. It is a plausible motion-graphics **still frame** (a title card is exactly
what a motion-graphics package looks like paused), but a still frame of a moving-content genre
reads as generic graphic design, not as "this moves" — which is the owner's exact complaint.

### Corpus grounding: is there a standard icon language for these? No — already settled

`research/shot-type-depiction-and-prompter-font-size.md` (checked 2026-08-23, already the basis
for ADR 0085) is unambiguous: **no standard icon set exists for footage/shot type** anywhere in
the trade. The trade's answer for "animation" and "motion graphic" specifically is a small
MEDIUM icon at best (Noun Project ships pictograms for "motion graphics"/"animation" as
concepts) or, more often, a text label. So there is no glyph to adopt instead of what ADR 0085
already drew — the redraw already did the maximally-grounded static thing. The gap the owner is
reporting is not "wrong icon," it is "a static picture cannot say 'this moves.'"

The same corpus entry also states the rule that decides whether motion is the right answer:
**Boords (the trade's own storyboard-guide precedent) animates ONLY the six camera MOVES
(pan/tilt/zoom) and draws all ten static shot SIZES as static diagrams** — "the trade animates
only what is inherently temporal and depicts static facts statically." This is not a rule
invented for this assessment; it is already load-bearing in ADR 0085 ("Static-vs-animated —
the convention supports the studio's static-frame law"). Applied honestly to the studio's own
list: **talking-head, screen-recording, still, text-on-screen, and the four provenance types
are static facts** (who's on camera, what's on the monitor, a photo, a title card, where a clip
came from — none of these is a motion) and stay static, exactly as ADR 0085 shipped them.
**Animation and motion graphic are the two entries on the list that are not static facts — the
content itself is defined by moving.** The trade's own static-for-static/motion-for-motion rule,
read correctly, argues FOR animating exactly these two and no others. This is the same
conclusion the owner reached by feel ("it's ok even if there's something moving... no issue")
reached independently from the trade convention, not a case of the owner's preference overriding
research — worth stating because CLAUDE.md's de-personalization rule asks that distinction to be
checked explicitly.

### New research: real precedent for signaling "this is motion content" via motion itself

Two lines of evidence, both checked 2026-08-23:

1. **Asset libraries and marketplaces for exactly these content kinds use a small looping
   preview, specifically to distinguish moving content from static content**, at the browse/card
   level. Envato Elements, Storyblocks, iStock and Pexels all animate a stock-footage or
   motion-graphics-template thumbnail on hover/in-grid while a still-photo thumbnail stays a
   single frame — "platforms can use either a static thumbnail... or an animated thumbnail...
   [to] provide users with a dynamic preview of video content." LottieFiles' marketplace goes
   further: **animation cards autoplay their loop by default**, unprompted — no hover needed —
   because for a Lottie (an animation file), a static frame does not represent the product; only
   the loop does. This is the single closest precedent to the studio's own situation: a card that
   exists to represent MOTION content is, in the trade, itself shown in motion.
   ([Envato Elements — stock footage](https://elements.envato.com/stock-video/stock-footage);
   [LottieFiles — Looping preview controls](https://help.lottiefiles.com/hc/en-us/articles/7912118423961-Looping);
   [Adobe Bridge — preview dynamic media files](https://helpx.adobe.com/bridge/desktop/organize-and-find-files/organize-files-and-folders/preview-dynamic-media-files.html))
2. **The animation-vs-motion-graphics distinction is a well-documented, consistent split in the
   trade, on one axis: character/narrative motion vs. abstract/informational graphic motion.**
   Multiple independent sources (GeeksforGeeks, RMCAD, 99designs, Escape Studios, Fireart, CK&CO,
   all checked 2026-08-23) converge on the same line: *"Motion graphics is a STYLE of animation...
   more abstract objects, text, and other graphic design elements set to motion... Narrative
   animation is story-based; motion graphics are information-based... You're more likely to see
   statistical data brought to life with motion graphics, whereas animation centres on bringing
   characters to life."* This is directly useful: it confirms the studio's EXISTING pair of
   drawings already sits on the correct side of the line for each type — `FootageAnimationIcon`'s
   abstract dot-in-motion (no character, a motion STUDY) and `FootageGraphicIcon`'s
   shapes-and-headline composition (no character, an information/branding layout) are each
   already the right kind of subject; they just need to actually move to read as their kind of
   motion.
   ([GeeksforGeeks — Motion Graphics vs Animation](https://www.geeksforgeeks.org/computer-graphics/difference-between-motion-graphics-and-animation/);
   [99designs — Motion graphics vs animation](https://99designs.com/blog/video-animation/motion-graphics-vs-animation/);
   [RMCAD — Animation vs Motion Graphics vs Graphic Design](https://www.rmcad.edu/blog/whats-the-difference-between-animation-vs-motion-graphics-vs-graphic-design/))

### Recommendation A — `footage.animation`: animate the existing motion study

**Verdict: animate.** Keep the drawing exactly as ADR 0085 shipped it (the dashed arc, the four
fixed trail circles at their current opacities) and add ONE moving element: the filled circle
at the arc's peak becomes the one that actually TRAVELS along the arc, continuously, using the
**CSS Motion Path** module — `offset-path` set to the arc's own path data, `offset-distance`
animated 0% → 100%. This is the real, purpose-built mechanism for "move an element along an
arbitrary path," not an invented technique.
([MDN — CSS motion path](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_motion_path), checked 2026-08-23)

**Why this specific motion, and why it is honest to the drawing already there**: onion skinning
— translucent, faded copies of adjacent frames laid behind the current one — is the real,
specifically-named animation technique the existing drawing already depicts (the fixed
circles at rising opacity ARE an onion-skin stack).
([RebusFarm — Onion Skinning in Animation](https://rebusfarm.net/blog/onion-skinning-in-animation-what-it-is-how-it-works-and-why-animators-use-it);
[Wikipedia — Onion skinning](https://en.wikipedia.org/wiki/Onion_skinning), checked 2026-08-23)
Animating only the LEADING dot, with the trail staying where it already is, is literally
completing that technique into motion rather than replacing it — the trail becomes "where the
dot has been," which is exactly what onion skinning shows in a real animation tool.

**Exact motion**: `offset-distance` animates from 0% to 100% and back (`alternate`), ease-in-out,
**~3.5s each direction (≈7s full cycle)** — slow enough to read as considered, professional
motion, not a twitch or a bounce. No elastic/spring/bounce easing (owner directive, serious
register). The four trail circles and the dashed path stay static; only the one dot moves.

### Recommendation B — `footage.graphic`: animate the composition assembling

**Verdict: animate.** This is the real motion-graphics convention, not an invented effect:
motion-graphics work is built by keyframing scale/opacity/position of graphic elements (bars,
shapes, text blocks) in tools like After Effects — a "build" is the standard unit of a
motion-graphics piece.
([After Effects/kinetic-typography sources, search-aggregated, checked 2026-08-23])

**Exact motion**: the headline bar (`<path d="M108 68 H162">`, currently a static rule) performs
a slow **draw-in** — `scaleX` from 0 to 1, transform-origin at its left/leading edge, **ease-out,
~1.4s** — holds fully drawn for **~1.8s**, fades to 0 opacity over **~0.6s**, then redraws.
Total loop **≈3.8s**. The shape cluster (the circle and the triangle-with-fill) gets a very
small, slower, independent **breathe**: opacity 0.9 ↔ 1 and scale 0.985 ↔ 1, **~4s ease-in-out,
infinite, alternate**, deliberately NOT synced to the bar's timing — staggered, out-of-lockstep
timing between elements is itself the professional tell (synchronized motion reads as
mechanical/cheap; offset timing reads as considered/premium — this is a design judgment applied
to the two already-grounded motion facts above, not a separately-sourced claim).

**No bounce, no elastic, no bright flash, no bright colour change** — only `opacity` and
`transform: scale`/`offset-distance`, all `ease-in-out` or `ease-out`, all slow (≥1.4s per
movement). This satisfies the owner's serious/premium register directly: nothing overshoots,
nothing snaps, nothing plays faster than a calm breath.

### Bounding the exception (ADR 0025)

State this explicitly in the build's ADR: **only `FootageAnimationIcon` and `FootageGraphicIcon`
gain motion.** `FootageTalkingHeadIcon`, `FootageScreenRecordingIcon`, `FootageStillIcon`,
`FootageTextOnScreenIcon`, and the shared `FootageIcon` (the four provenance types) stay exactly
as static as ADR 0085 shipped them — because they depict static facts, per the corpus's own
static/motion rule. This is a narrow, evidenced exception to "visuals are static template
frames," not a reopening of the rule.

### Accessibility guard — reuse, don't invent

The studio already has a `prefers-reduced-motion` convention, used in three places
(`clips.css:203`, `coverage.css:106`, `packages/ui/src/tokens/warraq.css:325` — the last zeroes
out `--w-motion-overlay`/`--w-motion-drawer`/`--w-motion-pulse`) and a JS helper
(`pulse.ts`'s `prefersReducedMotion()`), with a stated principle: *"under reduced motion, the
colour is simply HELD"* rather than removed. Apply the same principle here: under
`@media (prefers-reduced-motion: reduce)`, set `animation: none` on both loops. Because each
loop's 0%/rest state already equals the exact static drawing ADR 0085 shipped, "off" is not a
degraded state — it is the fully-designed static frame that already existed and was already
browser-verified. No new resting artwork is needed.

---

## C — overlay/frame composition

### Diagnosis (read directly from the shipped code, not guessed)

Three separate, concrete problems, not one:

1. **The quote card's text has NO backing surface at all.** `QuoteCardContent`
   (`ScreenNotesView.tsx:466–498`) renders `.dl-frame__card` → `.dl-frame__slot` (the photo
   placeholder, which DOES carry `background-color: var(--w-surface-card)` and a dashed border,
   `deliverables.css:646–660`) beside `.dl-frame__card-text` (the quote/speaker/source column,
   `deliverables.css:661–666`) — which has **no background, no border, nothing**. In the
   standalone Deliverables view this is invisible because the stage behind it is a plain flat
   `--w-surface-sunken` (`.dl-frame__stage`, `deliverables.css:607–616`). In the Preview lens,
   that same unbacked text sits directly on top of the storyboard illustration's line art
   (`.pv-overlay--quote`, `preview.css:226–232`) — text with zero backing over a busy line
   drawing is the single strongest source of "ugly."
2. **The lower-third card has a background but no elevation.** `LowerThirdContent`
   (`ScreenNotesView.tsx:429–440`) renders `.dl-frame__lower`, which DOES have
   `background-color: var(--w-surface-card)` (`deliverables.css:617–626`) — an opaque backing,
   so text legibility itself is fine — but no border and no shadow. Where the card's straight
   rectangular edge crosses the illustration's line art underneath, the line is simply cut off
   with nothing to soften the seam: the card reads as pasted flat onto the drawing, not layered
   above it as a separate graphic plane.
3. **The frame's own corner label and the lower-third both anchor bottom-left, and can
   physically overlap.** `.pv-frame__label` sits at `inset-block-end: 0; inset-inline-start: 0`
   — flush to the frame's bottom-left corner (`preview.css:156–166`). `.pv-overlay--lower` sits
   at `inset-block-end: 6%; inset-inline-start: 5%` — the SAME corner region
   (`preview.css:218–223`). When a lower-third is active, its box and the frame's own footage-type
   tag compete for the same few square centimetres. This is confirmed by reading the two rules
   side by side, not inferred from a screenshot.

### Research grounding

- **SMPTE title-safe/action-safe is already in the corpus and already partly applied.**
  `research/video-player-and-preview-patterns.md` (second pass, checked 2026-08-22) cites
  SMPTE's current HDTV figures — **Title Safe 90%, Action Safe 93%** of the frame — and states
  the studio's own `.pv-overlay` rule already keeps a ~5% margin inset. This part is correct as
  shipped; the fix below does not change positioning, only backing/elevation and the one
  corner-label collision.
- **A lower third and a quote card ("fullscreen") are different objects in the trade, and the
  difference matters for how the frame behaves under each.** `on-screen-text-and-quote-graphics.md`
  (checked 2026-08-20, extended 2026-08-22) confirms a lower third sits IN the title-safe band
  OVER the live shot — it identifies who is speaking while the shot continues — while a quote
  graphic that needs more room becomes NBCU's own **"fullscreen"**: it occupies the WHOLE frame,
  by definition with no busy footage competing behind it. This is the direct, sourced
  justification for treating the two differently: a lower third should stay composited over the
  (still legible) frame; a quote card should behave like its real-world "fullscreen" self and
  make the busy backdrop recede.
- **Text-over-image legibility is solved in the trade with an opaque or near-opaque backing, not
  a translucent tint alone** — "generally, try not to go darker than 65–75% opacity... if an
  overlay is opaque enough, you can have just about any image underneath and the text will still
  be totally legible" (checked 2026-08-23, general design-practice search-aggregation). Classic
  broadcast lower-third design converges on the same answer from the broadcast side: "white text
  on a dark semi-transparent bar." This corroborates, rather than changes, what the studio's own
  `.dl-frame__lower` background already does (opaque card colour) — the missing piece is
  elevation (border + shadow), not opacity.
- **The studio already has its own elevated-surface recipe — reuse it, don't invent a new
  one.** `.pv-settings__menu` (`preview.css:325–340`) already establishes exactly this pattern
  for "a surface floating above other content": `background-color: var(--w-surface-sunken);
  border: 1px solid var(--w-line-hairline); border-radius: var(--w-radius-card); box-shadow:
  var(--w-shadow-popover);`. This is the seam to reuse for both overlay fixes below — the
  "one pattern, one implementation" rule (ADR 0046) argues directly for reusing this recipe
  rather than composing a new shadow/border treatment.
- **The file already has the exact scoping technique needed, one rule above where the new rules
  go.** `preview.css:234–241`'s existing comment: *"The free-typed quote is the one field with
  no inherent length limit — clamp it INSIDE the preview overlay only, so the standalone
  Deliverables card (same class) is untouched."* The new backing/elevation rules use the
  identical technique — `.pv-overlay--lower .dl-frame__lower` / `.pv-overlay--quote
  .dl-frame__card-text` — so the shared `ScreenNotesView` components gain nothing extra when
  rendered standalone in Deliverables, and only the Preview-composited instance changes.

### Recommendation — exact seams

**1. Give both overlay contents the studio's own elevated-surface treatment, scoped to Preview
only** (`preview.css`, immediately beside the existing quote line-clamp rule at line ~234):

```css
.pv-overlay--lower .dl-frame__lower {
  border: 1px solid var(--w-line-hairline);
  box-shadow: var(--w-shadow-popover);
}

.pv-overlay--quote .dl-frame__card-text {
  padding: var(--w-space-2) var(--w-space-3);
  background-color: var(--w-surface-card);
  border: 1px solid var(--w-line-hairline);
  border-radius: var(--w-radius-card);
  box-shadow: var(--w-shadow-popover);
}
```

`.dl-frame__lower` keeps its existing `background-color`/`border-radius` from
`deliverables.css` (untouched); this only adds the missing elevation. `.dl-frame__card-text`
gains a real backing surface for the first time, matching its sibling `.dl-frame__slot`, which
already has one.

**2. Recede the frame illustration to a neutral backdrop only when a quote card ("fullscreen")
is active** — never for a lower third, per the object-model distinction above. `PreviewLens.tsx`
already computes `activeQuotes` and `visible['quote-card']` (lines 233, 269, 427); thread a
derived boolean onto `FrameSlot`'s wrapper:

```tsx
// PreviewLens.tsx — FrameSlot's caller
<div
  className={`pv-frame${activeQuotes.length > 0 && visible['quote-card'] ? ' pv-frame--receded' : ''}`}
  aria-hidden="true"
>
```

```css
/* preview.css */
.pv-frame--receded .pv-frame__art {
  opacity: 0.16;
  transition: opacity var(--w-motion-overlay) var(--w-motion-easing);
}
.pv-frame--receded .pv-frame__label {
  opacity: 0.5;
}
```

This is display-only and reuses state the component already derives — no new data, no new
mechanism. (`FrameSlot` currently takes only `footageTypeId`/`label`; either lift the wrapper
`className` logic into the caller as shown, or add a `receded?: boolean` prop — either is a
small, mechanical change.)

**3. Move the frame's corner label to the one empty corner.** Checked all four overlay zones
before picking one: `.pv-camera` already owns top-left (`preview.css:177–189`, ADR 0074); the
lower-third owns bottom-left; the caption box owns bottom-center; quote cards own the centre.
**Top-right is the only zone nothing else uses.** Move it there, and give it the same inset
`.pv-camera` already uses (`var(--w-space-3)`) instead of the current flush-to-edge `0`, for
consistency with the one corner badge the frame already ships:

```css
.pv-frame__label {
  position: absolute;
  inset-block-start: var(--w-space-3);
  inset-inline-end: var(--w-space-3);
  /* inset-block-end / inset-inline-start removed */
  font-family: var(--w-font-ui);
  font-size: clamp(0.72rem, 1.6vw, 0.92rem);
  color: var(--w-ink-secondary);
  background-color: var(--w-surface-card);
  padding: 0.1rem 0.55rem;
  border-radius: var(--w-radius-control);
}
```

This is a permanent fix at the layout level, not a conditional one — the label and the
lower-third can never collide again regardless of which layers are toggled on.

### What does NOT change

- SMPTE safe-area margins (`~5%` inset on `.pv-overlay`) — already correct, confirmed by the
  corpus, untouched.
- The lower-third's own position (bottom-left, title-safe band) — untouched; only its elevation
  changes. Lower thirds are NOT receded, matching the "sits over the live shot" object model.
- The standalone Deliverables `LowerThirdFrame`/`QuoteCardFrame` — untouched, by construction of
  the scoping technique (§1).
- The caption box (`.pv-caption`) — not implicated by the owner's report and not touched by this
  spec.

---

## For next session — build note

**Files, in order:**

1. `apps/studio/src/shared/icons.tsx` — add the motion to `FootageAnimationIcon` and
   `FootageGraphicIcon` (CSS Motion Path / `offset-path` for the dot; `transform: scale` +
   `opacity` keyframes for the bar/shapes). These are still plain `<svg>` literals, so no
   `patterns.test.ts` exception is needed (`elements: ['svg']` already permits `<svg>` only
   inside this file).
2. `apps/studio/src/pages/editor/preview.css` — the two `@keyframes` blocks (or inline
   `<style>`/CSS-in-file if the icons need scoped keyframe names — check whether `icons.tsx`
   already imports any CSS; if not, define the keyframes in `preview.css` since only the Preview
   lens uses these two icons with motion, and target them via a class the icon components accept
   through their existing `className` prop), the `prefers-reduced-motion` guard, and the three
   overlay-composition rules (§C recommendation 1–3 above).
3. `apps/studio/src/pages/editor/PreviewLens.tsx` — the `pv-frame--receded` conditional
   className (or a `receded` prop threaded into `FrameSlot`).
4. Update this file's `Precedent:` line in `PreviewLens.tsx`'s head doc comment (currently cites
   `research/video-player-and-preview-patterns.md` and
   `research/shot-type-depiction-and-prompter-font-size.md`) to also cite this assessment doc —
   required by `precedents.test.ts`'s citation check (`PreviewLens.tsx` is already on its census
   at line 65, so this is an edit to the existing citation, not a new census row).

**Guard obligations to run, in the order CLAUDE.md's commit rule states:** `pnpm -r typecheck` ·
`pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test` (the existing
`PreviewLens.test.tsx` asserts `.pv-frame__slot` text content and `pv-quote-card`/
`pv-lower-third` testids only — no test reads the new `pv-frame--receded` class or CSS
properties, so no test file needs to change for this work) · `pnpm --filter @katib/studio lint` ·
`pnpm --filter @katib/studio build` · `pnpm run studio:feature-register` (no `FR-U###` row moves
— this is a look-and-feel fix to an already-shipped lens, matching ADR 0085's own precedent) ·
`git diff --check`.

**Vocabulary/pattern guards:** no new writer-facing word is introduced (no `vocabulary.test.ts`
change expected) and no new interactive pattern is introduced (`patterns.test.ts` unaffected —
this is decorative CSS motion on existing static illustrations, not a new control).

**`PUBLISH_BUILDER_REVISION` is NOT involved.** This is a display-only change to one lens's mock
frame, exactly the same class of change ADR 0085 already made and already recorded this way —
no exporter, packet builder, or hand-off file appears in scope.

**One open judgment call for the build session, flagged rather than guessed:** the exact
durations/easings above (3.5s/7s for the animation dot; 1.4s/1.8s/0.6s for the graphic bar) are
a considered starting point grounded in "slow, eased, no bounce" — not a spec measured from a
real product's exact timing (no source publishes exact loop-timing numbers for this kind of
UI-chrome motion). Treat them the way ADR 0085 flagged its own two uncertain motifs: build them,
look at them moving in the browser at real frame size, and tune by eye if they read too fast,
too slow, or too busy. This is a normal "verify in a fresh tab" step, not a sign the grounding is
incomplete.
