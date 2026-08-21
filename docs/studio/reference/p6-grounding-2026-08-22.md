# Phase 6 — packaging fit — the grounded spec (2026-08-22)

**What this is.** The durable, on-disk grounding for Phase 6 (`phase-launchers-2026-08-21.md`
§"Phase 6 — Packaging fit"), one batched pass per the CLAUDE.md rule. Three items, all
extending the shipped Packaging surface (ADR 0024) rather than building a new one:

1. **Thumbnail/title safe-area guide** (PRESS-004) — overlay YouTube's real crop/UI zones
   (duration badge, progress bar, Shorts caption band, mobile-card crop) on the existing
   preview frame.
2. **Arabic title/caption rendering check** (ROOM-007) — honest RTL/mixed-script
   line-break/hazard findings shown on the frame, labelled, never scored.
3. **Story-spine trace** (PUB-017) — the Brief's `angle` traced through
   title/description/thumbnail/Shorts/quote-cards, a plain traceability view, no score.

**Why it exists.** Same standing rule as `preview-grounding-2026-08-22.md`: zero invention
— every element below is mapped to a real cited source and the exact shipped control it
reuses (file:line), or flagged as having none. ADR 0024 is the drawing law that binds all
three: a frame is DATA, never a file; nothing false is drawn; a number is a fact or a
labelled estimate, never presented as the other; no score, no verdict, no "does this match"
judgement anywhere (ADR 0004).

**Research base.** New corpus entries:
[`research/packaging-safe-area-and-crop-zones.md`](../research/packaging-safe-area-and-crop-zones.md)
(PRESS-004) and
[`research/story-spine-and-message-maps.md`](../research/story-spine-and-message-maps.md)
(PUB-017). Extended: [`research/rtl-and-localization.md`](../research/rtl-and-localization.md)
(ROOM-007, new "Extended 2026-08-22" section). Reused without change:
`research/register-and-language-variety.md` (the Arabic-gating convention),
`research/video-player-and-preview-patterns.md` (a boundary note only — its caption-overlay
grounding is a different feature, see §2's "Found along the way").

**Standing rules that bind every element below**
- **A frame is DATA and never becomes a file** (ADR 0024 §5). Any new overlay is drawn
  markup over the existing mock plates, never a generated image.
- **Limit vs. estimate stays typed apart** (ADR 0024 §3, `packagingProfiles.ts:12-26`). A
  real destination-stated number gets `limitSource`; everything else — which, for all
  three features here, is almost everything — gets `estimateSource` and is never
  coloured as an error.
- **No score, no verdict, no "matches"** (ADR 0004; ADR 0026's explicit refusal of
  brief-vs-script matching, `FR-U142`). This binds ROOM-007 and PUB-017 hardest: both are
  "state the fact plainly, let the writer look" surfaces, built on the same `ChapterFinding`
  ("Met"/"Not yet", word not colour, `packaging.ts:547`) and `PromiseStrip` (plain
  juxtaposition, no comparison logic, `PromiseStrip.tsx`) shapes already shipped.
- **Feature availability is DATA per project type** (CLAUDE.md). All three items gate
  through seams that already exist and are already null-safe: `packagingProfileId` (PRESS-004,
  ROOM-007's packaging half), `briefProfileId` (PUB-017), and — for ROOM-007 specifically —
  the real gating condition is "does this text have Arabic content," not "is this project
  Arabic," matching COMIC-010's own precedent exactly.

---

## Element-by-element grounding

### 1. Thumbnail/title safe-area guide (PRESS-004)

- **Real source:** MIXED — one official artifact, most numbers practitioner-estimate. Google
  Ads publishes a real transparent safe-zone overlay PNG for 9:16 video
  (`services.google.com/fh/files/misc/youtubesafezoneoverlay_vertical_final.png`, linked from
  [support.google.com/google-ads/answer/13547298](https://support.google.com/google-ads/answer/13547298?hl=en))
  and states the 9:16 / 1080×1920 resolution as real spec text — but the safe-area
  rectangle's own coordinates live only in the image, not in prose, and the article is
  written for ad inventory, not organic-Shorts UI specifically. Every SPECIFIC pixel number
  in circulation — the ~840×960 safe box, ~140px right-side button clearance, ~380px
  bottom clearance, ~100px top clearance, the duration-badge's ~4px corner offset and
  ~5%-of-height progress bar — comes from creator-tooling consensus (Kreatli, Kapwing,
  poster.ly, safearea.video, thumix.com, editthispic.com), independently convergent but not
  destination-published. The mobile home-feed 16:9→~4:5 thumbnail crop is a real, separately
  corroborated YouTube behaviour. Full citations and the exact numbers:
  `research/packaging-safe-area-and-crop-zones.md`.
- **Shipped control it reuses:** `.pk-thumb`/`.pk-thumb__plate`/`.pk-thumb__badge`
  (`apps/studio/src/pages/editor/packaging/PackagingPreview.tsx:52-76`,
  `packaging.css:355-415`) — the existing 16:9 mock plate with its absolutely-positioned
  duration badge, drawn honestly with a grey placeholder plate and a stated aspect ratio —
  and `.dl-sframe__plate` (`ShortFrame.tsx`, `documentDeliverables.ts`'s `shortFrame` pack
  data) for the Shorts 9:16 frame. The data shape to extend is `PackagingFieldRule`'s own
  `limitSource`/`estimateSource` split (`packagingProfiles.ts:28-41`) — a new profile block
  (e.g. `safeAreas` per surface, or per-zone entries under each `PackagingSurface`) follows
  the identical honesty contract already established for every other number on this page.
- **NEW surface?** New DATA (safe-zone geometry per surface, in the pack) and a new DRAWN
  overlay (absolutely-positioned zone rectangles/labels inside the existing plates) — no new
  frame, no new component family, no new interaction.
- **Open questions:** (a) whether the Shorts safe-zone overlay draws onto the existing
  `ShortFrame`/`.dl-sframe__plate` or the Packaging `thumbnail`-surface plate — the phase
  item says "Shorts caption band" but `ShortFrame` lives in Deliverables (ADR 0025), not
  Packaging (ADR 0024), so this may be a two-surface feature, not one; (b) exactly which
  zones to draw and label (all of: badge, progress bar, Shorts RHS/bottom/top bands, mobile
  4:5 crop bounds, or a subset) is a form decision for the build brief, not a research gap —
  every zone above has a citable number; (c) the mobile-crop zone is fundamentally different
  in kind from the others (a CROP boundary, not a covering overlay) and likely needs its own
  visual treatment (a dimmed/cut region rather than a labelled box) — flagged for the build
  brief, not decided here.

### 2. Arabic title/caption rendering check on the frame (ROOM-007)

- **Real source (mechanism):** real subtitle-QA tooling treats "does this render RTL
  correctly" as a distinct checkable fact — Subtitling.net names the same two hazard
  classes this studio already detects (base paragraph direction; mixed Latin/digit runs
  inside RTL text not breaking the layout); a dedicated "RTL Subtitle Fixer" product exists
  specifically because getting this wrong is a common real failure; captioning tools that
  advertise "preview true RTL flow" treat the rendered PREVIEW itself as the checked
  artifact. Unicode UAX #9 (`Bidi_Control` property) and W3C's bidi-controls guidance are the
  underlying spec, already cited and used by the shipped check. Full citations:
  `research/rtl-and-localization.md`'s new "Extended 2026-08-22" section.
- **Shipped control it reuses — almost the whole mechanism, none of it new logic:**
  `findBidiHazards(sectionId, sectionTitle, text)` (`packages/core/src/checks.ts:291`,
  COMIC-010) already implements both hazard classes over the identical `BIDI_CONTROL`/
  `arabicScriptShare`/`PREDOMINANTLY_ARABIC_SHARE` primitives the trade's own tools check
  for. It is a PURE function of `(sectionId, sectionTitle, text)` — nothing about it is
  section-specific in principle. **The actual gap:** `runChecks(doc)`
  (`checks.ts:611-624`) only ever calls it over `doc.sections`; Packaging text
  (`packaging.title`/`.description`/`.tags`/each `titles`/`thumbnailTexts` option) is
  invisible to the Findings system today — this is a missing CALLER, not a missing
  mechanism. Rendering honesty is already separately covered: `<Bidi>`
  (`packages/ui/src/bidi.tsx`) wraps every preview text slot in a real `<bdi dir="auto">`,
  so the browser's own bidi algorithm decides direction — and ADR 0024's own "Consequences"
  section already found and fixed the one real per-line bug that existed (the description
  fold needed `unicode-bidi: plaintext` per line, not one isolate around the block). The
  "Met"/"Not yet" plain-finding presentation (`ChapterFinding`/`.pk-findings`,
  `PackagingView.tsx:406-417`) is the shipped presentation shape to reuse for surfacing
  findings, rather than inventing a new findings widget on this page.
- **NEW surface?** Small. A new CALLER (`findBidiHazards` invoked over each packaging text
  field with its own pseudo-section id/label, e.g. `('packaging:title', 'Title', text)`) —
  no new detection logic. Whether the results render inline near the affected field (closer
  to where `CharacterCount` already sits) or in a small list beside the Preview frame (closer
  to `.pk-findings`) is a form decision, not a research gap.
- **Open questions:** (a) gate condition — per CLAUDE.md's "universal features gate on the
  real condition" rule, this should run whenever a packaging field's OWN text is
  Arabic-dominant or mixes scripts (reusing `arabicScriptShare`), not on "is this project's
  translation language Arabic" — the two are different facts and COMIC-010 already sets the
  right precedent by gating per-paragraph, not per-document; (b) whether to also flag the
  mobile-crop interaction found in `rtl-and-localization.md`'s "Found along the way" (Arabic
  thumbnail text "opens" on the right, the edge most exposed by the mobile crop) as part of
  this check or leave it to the safe-area guide (§1) — either placement is defensible, flagged
  for the build brief; (c) the `.pk-frame__title` single-`<bdi>` 2-line clamp is reasoned
  above to already be correct per UAX #9, but this is deduced, not directly tested against a
  real mixed-script title in the browser — a build pass should verify rather than assume,
  per the "verify, don't guess" rule.

### 3. Story-spine trace across packaging (PUB-017)

- **Real source:** the PR/communications trade's **message map** — "the one thing you want
  your audience to remember," then the key messages/proof points/stories built on it,
  explicitly used as "the foundation for everything you say… from PR and advertising to
  video, social media" (contentgrip.com, marshallpr.com, demandmetric.com — three converging
  independent sources). The AI "consistency checker" tools that exist in the trade
  (ClickUp, Glean) SCORE/flag deviations — exactly the fake-verdict shape ADR 0004 and
  ADR 0026 already forbid (`FR-U142`) — so they are named as the wrong precedent to follow,
  not evidence for a scoring feature. Full citations: `research/story-spine-and-message-maps.md`.
- **Shipped control it reuses:** `videoPromise()` (`packages/core/src/packaging.ts:683-700`)
  plus `PromiseStrip.tsx` is the studio's own message-map-shaped juxtaposition, already
  shipped: it reads the Brief's `key-message` field (via `briefProfile.promiseFieldId`,
  resolved at the call site in `EditorPage.tsx:3258-3264`, never hardcoded in core) beside
  the chosen Packaging title and the script's own hook line, and renders all three side by
  side with **no comparison logic whatsoever** — the writer's own eye does the checking,
  exactly matching how a real message map is used in practice. The story-spine trace is the
  same shape generalised to more downstream surfaces and a different Brief field (`angle`,
  `briefProfiles.ts:105` — journalism's angle, distinct from `key-message`, per ADR 0026's
  own citation; `angle` currently has NO reader anywhere in the codebase, confirmed by grep).
  Every downstream surface the phase item names already exists as a shipped record to read,
  no new record needed: Packaging title/description (ADR 0024), `ShortPlan.title/.hook/
  .coverLine/.caption` (`documentDeliverables.ts:217-228`, `shortPlanFor`), and quote cards
  (`ScreenNote` where `kind === 'quote-card'`, its `quoteText` field,
  `documentDeliverables.ts:141-168`, read via the already-shipped selector
  `screenNotesOfKind(deliverables, 'quote-card')`, `documentDeliverables.ts:901-904`).
- **NEW surface?** A new READER (walk the existing records, no new data) and a new VIEW — the
  `PromiseStrip`'s 3-item juxtaposition pattern generalised to N items (angle + every
  downstream text). Following `promiseFieldId`'s own precedent, the Brief field pointer
  should be pack DATA (a `BriefProfile` field, resolved at the call site) rather than a
  hardcoded `'angle'` string in core — the same "feature availability is data" seam
  `promiseFieldId` already uses.
- **Open questions:** (a) placement — a standing strip like `PromiseStrip` (always visible,
  chrome-level) versus a page reached from the tree like Packaging/Brief (ADR 0013) is a real
  design fork, presented below, not decided; (b) which project types even declare enough
  downstream surfaces to make a trace meaningful — a project with no `briefProfileId` has no
  Brief at all (already gates to nothing) and a project with no Shorts/quote-cards declared
  should simply omit those rows rather than showing an empty one, following the deliverables
  profile's own existing per-project-type gating; (c) whether an empty `angle` should still
  render the trace (showing where the idea WOULD appear) or show nothing — ADR 0026's "never
  a gate" rule points toward always rendering, empty-state included, matching how Packaging
  and Brief already behave with nothing written.

---

## Design forks (present, do not decide)

### Fork A — where the story-spine trace lives (ADR 0013)
- **A strip, like `PromiseStrip`:** always-visible, chrome-level, reusing the exact shipped
  pattern directly. Cheapest to build; risks crowding the project bar, which the promise
  strip already occupies, if a 5-surface trace needs more room than a 3-item strip does.
- **A page, like Packaging/Brief:** reached from the project tree, full width, room to show
  every surface's full text rather than a truncated strip. Matches ADR 0013's existing
  "one fact has one home" placement for anything bigger than a single glanceable line.
- Neither is evidenced as wrong; the promise strip's own 3-item version already proves the
  strip form works at small scale — whether 5+ surfaces still fit it is the open question.

### Fork B — whether ROOM-007's findings surface inline per field or in a list
- **Inline**, beside each field's own `CharacterCount` (`PackagingView.tsx`'s existing
  per-field note pattern) — closest to where the writer is already looking when they type.
- **A list**, beside the Preview frame, reusing `.pk-findings`'s exact shipped shape
  (`PackagingView.tsx:406-417`) — closest to the ADR 0024 "Consequences" precedent (the
  fold-block bidi bug was found and fixed as a frame-level concern, not a field-level one).
- Both reuse a shipped presentation primitive; which fits the page's existing rhythm is a
  form decision.

### Fork C — PRESS-004's Shorts overlay: one surface or two
- Restated from §1(c): the Shorts safe-zone overlay may belong on `ShortFrame`
  (Deliverables, ADR 0025) rather than — or in addition to — the Packaging preview's
  `thumbnail` surface, since Shorts artifacts live under Deliverables today. The owner/build
  brief decides whether this is one feature touching two files or two smaller ones.

---

## Elements with no real precedent found

None. All three items resolved to a real, cited precedent — PRESS-004 at MIXED confidence
(one official artifact, the rest practitioner-estimate, exactly ADR 0024's own established
estimate tier), ROOM-007 and PUB-017 at CONFIRMED confidence with a shipped studio control
already implementing most or all of the underlying mechanism.

---

## The file footprint P6's build will touch

**Data (packs):**
- `packages/packs/src/packagingProfiles.ts` — new safe-area zone data per surface (§1);
  possibly a `PackagingSurface`/profile-level addition, following the existing
  `limitSource`/`estimateSource` contract.
- `packages/packs/src/briefProfiles.ts` — a new pointer field analogous to
  `promiseFieldId` (e.g. `storySpineFieldId`) if PUB-017 follows that precedent (§3).
- `packages/packs/src/deliverableSpecs.ts` — only if Fork C puts the Shorts safe-zone
  overlay on `shortFrame`'s own data.

**Core (pure logic, testable without React):**
- `packages/core/src/checks.ts` — no new detection logic; a new small caller/wrapper over
  `findBidiHazards` for packaging fields (§2), and its own exported name
  (e.g. `findPackagingBidiHazards` or a `runChecks`-sibling).
- `packages/core/src/packaging.ts` — a new reader function generalising `videoPromise()`'s
  shape for the story-spine trace (§3) — walks `Packaging`, `ShortPlan`s, and quote-card
  `ScreenNote`s, returns a plain list of `{ surface, text }` (or similar), no new stored
  record.
- `packages/core/src/documentDeliverables.ts` — read-only; the selector this needs already
  exists and needs no change (`screenNotesOfKind(deliverables, 'quote-card')`,
  `documentDeliverables.ts:901-904`).

**Studio UI:**
- `apps/studio/src/pages/editor/packaging/PackagingPreview.tsx` +
  `apps/studio/src/pages/editor/packaging/packaging.css` — the safe-area overlay markup/CSS
  (§1) and, per Fork B, possibly the bidi-findings list (§2).
- `apps/studio/src/pages/editor/packaging/PackagingView.tsx` — wiring the new checks/findings
  into the existing field/preview layout (§2).
- `apps/studio/src/pages/editor/deliverables/ShortFrame.tsx` +
  `apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx` — only if Fork C's Shorts
  overlay lands here.
- A new component for the story-spine trace (§3, Fork A decides whether it is a
  `PromiseStrip`-adjacent strip component or a new tree-reached page under
  `apps/studio/src/pages/editor/`, name TBD by the build brief).

**Records (same commit as the code, per CLAUDE.md):** a new ADR (or ADR 0024 addendum for
§1/§2, since both extend the packaging-preview drawing law directly; a possible standalone
ADR for §3 if it introduces a new page/surface under ADR 0013), `roadmap.md`, `NOW.md`,
`HANDOFF.md`, and any `FR-U###` rows these features correspond to in `FEATURE-REGISTER.md`
(PRESS-004/ROOM-007/PUB-017 were not found as existing `FR-U###` rows — the register sweep
may need a new row, or these may be intentionally out of that ledger as adopted-not-recovered
features; verify at build time).

**Guards to keep green:** `apps/studio/src/app/vocabulary.test.ts` (no new writer-facing noun
collision — "safe area," "story spine" are new labels worth checking), `patterns.test.ts` (no
hand-rolled tab strip/radio/splitter if the trace view needs any), `precedents.test.ts` (any
genuinely new surface — the story-spine view, and the safe-area overlay if it is judged a new
surface rather than an extension of the existing frame — needs a `Precedent:` head-comment
line citing the corpus entries this spec names).
