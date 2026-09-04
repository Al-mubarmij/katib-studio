# How real writing and document tools show "only the parts about X" — presentation mechanisms for narrowing a long document to matching parts

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass on the FORM of in-document filtering (extends, does not duplicate, `keyword-and-tag-systems-in-writing-tools.md`'s WHAT/WHERE findings). **Five real mechanism families transcribed**: HIDE entirely (Trello, XMind, MindNode — the studio's own current "solo" behavior); FOLD/COLLAPSE non-matching while keeping ancestor structure visible (Emacs Org-mode's sparse trees — the single closest real precedent for section-grain, in-place, no-panel filtering; WorkFlowy's search mode, independently the same "keep ancestors and descendants" rule); DIM/FADE non-matching at full opacity on matches (Miro's board search — the cleanest real "dim the rest" quote found, but canvas-not-prose; iA Writer's Focus Mode — prose-native dimming, but cursor-driven not keyword-driven); HIGHLIGHT-only with nothing hidden or dimmed (browser/Docs find, Scrivener Project Search, Hemingway's always-on colour system, iA Writer's Syntax Highlight, the CSS Custom Highlight API as the underlying browser mechanism); and the ruled-out separate-panel family (Craft's tag list with hover-preview-in-context; Logseq's inline query block, which ADDS content rather than filtering existing content). **Active-filter indicators**: Excel's blue-row-numbers + "N of M records found" is the clearest real precedent; MindNode/XMind ship NO such indicator at all (a confirmed real gap, not just a risk). **The load-bearing honest gap**: no single real tool combines continuous prose + section grain + tag-driven + dim-not-hide — the owner's ruling has no one-tool precedent, only assemblable neighbors, named individually above. Checked 2026-08-28.

**Date checked: 2026-08-28.** DISCOVERY pass, web research (search-aggregated plus
direct fetches where sources allowed it, dated as checked). No mechanism list was
given going in; this reports the whole landscape of real precedents found, not only
ones that resemble the ruling the owner already made.

## The question and how it differs from the corpus's existing keyword entry

`keyword-and-tag-systems-in-writing-tools.md` (checked 2026-08-27) already covers WHAT
keyword/tag systems are for and WHERE assignment vs. filtering live (Scrivener's
Keywords panel, Ulysses' per-sheet keywords + Library filter, Notion's select
properties) — that pass answers "is per-section tagging + document filtering a real
model" (yes, Scrivener is the closest match) but not "what does the FILTERED RESULT
look like on screen." This pass is about FORM only: when a real tool narrows a document
or a set of documents to the parts matching a tag/query, what does the screen actually
show — hidden? dimmed? collapsed? highlighted? — and how does a person get back, and
know the filter is even on. The studio's own current shipped mechanism (confirmed in
that same corpus entry) is a full HIDE: `LanesMenuDrop`'s "solo" action "hides every
section not carrying that keyword." The owner's ruling is that the result becomes a
**visible filter, in place** — sections about X stay full, the rest recede, never a
panel stacked over the text — which is a real presentation-design question with several
independently-real answers in the wild, transcribed below.

## Five real mechanism families, each transcribed from an actual shipped tool

### A — HIDE non-matching entirely (removed from the view, not just faded)

- **Trello board filters** (Atlassian's own support docs, fetched 2026-08-28): selecting
  a label filter and "the non-related cards will disappear" — cards not matching simply
  vanish from the board layout, full removal, not fade. The filter itself persists as a
  standing state ("the filter will stay in place until you dismiss it, even if you leave
  the board or go to a different view") — the ACTIVE-filter indicator is the filter
  panel/chip staying open and selected, not a count.
- **XMind's Topic Filtering** (xmind.com's own help pages, fetched 2026-08-28): "when you
  attempt to locate the filtered topics using a specific marker, label and task, the
  remainder of the mind map becomes hidden," with the matching topics additionally
  highlighted. Hide + highlight combined, no dim step.
- **MindNode's outline search** (mindnode.com's own user guide, fetched 2026-08-28):
  typing a search term "filter[s] the outline view in real-time to show only the nodes
  that contain the text," with the matched text itself highlighted. Non-matching nodes
  are removed from the outline, not shown greyed.
- **This is also the studio's own current mechanism** (per the corpus's existing entry)
  — full HIDE is a real, common, well-precedented pattern; it is not an invented
  behavior. It is however the one family the owner's ruling explicitly moves away from.

### B — FOLD/COLLAPSE non-matching content, but keep enough structure visible to know it's still there

- **Emacs Org-mode's "sparse tree"** (the Org Manual, gnu.org and orgmode.org, fetched
  2026-08-28) — the single closest real precedent found for a SECTION-GRAIN, IN-PLACE,
  no-separate-panel filter over one long structured document. Exact transcribed
  behavior: "Org mode [constructs] sparse trees for selected information in an outline
  tree, so that the entire document is folded as much as possible, but the selected
  information is made visible along with the headline structure above it." Concretely:
  running a tag or property search folds every heading closed EXCEPT the ones that
  match; a match inside a heading's body reveals that heading and its body; and — the
  detail most relevant to "never losing your place" — **the full chain of ancestor
  headlines above each match is also kept visible**, plus (configurably) the sibling
  heading right after a match, so the reader always sees where a match sits in the
  document's own structure, not just the match in isolation. Matches are additionally
  **highlighted** within what's shown, and the manual states the highlight is temporary
  — "the highlights disappear when the buffer is changed by an editing command," i.e.
  editing implicitly clears stale highlighting rather than leaving it stuck. Getting
  back is a single command that re-expands everything (a real, standard "clear filter"
  affordance, not a bespoke one).
- **WorkFlowy's search mode** (WorkFlowy's own blog and help pages, fetched 2026-08-28):
  typing a search filters the CURRENT outline view in place — "you can see items
  matching your search, their descendants, and their ancestors," with an explicit
  feature to "expand while in search mode" so a writer can open a matching branch
  further without leaving the filtered view. Non-matching branches are collapsed away
  rather than shown dimmed; ancestor items of a match stay visible (same shape as
  Org-mode's ancestor-headline rule, independently arrived at by a completely different
  tool). A `>` operator further scopes the search to items nested under a matching
  parent — a real precedent for "filter, then narrow further," relevant if the studio's
  filter ever needs to combine with a second criterion.

### C — DIM/FADE non-matching content, full opacity/clarity kept on matches — the closest real match to the owner's literal "stay full / recede" language

- **Miro's board search** (Miro's own Help Center, fetched 2026-08-28): "found objects
  [are] highlighted on the board while other content is dimmed" — a real, first-party,
  exact statement of dim-the-rest/highlight-the-match, on a canvas of many separate
  objects (sticky notes, shapes, text boxes), not one continuous prose document. This is
  the cleanest real "recede, don't vanish" statement found in the whole pass, but it is a
  CANVAS precedent (freely-positioned objects), not a scrolling-document precedent — the
  mechanism (opacity reduction on non-matches) is directly transferable, the CONTEXT
  (a board of discrete cards vs. a continuous manuscript) is not identical to the
  studio's own shape.
- **iA Writer's Focus Mode** (ia.net's own support pages, fetched 2026-08-28): "highlights
  the sentence or paragraph you're working on and fading everything else" — Sentence
  Focus and Paragraph Focus are two granularities of the same dim-the-rest mechanism, a
  REAL, shipped, prose-editor precedent for "keep one part fully legible, fade the rest,
  in place, no panel." The one structural difference from the studio's ask: iA Writer's
  focus target is the CURSOR's position (an editing aid), not a KEYWORD/tag match (a
  reading/navigation aid) — the mechanism (dim via reduced opacity on everything outside
  the focus set) is the same shape, the TRIGGER is different.
- **iA Writer's Syntax Highlight** (ia.net, fetched 2026-08-28), used alongside Focus
  Mode: colour-codes specific PARTS OF SPEECH (nouns red, verbs blue, adjectives brown,
  adverbs purple, conjunctions green) directly in the running text, toggle on/off from a
  menu, editor-only (never exported or printed). This is a second real "highlight a
  MATCHING CATEGORY of text in place, leave the rest as normal prose" mechanism, distinct
  from dimming — the "rest" here is not faded, only the matching spans are colour-marked.
  A genuinely different sub-family: highlight-in-place with no fade at all.

### D — HIGHLIGHT matches only, leave everything else completely untouched (a real family, but not a "recede" mechanism)

- **Browser find-in-page (Ctrl+F / Cmd+F)** (Firefox support docs, search-aggregated
  Chrome behavior, fetched/checked 2026-08-28): all matches highlighted in one colour,
  the CURRENT match in a second colour (Firefox: purple for all matches, green for the
  current one), a "N of M" counter in the find bar, next/previous arrows to step through.
  Nothing is hidden or dimmed — the rest of the page reads exactly as before. This is
  the most universally learned mechanism of the whole survey (everyone who has used a
  browser knows it) but it is a pure highlight, not a recede.
- **Google Docs' Find and Replace** (support.google.com, fetched 2026-08-28): matches
  highlighted, current match distinguished, replace/replace-all controls — same shape as
  browser find, native to a prose document tool.
- **Scrivener's Project Search** (Literature & Latte's own blog and forum, fetched
  2026-08-28): selecting a document in the results list "scroll[s] through to see any
  matches highlighted in yellow" within that document — highlight-only, and this is a
  SEPARATE-PANEL-plus-highlight hybrid (the results LIST is a panel; once you open one
  result, the highlighting inside that document is in-place).
- **Obsidian's "Find in Note" plugin** (community plugin listing, fetched 2026-08-28) is
  worth naming for its MECHANISM even though it is third-party, not core Obsidian: it
  "searches the current note and highlights every match in place, without unrendering
  tables, callouts or other blocks... paints matches with the CSS Custom Highlight API —
  which colours ranges without touching a single DOM node." The load-bearing detail: a
  real, named browser API (`CSS Custom Highlight API`) exists specifically for painting
  highlight ranges over rendered text without altering the document's own structure —
  the technical mechanism a highlight-in-place feature would use, independent of any
  particular app's design choice.
- **Hemingway Editor** (hemingwayapp.com's own help docs, fetched 2026-08-28): a
  standing, always-on, multi-colour highlight system (blue=adverbs/passive voice,
  purple=simpler-word suggestions, green=grammar, yellow=hard-to-read sentences,
  red=very-hard-to-read sentences) painted directly over the prose, no dimming, no
  hiding, highlights simply disappear as issues are fixed. A second real "leave
  everything else exactly as it is, just mark the matching spans" precedent, prose-native
  like iA Writer's Syntax Highlight.

### E — A separate list/panel of matches (the family the owner explicitly ruled OUT — recorded for contrast, not as a candidate)

Already covered in depth by `keyword-and-tag-systems-in-writing-tools.md` (Scrivener's
Keywords HUD, Ulysses' Library filter bar) and by
`comment-review-surfaces-and-add-flow.md`'s "Open all comments" sidebar finding — not
re-transcribed here. Two more instances surfaced this pass, kept for completeness:
- **Craft** (craft.do's own support docs and third-party reviews, fetched/search-checked
  2026-08-28): clicking a tag opens "a list of places where that tag appears," and
  *hovering* a row in that list "highlight[s] the exact line in context" back in the
  document — a real hybrid: the FILTER surface is a panel (ruled out), but the
  PREVIEW-ON-HOVER step reaches back into the document and highlights in place, worth
  knowing as a technique even though the outer shape is the ruled-out one.
- **Logseq's inline queries**: a tag/property query embeds a live, separately-rendered
  block of results INSIDE the page (`{{query ...}}`), which reads as a panel-shaped
  insert into the document rather than a transformation of the document's own existing
  content — a different mechanism from all of the above (it ADDS a new block rather
  than filtering the existing ones), named because a naive reading of "filter in place"
  could drift toward building this instead, which is not what the owner asked for
  (recede the existing sections, not append a new results block).

## How real tools tell you the filter is ACTIVE — so the rest doesn't read as gone

This was asked for directly and is a real, separate design question from the mechanism
itself — a tool can dim/hide/fold correctly and STILL leave a person unsure whether
they're seeing everything or not. What was found, transcribed:

- **Excel's AutoFilter** (Microsoft/Contextures/community sources, fetched 2026-08-28,
  the clearest and most quantified precedent in the whole pass): two SIMULTANEOUS
  signals — (1) **row numbers turn blue** wherever rows are hidden by the filter (a
  persistent, ambient colour cue baked into the furniture of the view, not a banner you
  have to notice once and then forget), and (2) the **status bar states a literal count**,
  "6 of 9 records found" — both the shown and the total number, so the gap is a stated
  fact, not something to infer.
- **Trello's filter panel**: the filter stays visibly open/selected on the board until
  explicitly dismissed — persistence of the CONTROL itself (not a count) is the signal;
  a person has to notice the filter UI is still expanded to know a filter is live.
  Recorded as a weaker version of the Excel pattern — no explicit "N of M" statement
  found for Trello specifically.
- **Browser find bars / Google Docs Find**: the "N of M" match counter IS the active-filter
  indicator here too, though it's counting matches-within-an-unfiltered-view rather than
  hidden-vs-shown items — a different but related use of the same "state the count
  plainly" idea.
- **MindNode/XMind's real-time outline/topic filters**: **no explicit "N hidden" or "M of
  N" indicator was found for either** — the filtered view is simply shorter, and the
  tool relies on the search box itself (still showing the typed term) as the only
  standing cue that a filter is active. Recorded as a genuine, confirmed GAP in two real,
  shipped tools — exactly the failure mode the owner is worried about ("a writer never
  thinks the rest of the document is gone") is NOT solved by every real precedent; some
  ship it, some don't.

## Getting back — how each family is undone

- Org-mode: one standard command re-expands the whole tree (`show-all`-equivalent).
- WorkFlowy: clearing the search box returns to the full outline.
- Trello/XMind/MindNode: clearing the filter/search field or explicitly dismissing the
  filter panel.
- Miro: clearing the search field un-dims everything.
- iA Writer Focus Mode: a menu toggle turns it off (not query-driven, so "clearing" is
  just switching the mode off).
- Browser/Docs find: closing the find bar removes the highlight; nothing was ever
  hidden, so there is nothing to restore.

In every family checked, the un-filter action is a SINGLE, obvious, reversible step
(clear the field, toggle the mode, close the bar) — no tool in this survey requires more
than one action to fully return to seeing everything.

## Found along the way

- **The CSS Custom Highlight API** (named by the Obsidian "Find in Note" plugin's own
  description) is a real, standards-track browser mechanism for painting highlight
  ranges over rendered text WITHOUT touching the DOM structure underneath — relevant
  precedent for keeping a filter's dim/highlight painting cheap and structurally
  separate from the document's own content, whatever presentation form is eventually
  chosen.
- **"Highlight vs. dim vs. fold" are not mutually exclusive** — several real tools
  combine two of the three (Org-mode folds AND highlights; XMind hides AND highlights;
  Miro dims AND highlights) — no tool checked does only ONE of the three in isolation
  except the pure-highlight family (D), which does highlight alone.
- **The "keep ancestor context visible" rule recurs independently in two unrelated
  tools** (Org-mode's ancestor-headline rule, WorkFlowy's "descendants AND ancestors"
  rule) — for a document made of nested/titled sections, this looks like the load-bearing
  shared finding: whatever recede mechanism is chosen, both real precedents agree a
  matching passage should not lose its surrounding structural context (which section
  it's inside, what the parent heading is), only its NON-matching sibling content should
  recede.
- **Readwise Reader was checked directly for a "show only my highlights" reading mode**
  (the closest real analogy to "show only the marked passages" in a READING, not
  writing, context) and **no such mode was confirmed** — its "Filtered view"
  (`Shift+F`, `tag:[name]`) appears to filter which DOCUMENTS/highlights are listed, not
  to reformat one document's own body text in place; recorded as an honest unconfirmed
  gap, not a negative finding strong enough to rule out the idea.

## Honest gaps

- **No single real precedent was found that does exactly what the owner ruled**: dim
  (not hide, not fold) non-matching SECTIONS of one continuous prose document, keyed to
  a writer-assigned tag, in place, with a persistent active-filter indicator. The
  closest neighbors are individually real (Miro's canvas dim, iA Writer's cursor-driven
  prose dim, Org-mode's section-grain fold+highlight+ancestor-context) but no one tool
  combines all of: continuous prose + section grain + tag-driven + dim-not-hide. This
  gap is reported plainly rather than papered over — a build from this research would be
  a reasoned COMBINATION of precedents, not a straight transcription of one, the same
  honest posture the corpus already uses when it names a feature as this studio's "own
  synthesis of separately-proven parts."
- Notion's own filter-indicator UI (a pill/button showing active filters) could not be
  confirmed with a direct quote this pass — flagged, not asserted.
- VS Code's Find-in-Files sidebar result-count/highlight behavior could not be confirmed
  with primary-source detail this pass (only Visual-Studio-proper docs surfaced) —
  flagged as unconfirmed, not used as evidence above.
- This pass covers WRITING and DOCUMENT tools plus close canvas/outline cousins; it does
  not cover code-editor "Peek"/fold-non-matching-code mechanisms in depth (Sublime/VS
  Code regex-folding), which could be a further, not-yet-checked family if a later pass
  needs more candidates.

## Index line to add

- [Keyword-filtering presentation — how real tools show "only the parts about X"](keyword-filtering-presentation.md) — a DISCOVERY pass on the FORM of in-document filtering (extends, does not duplicate, `keyword-and-tag-systems-in-writing-tools.md`'s WHAT/WHERE findings). **Five real mechanism families transcribed**: HIDE entirely (Trello, XMind, MindNode — the studio's own current "solo" behavior); FOLD/COLLAPSE non-matching while keeping ancestor structure visible (Emacs Org-mode's sparse trees — the single closest real precedent for section-grain, in-place, no-panel filtering, matches highlighted, folding reversed by one command; WorkFlowy's search mode, independently the same "keep ancestors and descendants" rule); DIM/FADE non-matching at full opacity on matches (Miro's board search — the cleanest real "dim the rest" quote found, but canvas-not-prose; iA Writer's Focus Mode — prose-native dimming, but cursor-driven not keyword-driven); HIGHLIGHT-only with nothing hidden or dimmed (browser/Docs find, Scrivener Project Search, Hemingway's always-on colour system, iA Writer's Syntax Highlight, the CSS Custom Highlight API as the underlying browser mechanism); and the ruled-out separate-panel family (Craft's tag list with hover-preview-in-context; Logseq's inline query block, which ADDS content rather than filtering existing content). **Active-filter indicators**: Excel's blue-row-numbers + "N of M records found" is the clearest real precedent; MindNode/XMind ship NO such indicator at all (a confirmed real gap, not just a risk). **The load-bearing honest gap**: no single real tool combines continuous prose + section grain + tag-driven + dim-not-hide — the owner's ruling has no one-tool precedent, only assemblable neighbors, named individually above. Checked 2026-08-28.
