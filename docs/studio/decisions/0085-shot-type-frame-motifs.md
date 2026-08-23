# ADR 0085 — Shot-type frame motifs in the Preview lens

- Status: accepted
- Date: 2026-08-23
- Phase: a self-contained capability addition to the shipped Preview lens (ADR 0074, ADR
  0076) — an owner-requested change, not a numbered roadmap phase.
- Grounding: `research/shot-type-depiction-and-prompter-font-size.md` (Q1, the DISCOVERY
  pass over how real tools depict a shot/footage type — checked 2026-08-23).
- Relates: ADR 0074 (the Preview lens), ADR 0076 (its UX v2 — the frame this ADR draws
  into), ADR 0002 (packs are data — the motif map is app-layer presentation, not pack
  data), ADR 0025/de-personalization #5 (visuals are static template frames, never a
  file), ADR 0046 (the `<svg>`-only-in-`icons.tsx` pattern table, and the precedent
  table), ADR 0004 (no invented precision or vocabulary).

## Context

The Preview lens's mock frame (`FrameSlot`) showed the live footage type as a plain word
inside a dashed box — the pack's own label (`footage.talking-head` → "Talking head"),
and nothing else. The owner asked for a small drawing that stands for the footage type,
so a writer or team sees at a glance what kind of shot is live, not just reads a word —
kept beside the label, not instead of it.

The studio's ten footage types (`packages/packs/src/deliverableSpecs.ts:363-374`) are
footage **provenance and medium** (talking head, stock, archival, screen recording,
animation, …), not shot **framing** (wide / medium / close-up). This matters because the
trade's richest illustration convention — the framing diagram (a silhouette in a
rectangle, Boords' own shot-type guide) — depicts framing, which maps to at most one of
the ten types. The grounding pass's central finding: **there is no standard icon
language for footage type**, the way there is for a play triangle or a CC glyph. Any icon
set the studio drew would be its own invention that a writer has to learn, unless every
motif stays a plainly recognisable real-world object.

The grounding also found, and this is the finding that shapes the decision below: the
**four provenance types — original, stock, archival, re-enactment — have no picture
anywhere in the trade.** They differ in rights and source, not appearance; two archival
clips can look like anything. Real tools show provenance as a label, a source field, or a
rights flag, never an illustration of "stock-ness" or "archival-ness." Trying to draw a
distinct picture per provenance type would be pure invention with nothing to check it
against.

Depiction is static throughout the trade: Boords animates only camera **moves** (pan,
tilt, zoom) and draws shot **types** as static diagrams, because a type is a static fact
and a move is a temporal one. This lines up with the studio's own "a drawing, never a
file" rule (de-personalization #5) — nothing on the stage is dynamic today, and this ADR
does not change that. The owner did not ask for animation; if a later pass wants it, that
is a new decision against the standard depiction convention, not a default.

## Decision

**Seven motifs, six per-type plus one shared.** Simple 24×24 line icons, added to
`apps/studio/src/shared/icons.tsx` — the studio's only allowed home for a hand-drawn
`<svg>` (`app/patterns.test.ts`'s `elements: ['svg']` row), so no new guard exception was
needed. Each follows the file's own convention exactly: `viewBox="0 0 24 24"`,
`strokeWidth="1.8"`, `stroke="currentColor"`, `fill="none"`, `aria-hidden` (baked into the
file's shared `STROKE` object), and a `size` prop.

1. **`FootageTalkingHeadIcon`** (`footage.talking-head`) — a circle head and a quadratic
   shoulders arc, the Boords framing-figure idea without its own outer rectangle (the
   frame around it is already the containing `.pv-frame`).
2. **`FootageScreenRecordingIcon`** (`footage.screen-recording`) — a browser/monitor
   window rectangle, a top bar, and a cursor arrow.
3. **`FootageGraphicIcon`** (`footage.graphic`, label "Graphic / motion graphic") — a
   square, a circle and a triangle, slightly overlapping — a plain shapes cluster.
4. **`FootageAnimationIcon`** (`footage.animation`) — a bounce arc with a filled ball at
   its peak, the reference chart every animation tutorial draws; deliberately distinct
   from the flat, static shapes of #3.
5. **`FootageStillIcon`** (`footage.still`, label "Still or photo") — the universal image
   icon: a frame, a filled sun, a mountain zigzag.
6. **`FootageTextOnScreenIcon`** (`footage.text-on-screen`) — three text lines of varied
   width (a paragraph/caption block), not the studio's existing `LanesIcon` (equal-width
   lines used elsewhere) or `CaptionsIcon` (the CC-in-a-rectangle glyph, a different
   meaning: a Captions **deliverable**, not an on-screen-text **footage type**).
7. **`FootageIcon`** — the shared motif for `footage.original`, `footage.stock`,
   `footage.archival`, `footage.reenactment`, and the fallback for any unknown/absent
   footage-type id. **It is `PlayIcon` itself, not a redrawn duplicate** — the studio
   already draws `PlayIcon` as a play triangle inside a frame to mean "this is a video"
   (its own doc comment, ADR 0074), which is exactly the one honest picture the four
   provenance types can share: they have no distinct appearance, only a different label
   and source, so a shared "this is recorded footage" motif plus the label underneath is
   the honest depiction — not four invented pictures for a fact that has none.

**The mapping lives in the app layer, not the pack.** `FRAME_MOTIF`, a small `Record` in
`PreviewLens.tsx`, keyed by the pack's own footage-type ids
(`packages/packs/src/deliverableSpecs.ts:364-373`), maps each id to its icon component,
falling back to `FootageIcon` for anything not in the map (the four provenance ids, plus
any future/unknown id). The pack still owns the id and the label (ADR 0002); the picture
is a presentation choice made where presentation lives.

**`FrameSlot` draws the motif large and centred, with the label kept underneath.**
`preview.css`'s `.pv-frame__slot` becomes a column flex box (icon, gap, label) instead of
plain centred text; a new `.pv-frame__motif` rule sets `color: var(--w-ink-faint)` (the
"faint ink, a drawing" read the slot already had) and `.pv-frame__label` keeps the
existing secondary-ink label styling. The icon renders at `size={64}` — large enough to
read as a picture, still simple 24×24 line art per the file's own drawing convention. The
whole frame stays `aria-hidden="true"` (unchanged) and every icon in `icons.tsx` is
already `aria-hidden` on its own root, so the motif is decorative and the label is what a
screen reader (and, per the guard, every test) reads.

**Scope: the Preview frame only.** The shot-list table (`DeliverablesView.tsx`'s
`<select>`), `ShortFrame`, and any other render site that shows a footage type as text
are untouched. A studio-wide rollout is a deliberate later follow-up, not built here —
see Consequences.

## Why this reading, not another

- **No per-provenance-type picture.** Named directly in the grounding: illustrating
  "stock" vs "archival" vs "original" vs "re-enactment" distinctly would be inventing a
  picture for a fact (rights and source) that has none in the trade. The honest choice is
  one shared "recorded footage" mark plus the label, the same place the studio already
  keeps provenance information (a plain word).
- **Static, not animated.** The trade's own convention (Boords) animates camera moves and
  draws types statically, because a type is not a motion. The studio's existing rule
  already says the same thing for these frames. The owner did not ask for motion here;
  noted as a real option for later, not a gap.
- **Recognisable objects only.** Every motif transcribes a real, nameable thing — a
  person, a monitor, shapes, a bounce arc, a photo, text lines, a play-triangle-in-frame —
  never an abstract glyph a writer would have to learn, because the grounding confirmed no
  standard icon language exists to lean on instead.

## Consequences

- The Preview frame now shows a shape AND a word for the live footage type, instead of a
  word alone — the "sees at a glance" read the owner asked for, with the label still
  carrying the exact meaning for anyone who doesn't recognise the shape.
- **Two motifs are flagged as uncertain-until-browser-verified**, per this build's own
  brief: `FootageAnimationIcon` (a bounce-arc-plus-ball reading as "animation" is less
  immediately obvious than the others, e.g. next to the flat-shapes `FootageGraphicIcon`)
  and `FootageGraphicIcon` itself (a generic shapes cluster could read as "graphic" or
  just as "abstract shapes" without the label). Both are simple enough to redraw cheaply
  if the owner's look-pass finds them unclear.
- **Deliberately not built — a named follow-up, not a silent omission:** the same seven
  motifs are NOT wired into the shot-list table (`DeliverablesView.tsx`), `ShortFrame`, or
  any other place a footage type currently renders as text. Doing so is a straightforward
  reuse of `FRAME_MOTIF`'s exported shape once it exists in more than one place, but it is
  a second, separate rollout decision (more render sites to check against the same "an
  icon plus its label, never icon-only" rule), not an automatic consequence of this ADR.
- No exporter, packet builder, or hand-off file is touched — this is a display-only change
  to one lens's mock frame. `PUBLISH_BUILDER_REVISION` is not a symbol that exists
  anywhere in this codebase (grep-confirmed across `packages/`, `apps/`, `tools/`); the
  studio's own record of this fact is that no exporter file appears in this change's diff.
- No `FR-U###` row moves (a look-and-feel change to an already-shipped lens, not a
  recovered capability); the Feature Register's reviewed identity digest is unchanged.
- Guard tables: `vocabulary.test.ts` unchanged (no new reserved word — every label reused
  verbatim from the pack); `patterns.test.ts` unchanged (`elements: ['svg']` still holds —
  the seven new `<svg>` literals are all inside `icons.tsx`); `precedents.test.ts`
  unchanged in shape — `PreviewLens.tsx` stays in the census, its `Precedent:` line now
  also cites `research/shot-type-depiction-and-prompter-font-size.md` alongside its
  existing citation; `standingProse.test.ts`'s one row for `PreviewLens.tsx`'s
  `.pv-estimate` note had its line number updated (the doc comment above it grew and
  shrank during this edit) — the text itself, and the reason it is class-(a), are
  unchanged.

## Addendum — 2026-08-23: richer storyboard illustrations, and a serious register (owner direction)

The owner reviewed the first cut (a small centred line ICON plus the type word) and
rejected it: *"i thought we will have better templates and illustrations that look like
something real and not just text and icon."* The motifs were REDRAWN as storyboard-style
ILLUSTRATIONS that fill the mock frame — a `192×108` (16:9) composition per type, in the
studio's own line-drawing hand — so a footage type reads as the KIND OF SHOT it is at a
glance, the way a storyboard panel does, with the pack label kept only as a small corner
tag. `FrameSlot`, the `.pv-frame__slot`/`.pv-frame__art`/`.pv-frame__label` CSS and the
seven `icons.tsx` components were rewritten; the id→illustration map, the
four-provenance-share-one rule, the "a drawing, never a file" character, the `aria-hidden`
decoration and the label's role as the meaning-carrier are all unchanged, so the tests over
`.pv-frame__slot`'s text still hold.

A SECOND, load-bearing owner direction landed with it: **the illustrations must read as a
SERIOUS, professional product, never silly.** The first redraw of `footage.animation` was a
cartoon character with a smiling face; the owner: *"i don't want something silly… it has a
psychological effect and this is not for the usa audience where emojis and silly shapes work,
different audience different part of the world."* It was replaced with a professional MOTION
STUDY — an element moving along a dashed motion path with an onion-skin trail, the way
animation software depicts motion — no face, no character. The whole set is held to that
register. **This is a durable design principle for the studio** (a serious, premium register
for a broad, non-US / MENA professional audience — no emoji, no cartoon, no playful shapes),
recorded here and in Claude's memory, not a one-off.

Browser-verified (talking-head, screen-recording, animation) at real frame size. Gate green
(typecheck, lint, 1501 Studio + core tests, a11y, build, Feature Register, `git diff --check`).
No `FR-U###` row moved; `PUBLISH_BUILDER_REVISION` NOT bumped (still display-only).
