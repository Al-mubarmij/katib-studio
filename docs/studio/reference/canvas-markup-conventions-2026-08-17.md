# Canvas markup — inventory and conventions (2026-08-17)

**Status:** evidence, not authority — a research record, not a plan. Nothing here is
scheduled or decided; `reference/` is provenance (per `HANDOFF.md`). Part 1 is read
directly from the shipped code (`apps/studio/src/pages/editor/canvas/`); Part 2 is
external research with cited sources; the closing "smallest conventional design" is a
recommendation for an owner decision, not a build order.

---

## Part 1 — inventory: every decoration the canvas draws today

The canvas (`apps/studio/src/pages/editor/canvas/`) draws two kinds of things on top of
the writing: **ProseMirror decorations** (computed in `chrome.ts`, `find.ts`, `focus.ts`,
`sectionTools.ts`, styled in `canvas.css`) and **direct DOM manipulation that bypasses
decorations entirely** (the jump-pulse in `EditorPage.tsx`, because ProseMirror strips
`class` from its own section nodes — see `NOW.md`, ADR 0023 finding 3). Both are in scope
below because both paint on the manuscript.

### 1. Section role marker

- **What:** small-caps, letter-spaced label (HOOK, CTA, …) with a short leading rule,
  sharing one line with the section heading.
- **Where:** `apps/studio/src/pages/editor/canvas/schema.ts:79-94` (the `heading` node's
  `toDOM`, building `<span class="pc-marker">`); `apps/studio/src/pages/editor/canvas/canvas.css:84-103`.
- **CSS:** `color: var(--w-accent-nile)` (line 95), `::before` rule is a 20px `1px`
  `background-color: var(--w-accent-nile)` line (lines 98-103).
- **Toggle:** none. Always shown when a section has a role; `contenteditable="false"`,
  never part of the document text.

### 2. Empty-paragraph placeholder

- **What:** the "Write…" invitation text on a genuinely empty paragraph.
- **Where:** `apps/studio/src/pages/editor/canvas/keymap.ts:99` (the `data-placeholder`
  decoration); `apps/studio/src/pages/editor/canvas/canvas.css:134-141`.
- **CSS:** `content: attr(data-placeholder)`, `color: var(--w-ink-faint)` — the studio's
  faint ink, not the accent color used by everything else below.
- **Toggle:** none; appears/disappears on its own as the one empty paragraph moves.

### 3. Find / concordance highlights

- **What:** every match painted at once — a quiet wash for every hit, a stronger ring for
  the current one. There is no separate "concordance" decoration: Find/Replace and
  concordance matching share one normalization service (`NOW.md`), and the canvas paints
  exactly one highlight family for both.
- **Where:** `apps/studio/src/pages/editor/canvas/find.ts:44-45` (class constants),
  `:127-147` (`findHighlights`); wired in `apps/studio/src/pages/editor/canvas/chrome.ts:126-128`;
  styled in `apps/studio/src/pages/editor/canvas/canvas.css:163-171`.
- **CSS:** `.pc-find-hit` — `background-color: var(--w-surface-sunken)` + full inset
  `box-shadow: inset 0 0 0 1px var(--w-line-hairline)` (neutral gray, lines 163-167).
  `.pc-find-current` — `background-color: var(--w-accent-nile-tint)` + full inset
  `box-shadow: inset 0 0 0 1px var(--w-accent-nile)` (terracotta, lines 168-171).
- **Toggle:** effectively yes — only drawn while the Find bar is open (`find={findOpen ?
  {...} : null}`, `EditorPage.tsx:1705`). Closing Find removes every highlight. This is
  the *only* mark kind in the canvas with any visibility control today, and it is
  incidental to closing the whole feature, not a dedicated "hide highlights" switch.

### 4. Focus lens — dim page / lit paragraph

- **What:** the iA-Writer/Ulysses convention: dim every block except the one holding the
  caret, at paragraph grain.
- **Where:** `apps/studio/src/pages/editor/canvas/focus.ts:53-69` (`litBlockAt`, pure);
  class constants `:72,74`; applied in `apps/studio/src/pages/editor/canvas/chrome.ts:114-118`
  (container class) and `:143-152` (lit-block decoration); styled in
  `apps/studio/src/pages/editor/canvas/canvas.css:177-187`.
- **CSS:** dimmed blocks `opacity: 0.32`; the lit block `opacity: 1`. No color at all —
  the one mark kind that doesn't use the accent color.
- **Toggle:** yes, a real one — `view.lens.focus` command (`commands.ts:582`). This is a
  whole-page lens, not a per-kind mark toggle.

### 5. Per-section tool row (hover chips)

- **What:** the row pinned to a section's top-inline-end corner: **Reel** chip, **N
  sources** chip (the per-section source-count marker), **N takes** chip, plus Add-after
  and Remove icon buttons.
- **Where:** built in `apps/studio/src/pages/editor/canvas/sectionTools.ts:88-144` (reel
  chip `:98-106`, source-count chip `:108-117`, takes chip `:119-127`); drawn as a
  ProseMirror widget decoration in `apps/studio/src/pages/editor/canvas/chrome.ts:180-190`;
  reveal rule in `apps/studio/src/pages/editor/canvas/canvas.css:189-196`; chip shape in
  `apps/studio/src/pages/editor/editor.css:927-971` (row/button chrome) and `:1171-1217`
  (`.ed-chip`, `.ed-chip--outline`, `.ed-chip--mark`).
- **CSS:** all three chip *kinds* (Reel / N sources / N takes) share the exact same class
  list — `ed-chip ed-chip--outline ed-chip--mark` plus one kind-specific class
  (`ed-reel-chip` / `ed-source-chip` / `ed-takes-chip`) that carries **no styling of its
  own** (not found in any stylesheet as a selector beyond the shared rule). The three are
  distinguished only by their **text label**, never by color or shape — consistent with
  ADR 0004 (no color-coded verdicts) but also meaning a writer scanning quickly sees
  three identical gray pills.
- **Toggle:** proximity-revealed, not writer-controlled — `opacity: 0` by default,
  `opacity: 1` on `:hover` or when the section holds the caret (`.is-caret`,
  `canvas.css:193-196`). Not a persistent show/hide the writer sets.

### 6. Section-level state classes (lane solo, caret section)

- **What:** `.is-off-lane` dims a whole section to `opacity: 0.2` when a lane is soloed
  elsewhere; `.is-caret` marks which section currently holds the caret (used only to
  reveal the tool row, item 5).
- **Where:** `apps/studio/src/pages/editor/canvas/chrome.ts:154-178`; styled in
  `apps/studio/src/pages/editor/canvas/canvas.css:198-204`.
- **Toggle:** driven by the Lanes chip elsewhere in the masthead; not a canvas-local
  control.

### 7. Comment ranges — open and resolved

- **What:** a wavy underline on the exact commented range; resolved comments get a
  dotted underline instead of wavy. **Detached comments draw nothing on the canvas at
  all** — only attached ranges are decorated.
- **Where:** decorated in `apps/studio/src/pages/editor/canvas/chrome.ts:129-134`, guarded
  by `if (!comment.attached) continue` (line 130 — the detachment gate); styled in
  `apps/studio/src/pages/editor/canvas/canvas.css:205-215`.
- **CSS:** `.pc-comment` — `text-decoration-line: underline`, `-style: wavy`,
  `text-decoration-color: var(--w-accent-nile)` (lines 205-211). `.pc-comment--resolved`
  overrides only `-style: dotted` (lines 213-215) — same color for open and resolved.
- **Toggle:** none. Findings panel is the only place a *detached* comment becomes
  visible again (`NOW.md`: "Findings exposes detached endpoints").

### 8. Exact Material-passage links — attached and detached

- **What:** a quiet background tint with a bottom border on the exact linked range.
  Same rule as comments: **only attached endpoints decorate; detached endpoints draw
  nothing on the canvas**, and surface only in Findings.
- **Where:** decorated in `apps/studio/src/pages/editor/canvas/chrome.ts:135-140`, guarded
  by `if (!link.attached) continue` (line 136); styled in
  `apps/studio/src/pages/editor/canvas/canvas.css:217-220`.
- **CSS:** `.pc-source-passage` — `background: color-mix(in srgb, var(--w-accent) 10%,
  transparent)` + `box-shadow: inset 0 -1px 0 color-mix(in srgb, var(--w-accent) 55%,
  transparent)`. `--w-accent` resolves to `--w-accent-nile` (`packages/ui/src/base.css:41`)
  — the identical terracotta used everywhere else in this list.
- **Toggle:** none.

### 9. Selection action bar ("Add comment" / on-screen text / quote card)

- **What:** the floating bubble raised over a live body selection with up to three
  buttons: Add comment (always), on-screen text and quote card (both conditional on a
  deliverables profile existing). It is the entry point that *creates* items 7 and 8 (and
  item 10's gap, below) — not itself a persistent mark on the writing.
- **Where:** `apps/studio/src/pages/editor/canvas/SelectionCommentBar.tsx` (whole file);
  props `onAddOnScreenText`/`onAddQuoteCard` are optional and only wired when a
  deliverables profile exists (`EditorPage.tsx:1698-1699`); styled in
  `apps/studio/src/pages/editor/canvas/canvas.css:229-268`.
- **CSS:** card-style popover, `pc-comment-bar-icon` colored `var(--w-accent-nile)`
  (line 267) — same accent again.
- **Toggle:** appears only on a valid live body selection; disappears on caret-only
  selection. Portals onto `document.body`, so it is explicitly suppressed while a project
  view hides the manuscript (`manuscriptHidden` prop, noted in `ProseCanvas.tsx:71-80`).

### 10. On-screen text / quote card anchors — **do not decorate at all**

- **Finding:** on-screen text and quote cards (`ScreenNote`, `packages/core/src/documentDeliverables.ts`)
  are anchored to manuscript ranges through the same durable-range substrate as comments
  and passage links (ADR 0025: "one anchored family, two kinds"), with the identical
  attached/detached lifecycle. But **`CanvasChrome` never receives them.** The interface
  in `apps/studio/src/pages/editor/canvas/chrome.ts:40-49` declares only `comments?` and
  `passageLinks?` — there is no `screenNotes` field. `ProseCanvas.tsx:261-284` builds the
  `chrome` object from `activeDocument.comments` and `activeDocument.passageLinks` only;
  `activeDocument.screenNotes` is never read there (confirmed by grep — the only
  `screenNote*` references in `ProseCanvas.tsx` are the `screenNoteLabels` prop passed
  straight through to the selection bar, not a decoration).
- **Consequence:** a writer can create a quote card or a lower-third off a manuscript
  selection, but the manuscript itself shows **no mark, anywhere**, that the range is
  now spoken for. The only place it becomes visible is the Deliverables ▸ On-screen text
  / Quote cards view and (if it detaches) Findings. Comments and passage links both
  decorate; this third member of the same family does not — the inconsistency, not a
  missing feature per se, is the notable thing.

### 11. Section jump-pulse (bypasses the decoration system entirely)

- **What:** when a locator row (project tree, a comment/source jump, etc.) sends the
  writer to a section, the whole `.pc-section` element flashes: background tint sweeps in
  and mostly out, held at a left accent bar, over 1.4s.
- **Where:** `apps/studio/src/pages/editor/EditorPage.tsx:814-875` (`pulseSection`);
  timing constant `PULSE_MS = 1400` at line 95; call sites include the project-tree
  locator (`locateSection`, lines 886-894) and jumping to a comment (line ~1059,
  `pulseSection(comment.anchor.sectionId)`).
- **CSS-in-JS (Web Animations API, not a stylesheet rule):** keyframes use
  `backgroundColor: readToken('--w-accent-nile-tint')` and
  `boxShadow: inset 2px 0 0 ${readToken('--w-accent-nile')}` (lines 831-846) — the same
  accent token family again.
- **Why it isn't a decoration:** the file comment is explicit — "ProseMirror rewrites
  `class` on its nodes whenever it re-renders — a `.pc-pulse` class is silently
  stripped… An animation is not an attribute, so PM cannot erase it" (lines 826-830).
  This means the pulse is architecturally a **different mechanism** from every other item
  on this list (1-10 are all ProseMirror `Decoration`s composed in one plugin in
  `chrome.ts`; 11 is direct DOM/WAAPI from React, outside that plugin, outside `canvas/`
  entirely). A future "hide marks" control that only reaches `chromePlugin` would not
  reach the pulse.

### 12. `ProseMirror-selectednode` (engine-native, not authored)

- **Where:** `apps/studio/src/pages/editor/canvas/canvas.css:35-37` —
  `outline: 2px solid var(--w-focus-ring)`. `--w-focus-ring` is also `var(--w-accent-nile)`
  (`base.css:35`). Rare in practice (only fires on a ProseMirror node selection); listed
  for completeness since it is a real on-canvas mark using the same accent color.

### Inventory count

**Ten authored decoration voices** (items 1-9 plus 11; item 12 is engine-native and item
10 is a confirmed non-decorating gap): role marker, empty-paragraph placeholder, find
quiet/current, Focus dim/lit, section tool-row chips (three kinds, one shared look),
lane-solo/caret section state, comment open/resolved, source-passage attached, the
selection action bar, and the jump-pulse. Two are genuinely colorless (Focus's opacity,
the placeholder's faint ink); **the other eight all key off the single `--w-accent-nile`
/ `--w-accent-nile-tint` pair** (`packages/ui/src/base.css:26-41`) — role marker text,
find-current fill+ring, comment underline, source-passage fill+border, the comment-bar
icon, and the jump-pulse fill+bar all render in the identical terracotta.

### Visually distinct vs. colliding

**Distinct by treatment**, even sharing one color: comment (underline only, no fill),
source-passage (fill + bottom border only), find-current (fill + full ring), role marker
(text-only ornament), jump-pulse (whole-section fill + left bar). Shape alone mostly
carries the difference where ranges don't overlap.

**Where they collide — concretely, with a mechanism:**

1. **Find-current vs. attached source-passage, same range.** `chrome.ts` pushes find
   decorations first (`:126-128`), then comment decorations (`:129-134`), then
   passage-link decorations (`:135-140`) — nothing in that file adjudicates what happens
   if a find match lands inside an attached source passage (a very ordinary case: search
   for a phrase you sourced). In `canvas.css`, `.pc-find-current` (lines 168-171) and
   `.pc-source-passage` (lines 217-220) are both single-class selectors — equal CSS
   specificity — and `.pc-source-passage` is declared **later** in the file. Both set
   `background-color` and `box-shadow` on the same properties; per normal cascade rules,
   the later rule wins wherever the two apply to the same element/range. The practical
   result: an attached source passage that is also the current find hit shows the quiet
   source tint, and the "you are here" find ring — the whole reason Find has a distinct
   *current* state — silently disappears. Nothing in the code chose this; it falls out
   of declaration order.
2. **Jump-pulse vs. everything inside the pulsed section.** The pulse tints the entire
   `.pc-section` background to `--w-accent-nile-tint` for up to 1.4s (`EditorPage.tsx:831,
   843`) — the identical color used for comments, source passages and find-current. Any
   of those marks inside a pulsing section are, for over a second, sitting on a
   background the same hue as their own signal color, which is the opposite of the
   pulse's job (drawing the eye to *where*, not *what*).
3. **Root cause, not just these two cases:** one token pair is asked to mean at least six
   different things ("this is commented," "this is sourced," "this is the current
   search hit," "this section has a role," "this is a clickable bar," "you were just
   sent here"). Any two of those that land on the same span are indistinguishable by
   color; only the treatment differs, and two of the treatments (find-current,
   source-passage) use the *same* CSS properties, so they cannot even coexist visibly —
   one erases the other.

### What can be hidden today

Almost nothing, and nothing per-kind. Grepping `commands.ts` for `view.*` finds
`view.toggleSections`, `view.toggleProperties`, `view.toggleShelf`, four lens toggles
(`view.lens.focus/skim/reels/coverage`), layout commands, and the command palette —
**no `view.marks` or equivalent**. The only two things a writer can turn off today are:
Find highlights (closing the Find bar removes them, `EditorPage.tsx:1705` — incidental to
closing the feature, not a dedicated toggle) and the Focus lens (a whole-page dimming
lens, not a per-kind hide). Comments, source-passage decoration, the role marker, and the
section tool-row chips have **no visibility control of any kind** — always on when their
underlying record is attached, with no way to see the plain page underneath them.

---

## Part 2 — how established writing tools handle this

### Microsoft Word — Review tab, "Display for Review"

Word separates two axes: a **global markup-density switch** and a **per-type Show Markup
filter**, both on the Review tab.

- **All Markup** — every tracked change shown inline, color-coded per reviewer, plus
  comments.
- **Simple Markup** — changes collapse to a plain red vertical line in the margin;
  comments remain visible.
- **No Markup** — shows the document as if changes were accepted; nothing shown.
- **Original** — the pre-change document, comments not shown.

Beneath that, the **Show Markup** menu lets a user toggle by *type* independently:
Insertions and Deletions, Formatting, and by *specific reviewer* (each reviewer gets
their own color). Word's own documentation is explicit that "Comments are no longer part
of the Track Changes function" — comments and tracked-change markup are two separate
systems with separate visibility rules, even though they share one Review tab.
[Track changes in Word — Microsoft Support](https://support.microsoft.com/en-us/office/view-and-track-changes-in-word-197ba630-0f5f-4a8e-9a77-3712475e806a)

### Google Docs — comment highlights and View ▸ Comments

Commented text gets a highlight in the body; the comment thread lives in a right-hand
margin bubble/panel. Visibility is controlled from **View ▸ Comments**, with three
states: **Hide comments** (hides all inline marks and closes the panel), **Minimize
comments** (collapses each to a small icon), **Expand comments** (full text and
replies). Hiding is explicitly non-destructive — Google's own help text: unchecking
"Show comments" "won't remove them from the document." There is one visual voice
(one highlight color) for one kind of mark (comments); no per-author or per-type color
coding is offered, and users requesting configurable highlight colors have been turned
down as a feature request.
[Use comments, action items, & emoji reactions — Google Docs Help](https://support.google.com/docs/answer/65129)

### Scrivener — inline annotations

Inline annotations render as colored text with their own formatting (default a distinct
color per Format ▸ Highlight/Color), always inline, always visible while editing.
Critically, **there is no View-menu toggle to hide them in the editor** — Literature &
Latte's own support forum confirms this directly, and the shipped workaround is
structural, not visual: convert inline annotations to Inspector comments (moving them
out of the body text into the side panel, which *can* be hidden) or strip them only at
Compile time via "Remove inline annotations." Scrivener's position, in effect, is that
annotations are Compile-time metadata whose *editing-time* visibility is not meant to be
optional — the opposite end of the spectrum from Word/Google Docs' show/hide toggles.
[Hiding inline annotations in the Editor window? — Literature & Latte Forums](https://forum.literatureandlatte.com/t/hiding-inline-annotations-in-the-editor-window/122402)

### Final Draft — ScriptNotes

ScriptNotes attach to a script location via a marker in the right margin (a speech-bubble
icon in the current version, replacing an older flag icon). Clicking the marker opens the
note beside the script; Escape or clicking the page dismisses it — closer to Word's
comment-bubble-on-demand than to an always-expanded margin note. Notes can be assigned a
color per note (clicking a color swatch on the selected note) and grouped/filtered by
**type** through the Navigator panel's Filter field (filtering by ScriptNote type or
name). So Final Draft's grammar is: **one marker shape, writer-assigned color per note
(not fixed per kind), filtering happens in a separate panel rather than an in-canvas
toggle.**
[Tech Tip: New and Improved ScriptNotes — Final Draft](https://www.finaldraft.com/blog/tech-tips-new-and-improved-scriptnotes),
[How do I insert notes into my script (ScriptNotes)? — Final Draft Knowledge Base](https://kb.finaldraft.com/hc/en-us/articles/27716323130644-How-do-I-insert-notes-into-my-script-ScriptNotes)

### iA Writer / Ulysses — syntax marks

Both editors show Markdown syntax characters (`#`, `**`, etc.) inline while writing, and
neither treats hiding them as a first-class runtime toggle in the way Word treats
tracked changes. Ulysses' own help center answers "Can I hide all the markup?" with: **no,
not natively** — the sanctioned path is switching to a visually-quiet *theme* ("Barely
There", "No Tags", "Invisible" — a whole family of "Hidden Tags" themes), or Preview mode,
which renders the formatted result instead of the marked-up source. This is a materially
different grammar from Word/Docs/Premiere: **visibility is a byproduct of which theme you
picked, not a switch you flip per mark-kind.**
[Can I Hide All the Markup? — Ulysses Help Center](https://help.ulysses.app/en_US/can-i-hide-all-the-markup)

### Premiere Pro — timeline/clip markers, show/hide by color

Premiere's Markers panel puts one color swatch per marker color in its top-right corner;
clicking a swatch shows only markers of that color, in both the Markers panel *and* the
timeline simultaneously — unchecking all swatches (or **Markers ▸ Show All Markers**)
restores everything. Premiere does not delete anything by hiding it — purely a display
filter. The one real limitation found: the filter applies to either timeline markers or
the selected clip's markers, never both classes at once. Premiere's marker *type*
(Comment, Chapter, Segmentation, etc.) is a separate property from marker *color* — the
show/hide grammar operates on **color**, which the editor assigns per-marker (often by
convention, mapped to a type), not on a fixed type enum.
[Show or hide markers by color — Adobe Premiere Pro](https://helpx.adobe.com/premiere/desktop/organize-media/apply-labeling/show-or-hide-markers-by-color.html)

### Cross-tool pattern

| Tool | Toggle grammar | Where it lives | Color coding |
|---|---|---|---|
| Word | Global density (4 states) **+** per-type filter **+** per-reviewer | Review tab ribbon | Per reviewer (assigned) |
| Google Docs | Global on/off/minimize for the one mark kind (comments) | View ▸ Comments menu | One fixed color |
| Scrivener | No editor-time toggle; Compile-time strip only | Compile dialog (not the editor) | Per-annotation (writer-chosen) |
| Final Draft | Marker always shown; content opens on click; filter by type in a side panel | Navigator panel Filter | Per-note (writer-chosen) |
| iA Writer / Ulysses | No native toggle; theme choice or Preview mode substitutes | Theme picker / Preview | Theme-defined |
| Premiere | Per-color show/hide, many-at-once | Markers panel swatches | Per-marker (assigned, maps to type by convention) |

Every tool that *does* offer a toggle (Word, Google Docs, Premiere) puts it in a menu the
writer opens deliberately (Review tab, View menu, Markers panel) — never a persisted
per-document default and never automatic. The two tools that *don't* (Scrivener, Ulysses)
are the two where the marks are least standardized in the first place (freeform
annotation color, freeform Markdown theme) — suggesting the toggle is what you build once
marks are few enough to be countable kinds, which is exactly Katib's position (comments,
source passages, on-screen text, quote cards — a short, fixed, pack-independent list).

---

## Smallest conventional design for this product

**1. One visual voice per kind, declared once, parallel to `type.css`.** The same
pathology `type.css` fixed for text roles exists for marks: eight of ten decorations
above key off one shared token pair because no file states "comment gets color/treatment
X, source-passage gets Y, find-current gets Z." The fix is the same shape as
`packages/ui/src/type.css` — one small stylesheet section (or a `marks.css` beside
`canvas.css`) that is the single place a *kind* of mark is assigned its color and its
treatment (underline vs. fill vs. border vs. ring), so `chrome.ts` and `canvas.css` stop
improvising per rule. This does not require inventing new colors — Word assigns per
reviewer, Final Draft and Premiere assign per note/marker (often by convention mapped to
kind) — but it does require *not* reusing one accent for every kind that currently reuses
it. No score, no verdict color (ADR 0004) — this is about telling two *facts* apart
(a comment vs. a source link vs. a search hit), not ranking them.

**2. A View ▸ Marks control, with both a global switch and per-kind checkboxes** — closer
to Premiere's color swatches or Word's Show Markup submenu than to Ulysses' theme
approach, because Katib's mark kinds are a short, enumerable, pack-independent list
(comments, source passages, on-screen text/quote-card anchors once item 10 above is
closed, find highlights already behave this way incidentally). Concretely: **View ▸
Marks ▸ All / None**, plus one checkbox per kind (Comments, Source links, Screen-note
anchors) sitting beside the existing `view.lens.*` commands in `commands.ts` and the View
menu — not a new panel, not a new container (ADR 0013's budget stands). This is Word's
and Premiere's grammar, not Google Docs' single on/off (Katib already has more than one
independently-meaningful kind) and not Scrivener's Compile-only ceremony (these marks
need to stay visible *while writing*, which is the whole reason they were built as
selection-anchored decorations rather than a sidebar list).

**3. Default writing state, per the evidence:** marks **on** by default. Every tool
surveyed that ships a toggle defaults to showing marks (Word opens to All Markup or
Simple Markup, never No Markup; Google Docs defaults comments visible; Premiere shows all
markers until a swatch is deselected) — hiding is something a writer reaches for, not
something they start from. The one counter-pattern (Scrivener, Ulysses) hides marks by
*not distinguishing* them from prose in the first place (a quiet theme), which is a
different move from a hide switch and is not being recommended here — Katib's marks are
functional records (an open comment, an attached source), not stylistic markup, so they
should look like Word/Docs/Premiere's default, not like a Ulysses theme.

**4. The rule that must hold regardless of visibility:** hiding a mark **never disables
the record or command underneath it.** This is already Google Docs' own stated behavior
("won't remove them from the document") and is consistent with the product's own honest-
labels law (ADR 0004) and the durable-comment/passage-link model already shipped (ADR
0019/0020) — a comment that is visually off is still open, still counted in Coverage,
still reachable from Findings and the Inspector, and Add-comment/Add-source-link/Add-
screen-note remain enabled from a live selection whether or not marks are currently
shown. The jump-pulse (item 11 above) is a separate concern: because it bypasses the
decoration plugin entirely, a `view.marks` implementation that only touches `chromePlugin`
would not need to touch the pulse at all, and should not — the pulse is transient
wayfinding, not a persistent record mark, and hiding "marks" was never about hiding "you
just arrived here."

**RTL note:** none of the eight color-based decorations depend on writing direction —
`text-decoration-color`, `background-color` and `box-shadow` all render identically over
Arabic and Latin text, and the schema's own `dir="auto"` on `pc-para`/`pc-title`/
`pc-heading-text` (`schema.ts:50,84,100`) is untouched by any of this. The one thing worth
re-checking once a per-kind marks legend or menu exists: bidi-isolate any writer-supplied
text shown *inside* a mark's tooltip or aria-label (source titles, comment quotes) the
same way Packaging and the Brief already do, since those are exactly the places ADR 0026's
walkthrough found real Arabic content breaking a naive LTR assumption.
