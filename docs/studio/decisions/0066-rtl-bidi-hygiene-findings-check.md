# ADR 0066 — RTL/bidi hygiene: a Findings check over invisible controls and un-isolated runs (COMIC-010)

- Status: accepted. The second class rewritten 2026-12-30: it named every Arabic paragraph with a Latin word or a number in it, which was noise; it names now only what a reader sees turned round (ADR 0243).
- Date: 2026-08-21
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **COMIC-010**)
- Supersedes / relates: reuses `packages/core/src/searchNormalization.ts`'s detector primitives
  (`BIDI_CONTROL`, `arabicScriptShare`) and `document.ts`'s `PREDOMINANTLY_ARABIC_SHARE`; extends
  the Findings engine (`checks.ts`, `FindingsPanel.tsx`); follows ADR 0004 (honest labelled
  values, no scores) and ADR 0035 (formatting marks live beside `Section.body`, never in it).

## Context

The owner adopted the Atlas's Arabic/translation wave-1 set and named this the first item to
build ("fully independent" of the rest). A script mixing English and Arabic — brand names,
numbers, pasted text — can carry two bidi hazards a writer cannot see: an invisible directional
control character left over from a paste, and a run of Latin letters or digits sitting inside an
Arabic-dominant paragraph with no isolation, which can visually reorder the words around it
(the "spillover" the W3C's bidi-controls guidance names).

The real implementation is not invented for this feature. Unicode UAX #9 defines the
`Bidi_Control` property — twelve invisible characters (U+061C; LRM/RLM; the legacy
embeddings/overrides U+202A-202E; the modern isolates U+2066-2069). W3C's own guidance explains
why an un-isolated run is a hazard, and names the isolates as the correct containment tool.
"Trojan Source" attack research and the bidi warnings GitHub/GCC/rustc shipped in response treat
the mere PRESENCE of a `Bidi_Control` character as suspicious by default — the same posture this
check takes. Findings written to `research/rtl-and-localization.md` (checked 2026-08-21).

## Decision

Add a **bidi hygiene check** to the existing Findings engine — no new surface, no new data.

1. **Two hazard classes, read-only, over `Section.body` exactly as typed.**
   - **Invisible bidi control/format characters.** Every character matching the shipped
     `BIDI_CONTROL` regex (`\p{Bidi_Control}`, `searchNormalization.ts`) is its own finding,
     named (`U+200F RIGHT-TO-LEFT MARK`, etc.) and located.
   - **A number in parts that a reader sees turned round.** Per paragraph (the same blank-line
     split the canvas already uses), if `arabicScriptShare` exceeds the document's own
     `PREDOMINANTLY_ARABIC_SHARE` threshold (0.5), each number written in parts, such as a
     telephone number, is put through the order Unicode's algorithm gives it. Where that is not
     the order it was typed in, the finding says both: readers see “+966 50 123 4567” as
     “4567 123 50 966+”. A Latin word or a plain number keeps its place, and is not named.

2. **Low-noise on purpose.** One finding per control-character occurrence, and one per
   number that turns round. A paragraph with three English words in it has none, matching the
   owner's instruction to keep this quiet.

3. **No new control.** `'bidi'` joins the closed `CheckId` union (`checks.ts`); a pure
   `findBidiHazards(sectionId, sectionTitle, text)` sits beside `findFiller` and is folded into
   `runChecks`'s per-section loop; a `bidi: 'Bidi'` row joins `CHECK_LABELS`
   (`FindingsPanel.tsx`). The existing filter chip, jump-to-section and `<Bidi>`-wrapped snippet
   all apply for free — nothing was added to the panel itself.

4. **Never a fix.** Like every other check, this is a plain labelled observation the writer can
   jump to; it never rewrites text, never strips a character, never scores a section (ADR 0004).

## Consequences

- A writer working across English and Arabic gets a mechanical second pair of eyes for a class of
  defect that is invisible by definition — a paste-borrowed control character, or a spillover-prone
  mixed paragraph — without any new UI to learn.
- No new data model, no new visual control, no machine translation, no score.
- Reuses three already-shipped primitives (`BIDI_CONTROL`, `arabicScriptShare`,
  `PREDOMINANTLY_ARABIC_SHARE`) rather than adding a second Arabic-dominance rule to the codebase.
- **Honest limit, stated:** the Latin/digit-run rule flags presence, not correctness — a
  legitimately fine mixed paragraph (a well-known brand name, say) still gets one quiet finding;
  the writer decides whether it needs isolating. This matches every other check in the engine
  (a filler word, a repeated word) — an observation, not a verdict.

## Verification

Gate green (`pnpm -r typecheck`, `@katib/core` 897 tests + `@katib/studio` 1,391 tests, lint,
build, Feature Register, `studio:a11y`, `git diff --check`). Core tests prove both directions: a
clean Arabic paragraph and clean English prose produce nothing; an invisible control character
and a mixed-direction paragraph each produce exactly the findings the spec calls for (one per
control character; one per paragraph, not per word); two mixed paragraphs produce two findings,
independently judged; a paragraph under the Arabic-dominance threshold is left alone. A studio
test proves the `'bidi'` check renders through the shared Findings list with its label and jumps
to the section like any other check. No `FR-U###` row moved (a new check, not a recovered
capability); Atlas **COMIC-010** adopted.
