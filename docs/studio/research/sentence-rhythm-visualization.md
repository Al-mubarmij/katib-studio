# Sentence-rhythm bar visualization — grounding attempt for RhythmTab (thin result, recorded honestly)

**Date checked: 2026-08-22.**

**The question.** `RhythmTab.tsx` draws one bar per sentence, height proportional to
that sentence's word count, laid left to right along the bottom shelf — "a flat,
monotonous rhythm... or a varied one reads at a glance, the way a waveform does." This
entry is the honest record of a genuine search for a real precedent, not a confirmation.

---

## What was found

- **A real, matching but NICHE web tool.** A small independent tool, "Sentences — Bar
  Chart" (words-per-sentence.netlify.app), does draw a bar-height-per-sentence
  visualization of a pasted text, with shortest/longest sentence markers and tap-to-read.
  It is a genuine, real, publicly-shipped precedent for the exact visual idiom (bar
  height = sentence length) — but it is a small independent web utility, not a
  established writing tool a broad audience would recognize, and it was not built for
  editing (it analyzes pasted-in finished text, with no bottom-panel or editor-adjacent
  placement to compare against).
- **Statistical sentence-length analysis exists in the literary-data-journalism world**
  (Ben Blatt's book *Nabokov's Favorite Word Is Mauve* runs sentence-length statistics
  across published authors), but the search did not surface a companion BAR-CHART UI —
  the book's analysis is presented in prose/tables in secondary coverage (NPR,
  Smithsonian), not as a shipped interactive visualization.
- **No major shipped WRITING tool was found doing this.** Word, Google Docs, Scrivener,
  Ulysses, iA Writer, Hemingway Editor and ProWritingAid were not searched exhaustively
  this pass, but none surfaced in the searches run, and this corpus's own prior audit
  ([What lives in the bottom panel, across studios, IDEs, and writing tools —
  bottom-panels-across-studios.md](bottom-panels-across-studios.md)) already made the
  SAME negative finding independently, for the PLACEMENT question rather than the visual
  form: *"the sentence-length strip has no bottom-panel precedent anywhere."*
- **The file's own cited analogy — an audio waveform.** DAW (digital audio workstation)
  waveform displays are themselves a strong, ubiquitous, real precedent for "many small
  bars/peaks laid left to right, height carrying a measured quantity, read at a glance
  for a flat vs. varied pattern" — but a waveform is a continuous amplitude trace, not a
  discrete per-item bar chart, and no source ties the WAVEFORM convention specifically
  to SENTENCE-LENGTH data the way this feature does. The analogy is evocative, not a
  precedent transcription.

## Verdict: **UNPRECEDENTED at the surface level — flag for reshape, do not cite as grounded.**

Two independent findings (this pass's web search, and the prior bottom-panels audit)
agree: no established, broadly-recognized tool ships a sentence-length bar-height strip,
in a bottom panel or anywhere else. This is the honest outcome the grounding rule exists
to produce — most surfaces resolve to a real precedent; this one did not. Per CLAUDE.md's
"one surface, one named precedent" rule, the correct move is NOT to write a précis
comparing it favorably to a waveform and call it grounded — it is to say plainly that this
surface's form has no found real-world match, and let the build brief decide between:

1. Keep the feature but be explicit that its VISUAL FORM is this studio's own invention
   (not composed from nothing — it borrows the waveform READING convention honestly,
   disclosed as an analogy rather than a transcription — but it is not a "look at the
   real product" transcription either); or
2. Reshape it toward the one real precedent found (the niche bar-chart tool) if that
   would materially change the form; or
3. Revisit whether the feature belongs on the bottom shelf at all, given
   `bottom-panels-across-studios.md`'s own placement finding.

This is the single exception file in the P11 batch most likely to need an owner
decision rather than a quiet "add the citation and move on."
