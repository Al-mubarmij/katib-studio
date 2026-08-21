# Phase 5 — sourcing & disclosure — the grounded build spec (2026-08-22)

**What this is.** The durable, on-disk grounding for Phase 5 (`phase-launchers-2026-08-21.md`
§Phase 5, `roadmap.md`'s sequence, `atlas-sweep-youtube-2026-08-21.md` Theme 2): the
factual-creator discipline — attribution and disclosure, never a truth verdict — plus
**A4** (cut the two unused Material fields, Direct quotation and Rights), which
`OPEN-QUESTIONS.md` names as "Phase 5's first step." One batched grounding pass (CLAUDE.md's
"ground a whole phase in one pass" rule), covering A4 and all five Phase-5 items. **No
product code was written; this is docs only.**

**Owner's hard rule, restated.** Zero invention. Every new surface below is mapped to a
shipped studio control by file:symbol, or flagged honestly where none exists. Never a
credibility score, a truth verdict, or a claim that the studio checked anything (ADR 0004).

**A scoping note, upfront.** `STUDIO-IDEA-ATLAS.md` carries the FULL, far-future "room"-scale
ambitions behind three of these ids — ROOM-019 is literally typed `ARCH` there ("Rights and
Custody Room": ownership, permissions, consent, provenance, handling, applicability, expiry,
travel, revocation), INTEL-002 is the "Evidence-Condition Card" (origin, event/knowledge
clocks, acquisition, transformations, excerpt bounds, access limits, unknowns), PUB-025 is
"Editorial Relationship and Material-Access Disclosure" (commissioning, funding, hosting,
distribution, supplied access, restrictions, decision rights, disclosed/withheld/unknown +
review trigger). **`atlas-sweep-youtube-2026-08-21.md`'s "Take now" line already scoped each
down** to a small, cheap slice ("fills the Rights field... as pull-only reference" /
"how acquired, excerpt bounds, access limits, named unknowns, no credibility score" /
"composes who funded/supplied/restricted the video; extends the FTC note"), and this spec
grounds THAT slice, not the room. The gap between the two is real and is not being hidden —
see each element's own "not built here" note.

**Research base.** New corpus entry:
[`research/sourcing-disclosure-and-material-facts.md`](../research/sourcing-disclosure-and-material-facts.md)
(FTC 16 CFR 255.5 + .com Disclosures, DACS, First Draft News' five pillars, DAM rights/expiry
practice, archival "unknown provenance," checked 2026-08-22). Extended the same date:
[`research/research-materials-and-reference-readers.md`](../research/research-materials-and-reference-readers.md)'s
own A4 section, which resolves the "owner decision needed" conflict that entry left open on
2026-08-21.

**Standing rules that bind every element below**

- **Never a truth verdict, never a credibility score (ADR 0004).** Every field below is a
  plain, writer-DECLARED fact — how something was acquired, what limits it, whether its
  origin is known — never a computed rating, a colour, or a check the studio performed.
- **Pre-production only.** Nothing here needs the shot/finished video; every element is
  about text the writer already has (a Material, the script, the packaging description).
- **Feature availability as data.** Where a new field is a small addition to an existing
  pack-data shape (`briefProfiles.ts`, `packagingProfiles.ts`), it stays pack DATA, not a
  hardcoded YouTube-only string, per CLAUDE.md's per-project-type rule.
- **No AI, no automated verification.** Every fact is writer-typed. The studio does not
  check a claim, corroborate a source, or resolve an "unknown" — that is Deewan's world,
  out of scope here (`KNOW-024`'s "Claim-Check Packet" is explicitly a Theme-2 **take-later**
  item, not this phase).

---

## A4 — cut Direct quotation and Rights from Material (Phase 5's first step)

**Status:** DECIDED by the owner 2026-08-21 (`OPEN-QUESTIONS.md` §A4: "CUT BOTH... Not yet
built... the cut is Phase 5's first step"). This section grounds HOW to cut them cleanly —
it does not reopen whether to cut.

**The model today** (`packages/core/src/document.ts:152-186`):

```
export interface MaterialItem {
  id: string
  title: string
  source: string
  body: string
  quotation?: string   // "Direct quotation" — CUT
  rights?: string       // "Rights" — CUT
}
```

**Full file footprint** (every consumer found by `grep -rn "\.quotation\b\|\.rights\b"`,
excluding tests):

| File:line | What it does | What A4 requires |
|---|---|---|
| `document.ts:152-186` | `MaterialItem` type | Remove `quotation?`/`rights?` |
| `document.ts:563-570` (`createDocument`) | Carries `quotation`/`rights` forward from seed content, residue-free | Remove the two spread lines |
| `document.ts:2062-2063` (material patch/edit) | Trims and deletes an empty `quotation`/`rights` key | Remove the two branches |
| `document.ts:1332-1341` (`pullScreenNoteSourceQuote`) | Calls `screenNoteSourcePull`, copies `pull.quotation` into the quote card's `quoteText` | **Re-point, not remove — see below** |
| `documentDeliverables.ts:1106-1167` | `QuoteSourceMaterial.quotation`, `ScreenNoteSourcePull` union, `quoteSourceLookup`, `screenNoteSourcePull` | **Re-point the data source — see below** |
| `ktb.ts:815-840` (materials parse block) | `.ktb` validation, `optionalString(material.quotation, ...)` / `(...rights...)` | Remove the two `optionalString` reads; tolerant-read a document written before this change simply drops the keys (the same "no fabrication, just tolerant" rule ADR 0052 already used for `quoteFrom → quoteText`) |
| `MaterialReader.tsx:454-546` | The two `<textarea>`/`<input>` field blocks (Direct quotation, Rights) | Remove both blocks from `MaterialFieldStack` (both mounts: `MaterialView`, the pane's `PaneSection`) |
| `ScreenNotesView.tsx:95-97, 320-347` | The pull button UI: "Pull the source's exact words" / "records no direct quotation to pull yet" / "Link source passage" | **Copy stays close to identical — see below** |
| `documentDeliverables.test.ts`, `MaterialReader.test.tsx` | Existing coverage of the quotation field and the pull path | Update to the re-pointed shape |

**The load-bearing finding: re-point the pull, don't kill it.** `OPEN-QUESTIONS.md`'s A4
text assumes cutting `quotation` means "the pull falls back to its `no-quotation` message
forever." Tracing every consumer found something better already sitting in the same object
graph:

- `screenNoteSourcePull` (`documentDeliverables.ts:1156-1167`) calls `linkTouchingNote`
  (`:1061-1072`) to find the `MaterialPassageLink` touching the quote card's anchor — the
  same finder `screenNoteSource` (the attribution line) already uses, so a card can never
  pull from one Material while attributing to another.
- That link's `material` field is a `MaterialRangeAnchor` (`document.ts:250-252`, extending
  `DurableTextRange` — `textRange.ts:6-14`), which carries `quote: string`: the EXACT
  substring of `material.body` captured at the moment the writer ran "Link selection"
  (`MaterialReader.tsx:206-209`, requiring `end > start` — a captured quote can never be
  empty).
- This is not a hypothetical field — it is **already rendered today**, in the same pane, as
  "In this source" (`MaterialReader.tsx:345-347`), directly beside an honest
  attached/detached state (`:352-356`, ADR 0019: a re-edited Material body detaches the
  anchor visibly, never silently).

**Recommendation (not a decision): re-point `screenNoteSourcePull` from
`material.quotation` to `link.material.quote`.** Concretely: `quoteSourceLookup` stops
reading `material.quotation` and `screenNoteSourcePull` reads the quote straight off the
`MaterialPassageLink` it already resolved — no second material lookup needed for the
quotation itself (the material lookup is still needed for the title). This is MORE honest
than the field it replaces (machine-captured, never retyped, already carries a detached
warning) and needs no new field, no new UI, and no new mechanism. One consequence worth
flagging for the build brief rather than deciding here: the `'no-quotation'` branch of
`ScreenNoteSourcePull` becomes unreachable (a captured `quote` is never empty), which is a
genuine simplification opportunity — collapsing the union to `'available' | 'no-link'` and
retiring `ScreenNotesView.tsx`'s "records no direct quotation to pull yet" copy — but that
is a build-time call, not forced by this grounding.

**What does NOT change:** `screenNoteSource` (the attribution line, `:1074-1084`) already
reads `materialSource`/`.source`, never `.quotation` — untouched. `PassageLinks`'s own
rendering of `link.material.quote` (`MaterialReader.tsx:345-347`) is already correct and
needs no change; the quote-card pull is simply reading the SAME data through a second path.

**Tolerant read.** Following ADR 0052's own precedent (`quoteFrom → quoteText`, "no
fabrication, just tolerant"): a `.ktb` written before this change carries `quotation`/
`rights` keys on some materials; the reader (`ktb.ts:815-840`) simply stops reading them —
nothing on disk is rewritten until the writer next saves that material, and no document
fails to open because of stale keys.

---

## Element-by-element grounding (Phase 5's five items)

### 1. Sponsor/funding disclosure statement (PUB-025)

**Real source.** **16 CFR 255.5** (Disclosure of material connections) requires a clear,
conspicuous disclosure whenever a connection "might materially affect the weight or
credibility" of content and is not already obvious. [16 CFR 255.5, eCFR](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255/section-255.5).
**YouTube's own shipped control**: a "paid promotion" tick-box in upload details, which
triggers an automatic on-screen disclosure banner. [YouTube Help — Add paid product
placements](https://support.google.com/youtube/answer/154235). Checked 2026-08-22,
`research/sourcing-disclosure-and-material-facts.md` §1.

**Shipped studio control it reuses.** The studio already cites BOTH facts, as pack DATA:
`packagingProfiles.ts:89` (`paidPromotionNote`, naming YouTube's tick-box by description)
and `:95-97` (`disclosureNote`, citing the FTC's own "not enough in the description alone"
rule) — reused verbatim in `PackagingView.tsx:294-315`'s two `<p className="w-note">`
blocks. The current `disclosureLine` (`packagingProfiles.ts:186`) is ONE fixed sentence —
`'This video is sponsored. Thank you to [sponsor] for supporting the channel.'` — appended
verbatim by the "Add a sponsorship line" button (`PackagingView.tsx:278-292`), which is the
SAME compose-from-structured-data pattern the "Add the chapters" and "Add the sources"
buttons already use two blocks above it (`:230-277`, `appendToDescription(current.description,
chapterLines(chapters))` / `...sources`).

**New-surface? Small.** "Composes who funded/supplied/restricted the video" (the atlas-sweep
framing) means the ONE fixed sentence becomes a short, plain-fielded compose step, not a new
control family: 2–3 new optional fields (who funded/supplied the video; what, if anything,
they restricted) as pack DATA on `BriefProfile` (`packs/briefProfiles.ts:27-56`, the SAME
`BriefField[]` shape ADR 0026's four existing fields already use — `id`/`label`/`help`/
`shape`/`placeholder`, zero new core code), and a template that composes them into a line the
"Add a sponsorship line" button appends — the exact `appendToDescription` composer pattern
already shipped, just fed by fields instead of one static string. `disclosureLine` becomes
the FALLBACK when none of the new fields are filled (so an empty brief still gets a
reasonable starting sentence, matching ADR 0026's "an empty brief is a good brief" rule).

**Open questions.** Whether the composed fields live on the Brief (ADR 0026's existing node,
reusing its fields-are-DATA shape directly) or on Packaging itself (`packagingProfiles.ts`,
next to `disclosureLine`) is a placement call for the build brief — the Brief is the more
consistent home (it already asks "who funded/what/why" -adjacent questions and the fields
would need to be readable from Packaging either way, exactly as `sponsorSections` already
reads section roles from the open document today, `PackagingView.tsx:155`).

### 2. Claim + disclosure unit (PUB-008)

**Real source (mechanism).** The **FTC's ".com Disclosures" (2013)** guidance: a disclosure
must sit "as close as possible to the triggering claim," and if the claim moves, the
disclosure must move with it — a disclosure separated from its claim is not "clear and
conspicuous." [FTC — .com Disclosures (PDF)](https://www.ftc.gov/system/files/documents/plain-language/bus41-dot-com-disclosures-information-about-online-advertising.pdf).
This is the real-world statement of "a caveat can't be dropped when a line is trimmed" — the
regulator's own reasoning for the same failure mode, in a different medium. Corroborating,
not load-bearing: schema.org's `ClaimReview` binds a claim sentence permanently to review
metadata via `itemReviewed` — cited only for its "claim + bound metadata, one unit"
STRUCTURE, since its rating half is exactly the credibility-scoring shape ADR 0004 forbids.
Checked 2026-08-22, corpus §2.

**Shipped studio control it reuses.** The studio's OWN mechanism for "bind a note to an
exact phrase, and never let it silently detach" is the anchored-record family — the same
family `pronunciation-reshaping-grounding-2026-08-22.md` mapped for the pronunciation guide,
and the literal worked example is ADR 0072's `DoNotTranslate` (a fifth anchored kind added
two days before this pass): `RangeAnchor`/`captureDurableTextRange` (`document.ts:237-243`,
`:65`), the one `updateSection` re-anchor funnel (`:1098-1135`), Cut slice/restore
(`documentDeliverables.ts:946`, `:969`), `.ktb` validate + identity (`ktb.ts:256`, the
`claimDoNotTranslateIdentity` shape at `:1116`), Duplicate/import remint
(`documentDeliverables.ts:1269`), and visible detachment on a rewritten line (ADR 0019) —
a caveat bound this way CANNOT be silently dropped by an edit to the anchored words; it
detaches VISIBLY, exactly the FTC's "must move with the claim, or the failure is visible"
shape, just enforced by the substrate rather than a regulator.

**NEW surface? Yes, and it needs a design fork the grounding will not resolve — a real
hazard found in the studio's own code.** `derivedDocument.ts:43-55` states its own rule
plainly: what N9's repurpose (`File ▸ New from Script`) carries into a seeded Newsletter/
Thread/Article is the section's title, body verbatim, and ADR 0035's plain TextMark spans
(bold/italic/etc — safe because they are offsets over the SAME copied string); it explicitly
does NOT carry "the comments, the research links, the held beats... an anchored record
copied onto words in another document would anchor at nothing" — the new document's
sections are new objects with new ids, so a `RangeAnchor`'s `start`/`end` would point at
nothing. **If PUB-008's caveat is built as a seventh anchored kind (mirroring
`DoNotTranslate`), it inherits this exclusion — a claim's caveat would silently NOT travel
into a repurposed derived document, which is close to the exact failure PUB-008 exists to
prevent**, just relocated from "trimming a line" to "repurposing a script." Two honest
resolutions, presented, not decided:
- **(A) Bake the caveat into the copied TEXT at derive-time**, the way ADR 0072's
  `[kept as-is]` reaches Hand off — turn the anchored note into a literal bracketed phrase
  in the derived document's own string at the moment of copy, so it is no longer a separate
  anchor there (safe, because the derived document owns its own string from that point) but
  is still visibly present, requiring a deliberate delete rather than a silent drop.
- **(B) Warn, don't carry** — when N9 runs (or when a Cut removes an anchored passage), tell
  the writer a claim-caveat will not travel/will detach, echoing the Theme-8 "warn what
  breaks before a Cut" idea (CORE-016, not in this phase but the same shape) rather than
  silently dropping it.

**Open questions.** Where the anchor lives: on `ScreenNote` (extending the existing
`quote-card`/`on-screen-text` kinds, since a claim needing a caveat is often exactly the kind
of statement that gets on-screen treatment) or as its own new kind — a build-time call, not a
grounding gap, following ADR 0072's own worked precedent either way.

### 3. Materials rights & expiry tracker (ROOM-019)

**Status note.** A4 cuts the free-text `rights` field this item was originally scoped to
"fill" (`atlas-sweep-youtube-2026-08-21.md`: "fills the 'Rights' field you're already
deciding about"). Per `OPEN-QUESTIONS.md` A4: *"cutting Rights means Phase 5's rights
tracker (ROOM-019) is re-scoped from scratch when it is built, rather than inheriting a
dangling field."* This section grounds that from-scratch scope.

**Real source.** Digital-asset-management (DAM) and stock-footage systems carry a NAMED,
small set of facts per licensed asset — licence type, licensor/source, acquisition date,
**expiration date**, permitted channels, territorial restrictions, attribution requirement —
and flag or hide an asset once its expiration date passes. [Aprimo — Manage Digital Rights
and Usage Expiration in DAM](https://www.aprimo.com/blog/manage-digital-rights-usage-expiration-dam).
Checked 2026-08-22, corpus §5. Zotero's own field set (already in the corpus,
`research-materials-and-reference-readers.md` §3) confirms **Rights** as a real, named field
— the studio is not inventing the concept, only the old shape (one unstructured line) was
thinner than the real-world pattern.

**Shipped studio control it reuses.** The SAME `MaterialFieldStack` slot the old `rights`
field occupied (`MaterialReader.tsx:531-546`, now empty after A4) is the natural home for a
small, NAMED set of plain fields rather than one line — mirroring how ADR 0026's `MaterialItem`
already grew two fields the same way, and how the pronunciation entry just grew `variant`
(`pronunciation-reshaping-grounding-2026-08-22.md` element 4) as one more free-text field on
an existing type rather than a new record kind. A single DATE field (expiry) is new in KIND
for `MaterialItem` — the closest existing studio precedent for a plain, writer-set date is
the runtime target's own `minutes` number (ADR 0026, Properties ▸ Inspector) — a plain
number/date the writer types, never computed, never gating anything (ADR 0026's own "never a
gate" rule for the target applies identically here: an expired licence is a STATED FACT, not
a blocked action).

**Recommendation (not a decision): 3 small optional fields replacing the old single
`rights?: string`** — e.g. `licenceSource?: string` (from whom / under what licence, DACS's
"Gift of X, date" / "Purchased from X, date" phrasing as the placeholder shape),
`licenceNote?: string` (any restriction, in the writer's own words — the old field's free-text
spirit, narrowed), `expiresOn?: string` (ISO date, optional). All residue-free, all
tolerant-read, matching every other optional `MaterialItem` field's own pattern
(`document.ts:2062-2063`'s trim-then-delete shape). **Pull-only reference** (the atlas-sweep's
own framing): the expiry date is READ, never enforced — no export, no publish step, no Hand
off gate checks it. A plain `.w-stamp` (the shared "derived-or-declared plain fact" class
already used for the used/unused mark, `MaterialReader.tsx:794`, and reused studio-wide —
Library, Deliverables, Handoff, Findings, Teleprompter, Reels) is the right shipped control
for surfacing "expires 2026-09-01" or "no expiry set" beside a Material's row — a stated fact,
never a colour or a countdown.

**Open questions.** Field count and exact labels are a build-time call; the grounding's job
is the SHAPE (a short named set, not one line; an expiry date as its own field; pull-only,
never a gate) which is settled by the DAM precedent, not the exact three names above.

### 4. Richer honest material facts (INTEL-002)

**Real source.** **DACS** (Describing Archives: A Content Standard, the Society of American
Archivists' own standard) names, as separate elements: **Acquisition** (source, date, method
— written in practice as "Gift of X, date" / "Purchased from X, date"), **Scope and Content**,
**Conditions Governing Access** / **Physical Access** / **Technical Access**. [DACS 4.1 —
Conditions Governing Access](https://saa-ts-dacs.github.io/dacs/06_part_I/05_chapter_04/01_conditions_governing_access.html).
**First Draft News'** five pillars (Provenance/Source/Date/Location/Motivation) name what a
"named unknown" looks like in practice — a verifier states which pillars are known and which
are not, rather than presenting an unexamined item as uniformly solid. [First Draft News —
Verifying Online Information](https://firstdraftnews.org/long-form-article/verifying-online-information/).
Checked 2026-08-22, corpus §3–4.

**Shipped studio control it reuses.** Same `MaterialFieldStack` slot family as element 3 —
`MaterialReader.tsx`'s Title/Source/body block, all plain inputs the writer fills. "How
acquired" and "access limits" map directly to DACS's Acquisition and Conditions-Governing-
Access elements (both plain free text, exactly the existing field pattern); "named unknowns"
maps to a plain, optional note field ("What I don't know about this source") rather than
per-pillar structured fields — First Draft's FIVE pillars are a verifier's checklist for an
active investigation, not a form shape any surveyed tool ships as five separate boxes; the
honest, non-invented shape is ONE free-text field the writer uses however the five pillars
suggest, matching the studio's consistent free-text-not-controlled-vocabulary choice already
made for `rights`/`quotation`/(ADR 0065's) `transliteration`/(the pronunciation-reshaping
spec's) `variant`.

**NEW surface? Small, additive.** Two or three more optional plain fields on `MaterialItem`
(how acquired, access limits, an "unknowns" note) — same shape and same file
(`MaterialReader.tsx:475-487`'s existing Source field is the closest sibling: a labelled
`<input>`/`<textarea>`, `dir="auto"`, a placeholder example, `onEdit(material.id, {...})`).
**"Excerpt bounds"** needs NO new field at all — it is already answered by the passage-link
mechanism A4's grounding surfaced: `link.material.quote` + `link.material.state`
(`attached`/`detached`) already say exactly what excerpt was taken and whether it still
matches the source's current body (`MaterialReader.tsx:345-356`). This is worth stating
plainly: of INTEL-002's four take-now facts (acquired/excerpt-bounds/access-limits/unknowns),
one is already shipped, unrecognized as answering this need until this pass traced it.

**What is deliberately NOT built here.** The Atlas's full "Evidence-Condition Card" also
names "event/knowledge clocks" and "transformations" (INTEL-002's ARCH-scale ambition) —
neither is in the atlas-sweep's take-now line and neither is grounded here; a future session
adopting more of INTEL-002 needs its own pass.

**Open questions.** None load-bearing — this is a field-shape addition to an existing,
already-editable surface, not a new mechanism.

### 5. Unknown-provenance label (CORE-013)

**Real source.** Archives have a real, named way to state "we don't know where this came
from": an unidentified creator/collector is recorded as **"Private Collection"** (name
withheld/unknown) or **"Unidentified [Dealer/Creator]"**; items gathered without a clear
single origin are filed as an **"artificial collection"** rather than assigned a false
provenance. [Saint Louis Art Museum — Provenance Research, Keywords & Terminology](https://research.slam.org/provenance/keywords).
This corroborates the Atlas's own framing (`STUDIO-IDEA-ATLAS.md:309`: "Imported work can be
fully preserved while honestly saying its earlier provenance is unknown") — a real
institution treats "unknown" as a plain, sayable STATE, never a gap to hide or a reason to
discard the material. Checked 2026-08-22, corpus §6.

**Shipped studio control it reuses.** The `.w-stamp` class (already the studio's shared
"plain declared/derived fact" visual — used for the used/unused mark
`MaterialReader.tsx:794`, and across Library/Deliverables/Handoff/Findings/Teleprompter/
Reels) is the exact right shipped control: a plain-text stamp beside a Material's title or
row reading "Source unknown," set by the writer (never derived, never inferred — no
detector, no AI), the same posture the used/unused mark already has except writer-DECLARED
rather than link-DERIVED. The closest existing "the writer states a plain either/or fact
about a Material" precedent is the very Rights/Acquisition fields elements 3–4 add — a
`sourceUnknown?: boolean` (or a small enum if a reason is worth naming, e.g.
`'unknown' | 'anonymous-by-request'`) is the same kind of small, optional, residue-free
addition.

**NEW surface? Small.** One boolean/enum field plus one `.w-stamp` rendering — no new
mechanism, no new pattern (`patterns.test.ts` needs no new row; a `.w-stamp` beside a Title
field is not a new interactive pattern, just a new instance of an existing one, the same
posture the used/unused mark already established as precedent-clear).

**Open questions.** Whether this needs its own field or is folded into element 4's
"acquisition" field (leaving it blank/marked vs. a dedicated flag) is a build-time call — the
archival precedent supports either (a "Private Collection"/"Unidentified" label IS itself an
acquisition-field value in real finding aids, not a separate flag), so grounding does not
force a single shape here.

---

## Design forks (present, do not decide)

### Fork A — PUB-008's derived-document hazard (element 2)

Restated: bake the caveat into copied text at derive-time (matches ADR 0072's `[kept as-is]`
precedent exactly) vs. warn-but-don't-carry (matches the Theme-8 CORE-016 "warn before a Cut"
shape). Both are real, cited patterns already in the studio's own practice; neither is
built. The owner decides which failure mode is worse — a caveat baked permanently into a
repurposed document's own words (which the writer must then deliberately edit out) vs. a
warning the writer can dismiss and still lose the caveat.

### Fork B — where PUB-025's new fields live (element 1)

The Brief (ADR 0026's existing `BriefField[]` shape, reusing the pack-data pattern directly)
vs. Packaging (`packagingProfiles.ts`, beside the existing `disclosureLine`). Both are cited,
shipped seams; the Brief is the closer conceptual fit (pre-production planning facts) but
Packaging is the closer USAGE fit (this is where the disclosure line gets composed and
appended). The owner decides.

### Fork C — CORE-013 as its own field or folded into acquisition (element 5)

A dedicated `sourceUnknown` flag vs. treating "Private Collection"/"Unidentified" as a
plain VALUE of element 4's acquisition field. The archival precedent supports either shape.

---

## ADR-0013 placement

All five elements plus A4 extend **existing** homes — no new top-level surface, no ADR-0013
exception:

- **A4, elements 3, 4, 5** (Materials fields) — the Materials pane, `MaterialReader.tsx`,
  already under ADR 0031/ADR 0040's placement. One fact, one home: a Material's own facts
  stay on the Material.
- **Element 1** (sponsor disclosure) — Packaging (`PackagingView.tsx`), already under ADR
  0024, with a possible field-source in the Brief (ADR 0026) per Fork B.
  Either way, no new tree row.
- **Element 2** (claim + disclosure) — the Canvas, via the anchored-record family, exactly
  where every other anchored mark already draws (comments, screen notes, do-not-translate,
  the planned pronunciation guide) — plus whatever N9/Hand off consequence Fork A resolves.

---

## The file footprint P5's build will touch (for the orchestrator's parallelism judgement)

**Shared, sequential-risk files** (touched by A4 AND at least one other element — build A4
FIRST, as its own commit, before starting the rest, per `phase-launchers`' own framing of A4
as "Phase 5's first step"):

- `packages/core/src/document.ts` (MaterialItem type, create, patch, the pull function)
- `packages/core/src/documentDeliverables.ts` (`QuoteSourceMaterial`, `screenNoteSourcePull`)
- `packages/core/src/ktb.ts` (materials parse block)
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx` (ALL of A4, 3, 4, 5 touch this
  one file's `MaterialFieldStack` — these three are NOT safely parallel in separate
  worktrees without a merge; do them as one sequential unit or one combined commit)
- `apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx` (A4's pull UI text)

**Independent, safely-parallel files:**

- Element 1 (sponsor disclosure): `packages/packs/src/briefProfiles.ts` and/or
  `packages/packs/src/packagingProfiles.ts`, `apps/studio/src/pages/editor/packaging/PackagingView.tsx`
  — touches none of the Materials files above.
- Element 2 (claim + disclosure): a new anchored-record family, most likely
  `packages/core/src/document.ts` (the re-anchor funnel) and `documentDeliverables.ts` (Cut
  slice/restore, per ADR 0072's own checklist shape) — **this DOES touch `document.ts`,
  making it sequential with A4/3/4/5 if built in the same session**, plus canvas rendering
  (`apps/studio/src/pages/editor/canvas/`) and possibly `derivedDocument.ts` for Fork A.

**Recommended build order:** A4 alone (commit) → elements 3, 4, 5 together (one
`MaterialReader.tsx` pass, since all three touch the same field stack — commit) → element 1
(independent, any time, safely parallel in its own worktree) → element 2 last (the only
logic-bearing, anchored-record-family element; needs its own design-fork resolution first).

---

## Flags — no real precedent found

None. Every element resolved to a real, cited precedent (regulatory, archival, or
DAM-industry) or to an already-shipped studio mechanism (`link.material.quote`). The one
genuinely open architectural question (Fork A, PUB-008 vs. N9's repurpose) is not a
precedent gap — both resolution shapes are already attested in the studio's own code
(ADR 0072's `[kept as-is]`, the Theme-8 "warn before a Cut" idea) — it is a product decision
between two real options, correctly left to the owner rather than resolved here.
