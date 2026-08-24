# ADR 0076 — Preview lens UX v2: configurable frame, four sizes, a flat gear, a language picker

- Status: accepted
- Date: 2026-08-22
- Phase: owner-adopted after a second review of the rebuilt player (ADR 0074 addendum),
  grounded in `reference/preview-lens-ux-v2-grounding-2026-08-22.md` (third pass; research
  base `research/video-player-and-preview-patterns.md`, checked 2026-08-22)
- Supersedes / relates: reshapes the SURFACE of the Preview lens (ADR 0074) without changing
  its mechanisms — the within-section caption timing, the safe-area containment and the icon
  set from the ADR 0074 addendum all stand. Adds two DATA fields to `Format` (ADR 0002, the
  feature-availability-is-data rule). Reuses `ChipRadioGroup` (ADR 0044/0046), the
  `tp-cue-open` in-house precedent (TeleprompterLens), the `.dl-frame__slot` placeholder law
  (ADR 0025, de-personalization #5), and the Captions deliverable's `translationsOf` /
  `translationSectionBodies` switcher (ADR 0053). Follows ADR 0004 (honest labelled values),
  and the pre-production identity rule (a frame is a drawing, never footage or a file).

## Context

The owner reviewed the rebuilt Preview player (ADR 0074 addendum) and asked for a coherent,
researched redesign of its UX — *"think before you execute, don't improvise or patch, we
want a coherent solution."* The grounding pass answered each item against the real YouTube
player and the studio's own shipped controls rather than by feel. The owner then made every
open call in a second pass. This ADR records those decisions and the build.

## The owner's decisions (all forks closed by the owner, 2026-08-22)

1. **Remove the "Open in the script" bar button.** No video player has a "jump to source
   material" control — it answers a question only a pre-production tool asks — and the studio
   already answers it three times with the content acting as the link (`tp-cue-open` in the
   Teleprompter, and the Skim/Coverage rows). So the `.pv-cue` section label becomes the
   clickable affordance.
2. **Script text over the frame is a gear toggle, OFF by default.** The frame's job is to
   SHOW how the shot will look, not to re-run the reading surface the writer already has in
   the Canvas. When off, the frame shows the shot mockup instead.
3. **The frame is Talking-head by default, AUTO with a manual override.** Auto follows each
   section's own shot-list `footageType` as the clock plays, falling back to the Format's
   declared default (Talking head) where a section carries no shot mark; a gear `Frame`
   `<select>` can pin the whole preview to one footage type.
4. **Four named sizes — Small / Medium / Theater / Full.** Small/Medium/Theater are one
   in-page `ChipRadioGroup` (a CSS stage-size swap); Full is its own bar icon calling the real
   Fullscreen API.
5. **Captions quick-toggle stays on the bar** (matching YouTube's own split; only the gear's
   contents grow).
6. **One FLAT settings gear, one level, no submenu flyout** — the overlay toggles, the new
   Script text toggle, and below a divider the Frame, Language and Size setting rows.
7. **A subtitle LANGUAGE picker** in the gear, reusing the Captions deliverable's exact
   `<select>` shape and `translationsOf` / `translationSectionBodies`, gated on
   `translations.length > 0`. Only the caption overlay text follows the pick.
8. **`Format.aspectRatio` DATA** so a 9:16 Short stops previewing inside a 16:9 box.

## What was built

- **`Format` gains two optional DATA fields** (`packages/core/src/types.ts`):
  `aspectRatio?: '16:9' | '9:16'` and `defaultFrameKind?: string`. Set on the video Formats
  (`packages/packs/src/formats.ts`): `LONG_VIDEO_FORMAT` → `'16:9'` + `'footage.talking-head'`;
  `SHORT_VIDEO_FORMAT` → `'9:16'` (no `defaultFrameKind` — the same talking-head last resort
  covers it, and omission is the per-Format-data rule in action). The non-video Formats omit
  both; the lens falls back to 16:9.
- **`preview.ts` gains `frameCutList` / `activeFrameKindAt`** — the exact mirror of
  `cameraCutList` / `activeCameraAt`, one shot-list column over: it walks every
  footage-bearing shot row in front-time order reading `ShotRow.footageType` instead of
  `ShotRow.delivery`, labels each from the pack (`footageTypeLabel`), and persists the live
  kind between cuts. No new timing was invented — it reuses `withinSectionSeconds` and the
  same front-time spine the camera cuts, captions and scrub bar use. Availability is DATA: no
  profile, or a profile with no footage vocabulary, yields no cuts.
- **`activeCaptionCues` gains an optional `translationBodies` parameter** — the caption
  overlay text follows the subtitle-language pick (the same swap the Captions deliverable
  performs), while the timing spine stays the script's own; an untranslated section shows no
  captions, the honest behaviour the deliverable already has.
- **`PreviewLens.tsx` is reshaped:** the "Open in the script" bar button is gone and `.pv-cue`
  is now a `pv-cue-open` button (`onPick`), the script text renders only when the new
  `showScriptText` toggle is on (default off) with a `FrameSlot` shown otherwise, the flat
  gear holds the overlay toggles + Script text + Frame `<select>` + Language `<select>` +
  Size `ChipRadioGroup`, and the size state is the four named steps with Full wired to the
  real Fullscreen API. The stage's `aspect-ratio` reads a `--pv-aspect` custom property set
  from `Format.aspectRatio`.
- **`preview.css`:** the hardcoded `aspect-ratio: 16 / 9` becomes `var(--pv-aspect, 16 / 9)`;
  the single `.pv-stage--full` class becomes three named size rules plus `:fullscreen` rules;
  and new `.pv-frame` / `.pv-frame__slot` (reusing `.dl-frame__slot`'s dashed law scaled to
  fill), `.pv-cue-open` (the `tp-cue-open` shape) and flat-gear row styles.

## The auto-frame-with-override design, and why

The grounding's one residual fork was whether the frame should follow the shot list
automatically per section (with the gear only an override) or be a purely manual gear
control. The owner chose auto-with-override (grounding §3a option c). It is the only shape
that is both grounded and answers the ask: Auto matches the storyboard precedent (Boords'
per-frame "Shot type and framing", StudioBinder's per-row "Shot Type" column) and this
lens's own principle — the frame most honestly SHOWS what the writer already marked THIS
passage as, the same way the camera-angle badge already reads `delivery`; and the override
is a real YouTube-gear-shaped control a writer can use to preview "what if this whole video
were archival" while drafting. Auto is the default, so an unmarked script previews as
Talking head and a marked-up shot list makes the preview progressively truer with no gear
interaction at all.

## Honest limits (named in the grounding, carried forward here)

- **The Small/Medium/Theater pixel budgets are chosen, not sourced.** Neither YouTube source
  publishes fixed pixel sizes for its own named modes — the real finding is that YouTube's
  player is RESPONSIVE and offers NAMED MODES, not a menu of numbers. Only the step NAMES and
  COUNT are the grounded, owner-decided part; the `min(40vh,22rem)` / `min(60vh,34rem)` /
  `min(80vh,48rem)` numbers are an implementation budget.
- **The size-name mapping is uneven, and disclosed.** Theater and Full match a real YouTube
  UI mode by name; Small is a real Google-published size band but from the ad-classification
  taxonomy, not the player's own chrome; Medium has no external name and is carried on ROLE
  alone (the renamed baseline). See the grounding §4 table.
- **Within-section timing granularity is unchanged.** `frameCutList` inherits the same
  front-time spine (and the same held-beat approximation) ADR 0074's addendum already states
  for the camera cuts — a section-anchored estimate, one level down, not a new clock.
- **The subtitle language follows the caption OVERLAY only**, not the reading-surface script
  text, exactly as the Captions deliverable's own switcher never touches anything but its cue
  list.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no new row.** The new writer-facing words — "Frame",
  "Script text", "Language", "Small", "Medium", "Theater", "Auto (follow script)" and the
  footage-type labels (which come from pack DATA, not literals here) — none carry a reserved
  word (`reel` / `thread` / `youtube`), and none coins a second meaning for a word already in
  the table, so the table is unchanged.
- **Patterns (`patterns.test.ts`): green, by reuse not hand-rolling.** The Size control is the
  shared `ChipRadioGroup` (so `PreviewLens.tsx` writes no `role="radio"`/`role="radiogroup"`
  itself); Frame and Language are native `<select>` (the platform's own single-choice widget,
  outside the radio row's concern by design); Full is a plain `<button>`.
- **Precedents (`precedents.test.ts`): green.** `PreviewLens.tsx` stays in the census with its
  `Precedent:` line intact (the leading comment was trimmed so its close stays inside the
  guard's 4KB head window); no new surface file was created — `FrameSlot` is a component
  inside `PreviewLens.tsx`.
- **`studio:a11y`: green** (jsx-a11y strict + the pattern table), no rule disabled.

## Consequences

- One 9:16 Short now previews vertical; a 16:9 script previews landscape — DATA-driven, the
  direct fix for the failure the per-Format-data rule names.
- `aspectRatio` and `defaultFrameKind` are preview-display fields read only by the lens. No
  hand-off or export serializer reads them, so the packet bytes are unchanged and
  `PUBLISH_BUILDER_REVISION` is NOT bumped.
- No `FR-U###` Feature Register row moved — this is a UX reshape of a shipped lens, not a
  recovered capability.
- Two pre-existing launcher regressions were cleared in the same commit to unblock the
  Feature Register gate (which had been red on `main` since the fb09a66 launcher rewrite):
  a pinned commit hash the guard forbids, and the guard-required "planning only, not standing
  implementation authorization" boundary phrase that a line wrap had split across a newline.
  Both are formatting fixes to `docs/studio/LAUNCHER-PROMPT.md`, no content decision.

---

## Addendum — 2026-08-24 (owner decision): a shot cut is per-passage, not persist-to-end

**Reverses the "persist between cuts" model this ADR shipped for `cameraCutList`/`frameCutList`.**
The owner reported the bug and reasoned the fix out in the open: a shot marked on the shot
list (a camera delivery, or a footage/frame type) changed the preview at that point but never
went back — one "camera 1" mark held to the end of the video. The original model treated each
shot row as a **cut point** whose angle **persisted until the next cut** (Premiere's "generate
cuts" convention, `research/video-player-and-preview-patterns.md` §6). That is right for a
multi-camera edit, where you are always on *some* camera. It is wrong for a passage-anchored
shot list.

**The grounded model (owner, content-agnostic).** A shot row is anchored to a **passage**
(ADR 0058), so it is specified *for that passage* — and for nothing else. A-roll is not a
listed deliverable and is not written into the table: it is the script itself, the baseline the
video is on when nothing is specified. So the shot list holds only the **B-roll / exceptions**,
and every unmarked moment is the baseline. The decisive point, in the studio's own terms: the
persist model **invented a specification the writer never made** — it asserted the last shot
onto moments nobody marked, which is an ADR 0004 violation (claiming something untrue). The fix
is simply *"do not claim a shot where none is specified."* It says nothing about what A-roll
*looks like* (talking head or otherwise) — that stays pack data (`Format.defaultFrameKind`), a
separate, changeable, honest default, untouched here.

**What changed (code + behaviour):**
- `CameraCut`/`FrameCut` each gain an `endSeconds` — the passage's own out-point, from the SAME
  coverage arithmetic `shotCoverage` already uses (`spanWithinSection`, ADR 0078 §4c). No new
  formula (ADR 0051).
- `activeCameraAt`/`activeFrameKindAt` now return the shot whose span `[seconds, endSeconds)`
  COVERS the instant (the latest-starting one if passages overlap), or `null` when none does —
  so the preview falls back to the baseline (camera: no `.pv-camera__label`; Frame = Auto:
  `Format.defaultFrameKind`) in the gaps, instead of holding the last cut to the end.
- Only `apps/studio/src/pages/editor/preview.ts` (+ its two tests). **No data model, no shot-list
  UI, no default-picker, no "default rows"** — the owner considered and rejected a settable
  default and auto-inserted default rows as inventing non-standard machinery; the baseline is
  inherent, not a deliverable. Packet bytes unchanged; `PUBLISH_BUILDER_REVISION` not bumped; no
  `FR-U###` row moved.
- **Deferred, named:** true multi-camera "always on some camera" (persist) could return later as
  a per-video toggle if the owner ever shoots multicam; and whether the preview should render an
  unmarked moment as an explicit "A-roll / not specified" rather than naming a footage type is a
  separate ADR 0004 honesty question, not taken here.
