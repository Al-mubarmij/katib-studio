# Roadmap

_This file owns SEQUENCE: what is adopted to build, in what order, and what is named so it
cannot be lost. It is a WINDOW like `NOW.md` (ADR 0109 + addendum): shipped sequence moves
verbatim to [`reference/roadmap-archive-2026-08.md`](reference/roadmap-archive-2026-08.md)
and [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md)
— each unit's authoritative record is its ADR — and this file holds only what is LIVE.
The founding rule stands unchanged (2026-08-12): a capability ships with its complement,
or gets cut on purpose in an ADR (ADR 0008) — never by leaving it off a list._

## Where the studio stands

**Everything sequenced to date has shipped.** Phases 0–5 of the build-plan ledger, the
N1–N8 sequence, N9–N10, the F1–F11 production-run fixes, the de-personalization pass, the
Arabic & translation wave, P4–P11, the Idea-Atlas adopted set, and the end-to-end batch
sequence A–E are all shipped history — the full sequenced text is in the archive, the
records are the ADRs (through 0108 at the time of this rewrite), and **the end-to-end goal
is MET**: one real YouTube project, idea → Hand off, English and Arabic, fresh-browser
verified (P13, `reference/p13-end-to-end-acceptance-2026-08-23.md`; Batch D's precedents
exceptions table emptied by ADR 0100; Batch E is that P13 run). Two statuses corrected
from the archived text, which had gone stale: the teleprompter options row SHIPPED (ADRs
0083/0084, follow-ups in OPEN-QUESTIONS §A8), and `FR-U059`'s preflight report SHIPPED in
N7 (ADR 0036).

**The data-safety readiness phase SHIPPED complete 2026-08-26** (ADRs 0111–0115: persistent storage, PWA installability, the honest storage surface, the automatic `.ktb` safety copy — live-verified; its sequenced section is in the archive verbatim; the one residual is owner-only, OPEN-QUESTIONS §A14). **The launch-hygiene &
deployability phase SHIPPED complete 2026-08-26** (ADRs 0116–0121: LICENSE + font-license
compliance, the Playwright junk untracked, the root README, the `_headers`/`_redirects`
deploy config live-verified from the built bundle, Dependabot recorded as dormant-but-ready and in fact never delivered — the mirror filtered `.github` out, closed by ADR 0160; its
sequenced section is in the archive verbatim; residuals are owner-only — the license
override §A15 and the NAME question, assessment §11 item 3; the repo split is DONE — ADR 0160
made GitHub the working repository and moved the gate into CI, superseding ADR 0116's
"out of scope" line). **The accessibility & real-browser hardening phase SHIPPED complete 2026-08-26**
(ADRs 0122–0126: runtime axe in the per-commit gate with every verified violation fixed,
the shared focus trap + the `inert` shell, the logical-CSS stylelint law, and the
three-engine Playwright acceptance — 60 passing, OPEN-QUESTIONS §B6 and B3 closed, one
honest new row B12 opened for Firefox's Arabic-typing scatter; its sequenced section is
in the archive verbatim). **The performance & resilience phase SHIPPED complete
2026-08-26** (ADRs 0127–0131: the top-level error boundary + loud export/save
failures, the size-limit budget in the per-commit gate, code-splitting at the one
real seam — entry JS −50% gzip, throttled first-load −40% — and the measured
large-project pass: typing 88 → 16 ms/key, zero long tasks; its sequenced section is
in the archive verbatim; the assessment's §8.13 row is closed in place; the one
owner residual is §A16, the deliberately-not-built "clear local data" hatch).
**The memory phase SHIPPED complete 2026-08-31** (ADR 0153: the ~1.3 GB
Safari-tab report root-caused by measurement and closed in three gated units — byte-bounded
`Uint32Array` derivation caches, the per-keystroke closure-retention chain cut, one document
walk per keystroke; measured on the final build: typing retention 80.1 MB climbing → 3.9 MB
plateau, WebKit typing footprint 450–650 → 249–322 MB, idle Δ+113 → Δ+5 MB; its sequenced
section is in the archive verbatim; two named leftovers are OPEN-QUESTIONS B19).
**A section divides at the caret and joins back, shipped 2026-09-03** (ADR 0166) — an
owner-reported gap outside the road, not a row of it: the studio could add an empty
section and remove a whole one, and nothing in between, so dividing a long section meant
cutting and pasting the words, which detached every comment, source link, shot row,
screen note, do-not-translate mark, pronunciation anchor and breath mark riding on them.
Two pure inverse operations carry every one of those across the cut by the text it holds,
with three rows in Insert (`Split "…" here` ⌥⌘K, `Insert a section here`, `Join with "…"`
⌥⇧⌘K — Shift inverts, as ⌘Z and ⇧⌘Z already do here)
and a new corpus entry grounding the form (`research/splitting-and-joining-text-units.md`).
**And the destination is not reached** (NOW.md §1–§2, ADR 0154): the Charter names five
formats and the studio has one project type. **The road is the type sequence, directly
below.** The native mobile shell stays adopted and in build (ADR 0110). Everything ELSE
still needs the owner to adopt it (ADR 0006), checked against working software.

## The road — one project type per Charter format (ADR 0154)

Set 2026-09-02 on the owner's direction to stop polishing the one type. Each row is a
project type a writer can START, with its own tree, packaging, deliverable set and hand
off, in English and Arabic; each is grounded by ONE spec page the owner approves before
any code (the website's lesson, ADR 0151 addendum 2) and lands as gated units. Building
each one is also how the video assumptions surface: the Newsletter, Thread and Article
Formats named only `publish.long-video` in `deliverableSetIds` until the Campaign gave them
a second set (`packages/packs/src/formats.ts`, ADR 0158).

- [x] **The seam under every row — capability follows the document (ADR 0169, 2026-09-04).**
  The owner's report: "in the YouTube video project, the newsletter and thread are treated
  like the script as they have the full feature scope." They did. A Newsletter document
  showed YouTube packaging, the shot list, on-screen text, quote cards, captions, the
  pronunciation guide, the teaser, a speaking figure and a runtime target, because those
  hung off the PROJECT type rather than the document's Format. Two declarations were added
  as pack data — `Format.packagingProfileIds` and `DeliverableNodeSpec.requires` — and the
  spoken figures, the three format-bound lenses and the two Marks rows now read the Format.
  Audited first (`reference/format-scope-audit-2026-09-04.md`); the audit also reports what
  is NOT a leak, and that neither the checks list nor the craft catalogue holds a video-only
  item, so neither got a seam it does not need. `deliverableSetIds` is untouched here — that
  is row 5's and the type rows' line to move.

- [x] **0 · The first copywriting project type — the CAMPAIGN, unit 1 shipped 2026-09-03**
  ([ADR 0158](decisions/0158-the-campaign.md), spec
  `reference/copywriting-studio/04-the-campaign.md`). Set 2026-09-03 by the owner
  (OPEN-QUESTIONS §A20): the Copywriting family leads the road. Method as written —
  discovery research (`research/copywriting-deliverables-and-tools.md`,
  `research/copywriting-studio-features.md`), then the one solution in parts
  (`reference/copywriting-studio/INDEX.md`), then the type's own spec as part 4. The first
  spec copied the video type's skeleton and was rejected (archived); the Campaign is the
  answer to it — one Message and every asset cut from it, handed over as one copy deck.
  Unit 1 is pack data alone: the type, the Message Format, the campaign brief, the
  derivation seam (ADR 0038), the copy-deck recipe and its Arabic overlay. It made the
  three written formats the first to declare TWO deliverable sets, and it exposed the two
  places that assumed a video — Hand off requiring a deliverables profile it never used,
  and `exportLabelsFor` unable to be handed "no deliverables" — both fixed at the seam.
  **The family is not finished:** the Campaign is its shared CORE, and the eight surfaces a
  copywriter is hired to produce are the section below. Part 4 §7's four named units
  (destination profiles for copy, the designer's per-page notes, the version panel,
  cross-project reuse) each sit under a row there. Part 1's three remaining owner calls were
  decided 2026-09-05 under "you recommend and continue", each overturnable in one line
  (OPEN-QUESTIONS §A23, [ADR 0202](decisions/0202-the-copywriting-surfaces-road.md) §3).
  Two defects found by building it are now closed, each as its own unit: the caption
  leak in `editorHandoffHtml`, which hit every non-spoken document in a VIDEO job too
  (ADR 0156), and the "from Script" menu literal a campaign's writer reads (ADR 0167).
- [ ] **0b · Hand off by link — the second destination beside the packet.** Recommended
  2026-09-03 to sit HERE, between the first copywriting type and Newsletter, because by then two
  project types exist and that is what proves the link is per-type pack data rather than
  video-shaped. The writer picks a recipient pack that already exists (`turnoverPresets`,
  ADR 0103) and gets a link instead of a zip; the recipient reads without an account and without
  JavaScript, comments, and the notes come home through `restoreRangeComments` and `matcher.ts`,
  with everything the matcher cannot re-anchor shown as a loud orphan. What leaves the machine is
  the rendering the studio already builds — never the `.ktb` — so no ADR supersedes anything:
  the Charter has no local-first line, and `NOW.md` §1's is not engaged by a rendered copy the
  writer pushes. Grounded by three research entries landed 2026-09-03; the recommendation, the
  architecture, the units and the cost are
  [`reference/cloud-handoff-recommendation-2026-09-03.md`](reference/cloud-handoff-recommendation-2026-09-03.md).
  Its ADR lands with unit 1, after the owner rules (OPEN-QUESTIONS §A21). **Explicitly not sync,
  not backup and not co-editing** — off-device backup is the separate decision that does need a
  ruling on `NOW.md` §1, and the persistence-store unification is ITS first unit, not this one's.
- [ ] **1 · Newsletter — ABSORBED into the copywriting family's C3, 2026-09-05** (ADR 0202,
  OPEN-QUESTIONS §A23). The format, the email export and the repurposing target exist (the
  paginated preview is declared, not built; verified 2026-09-03), and the bridge is small and
  standards-backed (subject/preheader lengths, plain-text part, links list, image slots,
  send-ready export). None of that changed. What changed is that it is one row with the email
  sequence rather than a row of its own, on the feature map's own words (part 2 §4: "the two
  should be one decision, not two"). `format.newsletter` is untouched and a writer still starts
  a newsletter. The spec page is C3's.
- [ ] **2 · Article** — headline, dek, sections, closing ask exist; bridge: description/SEO
  fields, pull quotes, image slots, CMS-ready export. Spec page first.
- [ ] **3 · Social thread** — hook, points, closing post exist; bridge: per-post length
  against the platform's published limit, media slots, the thread as a numbered export.
- [ ] **4 · Short as its own project type** — today a document inside a video project
  (ADR 0135); its own start and its own set.
- [x] **5 · A guard that makes the gap impossible to hide** — **shipped under ADR 0157**;
  the row moved verbatim to
  [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

## The copywriting family — the eight surfaces, and the mechanisms under them

_Rewritten 2026-09-05 ([ADR 0202](decisions/0202-the-copywriting-surfaces-road.md)). It replaces
"Row 0's mechanisms, scoped" (2026-09-04), which is now verbatim in
[`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md). That section
listed fourteen MECHANISMS, one per difficulty in
[`01-pains-and-answers.md`](reference/copywriting-studio/01-pains-and-answers.md), so the road
after the Campaign was a list of answers to problems and never a list of what a copywriter is
HIRED to produce. That list was already written, in the archived 2026-08-11 pass: eight surface
archetypes over one shared core
(`docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`
§2A, the table at lines 74–83; the shared-versus-pack split is §2B at lines 87–100). The rows
below are those eight. The fourteen mechanisms are all still here, under their own M ids so the
ADRs and pull requests citing them stay true, each sitting under the core or the one surface it
belongs to._

**Why a surface is a row and a mechanism is not.** §2A's claim is that "the difference between
'a naming studio' and 'a microcopy grid' is a manifest, not a codebase" (:102): one authoring
core, and a pack declaring **length unit · structure schema · applicable craft lenses · preview
mode · export target** (:70). A mechanism is therefore either part of the core, built once and
had by every surface, or one of a pack's five declarations. Neither of those is something a
writer starts, and ADR 0154's rule for the road above is that a row is something a writer starts.

**Where a surface lives is that surface's own question, and C1's is answered.** The feature map
writes these as project types with their own hand-offs
([`02-feature-map.md`](reference/copywriting-studio/02-feature-map.md) §4); ADR 0201 ruled the
ad matrix is a Campaign DELIVERABLE cut from the Message on the prose canvas, not a project type
beside it. Both hold, because a surface is pack data either way (ADR 0002, and the
feature-availability rule): what its spec decides is whether a writer reaches it by starting a
project or by deriving a document from a Message. ADR 0201 has decided that for C1. Each other
row decides it in its own spec page, before code, as row 0 did.

**This section schedules ONE row** (ADR 0006): C1, which `NOW.md` §3 already carries as the next
unit. C2 to C8 are named and ordered so nothing is lost by omission, and each still needs its own
spec page the owner sees before any code.

### The shared core, and what is already on it

§2B's core list (:89–93) is the editor engine and its op-log, versions and the Take/variant
primitive, the Client/Brand object copy is written against, the craft-lens engine with its lenses
declared per pack, and the preview, export, shortlist and annotation frameworks. In this studio
that core is the **Campaign** (row 0 above, ADR 0158) and the mechanisms below. Two of them, M2
and M11, are the studio's own additions to §2B rather than anything the archive named: the
promise pair is ADR 0133's mark, and the two-language pair is ADR 0183's language-equality law,
which the 2026-08-11 pass predates.

| Mechanism (part 1's pain) | Its place in §2B | State on 2026-09-05 |
|---|---|---|
| **M1** the campaign that knows itself | the Client/Brand object and the editor engine (:90–91) | in PR [#68](https://github.com/Al-mubarmij/katib-studio/pull/68), ADR 0193, with M2 and M3 |
| **M2** promise pairs across documents | the studio's own (ADR 0133), not §2B's | in PR #68 |
| **M3** claims carried by their proof | the Client/Brand object's material half (§3) | in PR #68 |
| **M4** the reader's own words | the same material seam, doing a third job (part 1 §4) | not started; no branch at 2026-09-05 |
| **M6** options with their reasons | "the **Take/variant** primitive (every deliverable needs 'keep alternate versions')" (:91) | in PR [#66](https://github.com/Al-mubarmij/katib-studio/pull/66), ADR 0194 |
| **M7** the version panel and the change note | "versions" (:91) | in draft PR [#71](https://github.com/Al-mubarmij/katib-studio/pull/71), ADR 0198, landed in part: the History field and the hand-off pass-through are the next M7 unit |
| **M10** mandatories and disclosure | the craft-lens ENGINE is core, "lenses are *declared per pack*" (:92) | in PR [#65](https://github.com/Al-mubarmij/katib-studio/pull/65), ADR 0191 |
| **M11** the Arabic as its own write | the studio's own (ADR 0183), not §2B's | shipped in part 2026-09-05, ADR 0203: the Arabic goes out, a note per language, the `translation` check; the bilingual deck page, `.docx`/print and the per-language cap stay open |
| **M12** the deck, its missing-list and its packs | "export framework" is core, the export ITSELF is per pack (:93, :100) | in PR [#64](https://github.com/Al-mubarmij/katib-studio/pull/64), ADR 0195; the notes reach File ▸ Export ▸ Word and PDF since 2026-09-05 (ADR 0209) |

**M15 stays out** (part 1 §15, part 2 §5): cross-project reuse, review states and a paid
pre-launch panel each need a decision before any surface relies on them. Reuse is decided at C5
below; the other two are named and scheduled nowhere.

**The seven seams the surfaces share** (part 2 §5), each data-declared so a surface carries only
what it declares: **1.** a destination profile declaring its own fields, caps, postures and
preview slots (today the fixed YouTube six, `packaging.ts:52`); **2.** checks declared per format
with copy's own finders (today one list for every document, `checks.ts:641`); **3.** a craft
catalogue declared per project type (today one list in core, `craft.ts:58`); **4.** a per-section
note that goes out, in the deliverables seam ADR 0025 built; **5.** a closed-choice brief field
(`briefProfiles.ts:27`); **6.** character-unit slots — `'chars'`, `hardCap` per slot, grapheme
counts, a labelled expansion estimate (all reserved, none wired); **7.** the two-language pair as
two writes, both out, with the mechanical pair checks. Three of them cross documents for the
first time: derivation into many assets (M1), promise pairs (M2), and the coverage bar over a job
(M1, M10).

### The eight surfaces

C1 to C5 are in the order [`02-feature-map.md`](reference/copywriting-studio/02-feature-map.md)
§6 recommends and for the reasons it gives. C6, C7 and C8 come after because §6 ranks only five;
they are archive packs the feature map did not carry as rows of its own, which is stated per row
rather than resolved here.

- [x] **C1 · The ad set — the Ad-Variant Matrix** (§2A:78: "A grid: rows = asset slots (15
  headline slots ≤30, 4 desc ≤90 for RSA; primary/headline/desc for Meta), **live char-count
  meters**, platform preview card"; why it differs: "Ads are *slot systems with hard caps and
  platform previews*, not prose"). First because §6 gives five reasons: the most published rules,
  the clearest real structure, the truest previews, the sharpest bilingual question, and six of
  the seven seams exercised. **Carries M5** (the slot and its published cap), whose seam is in PR
  [#45](https://github.com/Al-mubarmij/katib-studio/pull/45) — the destination profile
  past YouTube and the `'chars'`/`hardCap` unit. **Shape settled by ADR 0201:** a Campaign
  deliverable cut from the Message on the ADR 0014 canvas, not a project type with its own field
  editor. Its platform corpus is kept at `research/ad-variant-matrix-platforms.md`. This is the
  row `NOW.md` §3 carries as the next unit.
  **Shipped 2026-09-05 (ADR 0206):** three Formats whose sections ARE the destination’s slots —
  Google and Microsoft search ads and Meta ad copy — cut from the Message as Campaign assets, NOT
  a project type of their own, every slot carrying its destination’s own cited maximum. No posture
  is declared anywhere, because neither Google nor Microsoft publishes what it does to typed text
  past the cap in anything this studio could reach; “Meta folds past 125” is dropped outright, and
  the Meta Format ships with no cap at all.
  **The landing page landed beside it the same day (ADR 0211)** as the campaign's other first asset,
  on the same seam and the same canvas, declaring NO cap on any slot — a landing page is a page the
  writer controls end to end, and nothing publishes a length for a headline, a subhead, body copy or
  a button; Google states there is no fixed length for a search snippet, which is also why no
  search-result row is drawn.
- [ ] **C2 · The web page — the Section-Stack** (§2A:81: "Vertical stack of typed section blocks
  (hero / about / feature / pricing / FAQ), each with headline+body+CTA slots; responsive
  preview"; "Web copy is *modular, scannable sections*, each with its own slots"). §6 puts it
  second, for the two frames, the outline and the notes. **Carries M9** (the skim and the first
  five seconds), which is this surface's preview declaration; not started, and part 1 §9 says the
  five-second-test practice is not in the corpus yet and must be checked before anything is
  drawn. §2A:85 makes the case study, the press release and the SEO page schema variants of this
  surface or of C7, so the **press release** §6 says "can land between" lands here as a schema,
  not as a ninth pack.
- [x] **C3 · The email and its sequence — the Email-Sequence Builder** (§2A:83: "**Multi-message
  timeline/horizontal shelf**: each node = one email (subject+preview+body), cadence spacing
  between nodes, sequence-arc labels"; "A sequence is a *timeline of related messages*, not one
  document"). **This absorbs road row 1, Newsletter** — decided 2026-09-05, OPEN-QUESTIONS §A23,
  evidence in ADR 0202 §3.2, on the feature map's own words: "The Newsletter row already on the
  road (row 1) is the Email type's first member; the two should be one decision, not two" (§4).
  `format.newsletter` is untouched and stays a Format a writer starts; what folds is the ROW.
  **Carries M13** (the sequence's send calendar), which is the cadence spacing; not started, no
  branch at 2026-09-05.
  **Shipped 2026-09-05 (ADR 0205), as M13, the sequence:** the order the documents are read in is
  the project's own document order, each step declares how many days it comes after the one
  before it and why it is there, and the day ("Day 0, Day 3, Day 7") is derived and never stored.
  Pre-production, never a send. Not called a calendar: `sequence` is the reserved word. A project
  node of its own, not a lane. ADR 0205 answered the Newsletter question the other way from ADR
  0202 — `NEWSLETTER_FORMAT` already is the email surface, so a sequence is several of them in an
  order; the two agree the Format does not move, and the road as cut here stands. Left for its own
  row: the sequence does not reach the copy deck yet, and the subject and preheader caps.
- [ ] **C4 · The product-copy grid — the Microcopy Grid** (§2A:79: "Spreadsheet-like **key →
  string** table with per-key char limit, **state column** (default/empty/error/loading), context
  note, aria-label, short-variant column; export CSV/JSON"; "closer to a localization file than a
  document"). §6 puts it fourth. Its seam is the `grid` surface core reserves
  (`packages/core/src/types.ts:28`); no mechanism of the fourteen is its own, because part 1 was
  written from a campaign's difficulties and never reached product copy.
- [x] **C5 · The name and the tagline — the Naming/Tagline Studio** (§2A:76: "Many one-liners
  side by side in a gallery; per-candidate sound/meaning/recall notes; scoring columns;
  **shortlist tray**; clearance checklist per finalist"; "Naming is *divergent then convergent*
  over dozens of candidates"). §6 puts it fifth, and names the reuse decision as its gate.
  **Carries M14**, which is this surface written the studio's way: sound devices marked BY HAND
  with the shipped highlight marks and never a scorer (ADR 0004 forbids the archive's "scoring
  columns", and that is a deliberate departure from §2A, not an oversight). Not started, no
  branch at 2026-09-05. **Cross-project reuse is this row's own first question**, decided
  2026-09-05 to be answered here rather than now (OPEN-QUESTIONS §A23, ADR 0202 §3.3).
  **Shipped 2026-09-05 (ADR 0207):** the `Naming sheet` Format, born blank inside a Campaign: a
  `name` and a `tagline` role, both repeatable, on the ordinary prose canvas. "Many one-liners side
  by side, length beside each" is the shipped **Skim lens** doing a second job, so no surface was
  built and the candidates keep Findings, the craft instruments and the Arabic checks. Sound devices
  are marked BY HAND with the highlight marks; setting a candidate aside is cutting it. From-scratch
  creation became a project type's own declaration (`ProjectType.standaloneFormatIds`). M14's row
  is verbatim in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).
- [x] **C6 · The load-bearing line — the Line/Fragment Bench** (§2A:77: "Value prop, positioning,
  boilerplate, bios — a few tightly-worked sentences with variant stacks and a 'canonical +
  length-variants' link"; "These are *load-bearing* single lines reused everywhere; needs variant
  + provenance"). §6 does not rank it: the feature map folds its content into the brand-voice row
  rather than giving it a surface. It is kept as its own row because §2A's reason for separating
  it from C5 is the canonical-plus-variants link, which no other surface has. This is also where
  the organic social caption would sit; nothing in the records gives that a surface today.
  **Shipped 2026-09-05 (ADR 0214):** the campaign's load-bearing lines — the positioning line, the
  bio, and the organic social caption, which had no surface anywhere before this — are one Format
  cut from the Message onto the prose canvas. A line's shorter and longer versions are Takes with
  ADR 0194's name and note, and where each line came from is the birth record. Its Caption states
  NO character cap, on purpose: of ten platforms only X, Bluesky and Mastodon publish their counting
  rule as inspectable source (`research/social-caption-published-limits.md`). Two readouts it shares
  with the naming sheet are left open in ADR 0214 §5.
- [ ] **C7 · The long sales page — the Long Sales-Page Editor** (§2A:82: "Long-form editor with
  **section blocks tagged to awareness stage**; a framework rail (AIDA/PAS/FAB) and an
  **awareness-ladder ribbon**; runtime/read-length meter"; "Long-form persuasion is
  *stage-sequenced argument*"). §6 does not rank it either. **M8 is half built for it already**:
  the reader's rungs on the brief and the ten copy structures are in PR
  [#67](https://github.com/Al-mubarmij/katib-studio/pull/67), ADR 0192, as a brief field and a
  craft-drawer reorder that any surface can read; what §2A:82 puts HERE is the ribbon and the
  rail over the writing itself, which is unbuilt. §2A:85 makes the **spot** (radio, VO, VSL) a
  timed variant of this surface, so the spot §6 says "can land between" is a schema here, on the
  spoken instruments that already ship.
- [ ] **C8 · The design-copy canvas — the Thumbnail/Design-Copy Canvas** (§2A:80: "A few words
  placed on an **image frame** with safe-zones, contrast/legibility check, hierarchy"; "Copy here
  is *spatial*, evaluated against an image"). Last, and the one row that has to be checked
  against a standing prohibition before it is specified: visuals are static template FRAMES that
  show how content will appear, never a finished or invented visual and never a file (CLAUDE.md,
  refining ADR 0025). A safe-zone frame with a copy slot is inside that rule; a contrast check
  against a real uploaded image is a different claim and is not adopted here.

**Out, and said once** (part 2 §3): scores and grades of any kind, text generation, live search
research and competitor scraping, rendering a sent email across real clients, the publish-time
swap of dynamic text, sending, scheduling, bidding and A/B measurement.

## Adopted and in build — the native mobile shell (ADR 0110)

The shipped rows (1, 2, 3, 5 and 7) are in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

**Goal:** make the phone experience feel NATIVE and touch-first while staying recognizably
the same studio, WITHOUT changing or breaking the desktop version. Grounded first in three
research passes (SHELL · TOUCH · EDITING, `research/` INDEX) and a written acceptance-criteria
spec, [`reference/mobile-ux-acceptance-criteria-2026-08-25.md`](reference/mobile-ux-acceptance-criteria-2026-08-25.md),
which is the binding acceptance bar. Every phase is one or more committed, gated, desktop-safe
units, each citing its precedent; broad features decompose (the infra-stall rule). The desktop
version is untouched as a property of the branching mechanism (touch behind `pointer: coarse`,
layout behind a width breakpoint — neither can match a full-width mouse desktop).

- [ ] **8 · Tablet follow-on** — phone-first grounding does not cover the medium/tablet tier;
  the same breakpoint machinery answers it as a later, separately-grounded pass (not designed now).

### Apple Pencil + hardware gestures — owner-adopted 2026-08-30, needs its own research + ADR

The app will support **Apple Pencil (English AND Arabic)** and **hardware gestures**, in the
browser — the owner believes this a strong selling point. It is research-heavy and partly
unsolved (Arabic-side pencil input; browser hardware-gesture support), so it must be grounded
thoroughly, with creative/proactive solutions for the parts that may not have been solved
before, and adopted as its own unit with its own ADR (relates to the tablet follow-on above).
Not built — captured here so it is not lost (also in Claude's memory). Owner directive; do not
narrow the scope to any single example when it is grounded.

## Adopted and in build — the public website (ADR 0151)

The shipped rows (0, 1, 2, 3 and 5) are in [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).

**Goal:** a bilingual public marketing site at `katibstudio.com`, a NEW surface separate from
the app, under the language-equality standard (English content first; the structure
equality-ready so Arabic later slots in with zero URL/redirect/layout change).

**The method, set by the owner 2026-08-30 and binding on every row below:** provenance is the
acceptance test, not appearance — every value, layout, section and string traces to a cited
real source (a measured real site, an official doc, the product's own tokens/records) or it
does not ship. Transcribe first, then build; never build and cite afterwards. The committed
plan is [`website-build-plan-2026-08-30.md`](reference/website-build-plan-2026-08-30.md)
(owner-approved 2026-08-30), standing on four committed grounding files
(`website-spec-system-*`, `website-spec-pages-*`, `website-completeness-gaps-*`,
`website-implementation-grounding-*`) and the corpus entry
[`website-marketing-site.md`](research/website-marketing-site.md). Build FROM the plan; do not
re-research it, and do not improvise past it — a value the plan does not carry is a stop, not
a judgement call. Every string additionally passes the plan's Part 1 claim ledger and the
60-sign catalog [`ai-writing-signs.md`](reference/ai-writing-signs.md).

- [ ] **4 · Assets** — the Playwright screenshot pipeline (a seeded neutral non-identifying
  project, English and Arabic states, a dated re-capture policy) and Satori OG generation with
  a bilingual RTL template.
- [ ] **6 · The owner's copy pass + the real sample** — the owner rewrites every page; D14's
  neutral non-identifying sample lands and the Handoff page's labelled-list placeholder is
  replaced by the real browsable instance.
- [ ] **7 · The Arabic release** — the `/ar/` tree authored by the owner, `ARABIC_LIVE`
  flipped, the parity gate moved to parity mode (D3/D11; a native read + an RTL visual pass +
  Arabic screen-reader smoke are its own gate).

## Waiting on an owner decision (raise early; details in [`OPEN-QUESTIONS.md`](OPEN-QUESTIONS.md) §A and `NOW.md`)

- **The P7 rundown view** (the one unshipped piece of P7 and of the adopted Atlas set) —
  its convention is a TABLE (`reference/p7-grounding-2026-08-23.md`); its PLACEMENT (a
  read lens vs the Shelf) wants the owner's call.
- **The P9 seed shape** — a new script's sections: blank/opt-in (the cross-tool standard
  the research found) vs the current guided Hook/Context/Payoff/CTA skeleton. The role
  MECHANISM and the neutral "Section" role are shipped (ADRs 0026/0097); this is only the
  seeding decision. (This is the surviving half of the archived "item 7"; its sibling
  "item 8", the familiar highlight/text palette, shipped as ADR 0087.)
- **The Shelf → Panel rename** — blocked on a real collision, §A11.
- **P5 element 2 (claim + disclosure, PUB-008)** and the **command effect-labels** idea —
  both deliberately unbuilt pending the owner (§A10).
- **A1 (Properties-dock material pass)** and **A2 (one columned overview instead of Skim +
  Coverage as two lenses — Scrivener's Outliner is the precedent; scope strictly those
  two)** — both open in §A.
- **Verify the first-pass Arabic strings** (§A12) — one native-speaker pass over the three
  vocabulary catalogs.

## Named debt, grounded and buildable when adopted

- **RhythmTab placement follow-up** — ProWritingAid is the cited precedent; grounded, no
  decision needed, not yet adopted as a unit.
- **The two floating-menu positioners** (§B5), the **two where-am-I disagreements**
  (§B7h), and the **accessibility-guarding gaps** (§B6) — the surviving chrome/guard debt;
  everything else Batch C named has since closed (B7d → ADR 0096, B7i resolved, A2d → ADR
  0061; the session-recovery banner's slot → the G20 build, ADR 0041 addendum; B7e's label
  pass → ADR 0108 and both its tails → ADR 0147 — all three archived out of the live file
  2026-09-04).
- **Human-only checks** — §B1 (open-document lag) needs a real clock. §B3, Enter on Lock
  draft, was pressed by the real-browser suite and closed (ADR 0126).

### Arabic writing tools — the rows the 2026-09-03 pass specified but did not build (ADR 0163)

_The evidence is four corpus entries; the seam map and the per-row blocker are in
[`reference/arabic-writing-tools-plan-2026-09-03.md`](reference/arabic-writing-tools-plan-2026-09-03.md)
§7. Order is by what an Arabic writer feels first. Each row names what has to be sourced
before it can be built, because ADR 0163's rule is that the studio does not guess at what a
word decides._

The three rows built on 2026-09-04 — **6** (lexical orthography help, ADR 0173), **8**
(the Arabic tools a writer runs, ADR 0174) and **9** (per-paragraph text direction, ADR
0175) — are shipped and moved verbatim to
[`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md). Their
numbers are kept where they stand so every citation of this list still reads true.

1. [ ] **Arabic caption norms as pack data** — `captions.ts:33-40` names the gap in the file.
   Needs a published Arabic timed-text specification for characters per line, characters per
   second and the breaking rule; lands as `deliverableSpecs.ts` `CaptionNorms` data plus the
   breaking logic. Depends on nothing else.
2. [x] **Arabic word lists for the five English-only checks** — three of the five, built
   2026-09-04 (ADR 0171). The blocker written here was the wrong one: the lists were the
   second half. `normalize()` mapped every Arabic character to a space, so `findEchoes`
   produced zero tokens and no phrase could ever match — perfect lists would have changed
   nothing. The matcher now reads Arabic (marks skipped inside a word, one proclitic on word
   one, Arabic-script lookarounds instead of `\b`), and **Filler**, **Weak opening** and
   **Echo** carry sourced Arabic lists: thirteen pleonasms from Baianat and Hijawi under the
   classical الحشو, three openers each carrying its own authority's reason, and Jacques
   Savoy's 119-form BSD stopword list (Zerrouki's far better 24,850-form list is GPL and
   would relicense a closed-source bundle). **Cliché and Filter word stay empty on purpose**
   and the panel now names those two: three Arabic authorities name the cliché category and
   none publishes an enumeration, and the filter-word list would be أفعال القلوب, a named
   grammatical class. Both reasons live in the code.
3. [ ] **The Arabic sentence abbreviation list** — `sentences.ts:26-32` names the gap. Same
   shape as row 2 and much smaller.
4. [ ] **ʿarūḍ as a craft method** — `craft.ts:54` already invites it by name, and the meters
   are a fixed published system, so no lexicon is needed. This is also the row that should
   add the missing per-project-type gate to craft: `craft.ts` imports no pack, and ʿarūḍ is
   the first craft method that plainly does not belong to every project (CLAUDE.md's
   data-per-project-type rule).
5. [ ] **A prompter reading face and size per language** — the lens tracks an accessibility
   reading face already (`TeleprompterLens.tsx:108`); the Arabic one is separate and tracked
   nowhere. The standards entry's optical-size finding makes it a need rather than a
   preference, and the named-step table shape is already there.
7. [ ] **Automatic diacritization** — a model, not a rule. Blocked on the local-first law
   until a bundled model is acceptable to the owner.
10. [x] **The findings offer their fix** — built 2026-09-04 (ADR 0176). `CheckFinding` now carries
   its span and, where there is exactly one correct answer, the correction itself; the row draws a
   control showing the result, or "Remove" where the fix only takes characters out. Six of the
   seven Arabic classes qualify and the seventh does not: which digit family should win is the
   writer's decision, and so is whether a filler word should go, so no English check carries one
   either. The three classes an ADR 0174 operation already transforms take their correction FROM
   that operation, so the per-place fix and the whole-script sweep cannot disagree. Pressing it
   rewrites through `updateSection`, re-runs the checks so the row leaves, and scrolls to the
   place — each the convention the grounding pass found. A Packaging finding is fixable too. The
   applier refuses, with a sentence, when the writing moved under the offsets since Run.
11. [x] **A finding you have judged stays judged** — built 2026-09-04 (ADR 0177), the unit ADR
   0176 named and left. The panel recomputed its whole list from nothing on every Run, so a
   writer who had decided "this 'just' stays" was shown it again on every run for the life of
   the piece. A judgement is now stored on the document, keyed on the check, the exact words and
   the text either side of them — never on an offset, which shifts under any edit above it and
   would move a judgement onto words nobody was ever shown. Two separately-labelled scopes,
   Word's own **Ignore** / **Ignore all**; an **Ignored** chip listing what was set aside, each
   row saying its scope in words and carrying a Restore, because every product where a dismissal
   can be trusted also ships a place to go and look at it. Every span-bearing check now reports
   its span, which is what tells one "just" from the other.
12. [x] **The words this project spells its own way** — built 2026-09-04 (ADR 0186). The
   check the row above learned to fix was still speaking about words that were never wrong: a
   name is exactly the shape ADR 0173 is built to notice, a word no stem list holds. A project
   now keeps its own list of names and terms, in one place, in either script. Three ways in —
   the Names and terms node in the project tree, an "Add to Names and terms" control in the
   finding row's answers cell beside Ignore (Word carries all three on one menu over a flagged
   word; the cell holds every answer that changes no words, and the fix cell beside it holds the
   one that rewrites them), and `Edit ▸ Add to Names and terms` over a selection, which
   is the route an English-only writer has, because the studio ships no English spell check and
   nothing is ever flagged for them. The Arabic spelling check is the only thing it silences:
   Word's own documentation states a custom dictionary "plays no role in grammar/style
   checking", so a listed name that repeats close together is still an echo. And it leaves the
   studio at Hand off — a Names and terms block heads the lists under the script, on the page
   and in the exported packet, the way a copyeditor's style sheet travels with the manuscript.
   **Still open: the mention index** (where each name appears) and a
   **term-consistency check** (the writing spells a listed name a second way), both recorded in
   ADR 0186's Limits rather than half-built — §B was at 31,849 of its 32,000 bytes with nothing
   this unit could honestly close, and the mention half is already open on the Feature
   Register's FR-U184/FR-U185.

## Phase 3/4 rows never built (live, unscheduled)

- [ ] **Read-aloud preview** (the "cold read") — stranger-voice; record-a-read for
  timing/pronunciation/captions **+ ↩ recovered — typeset lenses** (paperback/phone
  previews) — hearing it *and* seeing it as a stranger are the two halves of the same
  instrument.
- [ ] **DOCX round-trip — BOTH HALVES SHIPPED** (export 2026-08-27, ADR 0143; import
  2026-09-04, ADR 0179). `File > Export` offers **PDF (.pdf)** and **Microsoft Word
  (.docx)** on the two video Formats, as pack data; `File > Import older writing` now
  takes `.docx` beside `.txt` and `.md` and lands it as a DOCUMENT in the project and
  Format the writer picks — headings become sections, all six marks come across, and
  whatever had no home is named on the file's own line rather than lost. The import
  needed no library: `DecompressionStream` and `DOMParser` are already in the browser.
  A test packs a real file with the shipped encoder and reads it back, so "round trip"
  is a fact about the manuscript rather than a hope. **What remains on this row: +
  cross-panel drag-to-link** (drag a source onto a line to link it,
  no mode switch — the still-open half of the where-each-fact-came-from row).
- [ ] **↩ reclaimed craft/reference (ADR 0009):** a **piece-prep brief** · a **title/hook +
  thumbnail-text pack** (candidates + length meter) · a **sensitivity / voice-guide
  check** (against your own banned-terms/tone list) · a **motif/callback tracker** with
  rest rules · light **sourcing-status** labels (provenance, never a verdict).
- [ ] **Names/terms for your own work — the agreed-spelling half SHIPPED 2026-09-04
  (ADR 0186); the INDEX half stays live and unscheduled** (`FR-U184`, `FR-U185`). A project
  keeps its own list of names and terms, the Arabic spelling check respects it, and it goes
  out with the hand off. What is left is the row's other two thirds: one page per
  person/place/thing with its **mentions** — which needs every document in the project
  loaded, the machinery `resolveProjectBrief` already has — and the **curation** half,
  merging and splitting and redirecting two entries that turn out to be one person.
- [x] **The remaining craft instruments** — **shipped 2026-09-04 under ADR 0187**; the row
  moved verbatim to [`reference/roadmap-archive-2026-09.md`](reference/roadmap-archive-2026-09.md).
- [ ] **Arabic depth** — exact-quote protection · ~~per-show word list~~ (the word-list
  half of the lexicon, `FR-U192`, SHIPPED 2026-09-04 under ADR 0186; the consistency ledger
  and the dialect half are still here) · dialect/register profiles with a validation gate ·
  the Arabic-typing
  qualification check · tashkeel overlay (`FR-U248`) · digit profiles (`FR-U271`).
  (The archived "accessibility" bullet closed at the rule: audit ADR 0044, enforcement
  ADR 0046; the named residue is §B6.) **The deterministic half of this row shipped
  2026-09-03 under ADR 0163**; what is left here is the lexical half, sequenced in the
  Arabic section under "Named debt" above.)
- [ ] **Dubbing-script export** (timed speaker/source/translation table, toward the DAPT
  standard) + a **protected-original + attested-translation** object — still live from
  the archived production-handoff wishlist. Of that list's other rows (corrected
  2026-08-24 after an adversarial check): most shipped under ADRs 0024–0027/0038/0053/
  0064–0073; the **"(Podcast format) run-of-show + ad-read" row did NOT ship as such** —
  no podcast project type exists (its disclosure concept generalised into the Sponsor-read
  role, ADR 0026, and the run-of-show idea rides the later bucket's "other project
  types"); and "register/tone adaptation" shipped narrower than the wishlist's words, as
  the writer-declared Arabic dialect selector (ADR 0067), never AI adaptation. The "AI
  reel-candidate finder" stays out by the no-AI stance.

## The later bucket (named so nothing is lost; being here schedules NOTHING)

_The 2026-08-29 census of everything deferred, unbuilt or left open, with each item's reason and record: [`reference/unbuilt-inventory-2026-08-29.md`](reference/unbuilt-inventory-2026-08-29.md)._

The script as linked MATERIAL beside a derived document (option (c) of the repurposing
research — needs its own ADR lifting ADR 0020's link model cross-document) · series and
episode management across projects · sponsor-version diffs on the shipped compare engine ·
a filming-day checklist derived from the shot list · a "what changed since the editor's
zip" delta · the invisible-character inspector (`FR-U272`, the honest tool for the deferred
no-break-space finding) · the idea inbox (`FR-U011`) · **other project types beyond the five the Charter names**
(the five are the road above, not the later bucket) · multi-destination packaging · bilingual chrome (`FR-U216`) · replacing the
fiction-ported runtime multipliers · the copywriting coherence graph, after the family's
first surfaces (row 0 of the road is the CAMPAIGN, the family's shared core; the family itself is
the eight surfaces above it, "The copywriting family" section; the
cluster map is `the-studio-tomorrow/writer-clusters-mapped-and-unmapped.md`; the archived
taxonomy is `docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`;
the owner's 2026-09-03 ruling is OPEN-QUESTIONS §A20).

## The separate show product

The audience-intelligence half (claims/receipts ledger, comment intelligence, view
velocity, prediction) is a separate product (ADR 0001, "Deewan"). **Owner decision,
2026-08-20: it lives in its own repository now** (the show-intelligence tool moved out of
this monorepo; the archived text's `apps/deewan` framing predates that split). Nothing of
it is built from this repo.

## How this stays honest

PWA verification correction (2026-09-05, ADR 0126 addendum): the storage assertion
follows ADR 0158's project chooser and ADR 0162's Backups placement. This repairs the
existing acceptance check; it adds no capability and changes none of the sequence.

Every good idea is **named** here or in the later bucket, and every complementary pair
ships **together** or is cut by ADR (ADR 0008). The recovered 60+40 inventory is permanent
in [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) (ADR 0018); run
`pnpm run studio:feature-register` when it or this roadmap changes. A row moves to
`shipped` only in the same commit as its ADR/NOW counterpart. Shipped sequence moves to
the archive in the same commit that lands it; `records.test.ts` holds this file to its
byte budget.
