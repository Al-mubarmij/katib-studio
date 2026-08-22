# Preview lens — UX v2 grounding (2026-08-22)

> **Status: BUILT — ADR 0076 (committed on branch `preview-v2`).** All eight items below were
> implemented to this spec; the owner's final calls (the auto-frame-with-override in §3, the
> four sizes in §4, Captions on the bar in §5) were built as decided. The paragraphs below are
> the grounding as written before the build; ADR 0076 records what shipped and the honest
> limits carried forward.
>
> **Status (superseded): RESEARCH ONLY, not built.** The owner looked at the just-rebuilt Preview lens
> (ADR 0074 + the icon/timing/containment fixes in
> [`preview-lens-regrounding-2026-08-22.md`](preview-lens-regrounding-2026-08-22.md)) and
> asked for six specific UX changes, grounded against the real YouTube player rather than
> patched by feel. This document is that grounding: what the real player does, a
> recommendation for each item, and a rebuild plan precise enough to build from.
>
> **Update, same date, second pass:** the owner has since DECIDED the two items §3 and §4
> left open — (1) the default frame is Talking-head but must be **configurable from the
> gear**, and (2) the size set is **four named steps, Small / Medium / Theater / Full**, not
> the three this document first recommended. §3 and §4 below are rewritten to ground HOW to
> build those two decisions (a real precedent for each control shape, the exact data field,
> the exact state shape) rather than whether to. One residual fork remains and is flagged in
> §3 and in OPEN DECISIONS below — everything else in this document (§1, §2, §5, §6) is
> unchanged and already owner-settled. Still RESEARCH ONLY: it changes no app code.

**Read first, so this document does not repeat it:** the current shipped code —
`apps/studio/src/pages/editor/PreviewLens.tsx`, `preview.ts`, `preview.css` — and the two
existing grounding passes it was built from,
[`preview-grounding-2026-08-22.md`](preview-grounding-2026-08-22.md) (first pass) and
[`preview-lens-regrounding-2026-08-22.md`](preview-lens-regrounding-2026-08-22.md) (second
pass, icon set + timing + containment). This is a **third pass**, changing the UX shape —
what the bar holds, what the frame shows by default, what sizes exist — not the mechanisms
those two passes already fixed (the icon set, the within-section timing, the safe-area
containment all stay exactly as they are).

---

## 0. What the shipped code holds today (verified in the file, this pass)

- **Control bar** (`PreviewLens.tsx:282-380`, `.pv-bar`): Play/Pause icon toggle → seek
  `<input type="range">` → elapsed/total time (`~mm:ss / ~mm:ss`) → CC icon toggle
  (only when `available.captions`) → a settings-gear icon button opening `.pv-settings__menu`
  (only when `gearLayers.length > 0`) → Fullscreen icon toggle → a **text-labelled button,
  "Open in the script"** (`:368-379`), which is the one item still not an icon.
- **The gear submenu** (`:339-353`) holds three toggle rows today — On-screen text, Quote
  cards, Camera angle — each a plain labelled button, `aria-pressed`. Captions is NOT in the
  gear; it has its own bar icon.
- **The frame default** (`:222-237`, `.pv-scroll`): the script's own prose, autocue-chunked,
  shown large (`clamp(1.25rem, 3.2vw, 2rem)`) and centred, filling the whole stage, **always
  on** — there is no toggle for it anywhere.
- **Sizes**: exactly two, both CSS-only, both fixed numbers, neither driven by data —
  `.pv-stage` (`max-block-size: min(60vh, 34rem)`) and `.pv-stage--full` (`min(80vh, 48rem)`),
  toggled by the "Full screen" bar button. **Neither calls the real Fullscreen API**
  (`document.requestFullscreen`) — `expanded` only swaps a CSS class. The aspect ratio is
  hardcoded `16 / 9` (`preview.css:31`) with no data seam — a Short (`format.short-video`,
  vertical-native) gets the identical 16:9 box a long-form video script gets, verified by
  reading `packages/packs/src/formats.ts:100-140`: `Format` carries no aspect-ratio field at
  all today.
- **Captions today**: no language control anywhere in `PreviewLens.tsx`. `activeCaptionCues`
  (`preview.ts:246-260`) always reads `doc.sections` (the original-language body) — it has no
  parameter for a `Translation`.
- **The exit route already confirmed** (`EditorPage.tsx:3966`): the status-bar toggle row
  includes `{ label: 'Preview', Icon: PlayIcon, on: previewLens, toggle: () =>
  showPreview(!previewLens) }` — an icon toggle that turns the whole lens off, the same
  status-bar mechanism every other lens (Skim, Shorts, Coverage, Teleprompter) uses to
  enter/exit. **This is a real, working way out of the lens with no dependency on anything
  inside the bar** — confirmed by reading the code, not assumed.

---

## 1. Remove "Open in the script" from the transport bar

**Real-player finding.** No control bar surveyed in either prior pass — the MDN native
baseline, Plyr's documented default array, Video.js's control set, or YouTube's own two
additions (CC, gear) — has anything resembling "jump to source material." This is not an
omission in the research; it is structurally outside what a video player IS: a player has
no concept of an editable source document to jump back to. **Confirmed: this control has no
real-player precedent and never will, because it answers a question only a pre-production
tool asks.**

**But the studio already has its own precedent for exactly this need, and it is not a bar
button.** `TeleprompterLens.tsx:345-352` wraps its section-header cue — `[Section Title]`,
the identical small-caps label `PreviewLens.tsx:225-228`'s `.pv-cue` already renders per
block — in a `<button className="tp-cue-open" onClick={() => onPick(block.sectionId)}>`.
`SkimView.tsx:86` and `CoverageView.tsx:93` do the same thing at row granularity: the
"jump to the script" action is **the content itself acting as the link**, not a separate
labelled control anywhere in either lens's own chrome. Three sibling lenses already answer
this exact need this exact way; the Preview lens's own `.pv-cue` header is the one read
surface in the studio's lens family that has this affordance available and unused.

**Recommendation:** delete the "Open in the script" bar button entirely. Make `.pv-cue`
(`PreviewLens.tsx:226-228`) clickable — `onClick={() => onPick(block.sectionId)}` — the
exact `tp-cue-open` pattern, one file away. This is not "drop the capability," it is
"relocate it to the studio's own established affordance for it," which is a stronger
citation than "real players don't have this" alone: the studio has already decided, three
times, that this exact function belongs on the content, not the bar.

**Exit path, confirmed, so removing the bar button strands nobody:** the status-bar Preview
toggle (`EditorPage.tsx:3966`) is a complete, independent way to leave the lens, verified in
code above. No owner decision needed here — cited precedent inside this codebase settles it.

---

## 2. Script text in the frame — a toggle, OFF by default

**Real-player finding.** No video player shows the full spoken script as large centred
prose over the video — that is unique to this studio's pre-production mockup, so there is no
"real player" convention to check here directly. What IS checkable: whether a **layer a
writer might want off by default** belongs on the bar or hidden in a menu. §5 below (the
gear-vs-bar research) answers that generically: a toggle that is not universally needed on
every viewing sits in the gear, not the bar (YouTube keeps CC on the bar because most videos
ship captions and viewers toggle it often; a script-text overlay is rarer and studio-only, so
it reads as a settings item, not a headline control).

**Why OFF by default, concretely — not just the owner's read.** `.pv-scroll` renders at
`clamp(1.25rem, 3.2vw, 2rem)` centred over the WHOLE stage (`preview.css:44-58`), which is
functionally a teleprompter transcript pasted over a video frame — nothing in the real
player research (either pass) or the on-screen-text entry shows a caption/subtitle/lyric
overlay at that scale or duration (WebVTT's own default is a compact bottom band, `~1.5
lines`, confirmed in `transcripts-captions-and-translation.md`'s caption-overlay extension).
The frame's job, per the studio's own re-grounded principle (CLAUDE.md, "visuals are static
template frames" — "the studio only SHOWS how content will appear... never a finished,
dynamic invented visual"), is to show *how the shot will look*, not to re-run the reading
surface a second time — the writer is already reading the script in the Canvas, one edit
away. Defaulting the frame to the shot mockup (§3) and letting the words be an opt-in overlay
matches that principle directly.

**Recommendation:** add a fifth row to the existing gear submenu — "Script text" — a plain
toggle beside On-screen text / Quote cards / Camera angle, defaulting to **off**. When off,
`.pv-scroll` does not render (or renders visually hidden); the master clock, scrub bar and
every overlay's timing are completely unaffected, since none of them read from `.pv-scroll`
today (`PreviewLens.tsx`'s clock derivations never touch the DOM text; the scroll effect at
`:159-164` is presentation-only). This is a one-boolean addition to the existing `visible`
state shape (`PreviewLens.tsx:122-127`), not a new mechanism.

---

## 3. The default frame — GROUNDED, and now owner-decided to be configurable

**The owner's suggestion, checked, not assumed.** "Talking head" is not an invented label —
it is **already the first entry in this studio's own footage-type vocabulary**:
`packages/packs/src/deliverableSpecs.ts:353`, `{ id: 'footage.talking-head', label: 'Talking
head' }`, followed by original footage, stock, archival, screen recording, graphic,
animation, still, re-enactment, text-on-screen (10 total). It is also the studio's own
comment on *why* that list is ordered this way: "the origin axis, drawn from
documentary/explainer practice... plus the screen recordings, motion graphics and
talking-head rows an explainer really uses" (`deliverableSpecs.ts:347-350`).

**External confirmation, this pass.** "Talking-head video script" is named as one of the
trade's canonical structures alongside sketch/interview/AV-script forms (script-template
surveys, checked 2026-08-22 — see §5 sources). Explainer-format breakdowns describe the
dominant YouTube layout as **talking head as the base shot, with b-roll composited in as a
cutaway over it** — b-roll augments a talking-head base, it is not typically the base shot
itself. **Verdict: talking head is the right default for the Video-script Format this lens
serves** — it is the base state a shot list's `footageType` column defaults FROM (an
unmarked passage has no `footageType` yet — `—` in the shot-list `<select>`,
`DeliverablesView.tsx`'s shot table — and "presenter speaking, unmarked" is the honest
reading of that blank state for exactly this Format's genre), not an invented visual.

**No universal "the one true pre-production default frame" convention was found — genre
decides it, and this studio only has one genre live.** Storyboard tools (Boords and peers)
are format-agnostic canvases; they do not ship a "default shot" because a storyboard can be
for anything. What this pass DID confirm is genre-specific, and the studio's only shipped
Video-script Format is exactly that genre (explainer/talking-head, per its own
`structureTemplate`: Hook/Context/Payoff/CTA, `formats.ts:32-49`) — so "talking head" is not
a guess dressed as research, it is the base shot the studio's own pack data already names
for the one genre it currently serves.

**Alternatives, named honestly, for the owner to weigh:**
- **Title card** — the studio's own opening beat is literally called "Hook" (`role: 'hook'`,
  `formats.ts:33`), and a title-card-style open is a real, common YouTube convention for the
  first few seconds specifically — but it is a convention for ONE beat (the cold open), not
  a frame that should represent the whole video by default. Weaker fit as a document-wide
  default.
- **B-roll slot** — real and common, but per the finding above, it is the AUGMENTATION layer
  over a talking-head base in explainer content, not the base itself; defaulting to it would
  invert the genre's own convention.

**Recommendation, confirmed by the owner (2026-08-22):** default the frame to a **static
"Talking head" template slot** — the studio's own `.dl-frame__slot` placeholder convention
(`deliverables.css:643-660`, "a labelled placeholder... dashed like the stage, so it reads as
'something goes here'"), scaled to fill `.pv-stage` rather than the small 4.5rem square it is
today, labelled with the active footage type's own pack label (`footageTypeLabel`,
`deliverableSpecs.ts:562-564` — "Talking head," "Person to camera" is `delivery.piece-to-camera`'s
own BBC-sourced label, a different id, not this one). This reuses an EXISTING shipped
component's visual law (dashed border, faint ink, "a drawing, never a file") rather than
inventing a new placeholder style.

### 3a. Making it configurable — grounded, not invented

**The owner's own words this session: "configurable from a YouTube-style settings gear... all
of the relevant things tucked in."** Two things need grounding here, separately: (i) is a
per-frame shot-type assignment a real thing storyboard/shot-planning tools do, and (ii) should
the studio's version of it be a manual whole-document setting, or driven automatically by data
the writer has already entered.

**(i) CONFIRMED — assigning a shot-type designation per frame is standard storyboard/shot-list
practice, at the SAME grain the studio already uses.** Boords' own storyboard templates carry
"Shot type and framing" as a named field on every individual frame, fetched directly
2026-08-22 (`boords.com/storyboard-template`) — not a whole-board setting, a per-frame one. This
corroborates, at the origin-axis level, what the corpus's shot-list entry already established at
the camera-department level: StudioBinder's shot-list builder ships a literal **"Shot Type"**
column, one value per row (`research/shot-lists-av-scripts-and-paper-edits.md`, already fetched,
2026-08-20), and that entry's own "which attributes are per-row and which per-scene" pass
(2026-08-21) confirms shot-level categorical attributes (size, angle, movement, and by the same
shape, origin) are consistently **per-shot-row**, never a value the whole production or even a
whole scene carries once. **This studio's own `ShotRow.footageType` is already exactly this
field, at exactly this grain** (`packages/core/src/documentDeliverables.ts:79-104`,
"`footageType`... Empty means unset") — one pack-declared `footage.*` id per anchored passage,
the identical shape `ShotRow.delivery` already has and that this same lens's own camera-angle
overlay already reads (`preview.ts:170-197`, `cameraCutList`).

**(ii) The manual/automatic fork, resolved with a recommendation.** Three shapes are possible:

- **(a) Purely manual** — one gear setting for the whole preview, writer-picked, never changes
  as the clock plays. This is the literal reading of "configurable from the gear," and it is
  also roughly what YouTube's OWN gear rows are (Quality, Speed, Captions language) — but note
  what those rows actually configure: HOW the viewer watches a fixed video, never WHAT is being
  shown at a given moment. YouTube's gear has no analog to "which shot is on screen now" because
  in a real video that is simply what was filmed — there is nothing to configure. So "a
  YouTube-style gear row" is the right CONTROL SHAPE to borrow, but the literal content of
  YouTube's gear rows is not the right ANALOGY for what this control does.
- **(b) Purely automatic** — the frame follows each section's own `ShotRow.footageType` as the
  clock plays (mirroring `cameraCutList`/`activeCameraAt`, reading `footageType` instead of
  `delivery`), defaulting to Talking-head where a passage carries no shot mark. No writer
  control at all.
- **(c) Automatic, with a manual override** — (b) by default, plus a gear row that can pin the
  whole preview to one fixed type, overriding the per-section read.

**Recommendation: (c).** It is the only shape that is both grounded and answers the owner's
actual ask. (b) alone matches the storyboard precedent and this lens's own principle — "the
frame SHOWS how content will appear" (CLAUDE.md) is most honestly served by showing what the
writer already marked THIS passage as, the same way the camera-angle badge already does for
`delivery` — but it gives the owner no gear control at all, which contradicts the explicit
instruction. (a) alone gives a gear control but throws away data the studio already collects
and ignores the storyboard precedent's own per-frame grain. (c) keeps both: **Auto is the
default** (so an unmarked script previews exactly as (b) would, and a marked-up shot list makes
the preview progressively truer without the writer touching the gear at all), and the gear row
is a real, YouTube-gear-shaped setting that a writer can use to force one type — useful for
previewing "what if this whole video were archival" while drafting, which a purely automatic
control could never do.

**This is the one residual fork this document cannot close by research alone — flagged
plainly:** (c) is a recommendation that goes beyond what "configurable from the gear" says on
its own; the owner's literal words describe (a). Before building, confirm whether (c)'s
auto-plus-override is the intent, or whether a simpler, purely manual (a) is actually wanted
(cheaper to build: no `frameCutList`, one piece of state instead of two data sources merged).

**The exact control, grounded against two shipped precedents in this same codebase, not one.**
A `<select>` row in the gear, exactly the Language row's shape (`DeliverablesView.tsx:571-580`)
— but there is a second, closer precedent: **the shot list's own footageType column already
renders `profile.footageTypes` as a plain `<select>`**, not a radio group
(`DeliverablesView.tsx:454-464`, `<select className="dl-select">... {profile.footageTypes.map...`)
— the identical data this control needs, already shaped this way once in the codebase. A
`<select>` is also the right shape under ADR 0046's own guard: the "single-choice control" row
in `apps/studio/src/app/patterns.test.ts` polices `role="radio"`/`role="radiogroup"` markup
specifically (a hand-rolled ARIA radio group standing in for the native widget) — a `<select>`
is the platform's OWN single-choice widget and carries neither role, so it is outside that
guard's concern entirely, exactly as the Language and footageType selects already are. Ten
footage types plus one "Auto" option is also too many for a flat chip row inside a one-level
gear menu (§5's own flat-gear finding), where the Size steps below (§4) are few enough to stay
chips. Options: `Auto (from the shot list)` (default) then each `profile.footageTypes` label —
sourced from pack data, never hardcoded (see the seam below).

**The pack-data seam — this resolves OPEN-1 into a build, not a "later maybe."** `Format`
(`packages/core/src/types.ts:73-104`) gets one new optional field, `defaultFrameKind?: string`
— the `footage.*` id Auto falls back to when a section carries no shot mark at all. Set
`'footage.talking-head'` on `LONG_VIDEO_FORMAT` (`packages/packs/src/formats.ts`); a Format
with a different genre convention (or none) simply omits it, and the lens falls back to the
same hardcoded string only as an absolute last resort (no Format, no profile). This is exactly
what CLAUDE.md's per-type-data rule asks for — the default is DATA that varies by Format, not a
string baked into the component — and it is cheap now because the owner is already deciding
this exact control; deferring it would mean revisiting this file a second time for the same
feature.

---

## 4. Frame sizes — GROUNDED, and now owner-decided as four named steps

**Real, first-party sourced findings (fetched directly this pass, not search-summarised):**

- **YouTube's own IFrame Player API documentation** (`developers.google.com/youtube/
  player_parameters`, fetched 2026-08-22): *"Embedded players must have a viewport that is
  at least 200px by 200px... We recommend 16:9 players be at least 480 pixels wide and 270
  pixels tall."* The page's own worked example embeds at **640×360**.
- **YouTube's official "Change video player size" help page**
  (`support.google.com/youtube/answer/6052392`, fetched 2026-08-22) names **four size
  modes, by name, with no fixed pixel numbers for any of them**: *Default* ("the size of
  your video player will automatically adapt based on the available space in your browser
  window"), *Theater mode* ("view your video in a large player without going into full
  screen"), *Full screen*, and *Miniplayer* ("view in a smaller player" while browsing
  elsewhere on the site).
- **YouTube's own blog** ("New Default Size for Embedded Videos," fetched 2026-08-22,
  historical) recorded an early default embed change to **640×385 for 16:9 content** — kept
  here as a dated historical data point, not current guidance.
- Google's ad-classification spec (Display Video API `VideoPlayerSize`) bands player sizes
  as Small (<400×300), Large (400×300–1280×720), HD (≥1280×720) — a corroborating,
  Google-published size taxonomy, though written for ad targeting, not the player itself.

**The real finding is not a list of pixel sizes — it is that YouTube's actual player is
RESPONSIVE, not fixed, and offers NAMED MODES, not a size menu of numbers.** The live
YouTube.com player fills whatever width its layout gives it (Default), can be told to fill
more of the browser (Theater), can leave the page entirely (Full screen), or persist small
while browsing (Miniplayer) — this directly explains the owner's complaint: **"the sizes of
YouTube" are not two fixed CSS numbers, they are named states that change how much of the
available space the player claims**, which the studio's current two-fixed-`vh`-numbers
implementation does not resemble at all.

**Aspect ratio — the other half of "not just fixed," confirmed as a real, undeclared data
gap.** `packages/packs/src/formats.ts` gives every Format a `family` (`'long-video'` /
`'short-video'`) but **no `aspectRatio` field** — `preview.css:31` hardcodes `aspect-ratio:
16 / 9` regardless of Format. A YouTube channel genuinely carries both: 16:9 long-form and
9:16 Shorts (`SHORT_VIDEO_FORMAT`, `formats.ts:100-140`, already shipped, `hardCap: { unit:
'sec', value: 45 }`) — this is exactly the CLAUDE.md rule in point: *"a capability that
belongs to some project types and not others... must be DECLARED in the pack/format data...
not wired to appear for every project."* Today's hardcoded 16:9 is precisely the failure
mode that rule names — a Short document previews inside a landscape box it will never
actually be.

**OWNER DECISION, 2026-08-22: the size set is FOUR named steps, not three — Small / Medium /
Theater / Full.** The three-step recommendation this document first made (Standard / Theater /
Full screen) is superseded by name and by count; the grounding below maps the owner's four
names onto the real precedents found, as honestly as the sources allow, rather than arguing the
count back down.

**The mapping, each named step checked against a real source:**

| Owner's name | Maps to | How well it fits |
|---|---|---|
| **Theater** | YouTube's own **Theater mode** (`support.google.com/youtube/answer/6052392`, above) | Exact name match. YouTube's own word, for YouTube's own state (a materially larger in-page player, not leaving the page). Strongest of the four. |
| **Full** | YouTube's own **Full screen** mode, same source | Exact name match, and the one step with a real, checkable browser mechanism behind it — `element.requestFullscreen()` (see the honest note below, unchanged from the first pass). |
| **Small** | Google's own **ad-classification size taxonomy** — `VideoPlayerSize` bands a player **Small (<400×300)**, Large (400×300–1280×720), HD (≥1280×720), cited above | A real, Google-published, NAMED size band — but from a *sibling* taxonomy (ad-targeting player-size classification), not YouTube's own player UI, which has no mode literally called "Small." YouTube's nearest concept, **Miniplayer**, is a materially different SHAPE (a small player that persists in a page corner while the viewer browses elsewhere on the site) that this single-pane preview lens has no equivalent for — there is nowhere else on the page to browse to while it plays small. Flagged as the weaker of the two exact-word matches: "Small" is a real, named, sourced size band, just not from the player-chrome family the other three names come from. |
| **Medium** | No exact external name match found in either source | Functions as the BASELINE step — the unchanged default budget `.pv-stage` already renders at today. Matches the ROLE of YouTube's own **Default** mode ("automatically adapts based on the available space," same help page) and this studio's own prior "Standard" step (`commands.ts:1608-1638`, View ▸ Editor width), without matching either's WORD. Recommend keeping this step's pixel budget exactly as it is today, under its new owner-given name. |

**Two of four map to YouTube's own UI-mode vocabulary by name (Theater, Full); one maps to a
real Google-sourced named size band from a related but different taxonomy (Small); one has no
external name to cite and is carried on ROLE alone (Medium, the renamed baseline).** This is
disclosed rather than smoothed over, per this document's own standard for every other item —
the owner has decided the four names, so this table is the honest map, not a fifth attempt to
argue the set back to three.

**Recommendation, concrete:**
1. **Add `aspectRatio: '16:9' | '9:16'` to `Format`** (`packages/core`'s `Format` type +
   both `formats.ts` records) — `LONG_VIDEO_FORMAT` gets `'16:9'`, `SHORT_VIDEO_FORMAT` gets
   `'9:16'`. `.pv-stage`'s `aspect-ratio` reads this instead of the hardcoded value — one
   data field, not a UI invention, and it is the direct fix CLAUDE.md's per-type-data rule
   asks for. **Unchanged by the four-step decision** — orthogonal to how big the stage renders.
2. **Replace the two fixed `vh` numbers with FOUR named size STEPS**, mirroring YouTube's own
   named modes AND the studio's own already-shipped "named steps, not a drag handle"
   convention (`commands.ts:1608-1638`). Three of the four are CSS-only, in-page sizes (a
   `max-block-size` swap, exactly what `expanded` already does today); the fourth, Full, is a
   different mechanism entirely (the real Fullscreen API). Concrete budgets — the two numbers
   this document already grounded stay unchanged, renamed, plus one new smaller step:
   - **Small** — `min(40vh, 22rem)`, new: a materially smaller in-page render.
   - **Medium** — `min(60vh, 34rem)`, unchanged from today's `.pv-stage` (was "Standard" in
     the first pass).
   - **Theater** — `min(80vh, 48rem)`, unchanged from today's `.pv-stage--full` (renamed, not
     resized).
   - **Full** — the real Fullscreen API, no CSS size at all (the browser owns the viewport).

   These three CSS numbers are an implementation detail, not a researched pixel spec — neither
   YouTube source publishes fixed pixel sizes for its own named modes (§ above, "the real
   finding is... RESPONSIVE, not fixed"), so there is no external number to transcribe here;
   only the STEP NAMES and the step COUNT are the grounded, owner-decided part.
3. **Honest note, found in the first pass, still true and still worth fixing alongside:**
   today's "Full screen" button (`PreviewLens.tsx:357-365`) never calls
   `document.requestFullscreen()` — it only swaps a CSS class. Full must become the first real
   use of the Fullscreen API in this control, matching what its icon and label already promise;
   Small/Medium/Theater are the CSS-class-swap the code already does, now with three named
   steps instead of one.
4. **Placement, resolved with a recommendation (closing what the first pass left as OPEN-2).**
   Every real player surveyed across both prior passes keeps Fullscreen on the bar itself, with
   no exception found — so **Full stays its own bar icon**, unchanged in position from today,
   now wired to the real API. Small/Medium/Theater share ONE mechanism (an in-page CSS size
   swap) that Full does not, which is itself a reason to group them separately: **a three-way
   `ChipRadioGroup` "Size" row inside the gear**, beside the Frame row from §3 and the Language
   row from §6. This is the shape ADR 0046's guard already requires for a genuine
   single-choice, named-step control (`apps/studio/src/app/patterns.test.ts`'s "a single-choice
   control" row) — the same component the first pass already named for this job, just sized to
   three chips instead of three-radio-in-one-row-of-four. The owner's own sense of the bar's
   crowdedness can still move Full into the same row later; this is a recommendation, not a
   second research gap.

---

## 5. Consolidate scattered toggles into the settings gear

**Real-player finding, from both passes' sources, restated precisely for this decision.**
YouTube's bar (both passes' corroborated finding): **play/pause · seek bar · elapsed/total
time · CC quick-toggle · settings gear · miniplayer/theater · fullscreen.** YouTube's own
gear (confirmed again this pass, `itechguides.com` + `thetechgorilla.com`, fetched
2026-08-22): **Ambient mode, Quality, Playback speed, Captions/subtitles (with its own
language submenu)** — a flat, TEXT-labelled list of setting rows, not a second layer of
icons (both prior passes already established this: "YouTube's own gear submenu is text
rows"). Plyr's `settings` control is the same shape (`CONTROLS.md`, cited in the second
pass): a menu, not a bar's worth of buttons.

**The one thing this pass adds: whether a language picker should be a NESTED flyout
(YouTube's real shape: click "Subtitles/CC" → a second-level list slides in, with a back
arrow) or a flat row inside one gear menu.** This studio's own toolbar research already
settled the submenu question generally: `toolbars-and-formatting-controls.md`'s fifth pass
records that "'fold into submenus' runs against `ContextMenu.tsx:26-28`'s own stated
no-submenus decision" — the studio has already, independently, declined nested nav menus as
a UI shape it ships. **Recommendation: keep the gear FLAT — one level, no back-arrow
flyout** — and give the language picker its own row using a plain `<select>`, which is
already this exact studio's own shipped shape for "choose one of several languages" (see §6).
This is the more conservative, better-cited choice: it reuses two things the studio already
ships (a flat settings list, a `<select>` language switcher) instead of introducing a nested
menu pattern found nowhere else in the codebase.

**Recommendation — the exact split:**

| Stays on the BAR | Moves into the GEAR |
|---|---|
| Play/Pause | Captions **content** on/off — wait, see note below |
| Seek bar | On-screen text (lower thirds) |
| Elapsed/total time | Quote cards |
| **Fullscreen** (bar, per YouTube) | Camera angle |
| — | **Script text** (new, §2) |
| — | **Language** (new, `<select>`, §6) |

**Note on Captions:** YouTube keeps a CC quick-toggle on the bar itself (both passes
confirm this) precisely because captions are a near-universal, frequently-toggled control —
unlike the studio's other three layers, which are genuinely occasional. **Recommendation:
keep Captions as the one quick-toggle icon that stays on the bar**, matching YouTube's own
split exactly, and move only the three studio-specific overlay toggles plus the two new rows
(Script text, Language) into the gear. This is a smaller change than moving everything —
Captions already has its own bar icon today and should keep it; only the gear's CONTENTS
grow, from 3 rows to 5.

---

## 6. Subtitle language picker

**Real-player finding.** YouTube's gear → Subtitles/CC opens a language list (confirmed,
both passes). **This studio does not need to invent that mechanism — it already ships one,
verbatim, one file away.** `DeliverablesView.tsx`'s `Captions` node (`:503-570`) already
renders exactly this control:

```tsx
<label className="dl-lang">
  <span className="w-label">Language</span>
  <select className="ed-input dl-lang__select" value={languageId ?? ''} onChange={...}>
    <option value="">Original (the script)</option>
    {translations.map((item) => (
      <option key={item.id} value={item.id}>{item.language.trim() || 'Untitled language'}</option>
    ))}
  </select>
</label>
```

— sourced from `translationsOf(doc)` (`packages/core/src/translations.ts`), the SAME
`Translation[]` the Translations deliverable manages (ADR 0053, LANG-011). The switcher only
renders `{translations.length > 0 && (...)}` — availability is already data-gated exactly
per CLAUDE.md's rule, with no work needed to make it so.

**Recommendation: reuse this control verbatim, not a parallel invention.** Add the identical
`languageId` state + `<select>` shape to `PreviewLens.tsx`, placed as a row inside the gear
menu (§5). Wire it to feed `activeCaptionCues` a translation's per-section text instead of
the script's own body — the exact swap `Captions` already performs (`shown ?
captionsFromSections(translationSectionBodies(doc.sections, shown), rules) :
derivedCaptions(doc, rules)`, `DeliverablesView.tsx:522-527`). **Only the caption overlay's
text changes with the language pick** — the reading-surface script text (when the §2 toggle
is on) stays the original, exactly as `Captions`' own language switcher never touches
anything but its own cue list. No new mechanism, no new data: one more consumer of
`translationsOf`/`translationSectionBodies`, both already exported from `@katib/core`.

---

## The resulting coherent design — one picture

**Default state, nothing toggled by the writer:**

```
┌─────────────────────────────────────────────────────┐
│                                                       │
│              ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐               │
│                                                       │  ← .pv-stage, aspect from
│              │      Talking head      │               │    format.aspectRatio
│                (or the shot list's own                │    (16:9 long-video /
│               marked type for THIS section,            │    9:16 short-video);
│               when Frame = Auto, §3a)                  │    size = Small/Medium/
│              └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘               │    Theater in-page, §4
│                                                       │
│         [lower third / quote card / camera badge      │  ← only if the document
│          overlays, exactly as today, when present]    │    HAS that content
│                                                       │
│              ┌───────────────────────┐               │
│              │   caption cue text    │               │  ← CC on by default,
│              └───────────────────────┘               │    bottom-anchored (WebVTT)
└─────────────────────────────────────────────────────┘
 ▶  ──────●───────────────  ~00:42 / ~03:10  [CC]  ⚙  ⛶
```

**The bar, left to right:** Play/Pause (icon) → seek bar (slider) → `~elapsed / ~total` →
Captions quick-toggle (icon, only if `available.captions` — owner-confirmed to stay here,
§6/OPEN-3) → Settings gear (icon, only if the gear has ≥1 row to show) → Full screen (icon,
the one size step that keeps its own bar position — §4). **Nothing on the bar is a labelled
text button.**

**The gear menu, flat, one level, text rows — opened by the gear icon:**

```
On-screen text        [toggle]   ← only if the doc has lower-third notes
Quote cards            [toggle]   ← only if the doc has quote-card notes
Camera angle           [toggle]   ← only if the doc has delivery-marked shots
Script text            [toggle]   ← default OFF (§2)
───────────────────────────────
Frame     [Auto (from the shot list) ▾]  ← NEW, §3a — select, options = Auto +
                                             each profile.footageTypes label
Language      [Original ▾]        ← only if translations.length > 0 (§6)
Size          (Small · Medium · Theater)  ← NEW, ChipRadioGroup, §4 — Full stays
                                             on the bar, not in this row
```

**Size-control placement, decided (§4 closes what was OPEN-2):** Small/Medium/Theater are one
`ChipRadioGroup` row inside the gear — they share the CSS-class-swap mechanism, and every real
player surveyed keeps Fullscreen on the bar, so Full keeps its existing bar position and gains
the real Fullscreen API call. **Frame and Size are both single-choice controls but take
different shapes on purpose**: Frame is a `<select>` (eleven options — Auto plus ten footage
types — matching the shot list's own `footageType` `<select>` and the Language row); Size is a
`ChipRadioGroup` (three options, matching Editor width's own named-step precedent). The
studio already ships both shapes for exactly this distinction — a longer flat list takes
`<select>`, a short named-step ladder takes chips — so neither is invented for this document.

---

## OPEN DECISIONS — status as of the second pass, 2026-08-22

1. **CLOSED, by owner decision:** the default frame is configurable, not fixed (§3/§3a). What
   was open — "should this become pack data, now or later" — is answered: build it now, as
   `Format.defaultFrameKind` (§3a), because the owner is actively deciding this exact control
   this session, not a hypothetical future one.
2. **STILL OPEN, the one residual fork this pass could not close (§3a):** should the frame
   follow the shot list AUTOMATICALLY per section (reusing `cameraCutList`'s own mechanism on
   `footageType`), with the gear's `Frame` row only as an OVERRIDE — this document's
   recommendation — or should the gear's `Frame` row be the ONLY control, with no automatic
   per-section behavior at all (the more literal reading of "configurable from the gear")?
   Both are grounded; §3a lays out the evidence for each. **This needs one direct owner
   answer before the build brief is written**, because it changes the data shape (whether
   `preview.ts` gains a `frameCutList` function at all) not just a label.
3. **CLOSED, by owner decision:** the size set is four named steps, Small/Medium/Theater/Full
   (§4), not the three this document first proposed. §4's mapping table states plainly which
   two names match a real player mode exactly (Theater, Full) and which two are a named size
   band from a different taxonomy (Small) or carried on role alone (Medium) — read that table
   before citing "YouTube has four sizes" as the source for all four names equally.
4. **RESOLVED, with a recommendation (§4 closes what was OPEN-2):** Full stays its own bar
   icon; Small/Medium/Theater become one `ChipRadioGroup` row in the gear. Grounded in "every
   real player keeps Fullscreen on the bar" plus the mechanism split (CSS swap vs. real API);
   the owner can still choose to put all four in one place, but this is now a recommendation
   with a stated reason, not an open gap.
5. **CLOSED, by owner decision:** Captions stays on the bar (matching YouTube's own split,
   §5) — the owner confirmed this reading directly, so what was OPEN-3 in the first pass is
   settled: the gear's contents are the three overlay toggles, Script text, Frame, Language
   and the Size chip row; the bar's contents are Play/Pause, seek, time, Captions and
   Full screen.

---

## Rebuild plan, mapped to the current files

**`packages/core/src/types.ts`:** add two optional fields to `Format` (`:73-104`):
- `aspectRatio?: '16:9' | '9:16'` (§4, unchanged from the first pass).
- `defaultFrameKind?: string` (§3a, **new this pass**) — a `footage.*` id, the Auto frame's
  fallback when a section carries no shot mark and nothing else resolves it.

**`packages/packs/src/formats.ts`:** on `LONG_VIDEO_FORMAT`, set `aspectRatio: '16:9'` and
`defaultFrameKind: 'footage.talking-head'`; on `SHORT_VIDEO_FORMAT`, set `aspectRatio: '9:16'`
(no `defaultFrameKind` change needed unless its own genre convention differs — omission is
fine, per CLAUDE.md's per-type-data rule; the lens falls back to the same hardcoded string
only as a last resort).

**`apps/studio/src/pages/editor/preview.ts`:**
- No change to any timing function from the second pass (`withinSectionSeconds`,
  `graphicOverlays`, `cameraCutList`, `activeCaptionCues` all stay as rebuilt).
- `activeCaptionCues` gains an optional parameter for a `Translation`'s section bodies
  (mirroring `DeliverablesView.tsx:522-527`'s `shown ? captionsFromSections(
  translationSectionBodies(...)) : derivedCaptions(...)` swap) — a call-site change in
  `PreviewLens.tsx`, not new logic in `preview.ts` beyond threading the parameter through
  to `captionCuesWithTiming`'s existing `captionsFromSections` call.
- **New, §3a — only if OPEN DECISIONS item 2 resolves to "automatic, with override" (this
  document's recommendation):** add `frameCutList(doc, chapters, profile, wpm):
  { seconds: number; footageTypeId: string }[]` and `activeFrameKindAt(cuts, seconds): string
  | null`, built by copying `cameraCutList`/`activeCameraAt` (`:170-207`) verbatim and
  swapping `row.delivery` for `row.footageType` (both already `ShotRow` fields, same
  "empty means unset" shape) and `profile.deliveryMarks`/`deliveryMarkLabel` for
  `profile.footageTypes`/`footageTypeLabel`. If OPEN DECISIONS item 2 instead resolves to
  "manual only," skip this entirely — the gear's `Frame` `<select>` becomes the sole source
  of the active frame kind and `preview.ts` needs no new function.

**`apps/studio/src/pages/editor/PreviewLens.tsx`:**
- **Remove** the "Open in the script" button (`:368-379`) entirely.
- **Add** `onClick={() => onPick(block.sectionId)}` to `.pv-cue` (`:226-228`), the
  `tp-cue-open` pattern (§1).
- **Add** a `scriptText: boolean` key to the `visible` state shape (`:122-127`), default
  `false`; gate `.pv-scroll`'s render on it (§2).
- **Add** `frameKind: 'auto' | string` state (default `'auto'`) — the gear's `Frame` pick.
  Resolve the ACTIVE frame kind as: `frameKind !== 'auto' ? frameKind : (activeFrameKindAt(...)
  ?? format?.defaultFrameKind ?? 'footage.talking-head')` (§3a) if item 2 resolves to
  auto-with-override; or simply `frameKind ?? format?.defaultFrameKind ?? 'footage.talking-head'`
  with no per-section read if it resolves to manual-only.
- **Replace** the default-rendered `.pv-scroll` prose with a template slot showing the active
  frame kind when `visible.scriptText` is false — reuse `.dl-frame__slot`'s visual convention
  (`deliverables.css:643-660`), scaled to fill `.pv-stage`, labelled with
  `footageTypeLabel(profile, activeFrameKind)` (`@katib/packs`, already exported,
  `deliverableSpecs.ts:562-564`) rather than a hardcoded "Talking head" string (§3, §3a). A
  small new component, `FrameSlot` or similar, in `PreviewLens.tsx` itself (it has no other
  home) or beside `LowerThirdContent`/`QuoteCardContent` in `ScreenNotesView.tsx` if reusing
  its "content only, frame supplied by the caller" export shape.
- **Add** four new gear rows: "Script text" (toggle, wired to the new `visible.scriptText`),
  "Frame" (`<select>`, `Auto (from the shot list)` + `profile.footageTypes.map(...)`, wired to
  the new `frameKind` state, §3a), "Language" (the `DeliverablesView.tsx:571-580`-shaped
  `<select>`, wired to a new `languageId` state feeding `activeCaptionCues`'s new parameter,
  §6), and a `ChipRadioGroup` "Size" row for Small/Medium/Theater (§4; Full is not in this
  row — see next point).
- **Replace** `expanded: boolean` with a size state covering all four steps
  (`'small' | 'medium' | 'theater' | 'full'`, default `'medium'`) — the gear's `ChipRadioGroup`
  row sets Small/Medium/Theater; the bar's existing Full-screen icon button sets/clears
  `'full'` directly, wired to the real Fullscreen API (`element.requestFullscreen()` /
  `document.exitFullscreen()`), not only a CSS class swap (§4).
- **`.pv-stage`'s `aspect-ratio`** reads `format?.aspectRatio ?? '16 / 9'` instead of the
  hardcoded value in CSS — pass it through as an inline style or a CSS custom property set
  from the prop, since `preview.css` cannot read `Format` data directly.

**`apps/studio/src/pages/editor/preview.css`:**
- Remove the hardcoded `aspect-ratio: 16 / 9` from `.pv-stage`; read it from a custom
  property the component sets (`style={{ '--pv-aspect': aspectRatio }}` +
  `aspect-ratio: var(--pv-aspect, 16/9)`).
- Add the frame-slot styling, reusing `.dl-frame__slot`'s dashed-border, faint-ink convention
  (`deliverables.css:643-660`) scaled to fill the stage rather than a 4.5rem square — the
  label text is now a variable (the active frame kind's pack label), not a fixed string.
- Replace `.pv-stage--full`'s single CSS-only enlargement with THREE size rules —
  `.pv-stage--small` (`max-block-size: min(40vh, 22rem)`), `.pv-stage--medium` (`min(60vh,
  34rem)`, today's unrenamed default), `.pv-stage--theater` (`min(80vh, 48rem)`, today's
  `--full` renamed, not resized) — §4. A true `'full'` state needs no new stage sizing rule
  beyond what the Fullscreen API itself provides (the browser handles the viewport).
- Extend `.pv-settings__menu` to hold the four new rows (the `<select>` rows need their own
  layout rule beside the existing toggle-button rows; the `ChipRadioGroup` row reuses
  `.ed-status`/`.ed-status-btn`, its default class pair, or a gear-scoped variant).

**`apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx`:** no change required
unless the frame slot is built here as a shared content export; optional, per the
`PreviewLens.tsx` note above.

**Nothing else moves.** The within-section timing model, the safe-area containment rules,
and the icon set from the second pass are all unchanged by this pass — this document is
UX shape only, not mechanism.

---

## Sources, dated (this pass, 2026-08-22)

- [Google for Developers — YouTube Embedded Players and Player Parameters](https://developers.google.com/youtube/player_parameters) — fetched directly: minimum viewport 200×200px, 16:9 recommended minimum 480×270px, worked example at 640×360px. Fetched 2026-08-22.
- [YouTube Help — Change video player size](https://support.google.com/youtube/answer/6052392?hl=en) — fetched directly: the four named size modes (Default/adaptive, Theater, Full screen, Miniplayer), no fixed pixel numbers given for any. Fetched 2026-08-22.
- [YouTube Blog — New Default Size for Embedded Videos](https://blog.youtube/news-and-events/new-default-size-for-embedded-videos/) — fetched directly, historical: 640×385 default embed for 16:9 content. Fetched 2026-08-22 (dated as historical, not current, in the entry).
- YouTube settings-gear contents (Ambient mode, Quality, Playback speed, Captions/subtitles submenu) — search-aggregated (itechguides.com, thetechgorilla.com), corroborating and extending the first/second passes' own "quality/speed/captions/audio-track" finding. Checked 2026-08-22.
- Script-template genre survey ("talking-head video script" as one of the trade's named canonical structures; talking-head-as-base-shot with b-roll composited over it in explainer content) — search-aggregated across script-template and explainer-production sources. Checked 2026-08-22.
- Reused, not re-bought, from the existing corpus and this repo's own code: `research/video-player-and-preview-patterns.md` (bar/gear baseline, WebVTT caption defaults, the icon set), `research/transcripts-captions-and-translation.md` (the `Captions` language switcher's shape and its `translationsOf`/`translationSectionBodies` mechanism), `research/toolbars-and-formatting-controls.md` (the no-submenus finding), `commands.ts:1608-1638` (the Standard/Wide/Full named-steps precedent), `TeleprompterLens.tsx:345-352` (`tp-cue-open`, the in-house "click the content to jump to it" precedent), `deliverables.css:643-660` + `ScreenNotesView.tsx:416-455` (`.dl-frame__slot`, the studio's own template-placeholder visual law), `packages/packs/src/deliverableSpecs.ts:352-363` (`footage.talking-head` and the rest of the footage-type vocabulary), `packages/packs/src/formats.ts` (confirmed no `aspectRatio` field exists today), `apps/studio/src/app/patterns.test.ts` (the single-choice-control `<input type="radio">` guard and `ChipRadioGroup.tsx`).

### Second pass, 2026-08-22 — the configurable frame and the four-step size set

- [Boords — Free Storyboard Templates](https://boords.com/storyboard-template) — fetched directly 2026-08-22: film storyboard templates carry "Shot type and framing" as a named field on each individual frame (not a whole-board setting); separately notes planning "on-screen text and graphics alongside live-action or B-roll footage" for video storyboards, without a fixed per-frame origin-axis column in this particular free template. Cited for §3a's "per-frame shot-type assignment is real storyboard practice" claim.
- Google Display & Video 360 API — `VideoPlayerSize` enum (Small `<400×300`, Large `400×300–1280×720`, HD `≥1280×720`) — already in this document's first-pass sources (§4), re-cited in the second pass as the specific, named source for the owner's "Small" step, with the honest caveat that it is an ad-targeting taxonomy, not the YouTube player's own UI-mode vocabulary. No re-fetch needed.
- Reused, not re-bought, from this repo's own code, checked this pass: `packages/core/src/documentDeliverables.ts:79-104` (`ShotRow.footageType`, the per-row pack-declared id, "empty means unset"); `apps/studio/src/pages/editor/preview.ts:170-207` (`cameraCutList`/`activeCameraAt`, the exact mechanism shape §3a's `frameCutList` reuses, reading `delivery` — the model for reading `footageType` instead); `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx:454-464` (the shot list's own `footageType` `<select>`, the closer of the two `<select>` precedents for §3a's Frame row, over Language alone); `packages/packs/src/deliverableSpecs.ts:187-197,562-568` (`DeliverablesProfile.footageTypes`, `footageTypeLabel`, already exported from `@katib/packs`); `packages/core/src/types.ts:73-104` (`Format`, confirmed no `defaultFrameKind` field exists before this pass); `apps/studio/src/pages/preferences/PreferencesWindow.tsx:91,345-354` (`ChoiceGroup`, the studio's OTHER native-radio shape, checked and set aside in favour of `ChipRadioGroup` for this compact gear-row context); `research/shot-lists-av-scripts-and-paper-edits.md` (StudioBinder's own "Shot Type" column and the 2026-08-21 "which attributes are per-row" pass, both reused verbatim for the per-shot-grain claim, not re-fetched).
