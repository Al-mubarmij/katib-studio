# ADR 0149 — The linked project: every derived section keeps its birth record

- **Status:** Accepted (phase 1 shipped; later phases add dated sections here)
- **Date:** 2026-08-29
- **Authority:** register row 50 (the owner judged row 32's fit picks too weak and
  directed a model designed for THIS studio) and row 55 (the model APPROVED, with
  three feature-availability conditions — folded into the build phases, §8 of the
  design doc). The owner-approved design is
  [`reference/repurposing-link-model-2026-08-27.md`](../reference/repurposing-link-model-2026-08-27.md)
  — the full model, the writer-facing behaviour, the honest limits, and what was
  weighed and not taken (paragraph ids included, §7). This ADR is the build record;
  the design doc remains the model's own statement.
- **Grounding:** `research/derived-content-sync-models.md` (23 models; the Figma
  per-property-divergence escape this design translates to prose),
  `research/newsletter-and-thread-tools.md` (row 55's per-format instrument survey),
  §G11 of `build-wave-grounding-2026-08-27.md`.
- **Builds on:** ADR 0038 (one script, many outputs — the seeded copy and the
  save-count guard this extends downward), ADR 0037 §4 (promoted Shorts), ADR 0011
  (section ids survive edits and reorder — the identity links ride on), ADR 0035
  (marks travel as spans over the same string), ADR 0004 (no verdicts — two texts,
  side by side, the writer reads them), ADR 0002/row 55 (capability follows the
  format, as data).

## The decision, in one sentence

When a document is cut from the Script, every section of it keeps a **birth
record** — which script section it came from and the exact words it was cut from —
and from that one stored fact the studio always knows, section by section, whether
the script has moved, can show exactly what changed, and can offer the writer honest
ways to catch up, without ever touching their text.

## Phase 1 (2026-08-29) — core: the birth record and the pure states

**Shipped, red-first (10 failed / 1192 passed against HEAD; one case — "no key for a
derivation that copied nothing" — passed vacuously by construction and is counted
honestly rather than as red). Core 1202 after.**

- **`StudioDocument.sectionLinks?: Record<string, SectionLink>`** (`document.ts`) —
  keyed by the derived document's own section ids;
  `{ sourceSectionId, sourceTitle, sourceText, linkedAt }`. Optional and
  residue-free like every optional record. Nothing in it is a new kind of thing: it
  is the translations feature's shipped `reviewedSource` fingerprint plus the
  correspondence derivation always computed and used to throw away.
- **Capture at derivation** (`derivedDocument.ts`): `deriveDocumentFromSource`'s own
  placement loop — role-match, body-slot, and the no-repeatable-slot tail alike —
  records one entry per copied section as it copies. Skeleton placeholders take no
  script words and get no entry; a derivation that copied nothing writes no key.
- **Capture at promotion** (`shortDocument.ts`): the one copied section gets the same
  record; the typed hook never does — it was written into the plan, not cut from the
  script.
- **`linkedSectionState(link, liveSourceBody | undefined, derivedSectionBody)`**
  (`derivedDocument.ts`) — the two-axis pure state, two string comparisons:
  `script: in-step | script-changed | script-section-removed` ·
  `ownText: still-the-scripts-words | rewritten`. Every surface phase 3 will draw
  falls out of these; nothing else is stored, so nothing can rot, and restoring a
  deleted script section makes every link answer again because nothing was torn down.
- **The deletion sweep** (`removeSectionLink` in core; wired into the provider's
  `removeSection` chain beside `removeDeliverablesForSection` and friends): a removed
  derived section takes its entry with it, residue-free.

**Stated limits of this phase, on purpose (the design's own sequencing):**

1. **`.ktb` does not carry `sectionLinks` yet** — the parser builds records from
   scratch, so an export made between phase 1 and phase 2 drops the links silently.
   Phase 2 (next, its own commit) adds serialize/parse, strict validation, import
   re-keying in the `ac2ec38` pattern, and the duplicate remap.
2. **A duplicate drops the links today** (`duplicateDocument` builds its copy
   field-by-field, so the field is absent, never stale). Phase 2 remaps it properly.
3. **The Cuts tray does not carry a section's link**, so a tray restore returns the
   words without it; a whole-document undo returns everything. Recorded here rather
   than silently discovered.
4. **No surface reads the record yet** — phases 3 and 4 draw the marker, the Script
   card, the gestures, and the script-side "Used in" list, each against the design's
   named shipped precedents.

## The row-55 conditions, folded (2026-08-29)

The design doc's §8 (added this date) folds the owner's three approval conditions
into the phase list: **format capability gating** (a Newsletter must not carry
script-only instruments — every leak gets its gate at an existing pack seam, as
data), **the Short's own preview**, and **per-written-format instrument sets** (from
the newsletter/thread survey — its own later ADR). The leakage audit that grounds the
gating phase is committed with this phase:
[`reference/format-capability-leakage-audit-2026-08-29.md`](../reference/format-capability-leakage-audit-2026-08-29.md)
— six real leaks (Shorts marking/promotion, the Packaging and Deliverables tree rows
gated on the project type instead of the document's own format, a fabricated
"Speaking ≈" clock for reading formats, four lens toggles gated on nothing, the
stale pronunciation gate, and Promises/Threads commands and Inspector groups
ignoring the very lanes the formats declare), the correct precedents to copy
(`heldBeatsDeclared`, `shipPresets`, `repurposeTargets`, the packet engine's own
`deliverableSetIds` check), and the seam for each fix.

## Phase 2 (2026-08-29) — portability: `.ktb`, import re-keying, duplicate

**Shipped, red-first (5 core + 3 studio failed against HEAD for the right reasons;
core 1209, studio 2042 after).** Closes phase 1's stated limits **1 and 2** — a `.ktb`
now carries `sectionLinks`, and a duplicate remaps them onto its own sections. The
passage links (`scriptPassageLinks`) are phase 5 and carry their own portability work.

- **Strict parse (`ktb.ts`, `parseSectionLinks` in `parseVersionSnapshot`).** The
  serialize side already wrote the field (`.ktb` is whole-object `JSON.stringify`), but
  `validateKtbAggregate` re-parses every document through the strict whitelist and
  REPLACES it — an unparsed field is silently dropped, this parser's own rule, which is
  exactly why limit 1 existed. `sectionLinks` now parses strictly: each KEY must name a
  section of THIS document (like a promise's setup id — a hand-edited archive cannot
  orphan one), each value is four required strings. `sourceSectionId` points at ANOTHER
  document's section, so it is a free string kept as written. An empty map writes no
  key, so a document with no links — and a `.ktb` written before the field —
  round-trips unchanged (ADR 0008's tolerant migration).
- **Import re-keying, BOTH ends (`ktbArchive.ts`).** Import remints every id, so
  section-keyed records must re-key or orphan (the `ac2ec38` orphaned-translations
  defect, both ends). The KEYS ride `mapSectionId` in `rekeyDoc`, beside the
  translations bags. The SOURCE pointers cross into the script and can only be
  re-pointed in the cross-document pass (step 2b, the only place the source document's
  section map is reachable), through that map — kept **verbatim** when the file did not
  carry the source document, or when the script has since deleted that section (the
  designed `script-section-removed` state), so no id is ever fabricated.
- **Duplicate remap (`document.ts`, `duplicateDocument`).** The keys ride the copy's own
  section map; the source pointer carries as-is (a duplicate descends from the same
  script). Residue-free.

*Tests*: byte-faithful round-trip and a pre-field archive unchanged, plus strict-parse
refusals — not-an-object, an orphan key, a missing field (`ktb.test.ts`); the
orphaned-keys re-key in the `ac2ec38` pattern, the both-ends full-import round trip, and
the removed-source keep-verbatim case (`ktbArchive.test.ts`); the duplicate's links on
its own sections, source pointer unchanged (`document.test.ts`).

**Still open (unchanged):** limit 3 (the Cuts tray does not carry a section's link) and
limit 4 (no surface reads the record — phases 3/4, next).

## Phase 2b (2026-08-29, in progress) — capability follows the format (register row 55a)

Built straight from the committed leakage audit
([`reference/format-capability-leakage-audit-2026-08-29.md`](../reference/format-capability-leakage-audit-2026-08-29.md))
— the leak families where a Newsletter/Thread/Article carries a script-only tool. The
`heldBeatsDeclared` gate is the shipped template; every gate is pack DATA (a Format's
declared `timelineLanes` / `editorSurface` / `previewLenses`), never hardcoded (ADR
0002). Greyed-with-reason where the act is meaningful-but-absent (a menu command),
hidden where the whole surface is another format's (an Inspector group) — the design's
own §8 split.

**Piece 1 — Promises and Threads (leak #15 + the ThreadsGroup incidental), gate green.**
Two new declared-capability flags on the editor bridge, computed from the Format's own
lanes exactly as `heldBeatsDeclared` is (`EditorPage.tsx`): `promisesDeclared`
(`timelineLanes.includes('promises')`) and `threadsDeclared` (`…('threads')`), optional
with the conservative absent-is-false default `spokenSurface` already uses.
- The two Marker commands (`edit.markPromiseSetup`/`markPromisePayoff`) now grey with
  "This format does not use promises." — a Thread declares neither Promises nor Held
  Beats, so both stop acting on a format the mechanism does not belong to.
- The Inspector `PromisesGroup` and `ThreadsGroup` self-gate (return null) on the
  undeclared lane, the same way `HeldBeatsGroup` already hides (short-video omits
  Threads).
Red-first: the command gate failed against HEAD (the audit's own guard-test tip — a
Thread's "Mark as a setup" is disabled with its reason), and the group-hiding test was
proven non-vacuous by a positive-control revert. Studio 2046.

**Piece 2 — Shorts (leaks #1/#1b/#2), gate green.** A new per-Format capability
`reelCapable` (pack DATA on the Format type, only the Video script declares it — a Short
is already a short, text formats have none), NOT a resurrected `'reels'` lane (removed
from `timelineLanes` on purpose). `edit.toggleReel` ("Mark as a Short") and
`edit.promoteShort` now grey with "This format does not use Shorts."; the Inspector
`ReelRow` hides on a non-reel-capable Format. Promote also checks `reelCapable` directly
(not only the section's `reel` flag), so a stale imported `reel: true` cannot promote on
a format that has no Shorts. Red-first on both commands; the ReelRow hide proven
non-vacuous by a positive-control revert. Studio 2049.

**Remaining pieces (next):** the spoken clocks + four lenses + Pronunciation (gate on
`editorSurface`/`previewLenses`); and the Packaging/Deliverables tree rows (read the
document's own format, not the project type — the seam `deliverables.ts:740` already
proves at export time).
