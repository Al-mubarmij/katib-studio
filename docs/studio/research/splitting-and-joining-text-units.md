# Splitting one text unit into two, and joining two back into one

**Provenance:** Claude Opus 5 · main session · 2026-09-03

**Date checked: 2026-09-03. DISCOVERY pass.**

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** **Confirmed and near-unanimous:** the pair ships together and adjacent (memoQ's ribbon group is literally "Split/join"), the SPLIT happens at the CARET while the JOIN takes a SELECTION of units, and **split = insert a divider / join = delete the divider** (Word's `SplitTable` is documented as "Inserts an empty paragraph"; Descript's inverse is named **Delete boundary**; every ProseMirror editor already binds the pair to Enter and Backspace-at-start). Attached data is handled by a STATED RULE, never a prompt — Scrivener publishes its metadata split verbatim (synopsis/notes/snapshots stay with the first half, all other metadata is copied to both; merge conflicts resolve to "the topmost item"), memoQ leaves the new segment **empty** rather than guessing how to divide a translation, Aegisub partitions the time interval and names its three joins after what each destroys (`Join (keep first)` / `(concatenate)` / `(as karaoke)`). Real product SPLITS found: adjacency (Scrivener "don't have to be contiguous" vs Trados "only … the same paragraph", itself a named setting), what a selection MEANS at split time (deleted / becomes the title / becomes the content), and **no conventional keyboard chord exists** (⇧⌘B, ⌥⌘K‑or‑⌘K, Ctrl+T, a typed `/`). Ulysses' surprise: a split leaves the halves **glued**, and Scrivenings/glue show divided units as one continuous read. **Could not verify anywhere:** what happens to the caret, the new unit's title, or whether split/merge is ONE undo step — L&L's own answer to "undo a split" is "merge them". Checked 2026-09-03

**The question.** In real, shipped writing and document tools, how does a writer divide
one unit of text into two at a position in the text, and how do they put two units back
together? What is the action CALLED, what keyboard assignment does it carry, where does
it live in the menus, what happens to the caret and to the title/heading afterwards, is
it one undo step, is there a named inverse — and what happens to everything else attached
to the text that was divided (comments, annotations, bookmarks, footnotes, tracked
changes, metadata, timings)?

**Scope.** Dividing a UNIT OF TEXT inside a document/writing tool. Explicitly OUT of
scope and not researched: splitting a window or editor pane into two views (Word's
`View ▸ Split`, VS Code's split editor — a viewport action, not a content action),
splitting a FILE on disk, splitting a video CLIP on an NLE timeline, and any
AI-generated restructuring.

**Corpus position.** Nothing in `INDEX.md` covered this before today: greps across the
whole corpus for "split at selection", "merge documents", "split sheet", "merge sheets",
"split document", "split section" returned nothing. The neighbouring entries used for
context and cited rather than re-researched are
[`menu-ordering-and-command-names.md`](menu-ordering-and-command-names.md) (Microsoft's
rules on similar command names and the ellipsis rule),
[`outline-and-overview-views.md`](outline-and-overview-views.md) (Scrivener's
Binder/Outliner as the unit list),
[`containers-inboxes-and-migration.md`](containers-inboxes-and-migration.md) (Ulysses
sheets as the unit), and
[`annotated-text-interaction.md`](annotated-text-interaction.md) (what rides on annotated
text).

---

_(findings appended below as each tool is checked)_
## 1. Ulysses (Mac/iOS) — "Split Here…", and the surprise: a split leaves the two halves GLUED

**Confidence: confirmed** (first-party help, fetched 2026-09-03).

Ulysses' unit is the **sheet**. Its own help page
([Sheets & Groups](https://help.ulysses.app/567894-sheets-groups), fetched 2026-09-03)
gives the whole gesture as a **context menu at the position in the text**, not a menu-bar
command:

- **Split** — Mac: "right-click the sheet right where you want to split it and select
  **Split Here…**". iOS: "touch and hold the position where you'd like to split the
  sheet, tap the arrow and then **Split Here**". Note the ellipsis is present on the Mac
  label and absent on iOS in the help text as transcribed.
- **The surprising part.** The result is not two independent sheets: "This will
  automatically create two **glued** sheets."
- **Join** — Mac: "hold ⇧ (shift). Then, select the sheets in question, right-click them,
  and choose **Merge Sheets** or **Glue Sheets**". iOS: sheet-list menu ▸ "Select Sheets",
  then the circled ellipsis at the bottom of the list ▸ the action.
- **So there are TWO different inverses, and they are different acts.** *Merge Sheets*
  makes one sheet out of many (destroys the division). *Glue Sheets* leaves them as
  separate sheets that BEHAVE as one — the help is explicit: "glued sheets are actually
  two separate sheets; they only behave as if they were one." Glued sheets are "highlighted
  with a colored line in the sheet list. When selecting one of them, all are shown in the
  editor. They will also be exported together." Ungluing is its own context-menu row.
- **Caret / title / attachments:** the help page does not state what happens to the sheet
  title, keywords, notes or attachments across a split or merge. **Could not verify** from
  first-party docs.

**Why this matters to the question.** Ulysses is the one tool found that treats "divide
this text" and "keep it reading and exporting as one piece" as compatible rather than
opposed — the default outcome of a split is the softest possible division. That is a real
design option, not an invention.

## 2. Scrivener — `Documents ▸ Split ▸` is a two-row SUBMENU, and the metadata rules are written down

**Confidence: confirmed on names, menu path and metadata; MIXED on the split shortcut**
(two first-party L&L sources disagree — see below).

Scrivener's unit is the **document** (a Binder item). It is the deepest-specified example
found, because Literature & Latte publish the metadata consequences explicitly.

**The commands, transcribed literally** from L&L's own macOS keyboard-shortcut page
([Keyboard Shortcuts / macOS / Knowledge Base](https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts),
fetched 2026-09-03), quoted as the table renders them:

```
Documents ▸ Split ▸ at Selection                    ⌥⌘K
Documents ▸ Split ▸ with Selection as Title         ⇧⌥⌘K
Documents ▸ Merge                                   ⇧⌘M
```

- **Split is a submenu with two rows, not one command.** The rows are phrased as
  CONTINUATIONS of the submenu label — "at Selection", "with Selection as Title" — so the
  menu reads as a sentence. This is exactly Microsoft's "three-same-first-word → submenu"
  remedy already recorded in [`menu-ordering-and-command-names.md`](menu-ordering-and-command-names.md),
  applied at two rows rather than three.
- **No ellipsis on any row** — consistent with the ellipsis rule in that same entry: these
  commands ask nothing and confirm nothing, they just act.
- **Merge is a single top-level row**, i.e. the inverse is NOT symmetric in menu shape:
  one submenu out, one flat row back.
- **Shortcut disagreement, recorded honestly.** A second first-party document, the PDF
  "Keyboard Shortcuts for Scrivener 3 on macOS" hosted on L&L's own forum
  ([bVvuCC0AeFUNFEInQTFBaoJoheP.pdf](https://forum.literatureandlatte.com/uploads/short-url/bVvuCC0AeFUNFEInQTFBaoJoheP.pdf),
  fetched 2026-09-03), lists "Command + K  Split > at Selection" and "Option + Command + K
  Split > with Selection as Title" — one modifier lighter than the KB page. Both agree on
  **Merge = ⇧⌘M** and on the submenu structure. **Verdict: MIXED** on the exact split
  chord; treat the STRUCTURE (a K-based chord for split, ⇧⌘M for merge, two split
  variants distinguished by one extra modifier) as the confirmed finding, not the precise
  glyphs. Do not copy either chord as gospel.
- The same menu bar also carries `View ▸ Editor Layout ▸ Split Horizontally / Split
  Vertically` (⌥⌘= and ⌘"), from the same source — i.e. Scrivener ships **the word "Split"
  twice in one menu bar for two unrelated acts** (divide the text; divide the viewport).
  See "Found along the way".

**What happens to everything attached to the text** — L&L's own blog article
([Merge and Split Files in the Scrivener Binder](https://www.literatureandlatte.com/blog/merge-and-split-files-in-the-scrivener-binder),
fetched 2026-09-03), quoted verbatim:

- **On SPLIT:** "Any synopsis or notes will remain with the first text, snapshots will
  remain, and all other metadata will be duplicated in the second text."
  So the rule is a **three-way split of attachments**: the *authored prose about the
  document* (synopsis, notes) stays with the first half; *history* (snapshots) stays with
  the first half; *classifying metadata* (label, status, keywords, section type) is
  **copied to both**. Nothing is silently destroyed and nothing is asked.
- **On MERGE:** "Any synopses, notes, bookmarks, keywords, and snapshots, are retained in
  the new text." For fields that cannot be held twice — label, section type — "the next
  text uses the data of the topmost item", i.e. **conflicts resolve to the topmost
  document in Binder order**, not to the one you clicked first.
- **Merge does not require adjacency:** "These texts don't have to be contiguous; to
  select multiple texts, click one, then on Mac, click the Command key, and click others."
- **The inverse is stated by the vendor as the recovery route**, not Undo: "If you ever
  want to undo a split, you can simply select the two texts and merge them, as explained
  above." The article does not claim a single-step Undo, and does not say what the new
  document is titled, where the caret goes, or what the Binder selection becomes
  afterwards — **could not verify** those three from first-party sources.

**The one genuinely distinctive idea here:** `Split with Selection as Title` fuses two
acts — divide here, and name the new unit from the words I highlighted — into one command,
so the writer never types a title. The selection is doing double duty as both the division
POINT and the new unit's NAME.

## 3. Obsidian — the division leaves a LINK behind where the text was

**Confidence: confirmed** (Obsidian's own help repo, `obsidianmd/obsidian-help`, fetched
2026-09-03: [`en/Plugins/Note composer.md`](https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Plugins/Note%20composer.md)).

Obsidian's unit is the note. The capability is a CORE PLUGIN with its own name — **"Note
composer"** — which is itself a finding: the whole split/join capability is packaged and
named as one feature, and can be switched off.

- **The two commands, as named in the command palette:**
  - `Note composer: Extract current selection...`
  - `Note composer: Merge current file with another file...`
  Both carry the **trailing ellipsis** — correct under the ellipsis rule, because both
  raise a picker asking WHERE.
- **Division is by SELECTION, not by caret**, and it is phrased as *extract*, not *split*:
  you select the text that should become its own unit. There is no "split here at the
  caret" command in the core plugin.
- **The load-bearing surprise: what is left behind.** The default is to "replace the
  extracted text with a link to the destination note." The removed words are replaced in
  place by a pointer to where they went. Settings can change this to **embed** the
  destination note instead, or to **leave nothing behind**. Three honest options, chosen
  once in settings rather than per-use.
- **Join deletes the source and repairs every inbound reference:** "Note composer updates
  all links to reference the merged note." So the join's cost — orphaned inbound links —
  is paid by the tool, not the writer.
- **Placement is chosen inside the picker with modifiers on Enter**, not by separate
  commands: Enter = append at the end of the destination, ⇧Enter = insert at the start,
  ⌘/Ctrl+Enter = create a NEW note as the destination. One dialog, three outcomes.
- Other settings named on the page: a **confirmation prompt toggle for merge**, a template
  file location, and template variables `{{content}}`, `{{fromTitle}}`, `{{newTitle}}`,
  `{{date:FORMAT}}` — i.e. the new unit created by a division can be born from a TEMPLATE
  that knows what it was extracted from.

**Scope note.** Obsidian's note is a file on disk, so this brushes the out-of-scope
"splitting a file" boundary; it is included because the GESTURE is a text-position
gesture inside an editor and the note is the tool's writing unit, not a filesystem chore.

## 4. memoQ (CAT tool) — a ribbon group literally named "Split/join", and the derived text stays with the first half

**Confidence: confirmed** (memoQ's own documentation,
[Ribbons — Edit](https://docs.memoq.com/current/en/Workspace/ribbons-edit.html), fetched
2026-09-03).

The unit is the **segment** (a source sentence paired with its translation). Quoted
verbatim:

- **`Split Segment`** — "Splits one source segment into two segments at the current cursor
  position." Shortcut **Ctrl+T**. The writer positions the cursor in the SOURCE cell.
- **What happens to the attached/derived text:** "The target text will remain in the first
  segment. The newly created segment will be **empty**." The tool refuses to guess which
  half of a translation belongs to which half of the source, and says so by leaving the
  second half blank rather than splitting the translation arbitrarily.
- **`Join Segments`** — "Joins two or more segments into one." Shortcut **Ctrl+J**.
  "If there is text in the target cells, they are also joined."
- **Default target when nothing is selected:** "If you do not select the segments, memoQ
  will join the current segment with the next." So the join has a sensible one-key
  behaviour with no selection at all — join downward.
- **Both live in one named ribbon group, "Split/join"** — the pair is presented as one
  capability with two directions, adjacent, not scattered across the menu.

## 5. Aegisub (subtitles) — three JOIN variants, each honestly named for what it destroys

**Confidence: confirmed for the join variants and karaoke split** (Aegisub manual,
*Editing Subtitles*; official host `aegisub.org/docs` refuses robots, so the text was read
from the community mirror
[drpleaserespect.github.io/aegisub-documentation-backup/Editing_Subtitles.html](https://drpleaserespect.github.io/aegisub-documentation-backup/Editing_Subtitles.html),
fetched 2026-09-03 — mirror, so confidence on wording is high but not first-party).
**Could not verify** the caret-position split ("Split at cursor" and its timing variants)
from this mirror — the phrase does not appear on the page read; treat it as unconfirmed
here.

The unit is the **subtitle line**, which carries a start time and an end time. That makes
Aegisub the clearest example of *what happens to non-text data attached to a divided unit*.

- **`Split (by karaoke)`** — divides one line into one new line per syllable, using the
  `\k` karaoke tags already inside the text as the division points. The timing rule is
  spelled out: "The timing of the first line will start at the original line's start time
  and end at that time plus the length of the first syllable; the following lines will
  start at the end of the previous and last for the duration of the syllable." The
  interval is **partitioned**, not duplicated — each new unit gets a real slice.
- **The three joins are named for their data loss**, which is the finding worth carrying:
  - **`Join (keep first)`** — joins the lines and discards all text except the first's.
    "The new line will be timed to start at the first line's start time and end at the
    last line's end time."
  - **`Join (concatenate)`** — same timing rule, but keeps every line's text, inserting a
    line-break override (`\N`) between them.
  - **`Join (as karaoke)`** — the explicit inverse of `Split (by karaoke)`: concatenates
    the text AND writes `\k` tags carrying each source line's timing back into the text,
    so the division survives inside the merged unit as recoverable markup.
- **No hotkeys are given** for these in the manual text read.
- The naming convention is the transferable part: when a join can lose something, the
  command name says which thing it loses — *keep first* vs *concatenate* — rather than
  offering one "Merge" that silently picks.

## 6. Trados Studio (CAT tool) — the join has a hard structural boundary, and it is a setting

**Confidence: confirmed on the restriction; could-not-verify on the split's exact command
name and shortcut** (RWS's own documentation, fetched 2026-09-03).

- **The restriction, verbatim:** "You can only merge consecutive segments that are part of
  the same paragraph."
  ([Enabling and disabling segment merge across paragraphs](https://docs.rws.com/en-US/trados-studio-2022-980998/enabling-and-disabling-segment-merge-across-paragraphs-387762))
  So joining is gated on **adjacency AND on a structural parent** — the two units must be
  siblings under the same paragraph.
- **That gate is itself an option, named** `Enable merging segments across paragraphs`.
  The vendor's documentation does not state WHY the restriction exists. A real product
  therefore treats "may these two units be joined at all?" as a project-level policy, not
  a fixed law.
- **Why splitting exists at all, in the vendor's words:** "If the initial segmentation of
  a file contains source segments that are too long … you can correct the segmentation and
  split the segments."
  ([Splitting segments](https://docs.rws.com/en-US/trados-studio-2022-sr2-1107960/splitting-segments-353412)) —
  i.e. splitting is framed as **correcting an automatic division**, not as authoring.
  The page as fetched was truncated before the procedure, so the literal command name,
  ribbon location and shortcut **could not be verified**; do not assume them.

**The contrast worth keeping.** Scrivener says merged documents "don't have to be
contiguous"; Trados says they must be consecutive AND in one paragraph. Two shipped tools,
opposite answers — because Scrivener's units are free-standing manuscript pieces while
Trados' units are a machine-made partition of a source file that must stay reconstructible.
The adjacency rule follows from what the unit IS, not from taste.

## 7. The invisible base convention every editor already ships: Enter splits, Backspace-at-start joins

**Confidence: confirmed, from source** (`prosemirror-commands`, the studio's own editor
engine — source fetched 2026-09-03 from
[`ProseMirror/prosemirror-commands/src/commands.ts`](https://raw.githubusercontent.com/ProseMirror/prosemirror-commands/master/src/commands.ts)).

Before any named menu command, every rich-text editor already divides and joins units
constantly, with no command name and no menu row at all. The engine this studio runs on
states the contract in its own doc comments, quoted verbatim:

- **`splitBlock`** — "Split the parent block of the selection. If the selection is a text
  selection, also delete its content."
  → **A SELECTION does change the behaviour: the selected text is destroyed by the split**,
  not carried into either half. This is the answer to "does a selection rather than a caret
  change things" for the base gesture: yes, it makes the split replace the selection.
- **`splitBlockKeepMarks`** — "Acts like `splitBlock`, but without resetting the set of
  active marks at the cursor." → the ordinary split **resets the active marks**; keeping
  them is the deliberately-named variant.
- **`joinBackward`** — "If the selection is empty and at the start of a textblock, try to
  reduce the distance between that block and the one before it—if there's a block directly
  before it that can be joined, join them. If not, try to move the selected block closer to
  the next one in the document structure by lifting it out of its parent or moving it into
  a parent of the previous block. **Will use the view for accurate (bidi-aware)
  start-of-textblock detection if given.**"
- **`joinTextblockBackward`** — "A more limited form of `joinBackward` that only tries to
  join the current textblock to the one before it, if the cursor is at the start of a
  textblock."
- **`joinForward`** — "If the selection is empty and the cursor is at the end of a
  textblock, try to reduce or remove the boundary between that block and the one after it,
  either by joining them or by moving the other block closer to this one in the tree
  structure."
- **`joinUp`** — "Join the selected block or, if there is a text selection, the closest
  ancestor block of the selection that can be joined, with the sibling above it."
  **`joinDown`** — the same, "with the sibling after it."
- **`liftEmptyBlock`** — "If the cursor is in an empty textblock that can be lifted, lift
  the block."

**The key bindings, transcribed from the source's own `pcBaseKeymap`:**

```
"Enter":     chainCommands(newlineInCode, createParagraphNear, liftEmptyBlock, splitBlock)
"Backspace": chainCommands(deleteSelection, joinBackward, selectNodeBackward)
"Delete":    chainCommands(deleteSelection, joinForward, selectNodeForward)
```

Three facts fall out of that and they are the load-bearing ones for any design:

1. **Split and join are already bound to the two most-used keys on the keyboard.** Any
   named "Split/Merge" command is therefore a SECOND way to do something the writer is
   already doing by reflex — the design question is only ever about which UNIT, never about
   whether the gesture exists.
2. **Join has two directions and both are shipped**: backwards (Backspace at the start)
   and forwards (Delete at the end). The named menu commands surveyed above almost all
   ship only ONE direction (merge upward/into-the-first). The keyboard is more symmetric
   than the menus.
3. **`joinBackward` is explicitly bidi-aware** — it asks the VIEW where the start of the
   textblock is rather than trusting the offset, because in mixed LTR/RTL text "the start"
   is a rendering question. Directly relevant to this studio's Arabic content; recorded
   here so it is not rediscovered.

There is also a documented "reduce the distance" fallback: when two blocks cannot be
joined outright, `joinBackward`/`joinForward` **lift or reparent** the block instead of
refusing. A real engine's answer to "these two units may not merge" is to move one closer
in the tree, not to beep.

## 8. Descript — the split is a typed "/" in the script, and the JOIN is called "Delete boundary"

**Confidence: confirmed** (Descript's own help centre, fetched 2026-09-03:
[Splitting vs. creating a new scene](https://help.descript.com/hc/en-us/articles/10248940561037-Splitting-vs-creating-a-new-scene),
[Scene boundaries](https://help.descript.com/hc/en-us/articles/10248940392461-Scene-boundaries)).

The closest analogue to this studio's own situation found in the whole pass: a script
editor whose text units (**scenes**) carry production material.

- **Split, in the writer's own words:** "Place your cursor in the script and type `/` to
  insert a new scene boundary." The division is an **inline typed character at the caret**,
  not a menu command and not a shortcut — the same family as the trigger-character
  mechanisms already catalogued in [`inline-slash-commands.md`](inline-slash-commands.md),
  but here `/` is not opening a menu, it IS the act.
- **Two different acts sharing one key.** Typing `/` mid-script splits and "fill[s] it with
  the existing script's media"; typing `/` **on an empty line** — or using the **New Scene**
  button, `⌘⇧Enter` / `Ctrl+Shift+Enter` — creates "an entirely new scene" that starts
  empty. Same gesture, and what decides which act happens is whether there was text to
  divide.
- **The inverse is named after the DIVIDER, not after the units.** "Right-click the scene
  thumbnail and select **Delete boundary**." — which "merges the scene's content into the
  previous one." Also: "Click once on the thumbnail, then press Delete or Backspace" to
  remove "the boundary and shift[] its content into the previous scene." A writer un-splits
  by deleting the thing that divides, exactly as Backspace-at-start does in plain prose.
- **A real, documented destructive adjacency:** "double-clicking a thumbnail selects the
  entire scene", and pressing Delete then removes "both the boundary and all content within
  the scene." One click = remove the division; two clicks = remove the division and
  everything in it. Descript documents the hazard rather than designing it away — worth
  noting as a thing to avoid rather than copy.
- **Attached material is trimmed, not duplicated:** "Descript automatically trims visuals to
  fit within each scene," with an option to extend layers across scenes.

## 9. Word — "split" exists for tables, and the join is done by deleting what separates

**Confidence: confirmed** (Microsoft's own VBA reference,
[`Selection.SplitTable`](https://learn.microsoft.com/en-us/office/vba/api/word.selection.splittable),
fetched 2026-09-03).

Microsoft Word has **no command that divides a document into two documents.** Its only
first-party "split one unit into two" acts are structural: splitting a TABLE and splitting
a CELL. (`View ▸ Split` divides the WINDOW and is out of scope.)

- Microsoft's own description of `SplitTable`, verbatim: **"Inserts an empty paragraph
  above the first row in the selection."** The Remarks add: "If the selection isn't in the
  first row of the table, the table is split into two tables. If the selection isn't in a
  table, an error occurs."
- **That is the most instructive sentence found in the whole pass.** The command is named
  for its RESULT ("Split Table") but is implemented as, and documented as, *inserting an
  empty paragraph* — the division is achieved by putting a separator between the halves.
  And its inverse is exactly what you would expect from that: you rejoin two Word tables by
  deleting the empty paragraph between them. **Split = insert a divider; join = delete the
  divider.** The same identity Descript's "Delete boundary" and every editor's
  Backspace-at-start rely on.
- **The edge case at the very start is real and is handled by degrading, not refusing:**
  splitting at the FIRST row cannot produce two tables, so the command does the only
  coherent half of its job — it inserts the empty paragraph above and leaves one table.
  Compare the "error occurs" when there is no table at all. A start-of-unit split does
  something sensible; an out-of-context split fails loudly.

## 10. What happens to comments anchored to divided text — the honest first-party answer

**Confidence: confirmed as a limitation statement; the per-editor behaviour is
could-not-verify.**

Google's own Drive API guide
([Manage comments and replies](https://developers.google.com/drive/api/guides/manage-comments),
fetched 2026-09-03) states the constraint plainly: **"Anchors are immutable, and their
position relative to the content of a document cannot be guaranteed between revisions."**
The guide's own recommendation is to use anchors only "in documents where the position
doesn't change, such as image files or read-only documents."

- So the vendor with the most-used commenting system in the world **does not promise** that
  an anchored comment survives a structural edit, and says so in its developer docs rather
  than in its user help.
- Scrivener is the one tool found that documents the answer positively for its own unit
  (see §2: on split, synopsis/notes/snapshots stay with the FIRST half and all other
  metadata is COPIED to both; on merge, everything is retained and conflicting single-value
  fields resolve to the topmost item).
- **No first-party documentation was found** for what Google Docs, Word or Notion do to a
  comment, footnote, bookmark or tracked change whose anchored range is divided. Community
  threads exist; they were deliberately not cited as fact. **This is a genuine hole in the
  public record, not a gap in this pass.** Any design here has to be decided and tested
  directly, not copied.

## 11. Ulysses' shortcut, and the shortcut landscape as a whole

**Confidence: confirmed** (Ulysses' own
[Keyboard Shortcuts](https://help.ulysses.app/keyboard-shortcuts-mac-ipad) page, fetched
2026-09-03): **`⇧⌘B` splits a sheet at the current cursor location.** `⌘N` creates a new
sheet. No shortcut is published for Merge or Glue — those are context-menu-only.

Collected across the pass, the shortcuts actually assigned to "divide this unit" are:

| Tool | Split | Join |
|---|---|---|
| Ulysses | `⇧⌘B` (at the cursor) | none published (context menu only) |
| Scrivener | `⌥⌘K` / `⇧⌥⌘K` per L&L's KB; `⌘K` / `⌥⌘K` per L&L's own shortcut PDF (**MIXED**) | `⇧⌘M` |
| memoQ | `Ctrl+T` | `Ctrl+J` |
| Descript | typed `/` at the caret (no chord) | none — right-click ▸ Delete boundary |
| Obsidian | none by default (command palette) | none by default (command palette) |
| Any ProseMirror editor | `Enter` | `Backspace` (start) / `Delete` (end) |

**There is no industry-standard chord.** B, K, T and a typed slash — four tools, four
answers, and two of them decline to assign one at all. What IS consistent: **the join is
assigned less often than the split**, and where a chord exists at all the split gets the
better one. Anyone designing this should not agonise over matching a convention that does
not exist; the naming and the menu placement are where the real conventions live.

## 12. Wikipedia — where dividing text carries a legal obligation to say where it came from

**Confidence: confirmed** ([Wikipedia:Splitting](https://en.m.wikipedia.org/wiki/Wikipedia:Splitting),
fetched 2026-09-03 via the mobile host; the desktop host is cache-only and would not fetch).

Not a writing-tool command, but the most complete written procedure found for what a split
OBLIGES, and it is entirely about provenance:

- **The new unit must record its origin:** the edit summary of the new article must include
  "split content from [[article name]]" — omitting this or the page name **violates the
  licence**, because attribution is a condition of it.
- **The old unit must record the departure:** its edit summary should note "split content
  to [[article name]]".
- **Both sides get a durable machine-readable note**, not just prose: the `{{Copied}}`
  template on both talk pages.
- **A pointer is left at the split location when the split was for SIZE:** the source keeps
  a summary section with a `{{Main}}` link to the new page — "if the split is due to size,
  then a summary section is required." When the split was for scope rather than size, "a
  summary section is unlikely to be required."
- The page does not cover merging.

**Why this matters even outside a wiki.** It is the same shape as Obsidian's
leave-a-link-behind default (§3) and this project's own already-recorded birth-record model
for derived sections
([`../reference/repurposing-link-model-2026-08-27.md`](../reference/repurposing-link-model-2026-08-27.md)):
when text moves out of one unit into another, real systems record BOTH directions of the
move, and they decide separately whether a visible pointer stays behind.

## 13. Notion — thin first-party record

**Confidence: partly confirmed, largely could-not-verify.**

- Confirmed, verbatim from Notion's own guide
  ([Transforming content blocks in Notion](https://www.notion.com/help/guides/transforming-content-blocks-in-notion),
  fetched 2026-09-03): "The `Turn into page` feature allows you to transform a block into a
  separate page and choose its location in your workspace. Multiple content blocks can be
  turned into pages and nested elsewhere in the workspace." — so the destination is CHOSEN
  at the moment of division, as in Obsidian.
- Confirmed from [Notion keyboard shortcuts](https://www.notion.com/help/keyboard-shortcuts)
  (fetched 2026-09-03): "Press shift + enter to create a line break within a block of text"
  (i.e. plain Enter divides the block — the base convention of §7), and
  "Press cmd/ctrl + option/shift + 9 to create a new page, **or turn whatever you have on a
  line into a page**." A chord that means *make this line its own unit*.
- **Could not verify from first-party docs:** whether Notion leaves a link behind when a
  block becomes a page, what Backspace at the start of a block does, and whether any
  "merge blocks" command exists. Notion's help does not say. Do not assume it behaves like
  Obsidian.

## 14. Final Draft — an honest negative

**Confidence: could-not-verify (absence not proven).** Searching Final Draft's own
knowledge base (`kb.finaldraft.com`) for splitting a scene returned only articles about
**splitting the WINDOW/panels** — the out-of-scope viewport action. No first-party article
describing a "split this scene into two" or "merge these scenes" command was found on
2026-09-03. The plausible reason is structural — in a screenplay the unit boundary IS a
typed Scene Heading element, so dividing a scene is just typing a new heading, and no
command is needed — but **that explanation was not confirmed by any source and must not be
reported as fact.**

## 15. The read-side answer both mature tools reached: show divided units as one text

**Confidence: confirmed.**

Two of the surveyed tools independently solved "I divided my text and now I cannot read it
as a whole" — and neither solved it by undoing the division:

- **Scrivener's Scrivenings mode** ([L&L blog](https://www.literatureandlatte.com/blog/view-and-edit-multiple-documents-with-scrivenings),
  fetched 2026-09-03) "lets you view different sections of your project sequentially."
  "As you scroll, you'll see **dashed lines** between each document in the Binder", and the
  separator is a user choice — "the default dashed line, corners, a divider, or a 'bookish'
  bold dot." Titles are optional (`View ▸ Text Editing ▸ Show Titles in Scrivenings`), and
  "when Scrivener displays titles like this, it doesn't display a separator between
  documents in Scrivenings mode by default" — i.e. **the title and the separator are the
  same signal, so only one is shown at a time.** That is a genuinely useful rule.
- **Ulysses' glue** (§1) reaches the same place from the other direction: the units stay
  separate but "all are shown in the editor" and "will also be exported together", marked
  with "a colored line in the sheet list."

**The transferable finding:** in mature tools, the answer to "should this be one unit or
two?" is often *both* — divided in the structure, continuous in the reading view, with a
deliberately-designed and deliberately-modest boundary mark. The division does not have to
cost the writer the continuous read.

---

## Synthesis — what is actually conventional

1. **Two named acts, and the pair is presented together.** Every tool with named commands
   ships both directions, adjacent: memoQ's ribbon group is literally called "Split/join";
   Scrivener's Documents menu carries Split and Merge; Ulysses' context menu carries Split
   Here…, Merge Sheets and Glue Sheets. **Confirmed.**
2. **"Split" and "Merge" are the dominant words** — Scrivener, memoQ, Trados, Word, Descript
   (for the timeline). The real variants are *Extract* (Obsidian, when the gesture is
   selection-driven), *Glue* (Ulysses, for the soft version), and *Delete boundary*
   (Descript, when the action is framed as removing the divider). **Confirmed.**
3. **The split happens AT THE CARET; the join operates on a SELECTION of units.** memoQ:
   "at the current cursor position." Ulysses: "right where you want to split it." Descript:
   "Place your cursor in the script." Merge/Join in every tool takes two or more selected
   units. Obsidian is the exception that proves the rule — its division is selection-driven
   because it is *extraction*, not division-in-place. **Confirmed.**
4. **A selection at split time is meaningful, and tools disagree about what it means.**
   ProseMirror's `splitBlock` DELETES a selection when splitting. Scrivener's
   `Split with Selection as Title` turns the selection into the new unit's NAME. Obsidian's
   extract turns the selection into the new unit's CONTENT. Three shipped answers.
   **Confirmed as a genuine split between products.**
5. **Split = insert a divider; join = delete the divider.** Word's `SplitTable` literally
   "Inserts an empty paragraph"; Descript's inverse is named "Delete boundary"; every
   editor's Backspace-at-start joins by removing the boundary. **Confirmed.**
6. **Attached data is handled by a stated rule, never by a prompt.** Scrivener: authored
   notes stay with the first half, classifying metadata is copied to both, merge conflicts
   resolve to the topmost. memoQ: derived text stays with the first half, the new unit is
   born empty. Aegisub: the time interval is partitioned. Not one tool found asks the
   writer what to do with the attachments. **Confirmed, and unanimous.**
7. **The undo story is weak and vendors admit it.** Literature & Latte's own answer to "how
   do I undo a split" is "select the two texts and merge them" — the inverse command, not
   Undo. No first-party source found claims a split or merge is a single undo step.
   **Mixed / could-not-verify — and the absence is itself informative.**
8. **Adjacency rules follow from what the unit IS.** Scrivener: "don't have to be
   contiguous." Trados: "only merge consecutive segments that are part of the same
   paragraph", and that gate is a named setting. **Confirmed as a real product split.**
9. **No conventional keyboard chord exists** (§11). **Confirmed.**
10. **What happens to the caret, the new unit's title, and the selection afterwards is
    essentially undocumented** across every first-party source read. **Could not verify
    anywhere.** This is the single largest hole in the public record on this question.

---

## Found along the way

- **"Split" is a word that collides with itself inside one menu bar.** Scrivener's own
  shortcut reference lists `View ▸ Editor Layout ▸ Split Horizontally` (⌥⌘=) and
  `Split Vertically` (⌘") one section away from `Documents ▸ Split ▸ at Selection`. Final
  Draft's knowledge base returns only window-splitting articles when asked about splitting.
  This is a live instance of the Microsoft rule already in
  [`menu-ordering-and-command-names.md`](menu-ordering-and-command-names.md) — "one name per
  menu bar" — being violated by a well-regarded app, and it demonstrably pollutes search:
  the viewport meaning drowns the content meaning.
- **`joinBackward` in ProseMirror is explicitly bidi-aware** — it uses the view for
  "accurate (bidi-aware) start-of-textblock detection if given". Directly load-bearing for
  Arabic content: "the start of the block" is a rendering fact, not an offset.
- **ProseMirror's `splitBlock` resets the active marks; `splitBlockKeepMarks` does not.**
  A formatting consequence of division that no product help page mentions.
- **Google's Drive API documents that comment anchors are unreliable across revisions** —
  "Anchors are immutable, and their position relative to the content of a document cannot be
  guaranteed between revisions" — and recommends anchors only for content that does not
  change. A candid vendor limitation worth citing whenever anchored annotations come up
  (relevant to [`annotated-text-interaction.md`](annotated-text-interaction.md)).
- **Scrivener merges resolve single-value conflicts to "the topmost item"** — Binder order,
  not click order. A tiny rule with a big fairness property: the outcome does not depend on
  the order the writer happened to click.
- **Scrivener suppresses the document separator when it is showing document titles** in
  Scrivenings — one boundary signal at a time.
- **Ulysses' separator for glued sheets is "a colored line in the sheet list"** — the
  division mark lives in the LIST, not in the text.
- **Descript documents a foot-gun rather than fixing it:** one click on a scene thumbnail
  then Delete removes the boundary; a double-click then Delete removes the boundary *and
  all the content in the scene*.
- **Aegisub names its joins after what they destroy** — `Join (keep first)` vs
  `Join (concatenate)` vs `Join (as karaoke)` — instead of shipping one "Merge" that picks
  silently. The best naming practice found in the pass.
- **`Join (as karaoke)` writes the old boundaries back INTO the text as markup**, so a join
  is losslessly reversible. The only round-trip-safe join found.
- **Wikipedia treats splitting as an attribution event with a licence consequence**, requires
  the origin named in the new page's edit summary, and requires a summary section with a
  `{{Main}}` link left behind *only when the split was for size*.
- **Obsidian packages the whole capability as a named, switch-off-able core plugin ("Note
  composer")** and lets the new unit be born from a TEMPLATE with `{{fromTitle}}` /
  `{{newTitle}}` variables — the split knows what it came from.
- **Trados frames splitting as correcting a machine's bad guess**, not as authoring: "If the
  initial segmentation of a file contains source segments that are too long … you can
  correct the segmentation."
- **Word's `SplitTable` at the first row degrades instead of failing** (inserts the empty
  paragraph, produces one table), but errors outright outside a table. A worked example of
  the "what happens at the very start of the text" edge case.

---

## Sources (all fetched 2026-09-03)

**First-party product documentation**

- Ulysses — [Sheets & Groups](https://help.ulysses.app/567894-sheets-groups) · [Keyboard Shortcuts](https://help.ulysses.app/keyboard-shortcuts-mac-ipad)
- Literature & Latte (Scrivener) — [Merge and Split Files in the Scrivener Binder](https://www.literatureandlatte.com/blog/merge-and-split-files-in-the-scrivener-binder) · [Keyboard Shortcuts / macOS / Knowledge Base](https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts) · ["Keyboard Shortcuts for Scrivener 3 on macOS" PDF, hosted on L&L's forum](https://forum.literatureandlatte.com/uploads/short-url/bVvuCC0AeFUNFEInQTFBaoJoheP.pdf) · [View and Edit Multiple Documents with Scrivenings](https://www.literatureandlatte.com/blog/view-and-edit-multiple-documents-with-scrivenings)
- Obsidian — [`obsidian-help/en/Plugins/Note composer.md`](https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Plugins/Note%20composer.md) (Obsidian's own help repository)
- memoQ — [Ribbons — Edit](https://docs.memoq.com/current/en/Workspace/ribbons-edit.html)
- RWS / Trados Studio — [Splitting segments](https://docs.rws.com/en-US/trados-studio-2022-sr2-1107960/splitting-segments-353412) · [Enabling and disabling segment merge across paragraphs](https://docs.rws.com/en-US/trados-studio-2022-980998/enabling-and-disabling-segment-merge-across-paragraphs-387762) · ([Merging segments](https://docs.rws.com/en-US/trados-studio-2024-1145319/merging-segments-353417) returned a proxy 504 and was NOT read)
- Descript — [Splitting vs. creating a new scene](https://help.descript.com/hc/en-us/articles/10248940561037-Splitting-vs-creating-a-new-scene) · [Scene boundaries](https://help.descript.com/hc/en-us/articles/10248940392461-Scene-boundaries)
- Microsoft — [`Selection.SplitTable` (Word VBA reference)](https://learn.microsoft.com/en-us/office/vba/api/word.selection.splittable)
- Google — [Manage comments and replies (Drive API)](https://developers.google.com/drive/api/guides/manage-comments)
- Notion — [Transforming content blocks in Notion](https://www.notion.com/help/guides/transforming-content-blocks-in-notion) · [Notion keyboard shortcuts](https://www.notion.com/help/keyboard-shortcuts) · [Intro to writing & editing in Notion](https://www.notion.com/help/writing-and-editing-basics)
- Wikipedia — [Wikipedia:Splitting](https://en.m.wikipedia.org/wiki/Wikipedia:Splitting) (mobile host; `en.wikipedia.org` is cache-only for the fetcher)

**Source code (first-party, authoritative)**

- ProseMirror — [`prosemirror-commands/src/commands.ts`](https://raw.githubusercontent.com/ProseMirror/prosemirror-commands/master/src/commands.ts), doc comments and `pcBaseKeymap`/`macBaseKeymap` read directly

**Mirrors, used because the official host refused**

- Aegisub manual, *Editing Subtitles* — [community mirror](https://drpleaserespect.github.io/aegisub-documentation-backup/Editing_Subtitles.html). `aegisub.org/docs/…` is disallowed by robots.txt for the fetcher, so the wording is high-confidence but not first-party.

**Pages that would not load**

- `support.microsoft.com` "Merge and split table cells in Word" returned only the Microsoft 365 landing chrome; the VBA reference above was cited instead, at equal or better precision.
- `docs.rws.com` "Merging segments" (Studio 2024) — proxy 504.
- `www.nikse.dk/subtitleedit/help` — returned an empty app shell; Subtitle Edit is therefore **not** cited anywhere in this entry.
- `en.wikipedia.org` desktop host — cache-only for the fetcher; the mobile host was used.

**Corpus entries reused rather than re-researched**

- [`menu-ordering-and-command-names.md`](menu-ordering-and-command-names.md) — the submenu rule, the ellipsis rule, the "one name per menu bar" rule
- [`inline-slash-commands.md`](inline-slash-commands.md) — the trigger-character family Descript's `/` belongs to
- [`annotated-text-interaction.md`](annotated-text-interaction.md) — what rides on annotated text
- [`outline-and-overview-views.md`](outline-and-overview-views.md), [`containers-inboxes-and-migration.md`](containers-inboxes-and-migration.md) — the Binder/sheet unit lists
- [`../reference/repurposing-link-model-2026-08-27.md`](../reference/repurposing-link-model-2026-08-27.md) — this project's own birth-record model, which §12 corroborates
