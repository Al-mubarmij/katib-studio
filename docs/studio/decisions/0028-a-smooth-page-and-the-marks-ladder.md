# ADR 0028 — A smooth page, and the marks ladder

- **Status:** Accepted
- **Date:** 2026-08-17
- **Phase:** N1 of the next build sequence (`roadmap.md`; `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md`, archived 2026-09-11 §N1)
- **Builds on:** ADR 0003 (one continuous editable page), ADR 0004 (honest labelled values, no verdict colour), ADR 0013 (containers, budgets, and the command registry as the one wiring seam), ADR 0014 (the ProseMirror canvas), ADR 0019/0020/0025 (the three anchored kinds this draws)
- **Supersedes:** nothing. No data model, no persistence shape, no export and no container changed.

## Why this needed an ADR at all

The adopted proposal marked N1 "no ADR", and the per-phase prompt asked for one. `NOW.md`
flagged the difference rather than deciding it, leaving the call to the owner at the
start of the phase. The owner asked for the ADR, and there is a reason beyond the
paperwork: **two of these eight items are contracts rather than fixes.** "The caret is in
the writing" and "one visual voice per anchored kind" are rules a later phase can break
without noticing, exactly as the type system was breakable before `type.css` wrote it
down. The other six are ordinary defect fixes and are recorded here only so the phase
reads as one thing.

## Part 1 — the smooth-page contract

Five rules, each one the answer to a QA finding, and each one a thing the writing surface
must keep being true:

1. **Opening a document puts the caret in the writing.** At the first character of the
   first section's BODY — not the document title, not a heading, because a caret in
   either of those makes the next keystroke part of the NAME of something. It is
   conditional: if anything else already holds focus (a field, a panel, the project-name
   box the first save opens), the caret does not move. Before this, `document.activeElement`
   was `<body>` on every open and a writer began every session with a wasted click (QA 9).
2. **Clicking the page is clicking the writing.** The gap between two sections, the
   editor's own padding, and the run of empty page under the last paragraph all place the
   caret in the nearest BODY paragraph — its start when the click was above it, its end
   when the click was below. A click level with a line but out past the measure is
   resolved by the ENGINE with the point pulled inside that paragraph, because the engine
   knows about lines and direction and a left-to-right assumption would land an Arabic
   click in the wrong place. This is ADR 0003's "one continuous editable page" kept at
   the level of the pointer; before it the sections read as inert blocks (QA 9).
3. **A new section shows itself.** Whichever way it was asked for — the per-section "+",
   the button at the foot of the page, the Edit menu, the palette — the page goes there,
   the caret lands in the new title ready to be typed over, and the section pulses with
   the same Web-Animations jump-pulse a locator row uses (ADR 0023: ProseMirror strips
   `class` from its own section nodes, so the pulse is an animation and no new decoration
   plugin exists for it). Before this, adding a section changed nothing a writer could
   see, and clicking again — producing a second empty section — was the reasonable
   response (QA 11). The reveal waits for the section to really BE there rather than for a
   timer: the provider hands the document down, the canvas patches it in, and only then is
   there anything to scroll to.
4. **The selection bar belongs to the writing.** It is drawn from a selection the engine
   holds, and the engine holds that selection after focus has gone somewhere else — so
   the bar was seen hanging over a selection the writer had plainly abandoned (QA 4). It
   now goes when the writing loses focus and re-measures on every `selectionchange`. The
   selection itself is untouched, which is what keeps Edit ▸ Add comment, the palette and
   ⌥⌘M enabled on exactly the same selections as before (ADR 0019).
5. **A selection that reaches too far is answered, not ignored.** All three anchored kinds
   are single-Section by their own models, so a selection crossing a section break can
   carry none of them. The bar now shows over it with every action GREYED and one sentence
   saying why — which is the command registry's own rule for a command that does not
   apply, applied to the bar. Before this the bar simply vanished and said nothing (QA 4).

Two smaller items ride with them and are recorded so they are not re-litigated: a section
title steps DOWN one step on the type ladder (22px title → 18px subtitle; the display
serif, the semibold weight and the marker keep it unmistakably a heading, and at 22px over
an 18px reading face it shouted over the writing it labels — QA 8), and a research NOTE
field stops growing at roughly a screenful and scrolls inside itself (QA 16, the worst
finding of the pass: a real 522-word excerpt made one card 3,024px tall and pushed the
whole project tree below the fold, where it followed the writer from view to view).

## Part 2 — the marks ladder

**One visual voice per anchored kind, declared in one place.** The file is
`apps/studio/src/pages/editor/canvas/marks.css`, and it is to the canvas's marks what
`packages/ui/src/type.css` is to the studio's text.

The pathology was the same one the type system fixed. Ten decorations grew up one phase at
a time and **eight of them keyed off the single `--w-accent-nile` / `--w-accent-nile-tint`
pair**, because no file had ever said what a comment looks like as opposed to a source
link. Two of them set the same properties, so where a search hit landed inside an attached
source passage one silently erased the other — and nothing had CHOSEN that: it fell out of
which rule happened to be written later in `canvas.css`. The inventory and the mechanism
are in `reference/canvas-markup-conventions-2026-08-17.md`.

### The rungs

| rung | kind | voice |
|---|---|---|
| 1 | comment, open | quiet background tint, no underline |
| 1 | comment, resolved | the same tint, weaker |
| 2 | source-passage endpoint, attached | 1px SOLID underline |
| 2 | source-passage endpoint, detached | nothing on the page — see below |
| 3 | screen-note anchor (on-screen text · quote card), attached | 1px DOTTED underline |
| 4 | find, every hit | the quiet "all matches" wash |
| 4 | find, the current hit | the stronger fill and ring — **and it wins** |
| 5 | the per-section chips | one voice for all three kinds, told apart by their words |

**Three rules behind the table**, so a new mark settles itself without asking:

- **One kind, one voice.** State (open/resolved, attached/detached) changes the STRENGTH
  of that voice, never the voice itself.
- **Treatment carries the difference first, colour second.** A fill, an underline and a
  ring are told apart without seeing colour at all — the Warraq law that colour is never
  the only carrier.
- **None of it is a verdict** (ADR 0004). Amber does not mean "warning" and blue does not
  mean "good"; they say "a comment" and "a source link", the way Premiere's marker colours
  and Word's per-reviewer colours name a KIND rather than a rank. The categorical
  `--w-chart-*` tokens are used for exactly that reason, and the `--w-status-*` family is
  deliberately NOT used, because those colours already mean pass/warn/block elsewhere.

### Three specific decisions inside it

**The comment stops being a wavy underline.** Wavy underline is the browser's own error
language — spelling and grammar — so a comment read as a typo in the app's accent colour
(QA 6). It becomes a quiet background tint, which is what a commented range looks like in
Google Docs and in Word, and it carries no underline at all so it cannot be confused with
the two link-shaped rungs.

**The current find hit wins, by an explicit rule.** Where a search lands inside a
commented range, an attached source passage or a screen-note anchor — an entirely ordinary
case, since a writer searches for the phrase they sourced — the span shows the find voice
and the lower rungs stand down for its length. It is written as COMPOUND selectors, so it
holds regardless of where any rule sits in the file or in what order the stylesheets load;
`marks.priority.test.ts` reads the stylesheet and asserts one exists for every lower rung.
Moving a rule can no longer silently change who wins.

**Screen-note anchors get a voice at all.** On-screen text and quote cards are anchored
through the same durable-range substrate as comments and source links (ADR 0025, "one
anchored family, two kinds") but `CanvasChrome` was never given them, so a writer could
spend a range on a lower third and the manuscript never said so. They now draw the
quietest of the three.

**A detached endpoint draws nothing, and that is a decision.** A detached anchor has no
range left to draw over — that is what makes it detached. It stays visible in Findings,
which is where a lost anchor is answered, and inventing a canvas mark for a range that
does not exist would be a claim the record cannot support.

### View ▸ Marks

**All / None, plus one checkbox per kind — Comments · Source links · Screen-note
anchors** — as registry commands beside the existing `view.*` family, so the menu row, the
palette and any later context menu are three handles on one switch. Word's Show Markup
submenu and Premiere's marker swatches are the precedent; Google Docs' single on/off is
too coarse (this studio has more than one independently meaningful kind) and Scrivener's
compile-time-only stripping is the wrong end (these marks exist to be seen WHILE writing).

- **Default ON.** Every tool surveyed that ships this switch opens showing everything;
  hiding is something a writer reaches for, not something they start from.
- **Session state, not persisted and not per document** — the same posture as every tool
  surveyed, and the reason the layout does not carry it.
- **Hiding a mark never disables its record or its command.** A comment that is not drawn
  is still open, still counted in Coverage, still in Findings and the Inspector, and Add
  comment / Link source passage / On-screen text stay enabled on exactly the same
  selections. This is Google Docs' own stated behaviour for the same switch ("won't remove
  them from the document") and it is what the durable-range model already promises.
- **It governs what is painted over the writer's words**, so the per-section chips are
  outside it: a tool row that appears when you reach for it is furniture, not a mark on
  the writing. The jump-pulse is outside it too — transient wayfinding, not a record.

## Two more things this phase decided

**View ▸ Editor width — Standard / Wide / Full.** The column was a fixed token with no
writer-facing control of any kind (QA 1) while iA Writer, Ulysses and Scrivener all expose
one. It is three NAMED steps rather than a drag handle, because the default was chosen
typographically and a drag invites a writer to land on a measure nobody chose. Standard is
the studied default, unchanged: a 70ch column over a 64ch measure (Butterick's 45–90,
ideal ~66). Wide is 90ch over 84ch — Butterick's upper bound. Full is the pane itself.
Both the column and the paragraph move together, because the paragraph is capped tighter
and widening one alone would change nothing. It is persisted beside the dock widths and
travels in a saved layout, because it answers "how do I have my workspace"; a layout saved
before it existed reads as Standard.

**The role marker is the way in to the role.** The small-caps marker beside a heading said
what a beat IS and did nothing when pressed, which is exactly what a writer reaches for to
change it (QA 8 / GAP 18c). It is now a real button that reveals Properties ▸ Inspector and
puts keyboard focus on THAT section's existing Role select. It is not a second control: a
role has one home (ADR 0013). It keeps its size and its ornament, it is off the Tab path
through the manuscript the way the tool-row chips are, and its press is prevented so
reaching for it cannot throw the caret out of a sentence.

## Not included

- **No new mark kinds, and no writer-chosen colours.** The ladder assigns a voice per
  KIND; per-note colour (Final Draft, Premiere) is a different model and is not adopted.
- **No per-document or persisted marks default**, and no marks control outside the View
  menu and the palette.
- **No drag handle for the editor width**, and no per-document width.
- **Nothing about formatting marks** (D3/N7) — this phase draws over the writing, it does
  not store anything in it. `Section.body` is still a plain string.
- **The no-break-space finding stays deferred** (NOW, 2026-08-16). Nothing here normalises
  a character the writer pasted.
- **The Materials note field is bounded, not rebuilt.** A real reading surface for a
  10k-word source is N4's, under its own ADR.
