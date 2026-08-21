# P4 grounding — Honest derivation & one-click inspection (2026-08-22)

**Scope, read from the records (not invented):** `docs/studio/reference/phase-launchers-
2026-08-21.md`, Phase 4 (lines 235-262) — goal: *"the studio's 'show the basis, never a
verdict' identity, made systematic; cheap."* Eight items, sourced from the Atlas sweep
Theme 3 (`docs/studio/reference/atlas-sweep-youtube-2026-08-21.md:81-98`) and confirmed as
the current next-up phase by `docs/studio/reference/efficient-build-mode-2026-08-21.md:96`
("P4 honest derivation & one-click inspection") and `docs/studio/roadmap.md:96-97`. No
scope ambiguity found — the eight items below are the whole of P4; nothing was trimmed or
added.

**Method used (CLAUDE.md's ground-a-phase-in-one-pass rule):** one batched pass, this
file. For each item: pulled the real external precedent where one exists (reusing the
corpus first — `docs/studio/research/INDEX.md` — and web-checking only what it lacked),
read the actual shipped code the feature would extend, and named the exact file:symbol.
Two corpus writes came out of this pass and are cited throughout: an extension to
[`annotated-text-interaction.md`](../research/annotated-text-interaction.md) (the marks
legend, MAP-008) and a new entry,
[`derived-value-disclosure-and-command-effects.md`](../research/derived-value-disclosure-and-command-effects.md)
(basis cards, write-back contracts, effect labels, recovery history, structural search).

**Headline finding, stated up front because it changes the build's shape:** two of the
eight items are **substantially already shipped** (recovery history) or **already have a
narrow shipped version this pass found reusable almost as-is** (basis sentences via
`paceBasis`) — P4 is not eight new surfaces, it is closer to five new surfaces, one
systematic-ize pass, and one confirmed-done item.

---

## 1. Basis card on every derived number/count/highlight — IDE-039 / IDE-040 / IDE-054

**Real source:** the spreadsheet formula bar (Excel/Google Sheets) — selecting a cell
reveals the live expression behind its displayed value, in one consistent, always-reachable
place. Confirmed 2026-08-22; full citations in
[`derived-value-disclosure-and-command-effects.md` §1](../research/derived-value-disclosure-and-command-effects.md#1-a-basis-card-on-a-derived-number--is-showing-the-formula-behind-a-displayed-value-a-real-convention).

**Shipped control it reuses:** `paceBasis()` — `packages/core/src/targets.ts:179` — already
returns `{ sentence, ... }`, a formula+inputs sentence, and is the ONE function every
pace-bearing surface already calls: `InspectorTab.tsx:1288`, `EditorPage.tsx:3844`
(tooltip), `ReelsLens.tsx:102-110`, `TeleprompterLens.tsx:126-289`, `PackagingView.tsx:120`,
`DeliverablesView.tsx:542` (captions), `:1334` (Shorts durations), and
`deliverableExports.ts:799`. It is rendered two ways today — inline prose or a plain
`title=` tooltip — never a dismissable card, and it states formula+inputs but not
EXCLUSIONS or STALENESS as separate labelled fields.

**The data change:** promote `paceBasis`'s return shape (or a sibling type) from a single
`sentence` string to a small structured record — `{ formula, inputs, excludes?, stale? }`
— so a shared "basis card" component can render ANY derived value's disclosure the same
way, not just the speaking clock's. `LEX-035`'s staleness flag (ADR 0069, "Source changed —
re-check") is the existing shipped SOURCE for the `stale` field on translation-adjacent
numbers — reuse it, do not reinvent a second staleness word (ties to item 6 below).

**NEW surface?** A small one: a clickable/hoverable disclosure affordance (an icon or the
existing tooltip promoted to a dismissable card) is new UI; the underlying data and
sentence-composition logic is not.

**Where it applies (per ADR 0002, feature-availability-is-data):** every surface already
listed above is a candidate; the card is a shared component, not per-surface bespoke work.
Extending it to counts/highlights beyond the pace clock (e.g. a Findings count, a
translation-coverage count) is new — check whether those already carry an inline method
line before assuming none exists.

**Open question (present, not decided):** does the card apply retroactively to every
existing basis SENTENCE (a mechanical wrap), or only to NEW derived values going forward,
leaving the shipped inline sentences as they are? The launcher text ("basis card on every
derived number/count/highlight") reads as the former; flag for the build session's first
decision, since it changes the size from S to M.

---

## 2. Click any object → its definition, every use, its actions — IDE-001/002 + CMP-004

**Real source:** click-opens-the-record is the standard across seven checked tools (Docs,
Word, Notion, Confluence, Scrivener, Ulysses, Final Draft) — already fully grounded and
SHIPPED for one object class (anchored marked text) via ADR 0054 (2026-08-21),
built on [`annotated-text-interaction.md`](../research/annotated-text-interaction.md).
Nothing new to research on the CLICK MECHANISM; the gap is which OBJECT CLASSES it covers.

**Shipped control it reuses:** `revealInProperties()` — `EditorPage.tsx:1545` — a single
discriminated-union entry point (`type PropertiesRevealTarget`, `EditorPage.tsx:131-137`)
currently covering `role`, `lock-draft`, `runtime-target`, `comment`, `source-link`; three
more anchored kinds (screen-note, shot-row, do-not-translate) route through sibling
functions (`openScreenNote`, `openShotRow`, `openTranslations`) per ADR 0054's own text.
The multi-record chooser (`ContextMenu`, one row per record, worded by the record's own
kind) is the shipped disambiguation UI for overlap — reuse directly, do not build a second
chooser.

**The gap this item actually closes:** two object classes ADR 0054 did NOT cover.
- **Keywords** (`InspectorTab.tsx` Keywords card, ~line 203-252): currently free-text chips
  with add/remove only — no click-through to "every section this keyword appears on." A
  `suggestions` prop already implies a document-wide aggregation exists somewhere nearby;
  reuse that as the index rather than building a new one.
- **Materials**: partially done already — `MaterialReader.tsx`'s `onJumpPassage`/
  `onJumpSection` (lines 363, 677) already jump FROM a Material TO its every use. What's
  new is the REVERSE: clicking a Material's NAME wherever it's referenced (e.g. in a
  citation-style mention) to open ITS definition — check whether such a mention-site exists
  today before building a route for one that doesn't.
- **Passage (CMP-004's fuller "production mirror"):** `sourceMarksByParagraph` (ADR 0070,
  LEX-038) already maps a paragraph to its comments/shot-rows/screen-notes/source-links —
  this is CMP-004's mechanism, already built, for the SOURCE side. CMP-004 asks it to be
  general (any passage, any direction); confirm with the owner whether "every use" also
  means derived-document copies (N9's `New from Script`) and Shorts extraction, which are
  NOT part of `sourceMarksByParagraph` today.

**NEW surface?** Extending `PropertiesRevealTarget` with `keyword` and `material` variants
is small, additive, and matches the shipped shape exactly — low risk. The passage-mirror
generalization is the part with a real design question (see below).

**Design fork (present, don't decide):** does "click a passage → every use" mean (a)
extend `sourceMarksByParagraph`'s existing per-paragraph anchored-record answer to also
list derived-document copies and Shorts pulls, surfaced through the SAME reveal route; or
(b) a dedicated cross-probe view (closer to CMP-004's literal "network" language)? (a) is
far cheaper and reuses everything; (b) is what CMP-004 describes if taken literally. Given
P4's own stated bar ("cheap... makes the studio's existing honesty discipline systematic"),
(a) is the reading consistent with the phase's own framing, but it is the owner's call.

---

## 3. Write-back contract per field — IDE-042

**Real source:** no clean OUTSIDE precedent for a per-FIELD label; the studio's own
DOCUMENT-level version (ADR 0038, N9) is itself a checked, shipped precedent for the same
three-state vocabulary IDE-042 asks for. Full detail:
[`derived-value-disclosure-and-command-effects.md` §2](../research/derived-value-disclosure-and-command-effects.md#2-a-visible-write-back-contract-per-editable-field--real-convention-or-novel).

**Shipped control it reuses:** `LineageLine.tsx` (ADR 0038) — already states, at DOCUMENT
granularity, exactly the three facts IDE-042 wants per FIELD: where the data came from,
that an edit here is local/one-time ("Nothing here changes unless you change it" —
`LineageLine.tsx:91`), and whether the source has moved since (a save-count fact, never a
diff — `derivedDocument.ts:196-208`). `helpContent.ts:930` states the promise in plain
language already.

**The data change:** none at the document level (already shipped); at field level, this
needs each editable field that has a non-obvious write direction to declare which of
{writes-to-source, local-only, one-time-copy} it is. Candidates to check first (per
ADR 0002/feature-availability-is-data — this is pack/format data, not hardcoded per field):
Translation fields (do they ever write back to `Section.body`? No — confirm and state it
explicitly), the Do-Not-Translate marks-ladder record (LEX-037, ADR 0072 — writes to its
own anchored record, never the canvas text), Materials' Direct-quotation/Rights fields
(local to the Material, never round-tripped).

**NEW surface?** Yes — a small, reusable label/hint component is new; the underlying
three-state vocabulary and its wording are not (`LineageLine`'s own sentences are the
template).

**Open question:** is this ONE new component reused everywhere a field's write direction is
non-obvious, or does it only apply where a writer has actually asked "does this change
X?" (the report that motivated `LineageLine` in the first place)? Recommend scoping to
fields where a real ambiguity exists (Translations, Do-Not-Translate, derived-document
copies) rather than labelling every field in the app, which would be noise the
view-headers-and-standing-explainers corpus entry already warns against (standing
explanation printed where a writer didn't ask).

---

## 4. Effect label on every command — IDE-046

**Real source:** **no real-world precedent found** after three targeted searches (macOS
Shortcuts/Zapier action-type badges; command-palette "this will…" previews; destructive-
action labelling generally). Full detail and the two honest paths forward:
[`derived-value-disclosure-and-command-effects.md` §3](../research/derived-value-disclosure-and-command-effects.md#3-an-effect-label-on-a-command-before-running-it-inspect--write--export--real-convention).
**FLAGGED per the grounding rule's own stated limit** ("flag a genuinely novel feature
rather than force a check").

**Shipped control it reuses (data-shape precedent only, not a display precedent):**
`Command.group?: string` — `app/commands.ts:269` — already a per-command metadata field
sorting rows into named clusters (`'export'`, `'save'`, `'history'`, `'undo'`, 30 distinct
values today) for MENU LAYOUT. A new `Command.effect: 'inspect' | 'write' | 'export'` field
would be the same shape, one axis over.

**NEW surface?** Yes, entirely — both the data field and its display are new. This is the
one P4 item with no external form to transcribe.

**Design fork (present, don't decide):** (a) build a light version now — add
`Command.effect` to the existing `Command` type, surfaced as a small label/icon beside the
existing group separators in `MenuBar.tsx`/the command palette, since the DATA precedent
(`group`) is solid even without a DISPLAY precedent; or (b) defer this one item until a
real precedent surfaces or the owner explicitly accepts an original design (consistent with
"it only helps where a real precedent EXISTS," CLAUDE.md's grounding rule). Given P4's
goal is "make the EXISTING honesty discipline systematic," and this is the one item with no
existing discipline to systematize, (b) is worth the owner's explicit sign-off before a
Sonnet agent free-designs eight-ish effect-labelled menus.

---

## 5. Honest recovery history — IDE-018

**Real source:** Google Docs' own "Name current version" (an explicit act, separate from
continuous automatic revisions) plus its "All versions"/"Named versions" filter toggle —
CONFIRMED, precisely. Full detail:
[`derived-value-disclosure-and-command-effects.md` §4](../research/derived-value-disclosure-and-command-effects.md#4-honest-recovery-history-separate-autosave-from-named-versions--real-convention).

**Shipped control it reuses — and this is the headline finding for this item:**
**substantially already shipped**, by two surfaces working together:
- `VersionsTab.tsx`'s `isMilestone()` (`v.label !== v.createdAt`) already draws a named
  "Lock draft" version distinctly (lock glyph + name) from a plain autosave (timestamp
  only) — the file's own header comment says "as in Google Docs," so this precedent was
  already checked at ADR-time.
- `crashRestore: CrashRestore` (`StudioProvider.tsx:251`; the `.ed-banner` in
  `EditorPage.tsx:3267-3281`) is a separate, honestly-worded recovery offer — "Unsaved
  changes from a previous session were found … Restore / Dismiss" — that never claims to
  be a named version.

**NEW surface?** Likely none, or a very small polish item. **Recommend the P4 build
session verify this against the live app for a few minutes rather than building anything**
— possible small gaps to check: does the Versions tab ever risk reading an autosave AS a
milestone (visual-only distinction, no word "Autosave" printed — Google's own UI adds an
explicit "Named versions" FILTER, which the studio does not yet have); is `crashRestore`'s
backup ever confused with a `DocumentVersion` in the data model (it is not, per
`CrashRestore`'s own type, but worth a one-line confirmation in the ADR that closes this
item, since IDE-018's own language — "doesn't pretend to be a named version" — is a
distinct-STATE claim, not a distinct-DATA claim).

**Guard obligation:** if no code changes, this item's ADR is a **confirmation-only** ADR
(a real, valid outcome per ADR 0006 — "checked against working software" — closing an Atlas
item as already-satisfied is itself a legitimate finding, not a non-answer).

---

## 6. One standard "not-resolved-yet" vocabulary — CORE-014

**Real source:** Grammarly's and Google Docs' own published colour/state KEYS (already the
citation for item 8 below) establish that a vendor NAMING its states explicitly, once, is a
real convention; the more load-bearing precedent here is internal. Confirmed 2026-08-22.

**Shipped control it reuses:** `DurableTextRangeState = 'attached' | 'detached'`
(`packages/core/src/textRange.ts:4`) is ALREADY the shared core type behind comments,
quote cards/on-screen-text, and shot-list rows — one real word (`'detached'`) used
consistently across three record kinds, rendered as "Detached — the original words no
longer have one clear place" (`InspectorTab.tsx:311`) and "Detached comment" /
"Detached shot-list rows" (`FindingsPanel.tsx`, `Shelf.tsx`). This is CORE-014's model
already half-built — one word, one meaning, shared by a core type, not per-surface prose.

**The actual gap, found by reading the code rather than assuming:** the vocabulary is NOT
yet standard across every record kind CORE-014 names. Confirmed distinct, un-unified words
for what are arguably the same underlying state:
- `'attached' | 'detached'` — comments, screen notes, shot rows (`textRange.ts`).
- **"Source changed — re-check"** — translation staleness (LEX-035, ADR 0069) — a
  DIFFERENT phrase for what is conceptually adjacent to "stale," never using that word.
- `sourceTrail: 'unknown'` — back-catalogue import provenance (`document.ts:388`,
  `backCatalogueImport.ts:119`) — a THIRD, unrelated word for an unresolved state.
- `disputed`, `ambiguous`, `incomplete`, `withdrawn` (the Atlas item's own remaining
  words) have **no shipped equivalent anywhere** — confirmed by a repo-wide grep, not
  assumed absent.

**The data change:** CORE-014 is a NAMING/CONSISTENCY pass more than a new-capability
pass — decide the one canonical word set (the Atlas item's seven: disputed, ambiguous,
incomplete, detached, unavailable, withdrawn, unknown), map each existing scattered state
onto it (attached/detached likely stays as-is — it's already right; the staleness sentence
and `sourceTrail` may or may not need to change WORDING, a `vocabulary.test.ts`-guarded
decision either way), and only add NEW states where a real unresolved condition exists
today with no word at all.

**NEW surface?** No new UI is implied by this item alone — it is a vocabulary/consistency
pass over existing surfaces. Ties directly into `vocabulary.test.ts` (ADR 0039) — this is
the exact table that guard exists for.

---

## 7. Structural search (role + condition) — IDE-007

**Real source:** Notion's compound database filters (PROPERTY + CONDITION, AND/OR) and
GitHub code search's qualifier syntax (`org:`, `path:`, `symbol:`, `in:`) — both CONFIRMED,
two independently well-documented shapes matching IDE-007's own worked example ("Hook
sections with no linked Material"). Full detail:
[`derived-value-disclosure-and-command-effects.md` §5](../research/derived-value-disclosure-and-command-effects.md#5-structural-search-by-role--condition-hook-sections-with-no-linked-material--real-convention).

**Shipped control it reuses:** `FindingsPanel.tsx`'s filter-chip UI
(`ed-findings-filters`, lines 116-193) — a live-counted, single-category filter already
exists and is the right VISUAL shape to extend to a compound query, not replace. The DATA
both halves of the worked example need already exists: `Section.role` (Inspector's Role
select, format-declared slots — `InspectorTab.tsx:1230-1258`) and a Material's linked-
passage list (`MaterialReader.tsx`'s jump list) already answer "does this section have a
linked Material" as a derivable boolean.

**The data change:** a new derived query layer — for a role, compute the set of sections
with that role; for a condition, compute a boolean per section (has/lacks a linked
Material, has/lacks a translation, etc. — reuse LANG-009's own untranslated-sections logic,
ADR 0064, as one condition among several rather than inventing a new "which sections lack
X" computation per condition). The QUERY UI is new; each individual CONDITION is very
likely a thin wrapper over data that already exists somewhere in the codebase — audit
existing per-check logic (Findings' own checks, LANG-009's coverage view) before writing a
new condition from scratch.

**NEW surface?** Yes — a compound (role + condition) query builder is new, though it can be
scoped small (a results LIST reusing Findings' own row/jump shape) rather than a full
saved-query system, which the Atlas's "take later" bucket (structure-safe rename, IDE-003)
already reserves for bigger structural work.

---

## 8. Marks legend — MAP-008

**Real source:** Grammarly's and Google Docs' own published colour keys (a named,
documented KEY distinct from the on/off toggle) — CONFIRMED. Full detail added to
[`annotated-text-interaction.md`'s 2026-08-22 extension](../research/annotated-text-interaction.md#extended-2026-08-22--a-legend-for-the-marks-ladder-p4s-map-008).

**Shipped control it reuses:** `View ▸ Marks` (`app/commands.ts:1512-1580`) already
enumerates every anchored kind by NAME as a show/hide toggle list; each kind's actual
colour/style is declared in `pages/editor/canvas/marks.css` and reasoned about in ADR
0054 §1-2 (`marks.priority.test.ts` is the source of truth for the ladder's priority
order). **The gap is precisely "toggle, not legend"** — nothing on screen shows a writer
the swatch beside the name, or the ADR 0004-safe reason a colour was chosen (chart-1
refused because it collides with Find's ring; chart-5 refused because red-under-words reads
as a verdict) — those reasons live only in ADR prose today.

**The data change:** none — this is a read-only presentational surface over data that
already fully exists (`marks.css`'s token assignments, the pack's own kind-label lookups
already used by `View ▸ Marks`). A legend row per kind: swatch (rendered from the same CSS
custom property `View ▸ Marks` already reads) + the kind's existing label + one honest
sentence (reusing, not inventing, language already in ADR 0054/marks.css comments).

**NEW surface?** A small one — likely a popover or a Help-page addition (check
`view-headers-and-standing-explainers.md`'s own finding, already in the corpus, that
standing explanation belongs in Help, not printed inline — this legend is arguably a Help
surface, not a canvas overlay, per that entry's own verdict about where explanation lives).

**Design fork (present, don't decide):** does the legend live (a) in Help, alongside
`View ▸ Marks`'s own menu (consistent with `view-headers-and-standing-explainers.md`'s
"explanation lives in Help, never printed standing" finding), or (b) as a popover reachable
FROM the `View ▸ Marks` menu itself (closer to Grammarly's in-product colour key, reachable
from the same settings surface that controls the toggle)? Both are precedent-consistent;
(b) is closer to the checked external examples, (a) is closer to this studio's own
standing-explanation rule. Owner's call.

---

## Guard obligations, all eight items

- **`vocabulary.test.ts`** (ADR 0039): any new writer-facing noun — "basis," "effect,"
  a legend's kind-labels if reworded — checks against the table before shipping. Item 6
  (CORE-014) is, in large part, THIS table's own job.
- **`patterns.test.ts`** (ADR 0046): a new compound-filter UI (item 7), a new card/popover
  (items 1, 3, 8) must reuse an existing pattern implementation (`TabStrip`, `ContextMenu`,
  the chip filter shape) rather than a hand-rolled copy.
- **`precedents.test.ts`** (owner directive 2026-08-21 addendum): every NEW surface file
  from this phase needs a `Precedent:` head-comment line citing this spec or the corpus
  entries above. Items 1, 3, 4 (if it ships), 7, 8 are the candidates; items 2 and 5 mostly
  extend an ALREADY-cited surface (`EditorPage.tsx`'s `revealInProperties`, already under
  ADR 0054) rather than creating a new one — confirm whether extending an existing
  `PropertiesRevealTarget` union counts as the same file (no new citation needed) before
  assuming a new row is required.
- **`standingProse.test.ts`**: any new "How this works"-style explanation (the legend, a
  write-back contract's hint text) is checked against the same standing-explanation
  discipline `view-headers-and-standing-explainers.md` already forced a removal pass over —
  do not reintroduce what that pass just removed.

---

## ADR 0013 placement notes (workspace law: Navigator · Canvas/Lenses · Inspector · Shelf · Deliverables)

| Item | Natural home | Note |
|---|---|---|
| 1. Basis card | Wherever the value already lives (Inspector, Deliverables, Packaging) | A shared COMPONENT, not a new container — no budget change. |
| 2. Click any object | Inspector (reveal target), Canvas (click origin) | Extends `revealInProperties`'s existing routing — no new container. |
| 3. Write-back contract | Inspector, wherever the field lives | Small inline hint, not a new container. |
| 4. Effect label | Menu bar / command palette (`app/`) | Not a workspace container at all — chrome, like `group` today. |
| 5. Recovery history | Already Shelf-adjacent (Versions tab) / toolbar (crash banner) | No change — confirm-only likely. |
| 6. Vocabulary | Cross-cutting (Inspector, Findings, Deliverables) | A wording pass, not a container. |
| 7. Structural search | Shelf (Findings' own home) | Extends Findings; does not need a new container. |
| 8. Marks legend | Help, or a popover off View ▸ Marks (menu bar) | Neither is a Navigator/Canvas/Inspector/Shelf/Deliverables container — chrome/Help. |

No item in P4 needs a NEW workspace container or changes a container budget — every item
extends an existing one or lives in chrome/Help. This is worth stating plainly since ADR
0013 budgets are binding unless an ADR changes them, and none of the eight needs that.

---

## File footprint (for the orchestrator's parallelization judgment)

**Shared/high-traffic files several items touch — sequence these, do not parallelize
across them:**
- `apps/studio/src/pages/editor/EditorPage.tsx` — items 2 (revealInProperties/
  PropertiesRevealTarget), and likely 1's card wiring if it touches the Inspector call
  sites already listed. Already this repo's single largest shared-edit risk file.
- `apps/studio/src/pages/editor/InspectorTab.tsx` — items 1 (basis card display), 2
  (Keywords click-through), 3 (write-back hints).
- `apps/studio/src/app/commands.ts` — items 4 (effect field) and 8 (a legend entry point
  off `view.marks.*`, if built as a popover).
- `packages/core/src/targets.ts` — item 1 (the `paceBasis` return-shape change) — a core
  package change, ripples to every file listed in item 1's "shipped control" section
  above; do this one FIRST if item 1 is built, since everything downstream reads its shape.

**Largely independent, safe to parallelize (own worktrees) once the above sequencing is
respected:**
- Item 5 (recovery history) — confirm-only, touches nothing shared, can run any time,
  first, as a fast win.
- Item 6 (vocabulary) — a naming/wording pass, mostly isolated to the specific state
  fields named above; low file overlap with the others except where item 8's legend also
  names a state.
- Item 7 (structural search) — mostly new files (a query builder) plus `FindingsPanel.tsx`,
  which nothing else in P4 touches.
- Item 8 (marks legend) — `marks.css` (read-only reference) plus either a new Help page
  section or a new popover component; low overlap once item 4's `commands.ts` edit (if
  sequenced first) is in.

**Recommended build order within P4** (cheapest/most-confirmed first, core-package changes
before their dependents): 5 (confirm-only) → 6 (vocabulary pass) → 1 (basis card, core
change first) → 2 (click-any-object extension) → 7 (structural search) → 8 (marks legend)
→ 3 (write-back contract) → 4 (effect label — pending the owner's fork decision above).

---

## Summary for the orchestrator (plain English)

Two of eight map cleanly onto a shipped control with almost no new surface: **recovery
history (5)** looks already done — verify, don't build — and **basis cards (1)** already
exist as a sentence (`paceBasis`), so the work is promoting that sentence into a small
structured, clickable card, not inventing a formula-disclosure mechanism from nothing.
Four more extend a shipped mechanism into new territory with a real cited precedent each:
**click-any-object (2)** extends ADR 0054's already-working click-opens-the-record system
to Keywords and Materials; **vocabulary (6)** is a consistency pass over already-real
words (mostly `'attached'/'detached'`); **structural search (7)** extends Findings' filter
chips into a compound query using data (`role`, Material links) that already exists;
**marks legend (8)** turns the existing `View ▸ Marks` toggle list into a legend using
data (`marks.css`, ADR 0054's own reasoning) that already exists. One, **write-back
contract (3)**, generalizes a real shipped DOCUMENT-level precedent (`LineageLine`) down to
individual fields — solid internal grounding, no outside precedent needed. One, **effect
labels (4)**, has **no real precedent found anywhere** and is flagged for the owner: build
a light version off the existing `Command.group` shape, or defer.

**Design forks needing the owner's word before or during the build session:** (2) whether
the passage-mirror generalizes `sourceMarksByParagraph` in place or becomes a dedicated
cross-probe view; (3) how broadly the write-back label applies; (4) build-light vs
defer; (8) Help page vs popover for the legend.

**No item needs a new ADR-0013 container or budget change.** Recommended order: 5 → 6 → 1
→ 2 → 7 → 8 → 3 → 4, sequencing around `targets.ts`, `EditorPage.tsx`, `InspectorTab.tsx`
and `commands.ts` as the shared files.
