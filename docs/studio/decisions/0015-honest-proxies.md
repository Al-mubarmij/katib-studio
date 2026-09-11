# ADR 0015 — Two Clocks and the tension/drift signal: honest readings, decided (not asked)

**Status:** accepted. This closes a decision that had been deferred three times across summaries without ever being forced — the exact failure mode ADR 0004 exists to prevent (a metric quietly invented, or a feature quietly stalled). Per owner directive: decide from precedent/convention, do not ask, write it down once. One claim here is superseded: **ADR 0017** (2026-08-13) ends the words-only reading of speaking and runtime, because a held beat is declared silence and it counts. The Two Clocks presentation and the tension decisions stand. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

## Two Clocks
**Decision:** ship it as two REAL, already-honest numbers side by side — no invented "felt time" metric. Clock 1 = page/reading time (existing runtime math). Clock 2 = spoken/runtime time at the format's tempo (also existing runtime math, already computed per-section in the Inspector). Side by side in the status bar and the document Inspector card, labeled plainly ("Reading" / "Speaking" or format-appropriate pair). This is not a proxy — both numbers are already real and already shown separately; Two Clocks is the STATUS QUO's two numbers placed together instead of apart, catching "reads short, plays long" by simple visual comparison. Nothing new is computed.

## Tension / Spine Drift
**Decision:** a labeled proxy is allowed under ADR 0004 IF it states its method in the same breath (exactly like Coverage and Rhythm already do). The method: reuse the EXISTING, already-tested Dice-similarity function from `matcher.ts` (the same algorithm that re-anchors Takes) to compare each section's text against the document's own title/opening — a plain, deterministic, inspectable text-similarity number, never sentiment or quality. Rendered as a strip (Rhythm-strip sibling), captioned "how close each part reads to your opening — a rough proxy, not a judgment" (mirroring the Coverage/Rhythm caption pattern exactly). No AI, no invented weighting — the same math the app already trusts for Takes, pointed at a new question.

## Promise tracker
**Not actually gated.** This is a plain marker system — mark a setup, mark its payoff, list what's still open — the same shape as Reel markers (already shipped) and Takes. No proxy, no score, no decision needed; it was mis-flagged as blocked in earlier summaries. Building it now alongside the above.

## Consequence
No further roadmap item may sit in "needs owner steer" limbo past one summary. If a real decision is needed, it gets decided here (an ADR), immediately — never re-flagged in prose.
