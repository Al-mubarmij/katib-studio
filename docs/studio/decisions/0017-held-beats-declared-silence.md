# 0017 — Held Beats as declared silence

**Status:** Accepted (2026-08-13). Narrowly supersedes only ADR 0015's claim that speaking/runtime is words-only, already complete, and computes nothing new. ADR 0015's Two Clocks presentation and all tension/Promise decisions remain unchanged.

## Context

Word-derived speaking time cannot represent a writer's deliberate silence. Treating a pause as inferred punctuation, an inline editor mark, or a craft score would be ambiguous and would violate the honest-values rule. The durable record also has to survive the same lifecycle and portable-copy paths as its owning Section.

## Decision

1. A Held Beat is ordered document data with stable identity, an owning `sectionId`, exact positive finite `durationSeconds`, optional writer-authored intention, and creation time. It is associated with a Section, never a sentence, paragraph, or inline position.
2. A Format enables the capability by declaring the `held-beats` timeline lane. Only valid Held Beats in a declaring Format add their exact seconds to speaking/playable runtime and to marked-reel runtime when their owning Section is marked. Reading time and word counts remain unchanged.
3. Add, edit, reorder, and remove are direct provider-owned edits with ordinary undo, explicit Save, History, and crash-recovery behavior. Timeline and notices state Section and duration facts; they do not infer quality or intent.
4. A Held Beat travels with its Section through Cuts and restore, document lifecycle copies/Trash, History, and `.ktb` validation/reminting. Conflicting or malformed ownership/identity/duration data is rejected or blocks the transition rather than being silently normalized or dropped.
5. Manuscript outputs preserve Held Beats as factual Section-associated cues, including exact duration and optional intention. The cue is not spoken prose and does not create an inline anchor.
6. No AI, automatic pause detection, punctuation inference, scoring, judgment, or capability for non-declaring Formats is introduced.

## Consequences

- Two Clocks may differ for two explicit reasons: word pace and writer-declared held silence. UI explanations must name both rather than describe speaking time as words-only.
- Reordering Sections does not change a beat's Section ownership; ordering among beats in one Section remains explicit document order.
- Plain text, Markdown, autocue, email HTML, and script-with-sources outputs carry the factual cue. Existing word-derived reading, caption timing, and word-count semantics do not change.
- Spark, Worry Ledger, constraints/corset tools, Obvious List, inferred rhythm advice, and any AI behavior remain separate unfinished roadmap work.
