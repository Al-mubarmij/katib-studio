# ADR 0100 — De-personalization finish: RhythmTab's precedent reversal + the exceptions cleanup

- Status: accepted
- Date: 2026-08-23
- Phase: P11 (de-personalization finish), closing item — display/comment-only, no
  `FR-U###` row, `PUBLISH_BUILDER_REVISION` unchanged.
- Grounding: `reference/p11-grounding-2026-08-23.md` — a fresh re-count of
  `precedents.test.ts`'s `EXCEPTIONS` list against HEAD, plus a genuine discovery pass
  on `RhythmTab.tsx` (the file most at risk of being a truly invented surface).
- Relates: ADR 0046 (one pattern, one implementation — the guard-table mechanism),
  ADR 0046's addendum (one surface, one named precedent — `precedents.test.ts` itself),
  ADR 0004 (no fake scores or colour verdicts), ADR 0099/0098/0096 (the three prior
  files this pass also closed a citation on).

## Context

`apps/studio/src/app/precedents.test.ts` requires every writer-facing surface file to
carry a `Precedent:` line in its leading comment, citing a real corpus entry or ADR — or
sit honestly in an `EXCEPTIONS` table saying why it does not yet have one. At the start
of this pass the table held 20 files. `RhythmTab.tsx` — the sentence-rhythm bar strip —
carried the heaviest flag: a 2026-08-22 grounding pass had searched for a real precedent
and found none, verdicting it "UNPRECEDENTED — flag for reshape," with an explicit note
that Word, Google Docs, Scrivener, Ulysses, iA Writer, Hemingway Editor and ProWritingAid
had not been searched exhaustively.

Per CLAUDE.md's discovery-research rule ("research finds unknowns — do not pre-load the
answer"), that gap needed a genuine fresh search, not a re-confirmation of a guess. The
2026-08-23 grounding pass (`reference/p11-grounding-2026-08-23.md`) ran it.

## What changed

### 1. RhythmTab's verdict reversed

**ProWritingAid's Sentence Length Report is a strong, real, broadly-recognized match**
for the exact idiom RhythmTab ships: one bar per sentence, in document order, height
carrying the sentence's word count. Confirmed from ProWritingAid's own help pages and
two independent third-party reviews (The Write Practice, Writers Helping Writers). Its
own "flat bars = robotic / wave pattern = making music" framing is close to word-for-word
the same reading convention RhythmTab's own header comment already used, independently
arrived at — the strongest form of confirmation a transcription check can find.

The one thing NOT copied from the precedent: ProWritingAid's report family broadly uses
colour as a performance verdict (green/yellow/red). RhythmTab's neutral, single-colour
bars stay exactly as shipped — ADR 0004 governs this directly, and the divergence is
recorded as deliberate, not a gap to close toward the source.

**No UI reshape shipped in this pass.** RhythmTab's placement (permanently-docked Panel
strip vs. an on-demand pull, closer to how ProWritingAid itself works) is a real, still-
open question the grounding surfaced but did not decide — left for the owner, per
`reference/p11-grounding-2026-08-23.md` Part 2. Click-to-jump (the precedent's own
defining interaction, which RhythmTab's bars currently lack, being `aria-hidden`) is
named as a small, cited, non-inventive future addition — also not built here.

`RhythmTab.tsx` gained a `Precedent:` line citing `research/sentence-rhythm-
visualization.md`'s new 2026-08-23 section (written back in the same commit, per the
"write findings back as they land" rule) and moved from `EXCEPTIONS` to `CENSUS` in
`precedents.test.ts`.

### 2. The other 19 exceptions — all closed

The grounding pass re-counted the `EXCEPTIONS` list against HEAD (3 files — 
`TeleprompterLens.tsx`, `PackagingView.tsx`, `PublishView.tsx` — had already closed in
earlier phases) and confirmed the remaining 20 corpus/ADR citations named in its table
were still accurate and still on disk. This build added the cited `Precedent:` line to
each file's leading comment and moved all 19 (plus RhythmTab — 20 total) from
`EXCEPTIONS` to `CENSUS`. `EXCEPTIONS` is now empty.

| File | Precedent cited |
|---|---|
| `ClipsTab.tsx` | `research/marker-panels-and-selects-reels.md` — Premiere Markers / Final Cut Keyword Collections |
| `CoverageView.tsx` | `research/research-materials-and-reference-readers.md` — per-material finding, extended to per-section |
| `CraftTab.tsx` | `research/craft-assistant-panels.md` — Sudowrite Brainstorm/Story Bible (MIXED, see below) |
| `CutsTab.tsx` | `research/trash-and-version-history-patterns.md` — Notion's Trash |
| `EditorPage.tsx` | ADR 0013 — composite-risk exception, not a verdict risk (see below) |
| `FindingsPanel.tsx` | `research/bottom-panels-across-studios.md` — VS Code/JetBrains/Visual Studio Problems list |
| `InspectorTab.tsx` | `research/inspector-and-properties-panels.md` — After Effects/Premiere |
| `NavigatorDock.tsx` | `research/view-switchers-and-window-chrome.md` — dock-chrome conventions |
| `ProjectNodeView.tsx` | `research/empty-states-and-honest-absence.md` |
| `PropertiesPanel.tsx` | `research/inspector-and-properties-panels.md` — After Effects/Premiere |
| `ReelsLens.tsx` | `research/marker-panels-and-selects-reels.md` — the "stringout"/"selects reel" |
| `RhythmTab.tsx` | `research/sentence-rhythm-visualization.md`, 2026-08-23 section — ProWritingAid |
| `SkimView.tsx` | `research/outline-and-overview-views.md` — Scrivener Outliner/Corkboard, Docs Outline |
| `VersionComparisonLens.tsx` | `research/trash-and-version-history-patterns.md` — GitHub unified diff |
| `VersionsTab.tsx` | `research/trash-and-version-history-patterns.md` — Google Docs + Git graph synthesis (flagged, see below) |
| `brief/BriefView.tsx` | ADR 0026 |
| `deliverables/HandoffView.tsx` | `research/view-headers-and-standing-explainers.md` |
| `deliverables/ScreenNotesView.tsx` | `research/on-screen-text-and-quote-graphics.md` |
| `help/HelpWindow.tsx` | `research/in-app-help-browsing-patterns.md` — corrected citation, see below |
| `preferences/PreferencesWindow.tsx` | `research/settings-window-categorization.md` — corrected count, see below |

**Three files needed more than a plain citation, each already flagged by the
grounding:**

- **`CraftTab.tsx` (MIXED).** Method and Ideate transcribe Sudowrite's Brainstorm/Story
  Bible cleanly. Memory (saved lines, gently resurfaced) has no direct craft-tool
  precedent — the corpus entry names the closest real analog (a bookmarks/reading-list
  pattern, Safari Reading List/Pocket) but states it was not independently checked. The
  file's `Precedent:` line cites the real, checked two-thirds of the surface and states
  the Memory gap honestly in the same comment, rather than either leaving the whole file
  unclaimed or silently overstating Memory as grounded.
- **`EditorPage.tsx` (composite risk).** The shell itself is grounded (ADR 0013's
  workspace law, corroborated by the wide corpus spread cited across its own
  sub-surfaces), but at 3,600+ lines it also houses individually-invented-risk
  sub-widgets (toasts, the command palette, context-menu shapes) that no mechanical
  guard can see past this file's own head comment. The citation is honest about that
  scope limit; a future control-by-control pass is named as the way to actually close
  it, not claimed as done here. (The file's leading `/** */` block — the first one the
  guard's regex finds — documents an internal type, `PropertiesRevealTarget`, not the
  whole component; this is the guard's own established behaviour for this file, unchanged
  by this pass, and confirmed to stay inside the 4096-byte scan window.)
- **`VersionsTab.tsx` (flagged synthesis).** Google Docs' named-version naming/restore
  and a Git-style commit graph are each independently real, but no single surveyed
  writing tool combines them the way this file does. The citation names both precedents
  and states plainly that the synthesis itself is worth a quick owner look, rather than
  presenting it as fully settled by either precedent alone.

**Two files' existing self-citations were corrected, not just extended**, per the
grounding's own findings:

- **`HelpWindow.tsx`** previously attributed its search-list-then-content form to "VS
  Code's shape" specifically. `research/in-app-help-browsing-patterns.md` found this
  over-attributed: VS Code does not ship a unified in-app help browser matching this
  form; the real, well-attested precedent is Notion's Help & Support panel and the
  Intercom/Zendesk embeddable-widget convention most SaaS in-app help centers converge
  on. The file's header prose was corrected in place (VS Code's own left-nav/right-
  content UI convention remains a real but looser generalization, not the direct source)
  and the `Precedent:` line names the correction explicitly.
- **`PreferencesWindow.tsx`** previously stated Premiere ships "fifteen categories."
  `research/settings-window-categorization.md` confirmed, against Adobe's own current
  documentation, that the real count is **sixteen**. The file's header prose was
  corrected in place; the qualitative point (Premiere is the category-heavy outlier
  among the four surveyed tools) is unchanged.

### 3. Guard tables

`precedents.test.ts`'s `CENSUS` array gained 20 rows (RhythmTab plus the 19 above);
`EXCEPTIONS` is now empty. `vocabulary.test.ts` and `patterns.test.ts` are untouched and
still green — this pass is head-comment citations only, no vocabulary or interactive-
pattern change. `studio:a11y` (jsx-a11y + `patterns.test.ts`) is untouched for the same
reason: no JSX, no behaviour, changed anywhere in this commit.

## What this pass explicitly did NOT do

- **No component was reshaped.** Every edit is a head-comment addition or a header-prose
  correction. RhythmTab's UI is unchanged; its placement question (Panel-docked vs.
  pull-on-demand) and its missing click-to-jump interaction are both named as real,
  still-open follow-ups, not resolved here.
- **No precedent was invented.** Where the grounding could not find a genuinely checked
  precedent for part of a surface (CraftTab's Memory tab), the gap is stated in the
  file's own comment rather than papered over.
- **No `FR-U###` row moved** — this closes guard-table debt, not a Feature Register
  capability. **`PUBLISH_BUILDER_REVISION` is unchanged** — nothing here touches an
  exporter or a derived artifact; every change is a code comment or a corpus/index
  markdown file.

## Corpus write-back

`docs/studio/research/sentence-rhythm-visualization.md` gained a new, dated
(2026-08-23) section recording the ProWritingAid finding, the deliberate colour
divergence, and the "found along the way" negative/positive results (Hemingway App,
AutoCrit, Grammarly, iA Writer) — kept per the corpus-hygiene rule rather than discarded
once the one answer was found. `docs/studio/research/INDEX.md`'s row for that file was
updated to state the reversed verdict rather than only the superseded 2026-08-22 one.
