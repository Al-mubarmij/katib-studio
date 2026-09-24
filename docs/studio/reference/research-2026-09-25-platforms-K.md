# Family K — knowledge, project and developer tools: what Katib Studio lacks

Researcher: claude-sonnet-5. Read-only pass, 2026-09-25. Family K per the pinned brief:
Notion, Obsidian, Logseq, Roam, Craft, Linear, Asana, Trello, Airtable, Zotero, Readwise,
VS Code and GitHub (the last two as sources of interaction patterns).

**Read first, per the brief:** `docs/studio/product/CHARTER.md`, `docs/studio/NOW.md` §1-2,
`docs/studio/FEATURE-REGISTER.md`, `docs/studio/roadmap.md`, `docs/studio/research/INDEX.md`,
and the first pass's findings at
`/private/tmp/claude-501/.../scratchpad/research-features.md` (21 ranked items, mostly text
editors, newsletter, thread and script tools — not repeated here). I also read the code:
`apps/studio/src/app/CommandPalette.tsx` and `commands.ts`, `apps/studio/src/pages/editor/`
(materials, keywords, terms), `packages/core/src/document.ts`, and the corpus entries that
already ground Zotero, Notion, Obsidian and VS Code against the studio's own code
(`research/research-materials-and-reference-readers.md`,
`research/copywriting-discovery-tools-of-the-trade.md` F20/F21,
`research/startup-and-project-models.md`) — so this report does not re-ask what those
already answered.

## What this family already confirmed the studio got right (not proposed, not re-researched)

- **The ⌘K command palette already matches VS Code's and Linear's own pattern.** The
  file's own comment says so: `apps/studio/src/app/CommandPalette.tsx` — "The ⌘K command
  palette — the VS Code / Linear pattern: every command the studio can run, one search box
  away, from anywhere." Confirmed live against Linear's own docs, https://linear.app/docs
  (via search, read 2026-09-25): "Cmd+K opens the command menu... type any section name to
  jump there instantly."
- **Comment threads already carry an open/resolved state**, the same shape as GitHub's
  "Resolve conversation" and Google Docs' resolve: `packages/core/src/document.ts:418`,
  `state: 'open' | 'resolved'`.
- **The Materials pane is already grounded against Zotero's own fields** (Rights, and why
  "Direct quotation" has no dedicated Zotero equivalent) —
  `research/research-materials-and-reference-readers.md` §3. This pass did not re-open that
  question.
- **Notion's and Airtable's "database as a content calendar" (status field, linked
  records, several views of one table) is already grounded** —
  `research/copywriting-discovery-tools-of-the-trade.md` F20-F21. Not repeated here.

## The ranked table

| # | Feature | Kind | Platforms | Who it helps, and how much | Charter fit | Size |
|---|---|---|---|---|---|---|
| 1 | Linked mentions: a standing list of every document, material or passage that names a term | b | Obsidian, Roam Research, Logseq, Notion | Every writer with a recurring cast of names, terms or sources — bilingual writers and long-running series most. Medium-high | Fits (a fact, never a score; ADR 0004) | Medium |
| 2 | Duplicate-material detection | b | Zotero | Writers who paste the same source twice across sessions. Low-medium | Fits | Small |
| 3 | Select every occurrence of the selected words in one document and edit them together | b | VS Code | Copywriters and any writer doing a one-document find-and-fix. Medium | Fits (principle 4: reversible direct manipulation) | Medium (a document-scoped form); the fully general multi-cursor primitive is Large |
| 4 | A "today" page: the project's capture inbox and journal | b | Obsidian, Logseq, Roam Research, Craft | Writers who think before they draft. Medium — grounds two already-candidate rows | Fits if opt-in, never the default landing | Medium |
| 5 | A pulled review session over the studio's own unused-research backlog | a | Readwise | Long-video and article writers sitting on unused sources. Medium | Fits only pulled, never pushed (principle 6) | Medium |

## 1. Linked mentions (kind b)

**What it is.** A standing panel, not a search a writer has to run: for the term, name or
Material open, every place in the project that names it — split into what actually links to
it and what merely uses the same words nearby, so the writer can promote a plain mention
into a real link.

**Who has it, and how it works.**
- Obsidian's Backlinks pane: two collapsible sections, "**Linked mentions**" ("backlinks to
  the notes that contain an internal link to the active note") and "**Unlinked mentions**"
  ("backlinks to any unlinked occurrence of the name of the active note"), with four
  options — Collapse results, Show more context, Change sort order, Show search filter —
  and opened from the right sidebar or the command "Backlinks: Show backlinks."
  https://obsidian.md/help/plugins/backlinks (read 2026-09-25).
- Roam Research: linking Note A to Note B automatically shows, on B, that A referenced it;
  every bullet is addressable, and typing `((` lists every block ever written, for a block
  reference that updates everywhere it is used. https://www.mickmel.com/roam/ and
  https://thesweetsetup.com/a-thorough-beginners-guide-to-roam-research/ (search-summary,
  read 2026-09-25).
- Logseq: **linked references** are "all blocks containing `[[Page Name]]` links to the
  specified page"; the block-level equivalent is narrower than the page-level one — "only
  pages can see unlinked references, not blocks." https://discuss.logseq.com/ (search
  summary aggregating the project's own forum and docs, read 2026-09-25).
- Notion: a backlink is created automatically on every `@`-mention; it is read under
  "{#} backlinks" beneath the page title, hidden by default, and never shows a page the
  reader cannot open. https://www.notion.com/help/create-links-and-backlinks (read
  2026-09-25).

**Who it helps, how much.** Every writer who keeps a names-and-terms list across a long
piece, or across a series (Arabic and bilingual writers most, since a name can be spelled
two correct ways and a mention-panel is the only way to see them together). Medium-high:
it does not block a piece from going out, but it is the missing half of a feature the studio
has already half-built.

**Charter fit.** A plain fact (where a word appears), never a verdict; the writer decides
what to do with it. No score, no AI.

**In the record.** This closes two rows the register already carries as open, now grounded
against four independent tools rather than proposed cold:
- **FR-U185**, "Entity curation, merge, split, redirect" — candidate, and ADR 0186 already
  notes it has "nothing yet to merge, split or redirect" because the mention list does not
  exist.
- **FR-U184**, "Names and terms index... and mention list" — the canonical-spelling half
  shipped (ADR 0186), "the MENTION LIST is not [built], and needs every document in the
  project loaded" (`FEATURE-REGISTER.md`).
- **FR-U175**, "Object search and typed omnisearch" — candidate; a mentions panel is the
  narrower, term-scoped version of the same idea.
- Sits beside `packages/core/src/lexicon.ts` and
  `apps/studio/src/pages/editor/terms/TermsView.tsx` (the names-and-terms feature, ADR
  0186) for the term half, and beside the passage-link model in `packages/core/src/anchor.ts`
  (ADR 0020) for the Materials half — a mention is exactly a passage link's own anchor,
  read backwards from the term to every document that holds one.

## 2. Duplicate-material detection (kind b)

**What it is.** A "Possible duplicates" filter in the Materials pane: two Materials whose
title and pasted body are near-identical are flagged as a fact, with a one-step merge that
keeps every passage link either one carried.

**Who has it.** Zotero's Duplicate Items view: "click on the 'Duplicate Items' collection...
Zotero currently uses the title, DOI, and ISBN fields to determine duplicates," then
"Merge <number> Items" with a per-field chooser when they disagree, and every passage link
("attachment") either one carried moves to the merged item.
https://www.zotero.org/support/duplicate_detection (read 2026-09-25).

**Who it helps, how much.** A writer who pastes the same article twice across sessions, or
imports a source a co-writer already added. Low-medium; cheap once the Materials list has
a title/body index at all.

**Charter fit.** A fact (near-identical text), never a verdict on whether the two really are
the same source — Zotero's own caution applies here too ("Zotero may believe references are
duplicates that are not"), so the merge stays a one-click offer, never automatic.

**In the record.** No row names it; sits beside the Materials pane
(`apps/studio/src/pages/editor/materials/MaterialReader.tsx`), which the studio already
grounds against Zotero for its used/unused status and its Rights field
(`research/research-materials-and-reference-readers.md`).

## 3. Select every occurrence and edit together (kind b)

**What it is.** Selecting a word or phrase, then one command (or shortcut) that turns every
other occurrence of it *in the open document* into a second selection, so typing once edits
them all at once, undoable as one step.

**Who has it.** VS Code: `⌘D`/`Ctrl+D` "selects the word at the cursor, or the next
occurrence of the current selection"; `⇧⌘L`/`Ctrl+Shift+L` "add[s] a selection at each
occurrence of the current selected text"; `Alt+Click` adds an independent cursor anywhere;
`Shift+Alt`-drag makes a column selection.
https://code.visualstudio.com/docs/editing/codebasics (read 2026-09-25).

**Who it helps, how much.** Copywriters retiring a term inside one document (a working
title before the project-wide rename is worth doing), or fixing a repeated typo by hand.
Medium: the studio already has *one* project-wide version of this (ADR 0225's rename-a-term
dialog, per `research/rename-on-a-single-click-opens-surface.md`), but nothing for "just
this document, right now, by hand."

**Charter fit.** Principle 4: a reversible, direct manual move, one Undo takes it all back —
no generation, no preview ceremony.

**In the record.** No row names it. **Size note:** a document-scoped "select all
occurrences of the current selection" is a bounded ProseMirror selection-decoration problem
(Medium); VS Code's full primitive — independent carets anywhere, each typing
independently, live across the document — is a materially larger editor-architecture change
(Large), and this item proposes the bounded form only.

## 4. A "today" page (kind b)

**What it is.** One page per day, created the moment it is opened, that a writer lands on to
jot down what will not yet fit a document — an idea, a line, a research thread — before it
is filed into a project.

**Who has it.**
- Obsidian's Daily notes core plugin creates one note per day on a template, opened from a
  ribbon icon or a command.
- Logseq opens to today's journal page by default; "everything is a block," so a stray line
  written there is later linked into a page with `[[ ]]`.
- Roam: "each day gets its own page automatically... Roam opens to a fresh daily note each
  day that acts as your inbox and journal... over time, the bi-directional links connect
  daily entries to your broader knowledge graph." https://www.mickmel.com/roam/
  (search-summary, read 2026-09-25).
- Craft: "Daily notes in Craft provide a dedicated space for each day... automatically
  created and organized by date," reached from a Calendar view in the sidebar; each is an
  ordinary document, so it carries every block type Craft ships.
  https://craft-support.mintlify.app/en/plan-and-do/daily-notes (search-summary, read
  2026-09-25).

**Who it helps, how much.** Writers who think out loud before they have a project for the
thought — the exact gap the corpus already found: "every such product ships a save-it-for-
later bin" (`research/ideation-and-thinking-tools.md`). Medium.

**Charter fit.** Fits only as an opt-in surface the writer chooses to open, never the
studio's default landing (which stays the Library, per the studio's own project model) —
and never a streak, a score or a reminder to keep one, which would cross principle 5.

**In the record.** Grounds two already-candidate rows rather than proposing a new one:
**FR-U011** "Quick Capture into a Project inbox" and **FR-U061** "Private writing journal" —
both candidate, unsequenced. Four independent tools converging on "one auto-created page per
day, doubling as inbox and journal" is evidence for building the two together as one
surface, not two.

## 5. A pulled review session over the unused-research backlog (kind a)

**What it is.** From the Materials pane's existing "Unused" filter (FR-U179, shipped), a
"Review" button the writer presses when they choose to: it shows the unused sources one at
a time, in a small batch, each with a plain "used it" / "not for this piece" choice — never
a notification, never a streak, never a count of how many are left to review.

**Who has it.** Readwise's Daily Review: "every morning Readwise sends you a small batch of
your own highlights to review... items you haven't seen in a while get surfaced more often";
the session shows one item at a time with Keep/Discard and a Master option for spaced
repetition. https://docs.readwise.io/readwise/docs/faqs/reviewing-highlights (read
2026-09-25); the underlying half-life mechanism ("the initial half-life of a Mastery soon is
7 days... once a highlight recall probability decays to 50% or lower, it becomes a candidate
to be resurfaced") is from the same page. This is a rotation mechanism, not a score: no
percentage or grade is shown to the reader.

**Who it helps, how much.** Writers sitting on a research pile who never come back to the
"Unused" filter on their own — long-video and article writers most, per the corpus's own
existing finding that this is "a filter and a count," not a prompt
(`FEATURE-REGISTER.md`, FR-U179). Medium.

**Charter fit.** Fits only as something the writer opens, never a push (an email, a system
notification): principle 6 restricts craft aids to "pull-only." A plain rotation through
what has not been read is a fact-ordering rule, not the AI-driven half-life scoring
Readwise's Mastery cards use — the studio's own version should keep the rotation mechanical
(oldest-unreviewed-first, or a fixed shuffle) rather than importing a recall-probability
model that implies a claim about the writer's memory.

**In the record.** Improves **FR-U179**, "Unused-research backlog" — shipped as "an
'Unused' filter, a per-row mark and a count... not a to-do list and not a reminder"
(`FEATURE-REGISTER.md`). This item adds the session, not the filter, which already exists.

## By platform: what else this pass found and set aside

- **Notion.** Beyond linked mentions (item 1): synced blocks (the same content editable
  from several places) is the same "reusable block" idea the first pass already ranked at
  #12 via Kit/Ghost/Google Docs — not repeated. Notion's own slash-menu is why the studio
  has none, already grounded in `research/inline-slash-commands.md`.
- **Obsidian.** Canvas (an infinite freeform board of linked cards,
  https://obsidian.md/help/plugins/canvas, read 2026-09-25) is excluded below (kind c).
- **Logseq / Roam Research.** Both make the **outliner block** — not continuous prose — the
  primary writing surface; that whole paradigm is excluded below (kind c), separately from
  the narrower linked-mentions idea this report does adopt.
- **Craft.** Beyond the daily note (item 4), nothing else this pass found that the studio
  lacks and Craft's own help pages state as a distinct, named mechanism.
- **Linear.** The Cmd+K palette and the "?" shortcuts sheet already match the studio's own
  shipped equivalents (above). **Triage** — "a special inbox for your team" that catches
  issues "created by integration or by a workspace member not belonging to your specific
  Linear team," with Accept/Decline/Snooze/Merge actions,
  https://linear.app/docs/triage (read 2026-09-25) — was checked and set aside: the studio
  has no external-integration inflow a solo or small writing team would triage the way an
  engineering team does; it does not fit cleanly as either an improvement or a new feature,
  and it does not clearly break a principle either, so it is neither ranked nor listed as
  excluded.
- **Asana / Trello.** Both are built around a board of cards moved through columns — kind c,
  below.
- **Airtable.** Its Gallery, Calendar and Form views, and clicking a linked record open
  "without leaving the current table"
  (https://support.airtable.com/articles/5189551686-getting-started-with-airtable-views,
  read 2026-09-25), did not turn up anything past what F20/F21 already ground (the
  content-calendar shape, already in the corpus). Its own Kanban view is the same
  excluded shape as Trello/Asana.
- **Zotero.** Item 2 (duplicates) is new; collections (an item can sit in several without
  duplicating, "more like music playlists than folders,"
  https://www.zotero.org/support/collections_and_tags, read 2026-09-25) was checked
  against the studio's own project tree and set aside — the studio's keyword board
  (`apps/studio/src/pages/editor/keywords/KeywordBoardView.tsx`, ADR 0229) already gives a
  Material more than one home without duplicating it, for the one case (copywriting
  sources) the tree covers today, so this is not a fresh gap.
- **Readwise.** Item 5 covers Daily Review; Readwise Reader's own AI ("Ghost Reader")
  summarization is excluded below (kind c).
- **VS Code.** Item 3 covers multi-cursor. Its Peek/Go to References is the same
  "where is this used, before I touch it" idea already grounded in
  `research/where-used-lists-before-an-edit.md` (JetBrains) and shipped for the one case
  ADR 0225 covers (renaming a term project-wide) — not a fresh gap. Its panel-title
  requirement is already cited to justify the Materials pane's own "Materials" heading
  (`research/research-materials-and-reference-readers.md` §4).
- **GitHub.** Comment resolve/open state and the command palette both already match
  precedent (above). Its "suggested changes" diff block is the same mechanism the studio is
  actively building from Google Docs' and Notion's own pattern for S-17
  (`docs/studio/reference/patterns/suggesting-edits.md`, in progress as this pass ran) —
  not proposed again here. Its split/unified diff-view toggle is a detail under the first
  pass's item 5 ("changes since a named draft"), already ranked there, not repeated.

## Features that would break a Charter principle (kind c; not proposed)

| Feature | Where seen | Principle it breaks |
|---|---|---|
| A board of cards moved through columns (kanban) | Trello: "Lists keep cards... organized in their various stages of progress... cards are moved across each step," https://trello.com/guide/trello-101 (read 2026-09-25); Asana Board view, "name each column for a stage of your workflow," https://help.asana.com/s/article/board-view (read 2026-09-25); Airtable's own Kanban view type | The Charter's own anti-goals, verbatim: "no... card maze... forced stages" |
| An infinite freeform canvas as a writing surface | Obsidian Canvas, "infinite space to lay out notes and connect them," https://obsidian.md/help/plugins/canvas (read 2026-09-25) | Principle 2: "The Page is one continuous document... never a replacement, never the default fragment" |
| The block outliner as the primary prose surface (Roam, Logseq) | Both tools' own structure (above): every line is a bullet block, not continuous prose | The same, principle 2 |
| Rule-based automation ("when X, move the card to Done") | Asana Rules, "every time you complete a task, you can set up a rule to move it to the done column" (search-summary, read 2026-09-25) | The roadmap's own out-list: scheduling and automation are named out (`roadmap.md`, "How this stays honest") |
| Velocity or points dashboards across a team | Linear Insights/Dashboards, "weekly points shipped per person and per team... with a trend line," https://linear.app/docs/dashboards (read 2026-09-25, search-summary) | Principle 5, no fake metrics; and scope — measuring how much work got done is Deewan's audience-and-output-analytics territory, not a writer's own studio (ADR 0009) |
| AI summarization / chat over saved reading | Readwise Reader's "Ghost Reader" (named in passing across Readwise's own site, not independently fetched this pass) | Principle 6 and the near-term "no AI generation" rule |

## Limits of this pass

- Obsidian's own `obsidian.md/help/backlinks` URL 404s; the working page is
  `obsidian.md/help/plugins/backlinks` (a redirect target), used instead and cited above.
- Roam Research, Logseq and Craft have no single canonical first-party help URL this pass
  could fetch directly without a redirect loop; their citations above are WebSearch's own
  aggregation of each project's official site/forum/docs, marked "search-summary" where the
  underlying page was not independently opened.
- Linear Insights/Dashboards is search-summary only; its own docs page
  (`linear.app/docs/dashboards`) was found but not independently re-fetched past the search
  aggregation.
- This pass did not re-open Zotero's item-field research or Notion/Airtable's
  content-calendar research; both were already grounded in the corpus and are cited, not
  redone.
- Linear's Triage was researched and found not to fit either the ranked table or the
  excluded table cleanly; it is recorded above as a deliberate non-finding rather than
  omitted silently.
