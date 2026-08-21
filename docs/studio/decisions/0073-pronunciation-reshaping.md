# ADR 0073 — Pronunciation reshaping: an inline first-mention guide, in the script and the prompter

- Status: accepted
- Date: 2026-08-22
- Phase: the pronunciation re-grounding build (owner-decided 2026-08-21, recorded in
  `research/pronunciation-guides.md`'s "Open decisions — RESOLVED by the owner"). LEX-027's
  stress hint + variant/dialect field fold into it.
- Supersedes / relates: extends the `PronunciationTerm` record (ADR 0025, ADR 0065 for the
  transliteration field) and the anchored-record family (ADR 0072 is the worked example this
  MIRRORS — the do-not-translate mark, built two days before); reuses the durable
  `RangeAnchor` substrate (ADR 0019 detach-visibly), the delivery-marker widget precedent
  (`FR-U264`, ADR 0058) and the teleprompter's collapsed-index map (ADR 0036 §1); follows
  ADR 0004 (honest labelled values, no scores/colour verdicts), ADR 0002 / the
  feature-availability-is-data rule, ADR 0013 (one fact, one home) and ADR 0021 (the packet
  builder revision).

## Context

The owner's test verdict on Pronunciation was blunt: "the pronunciation is not a genius
design either." The corpus audit (`research/pronunciation-guides.md`) found the entry SHAPE
was right — a term + a respelling that marks stress in CAPITALS, hyphens between syllables
(BBC Pronunciation Unit, AP), IPA a secondary reference — but that the studio shipped only
HALF the trade's convention. The trade keeps a pronunciation guide in TWO complementary
forms, for two consumers: a standing reference list compiled once (the BBC Unit's and AP's
own lists), AND — for copy someone is about to read aloud — the SAME pronouncer **inline, in
parentheses, directly after the word, at first mention** (`PRIME MINISTER IZATOOTE
(ee-za-TOO-tee) IS AT THE WHITE HOUSE`; TAMU-Commerce, independently corroborated in
commercial VO). The studio shipped only the detached list; nothing surfaced the guide where
the words are read, and no stress or variety convention reached the writing surface.

The owner decided (2026-08-21): anchor the pronouncer to the word in the script, surface it
in the teleprompter too, and fold in LEX-027's caps-for-stress hint and an optional
variant/dialect field. The grounding pass
(`reference/pronunciation-reshaping-grounding-2026-08-22.md`) mapped every element to a
shipped mechanism: the anchored `RangeAnchor` family, the delivery-marker `Decoration.widget`,
and the teleprompter's own collapsed-index map. Nothing here is a new mechanism.

## Decision

**Extend `PronunciationTerm`, do not add a sixth record type.** A pronunciation term already
carries real content (`term`, `respelling`, `ipa`, `transliteration`), so it gains two
optional fields rather than a separate anchor-only record:

1. **`anchor?: RangeAnchor`** — the first-mention anchor into the script. A term without one
   is a standing-list reference only; a term GAINS one when the writer selects its first
   mention (`createPronunciationAnchor` in `document.ts`, the `createDoNotTranslate` move —
   capture through the one `captureDurableTextRange`, refusing an unknown section, a collapsed
   range, blank ids, a bad timestamp, or an id clash). Capture creates a NEW term pre-filled
   with the selected words; the writer adds the respelling.

2. **`variant?: string`** — a free-text variety/dialect LABEL for this reading ("British",
   "US", "Indian", a person's own preferred say). Free text on purpose, like `ipa` — OED's
   own regional-pronunciation label set is open-ended and growing (`research/
   pronunciation-guides.md` §C3), so it is explicitly NOT a `<select>` enum.

3. **The caps-for-stress HINT (LEX-027 half A)** — UI copy only: the respelling placeholder
   teaches the broadcast form by example (`Say it like — chur-NOH-bil`), and the help topic
   states the convention. It is NEVER parsed, enforced, or auto-capitalised — a guessed
   pronunciation is the confident wrong answer the model already refuses
   (`documentDeliverables.ts`).

**Keep BOTH surfaces.** The detached standing list (the `Pronunciation` Deliverables node)
stays as the document-wide reference; anchoring is ADDITIVE. This is the trade's own "two
complementary forms," not a replacement — a term can exist before it has anywhere to anchor
(a name in Materials but not yet in the draft), and the list is its home until the writer
places its first mention.

**The full ADR-0072 anchored lifecycle, mirrored for the new `anchor`.** Tolerant read
(`readTerms` reads a damaged anchor as an unanchored term, never a reason a document will not
open); capture (`createPronunciationAnchor`); re-anchor in the ONE `updateSection` funnel
(`reanchorPronunciationTermsForSection`, beside the screen-note/shot/do-not-translate calls);
Cut slice/restore all-or-nothing on any id clash; `.ktb` validation (`parseDeliverables`
validates the anchor like a screen note's — an attached anchor claiming the wrong word is
refused) and identity claiming (`claimPronunciationAnchorIdentity`, in the documents,
versions and cuts loops); Duplicate/import remint (`remapDeliverables` re-mints the term id,
the anchor id and re-points the section).

**Two behaviours differ from do-not-translate ON PURPOSE, because a term outlives its
anchor** (a do-not-translate mark IS its anchor; a term has real content):
- **Rewrite (updateSection):** the anchor detaches VISIBLY (ADR 0019) but the TERM stays in
  the list — its respelling and variant survive the detach.
- **Cut (a whole section removed):** an ANCHORED term travels with the cut like every other
  anchored deliverable (removed from the live list, sliced, restored intact on undo); an
  UNANCHORED, document-wide term is never touched.

**Surfaces — all shipped, no new control type.**
- **The Pronunciation row** gains two more plain `<input>`s (Variant + the stress-hint
  placeholder), the shape `transliteration` (ADR 0065) already took — no new control.
- **The canvas** draws the guide as a **`Decoration.widget`** standing after the anchored
  word (the delivery-marker precedent, `chrome.ts`/`sectionTools.ts`
  `buildPronunciationMarker`), NOT a marks-ladder underline — the ladder is full (all three
  underline styles and the safe chart tokens are spent; `research/pronunciation-guides.md`
  §C1), and the trade's own form is a short parenthetical BESIDE the word anyway. It shows
  `(respelling)`; the variety rides the tooltip. Furniture beside the writing, like the
  delivery marker: View ▸ Marks does not govern it, but a detached anchor or an empty
  respelling draws none (nothing to show). A click opens the term's one home. NEVER
  `text-transform` — the CAPITALS carry the stress.
- **The teleprompter** carries the same guide: `autocueBlocks` threads each section's
  anchored terms through the SAME collapsed-index map `autocueLines` already runs for
  formatting marks (`export.ts`), attaching each guide to the line its word starts on
  (`AutocueLine.guides`). It is CHROME beside the line, never part of `AutocueLine.text`, so
  the `.txt` prompter export and the word count never pick it up — the prompter's own posture
  toward every delivery mark.

**Hand-off.** The pronunciation CSV/HTML table gains a **"Variant"** column (appended like
LEX-016's Transliteration column, existing columns unmoved). The stress needs no column — it
rides inside the respelling. `PUBLISH_BUILDER_REVISION` moves per ADR 0021 §5; it was already
`'2026-08-22b'` today (LEX-037), so this same-day change takes **`'2026-08-22c'`**.

**Availability is the REAL condition (ADR 0002 / feature-availability-is-data).** Pronunciation
is UNIVERSAL to any spoken script — it is NOT gated on the `deliverable.translations` node the
way do-not-translate is. The core capture has no gating of its own; the gate is "a Script
exists," true for every current project type. A build must NOT copy do-not-translate's
translation-specific gate onto this universal feature.

## Consequences

- The anchored family now has a member that is an EXTENSION of an existing content-bearing
  record rather than an anchor-only record. Its lifecycle is the family's own; only the
  rewrite-keeps-the-term and cut-travels-with-anchored-terms rules are stated as deliberate
  differences.
- `Section.body` is untouched: the guide is a widget beside the words and a `RangeAnchor`
  beside the string, so Find, the concordance, every count and the `.txt` prompter are
  unchanged (the same reason N7's formatting marks left them alone).
- "Variant", "Pronunciation guide" and the respelling placeholder introduce no vocabulary
  collision (none of `reel`/`thread`/`youtube`/`keywords`), so `vocabulary.test.ts` needs no
  new reserved-word row.
- `.ktb` now round-trips a term's `transliteration`, `variant` and `anchor` (the parse
  previously dropped `transliteration` silently — a latent gap closed here, since the anchor
  work rewrites the term parse anyway).

## Alternatives considered

- **A sixth marks-ladder underline rung for the inline mark** — rejected: the ladder is full
  (three underline styles spent, safe chart tokens spent; §C1). The delivery-marker widget is
  the trade's own "short parenthetical beside the word" form and needs no rung.
- **A separate anchor-only record pointing back at a term by id** — rejected: two ids to keep
  in sync, and it would need its own "unanchored term" representation that duplicates the
  term. `anchor?` on the existing type models "a term may or may not be placed" directly.
- **Replacing the detached list with the inline form** — rejected: the trade keeps both, for
  two consumers; a term routinely exists before it has anywhere to anchor.
- **A `<select>` of dialects for Variant** — rejected: OED's own variety-label set is
  open-ended and growing; a closed enum would be wrong the way LANG-011's Arabic register
  picker is right (that IS a closed BCP 47 subtag set, for a reason a free-text variety is
  not).
- **Gating on the translations node** (copying do-not-translate) — rejected: pronunciation is
  universal to any spoken script, not a translation aid.

## Build note (worktree, orchestrator hand-off)

Built as an isolated worktree that does NOT touch the two shared integration files
(`EditorPage.tsx`, `TeleprompterLens.tsx`), which the orchestrator owns to merge cleanly with
a concurrent Preview-lens build. This commit ships the core model + full lifecycle, the
`.ktb`/export/publish changes, the canvas widget mechanism (`chrome.ts`/`sectionTools.ts`),
the DeliverablesView fields, the help copy, the `StudioProvider` gesture methods, and all
unit/DOM tests. LEFT to the orchestrator (each with an integration spec in the build report):
the teleprompter DISPLAY of `AutocueLine.guides` in `TeleprompterLens.tsx`; the `EditorPage`
wiring that feeds `chrome.pronunciation` from the anchored terms and routes the
`onOpenPronunciation` click; and the Insert/right-click command that calls
`addPronunciationAnchor`.
