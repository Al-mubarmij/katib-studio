# Sentence-rhythm bar visualization — grounding attempt for RhythmTab (thin result, recorded honestly)

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** grounded P11 (RhythmTab). The 2026-08-22 pass found **no real shipped precedent** for the bar-height strip's form (its bottom-panel PLACEMENT still has none, per `bottom-panels-across-studios.md`). A 2026-08-23 discovery pass reversed the FORM verdict: **ProWritingAid's Sentence Length Report** ships the exact idiom — one bar per sentence, document order, click-to-locate, the same "flat = robotic / varied = music" reading RhythmTab's own comment already used — with the studio's neutral, single-colour bars kept as a deliberate ADR 0004 divergence from that report family's colour-as-verdict convention. Checked 2026-08-22, updated 2026-08-23.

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

---

## 2026-08-23 update — the gap above was closed, verdict UPGRADED

**Date checked: 2026-08-23.** The 2026-08-22 entry above was honest that Word, Google
Docs, Scrivener, Ulysses, iA Writer, Hemingway Editor and ProWritingAid were "not
searched exhaustively." This pass closed exactly that gap — a genuine discovery search,
not a re-confirmation of a pre-picked candidate — and the result changes the verdict.

**ProWritingAid's Sentence Length Report is a strong, real, broadly-recognized match for
the exact visual idiom RhythmTab ships.** ProWritingAid is a major, professionally-used
editing tool, not a hobby web page. Its own "How to use... The Sentence Length Report"
page and Help Center article, corroborated independently by two third-party reviews
(The Write Practice, Writers Helping Writers), describe:

- **One bar per sentence**, in the order the sentence appears in the document — "The
  Sentence Length Report allows you to see each sentence length throughout your
  document... The length of each sentence is shown in a bar chart."
- **Click-to-locate**: "clicking on one reveals the corresponding sentence in the
  text" — a real, named interaction RhythmTab does not currently have (its bars are
  `aria-hidden`, non-interactive).
- **The exact "flat vs. varied" reading convention RhythmTab's own header comment
  already uses**, arrived at independently: "if you see a wall of flat bars, then
  you've got hardly any sentence variety, and your text will sound robotic. In
  contrast, if you see wave patterns, you'll be... 'making music.'" RhythmTab's own
  comment: "a flat, monotonous rhythm... or a varied one reads at a glance, the way a
  waveform does." These are independently-arrived-at descriptions of the same idea, in
  close to the same words — the strongest form of confirmation a transcription check
  can find.
- **A companion, real-trade framing worth keeping on record**: Gary Provost's
  well-known writing-craft passage on sentence-length rhythm ("This is a sentence of
  medium length... Now listen. I vary the sentence length...") is the underlying craft
  principle both ProWritingAid's report and RhythmTab's own feature are visualizing;
  ProWritingAid cites it directly.

**What must NOT be copied from the precedent.** ProWritingAid's report ecosystem
broadly uses colour as a performance verdict ("Green is good, while yellow means you're
outside the target range" on its Summary Report; paragraph difficulty colour-coded
green-to-red on its Readability Report). This pass could **not** confirm whether the
Sentence Length bar chart specifically is colour-coded or single-colour — flagged as
unconfirmed, not assumed either way. Either way, RhythmTab's own neutral, single-colour
bars are the CORRECT choice to keep (ADR 0004: "no fake scores, colour verdicts"), not
a gap to close toward the source.

**Other real precedents found along the way, kept per the corpus-hygiene rule (not the
answer this pass came for, but real and worth not losing):**

- **Hemingway App** — a genuinely different, also-real form: inline colour-highlighting
  of long/complex sentences directly in the running prose (yellow/red), not a separate
  bar chart. A legitimate alternate transcription target for a future pass wanting
  in-prose feedback, not recommended here (larger reshape, and it colour-codes by
  complexity — the same colour-as-verdict tension named above, more directly).
- **AutoCrit's Sentence Variation report** — a real professional fiction-editing tool,
  but its own docs describe sentences grouped into length-range BUCKETS (a histogram),
  not RhythmTab's sequential one-bar-per-sentence-in-reading-order design. Same feature
  family, weaker form match.
- **Grammarly** — confirmed to give sentence-variety feedback, but as a readability
  SCORE (0–100, Flesch reading-ease under the hood), no bar-chart or visual-per-sentence
  UI found in any source checked. A useful negative data point: the score shape is
  exactly what ADR 0004 already rules out, reinforcing RhythmTab's own no-score design.
- **iA Writer's Syntax Highlight** — real and well-documented, but highlights PARTS OF
  SPEECH at the word level, not sentence length. Confirmed negative result for a
  candidate the launcher's own brief named.

**Verdict: UPGRADED from UNPRECEDENTED to grounded — cite ProWritingAid's Sentence
Length Report for the FORM (bar-per-sentence, sequential, click-to-locate), and name the
neutral colour as a deliberate ADR-0004 divergence, not an oversight.**

**Left open, honestly, because research alone cannot close it:**

1. **Placement.** ProWritingAid presents the report as an on-demand REPORT (opened from
   a Reports menu into a dedicated pane), not a permanently-docked strip beside live
   writing. This does not resolve `bottom-panels-across-studios.md`'s own, separate,
   already-confirmed finding that a sentence-length strip has no bottom-panel placement
   precedent anywhere — the bar chart's FORM is now grounded; whether it belongs
   permanently visible in the Panel, or pulled on demand, is still open.
2. **Colour, unconfirmed for the specific report** — verify with a real screenshot/trial
   account before treating "ProWritingAid's bars are neutral" as settled.
3. **Click-to-jump** — the precedent's defining interaction (RhythmTab's bars are
   currently non-interactive) is a small, cited, non-inventive addition a future pass
   could make; not done in the P11 citation-only pass that added this section.

Sources: ProWritingAid, "How to use... The Sentence Length Report"
(prowritingaid.com/art/346); ProWritingAid Help Center, "How to use the Sentence Length
Report" (help.prowritingaid.com/article/49) and "Getting Started With ProWritingAid's
Microsoft Word Add-In"; ProWritingAid Help Center, summary/readability colour-coding
docs; The Write Practice, "ProWritingAid Review"; Writers Helping Writers, "ProWritingAid:
A Useful Tool For Many Types Of Writing"; AutoCrit, "Sentence Variation"
(autocrit.com/editing/support/sentence-variation/); Hemingway App colour-legend via
blueroseone.com, kindlepreneur.com, selfpublishing.com; Grammarly, "What Is Readability
and How Can You Use Readability Scores in Your Writing?"; iA, "Syntax Highlight"
(ia.net/topics/ia5_writer_features/syntax-highlight, ia.net/writer/support/editor/syntax-highlight).
Full detail: `reference/p11-grounding-2026-08-23.md`.
