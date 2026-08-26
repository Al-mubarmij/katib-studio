# Build-wave grounding — 2026-08-27 (second batched pass)

One batched grounding pass over the NEXT build wave: eight topics, one agent, per the
standing rule. Corpus-first throughout — every corpus entry read before any web search;
every new finding written back to the corpus AS IT LANDED, with its own dated section
(listed per topic below). This file is the SPEC — the decision, the seam, the data
change, the guard obligations — not a duplicate of the research; every citation lives in
the named corpus entry.

**Owner context binding this pass** (verbatim, relayed by the orchestrator): (a) a
YouTube video project holds the script and things RELATED to it — a SHORT is legitimately
BOTH derived-from-script AND added-from-scratch (related by production, not derivation) —
free-standing UNRELATED companion documents are what is cut; (b) the Save / "Name this
draft" / "Back up now" / "Download a copy" cluster must read as one clear story; (c) ALL
actions belong in the toolbar, ALL views belong on the bottom bar; (d) anything invented
rather than transcribed gets corrected. Standing rules: roots not patches, no invention,
the judge is the standard and the broad creator audience — and, stated explicitly for
this pass: **refine and extend the studio's core principles, do not discard them for the
sake of agreeing with the literal wording of a directive.** Where the survey evidence
disagrees with a directive's LITERAL form, this file says so in its own text, states the
evidenced form instead, and leaves the decision for the build ADR to record honestly —
it does not force the literal reading through, and it does not silently soften the
directive either.

Nothing under `apps/studio/` or `packages/` was touched by this pass. No browser was
started. No commit was made.

---

## G1 — the save / version / backup / export-copy story in the File menu

**Corpus:** [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
(second pass, 2026-08-27; third pass, 2026-08-27, added this session),
[`research/trash-and-version-history-patterns.md`](../research/trash-and-version-history-patterns.md),
[`research/local-first-data-safety.md`](../research/local-first-data-safety.md).

**One-line verdict:** ADR 0134 already fixed every LABEL the owner met (Download / Add /
Back up now / Name this draft); the STRUCTURAL survey this pass ran finds no real tool
consolidating any two of these four acts, and the studio's own four separator-fenced
groups already match the standard's own remedy — the one further move with real
precedent (Scrivener's nested `File ▸ Back Up ▸`) is offered, not required, and only
clears its own source's bar once a second backup-family row exists.

### What is shipped today (`apps/studio/src/app/commands.ts`), re-read for this pass

Four separator-fenced groups, in this order, each already isolated by ADR 0134/F6:

| Group | Rows | Lines |
|---|---|---|
| `document` | Rename…, Duplicate, Move to ▸ | `:599-685` |
| `export` | Export ▸ (plaintext/markdown/autocue/email-html/script-sources) | `:690-705` |
| `handoff` | Hand off… | `:726-745` |
| `project-copy` | **Download a copy (.ktb)…**, **Add a Project Copy (.ktb)…** | `:754-819` |
| `backup` | **Back up now** | `:821-835` |
| `import` | Import older writing (.txt, .md)… | `:837-843` |
| `history` | Version history, Compare selected versions, **Name this draft…** | `:850-886` |

### The evidenced arrangement, row by row

**No consolidation.** Every real tool surveyed across both passes of the menu-ordering
entry — Word, Google Docs, Scrivener, Ulysses, Obsidian, Excalidraw, Time Machine,
Dropbox/Backblaze — keeps a version-naming act, a backup act, and an export/download act
as SEPARATE, distinctly-named rows, told apart by VERB, never merged into one control.
No source in either pass shows two of these four acts sharing one menu row, one dialog,
or one button with a mode switch. **The consolidation was considered by this survey and
is refused, with the evidence stated**: the trade's own answer to "these four rows blur"
is to make the VERBS differ (Download / Add / Back up / Name), which ADR 0134 already
did — the studio does not need, and no precedent supports, fewer rows.

**The four-group separator arrangement is already the standard's own remedy, not a
symptom.** Microsoft's own rule ("put separators between the groups... within a group,
put items in logical order") is satisfied by the shipped four fenced groups; grouping
`project-copy`/`backup`/`import`/`history` any tighter would work AGAINST the rule that
solved the adjacency hazard in the first place (the OS X Lion Save/Duplicate lesson:
*separate them, do not stack them*).

**One further, real, offered — not required — structural move**: Scrivener's own
`File ▸ Back Up ▸` submenu (confirmed 2026-08-27, `Back Up Now` / `Back Up To…`) nests
the whole backup family one level down. This studio's `backup` group carries only ONE
row today (`file.backupNow`), and Microsoft's own submenu floor — quoted verbatim this
pass, "the submenu would have three or more items" — argues AGAINST a one-item submenu
specifically; Scrivener's own two-item version sits below that floor too (a real,
stated tension between the Windows-authored rule and a real macOS app's shipped
practice, left visible rather than resolved either way). **If** the studio ever adds a
second backup-adjacent row — the most obvious candidate being "Open backup folder…",
which `Preferences ▸ Backups` (`local-first-data-safety.md` §3/§4) already names as a
real, distinct act from running a backup — nesting both under `File ▸ Back Up ▸` would
clear Scrivener's own precedent cleanly. Until then, the flat single row the studio
already ships is the evidenced form, not a gap.

**Duplicate / Move to's place in this model is §A18's own open question (G5, below)**
and is not re-litigated here; this section's own finding (no consolidation, no
relabeling needed) holds regardless of how §A18 resolves.

### Data change

None. Every row named above is label-correct as of ADR 0134 (`0d9fb29`). This section's
only actionable item is the OPTIONAL, evidence-gated submenu move, which needs a second
row to exist first (a separate, not-yet-adopted feature — "Open backup folder…" — noted
here for the record, not proposed as work).

### Guard obligations

None new. `fileMenuNamesAndGroups.test.ts` already pins the four-group fencing this
section confirms as correct; no change to pin.

---

## G2 — the toolbar as the action home

**Corpus:** [`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
(sixth pass, 2026-08-27, prior session; seventh pass, 2026-08-27, added this session).

**One-line verdict:** the evidenced form of "the toolbar is the action home" is
formatting (shipped) + the small bounded insert cluster Docs' own toolbar carries (Link,
Comment — already shipped) + a NEW overflow control (a real, named design-system
pattern) surfacing the rest of the manuscript-scoped registry actions one click away —
not a literal one-button-per-command bar, which no tool in seven passes of this corpus
ships.

### The honest tension, stated plainly

The owner's literal words — "all actions should be in the toolbar" — read as "every
command the registry has becomes a toolbar button." **No tool surveyed across seven
passes of this corpus does that.** Word tabs its ribbon into scoped bars rather than one
bar with everything; Google Docs, TipTap and Lexical each stop at formatting plus a
small, bounded insert cluster; Final Draft — the genre's own closest comparator — ships
the SMALLEST action set of anything checked (B/I/U/Strikethrough plus an Element
selector, nothing else); and the sixth pass already found, from Word's and Docs' own
Insert-menu-plus-shortcut convention, that a toolbar is for HIGH-frequency actions and a
low-frequency insert-a-marker action belongs in a menu with a shortcut in EVERY tool
checked, none excepted. Forcing every command into the toolbar literally would produce a
bar no surveyed tool's own users would recognize as a toolbar. The evidenced refinement
keeps the owner's real intent — every studio action reachable FROM the toolbar, not
buried in a menu tree nobody opens — while keeping the bar itself the width and shape
every real comparator keeps it.

### The shipped control to reuse

`apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx` — the bar's own header
comment already states it is Google Docs' order (marks, then a separator, then Link,
then Comment) and already matches Docs' own "insert cluster beside formatting" shape
exactly (`toolbars-and-formatting-controls.md`, seventh pass). `FormatMarkControls.tsx`
is the marks row this bar wraps; both already carry the roving-tabindex APG Toolbar
keyboard pattern (`FormattingToolbar.tsx:82-138`) that a new overflow button must join,
not duplicate.

### The full studio action inventory, mapped IN or OUT with its reason

From `commands.ts`'s `notes`/`alternates`/`promises`/`shorts` groups (Insert and Markers
menus) and `contextMenus.ts`'s manuscript selection menu:

| Action | Grain | Verdict | Evidence |
|---|---|---|---|
| Bold/Italic/Underline/Strikethrough/Emphasis, Highlight, Colour | selection, high-freq | **IN, already shipped** | universal/near-universal core, every pass |
| Link source passage | selection | **IN, already shipped** | Docs' own toolbar carries Insert link |
| Add comment | selection | **IN, already shipped** | Docs' own toolbar carries Add comment |
| Add on-screen text, Add quote card, Add to shot list | selection, object-creation | **OVERFLOW** (see below), reachable also via Insert menu + right-click | 5th pass: object-creation stays OUT of an ever-visible bar almost everywhere; Notion's own ceiling is ONE such button, and the studio already has three — none belongs as a bare always-visible button |
| Keep as-is (do not translate), Add pronunciation guide | selection, low-freq, attach-without-changing | **OVERFLOW**, reachable also via Insert menu | same shape as the row above — real, useful, not reached for constantly |
| Add breath mark | point (caret) | **OUT of both toolbar and overflow, unchanged** | sixth pass: no toolbar in any pass carries an insert-a-marker action; Word/Docs' own convention is menu row + shortcut, which the breath mark already has (⌥⌘R, ADR 0091 addendum) |
| Add section / Remove section, Add take, Add Held Beat | section | **OUT of the toolbar family entirely** | these act on "the section you are in," not a range or a caret in the manuscript's own writing surface — they already have a home (Insert menu, tree right-click) that matches their grain; no formatting-toolbar precedent anywhere puts section-management commands in the SAME bar as character marks |
| Mark as a Short, Make this a Short document, Mark as setup / Mark as the payoff | section | **OUT of the toolbar family entirely** | same reason — Premiere's Markers menu and Final Draft's Production menu are this studio's own named precedent for keeping these in their OWN menu (`commands.ts`'s own header comment for the Markers group), not a toolbar |

### The overflow control — a new, real, named pattern

**Real source:** PatternFly's own published Toolbar/Overflow-menu design guidelines
(`patternfly.org`, fetched 2026-08-27) — a responsive toolbar keeps a small always-
visible set and moves the rest behind ONE button, shown as a double-chevron (`»`) or a
kebab (⋮). Lexical's own playground toolbar (already in this corpus, third pass) is a
real, shipped instance of the same idea one step removed — its "Insert" dropdown is
itself a single button opening a list of less-frequent insertable objects.

**Shipped seam to extend:** a new button appended to `FormattingToolbar.tsx`'s own
`<div role="toolbar">`, after the existing Link/Comment pair, joining the SAME roving-
tabindex group (`toolbarItems()`, `:82-87` — the function already filters out buttons
inside an open menu, so the overflow's own popup content does not need special-casing).
Opens a menu using the SAME shape `ContextMenu.tsx`/`MenuBar.tsx` already render (ADR
0046 — one pattern, one implementation; a hand-rolled second popup component would fail
`patterns.test.ts`), populated by resolving the SAME `commands.ts` rows the manuscript's
right-click menu already resolves for `edit.addOnScreenText` / `edit.addQuoteCard` /
`edit.addShotRow` / `edit.addDoNotTranslate` / `edit.addPronunciation` — literally the
same five ids, read through `resolveCommands`, not a second list maintained by hand.

### Data change

None to pack data. Code change only: one new `<button aria-haspopup="menu">` in
`FormattingToolbar.tsx`, wired to the existing `resolveCommands`/`commandEnabled` calls
`contextMenus.ts` already demonstrates the pattern for (`toAction()`, `contextMenus.ts:261-277`,
reusable as-is rather than reinvented).

### Guard obligations

- `precedents.test.ts` — `FormattingToolbar.tsx` is not yet in the CENSUS; adding the
  overflow button is a form change to a writer-facing surface and needs a `Precedent:`
  line citing `toolbars-and-formatting-controls.md`'s seventh pass (PatternFly) plus the
  file's own existing Docs citation.
- `patterns.test.ts` — the overflow popup must be `MenuDropPortal`/`ContextMenu`'s own
  shape (ADR 0046); a hand-rolled dropdown fails the guard by construction.
- `vocabulary.test.ts` — no new writer-facing word (the overflow button's own label,
  "More" or an icon-only equivalent, is a UI-chrome term, not a reserved noun — confirm
  against the table before shipping either way).

---

## G3 — the bottom bar as the view home, from anywhere

**Corpus:** [`research/view-switchers-and-window-chrome.md`](../research/view-switchers-and-window-chrome.md)
(third addendum, 2026-08-27, added this session),
[`research/bottom-panels-across-studios.md`](../research/bottom-panels-across-studios.md),
[`research/sub-surfaces-and-the-way-back.md`](../research/sub-surfaces-and-the-way-back.md).

**One-line verdict:** the evidence draws a real, load-bearing line between VIEW-
SWITCHING (a rail: press it, it goes there, never greyed by the current view — Resolve's
page bar, Premiere's header tabs) and PANEL-TOGGLING (show/hide a docked pane that can
coexist with any view) — the studio already builds the first correctly for three of ten
status-bar controls and the second incorrectly for six; the fix is a SPLIT into two
differently-governed groups, not one undifferentiated row of everything, and ADR 0013's
workspace law is being refined by this evidence, not discarded.

### The honest tension, stated plainly

"All views should be on the bottom bar" could be read as "throw every switchable state —
lenses, panels, project pages — into one flat, identically-behaved row." **The evidence
refuses that reading on its own terms**: `bottom-panels-across-studios.md` already
established that the ONE thing the bottom region is for, across video/audio editors and
IDEs alike, is navigating/positioning within or drilling into the current piece — never
asset-browsing, never property inspection — and that a panel (Materials, a checks list)
is a structurally different kind of citizen from a VIEW (a whole different screen). The
studio's own status bar already embodies this split correctly in one place (Materials/
Navigator/Properties never grey; the six lenses do) and the fix this pass grounds is
completing that split, not erasing it. ADR 0013's workspace law — Navigator · Canvas/
Lenses · Inspector · Shelf · Deliverables, one fact one home — is the thing being
REFINED here: this pass adds evidence for HOW the Lenses slice of that law behaves as a
view-switcher, it does not propose replacing the law.

### CONFIRMED: a real view-rail button never greys by the current view

Re-read directly for this question: DaVinci Resolve's page bar (Media/Cut/Edit/Fusion/
Color/Fairlight/Deliver) and Premiere's header tabs (Import·Edit·Export) both switch
unconditionally — there is no state in which a page button is disabled because its own
page is not the one showing, because that IS its job. No source in either entry, or
found newly this pass, documents a persistent view-rail control that disables itself
this way.

### The shipped defect, and the shipped fix-shape one control over

`apps/studio/src/pages/editor/EditorPage.tsx:4228-4261` — the status bar's ten-button
cluster. Six read lenses (Focus/Skim/Shorts/Coverage/Teleprompter/Preview,
`:4229-4251`) carry `aria-disabled={!manuscriptOnScreen}` and do nothing on click while
a project view (Brief/Packaging/Deliverables) is showing — the exact, reproducible
mechanism behind "the view buttons need to be accessed from everywhere." The Materials
toggle three lines below (`:4252-4261`) never greys, because `toggleBesidePane`
(`EditorPage.tsx`, the function backing it) **clears the project view on its way** —
already the correct, evidenced "go there" contract, on a sibling control in the same
cluster. Navigator/Properties (elsewhere in the same footer, `:4070-4227`) carry the
identical never-grey contract for the identical reason (the code's own comment,
`:4222-4227`: "the two docks exist on EVERY view... showing or hiding either always does
something visible").

### Data/code change

1. **The six lens toggles adopt the Materials toggle's own two-step shape**: on click,
   clear the project view (`setProjectView(null)`, the exact call `toggleBesidePane`
   already makes) THEN apply the lens — no new precedent needed, this is extending an
   already-correct pattern from one control to five/six more in the same cluster. The
   `NEEDS_MANUSCRIPT_WHY` grey (`shared/commandFacts.ts:36`) and its six `commands.ts`
   call sites (`:1535,1545,1559,1573,1589,1603`) are retired for these six rows; the
   `manuscriptOnScreen`/`aria-disabled` branch in `EditorPage.tsx:4241-4247` is removed
   in the same change.
2. **Brief/Packaging/Deliverables become real registry commands** — confirmed absent
   today (`grep` against `commands.ts`, 2026-08-27: `setProjectView` is called only from
   Navigator-tree `onClick` handlers, never from a `menu:`-bearing command). New commands
   (`view.brief`, `view.packaging`, `view.deliverables` or equivalent id family), each
   `run: (c) => c.editor?.showProjectView('brief')` (a new provider method mirroring
   `toggleBesidePane`'s own clear-then-show shape), each gated on the SAME per-project-
   type data the Navigator tree already reads to decide whether the row exists at all
   (`briefProfile`, `deliverablesProfile`) — never hardcoded to appear for every project
   (the feature-availability-is-data rule). Hand off needs no new command: `file.publish`
   already satisfies the go-there/reachable-everywhere contract via the project bar's
   trailing control.
3. **The status bar gains a second, clearly bounded group** for the newly-commanded
   project views, joining the existing lens cluster in ONE view-switching family —
   ordered by the SAME "cluster tracks panel/view position" rule this corpus already
   uses for the panel-toggle cluster (`view-switchers-and-window-chrome.md`, "Where dock
   and panel toggles live"), kept visually and semantically distinct from Materials/
   Navigator/Properties/Shelf/Findings, which stay PANEL toggles (a genuinely different
   contract: they augment whichever view is showing, rather than replacing it).

### Guard obligations

- ADR 0013's six-slot budget test (wherever it lives, `commands.test.ts`/`patterns.test.ts`
  adjacent) needs its count re-derived: the status bar goes from "lenses (1 counted
  slot) + Materials/Shelf/Findings + Navigator/Properties" to "the SAME lens slot, now
  never-greyed, plus 3-4 new project-view buttons counted as an extension of that ONE
  view-switching slot (not a seventh slot) — matching the precedent already set for
  Materials/Shelf/Findings counting as one" (`EditorPage.tsx`'s own footer comment,
  re-read this pass).
- `precedents.test.ts` — the status bar's cluster (wherever its CENSUS entry lives, or a
  new one) needs its `Precedent:` line extended to cite
  `view-switchers-and-window-chrome.md`'s third addendum (Resolve/Premiere, the never-
  greys-itself finding) alongside its existing citations.
- A new `commandFacts.ts` sentence family for the retired `NEEDS_MANUSCRIPT_WHY` lens
  rows is NOT needed (the grey is removed, not reworded) — but any OTHER command still
  using `NEEDS_MANUSCRIPT` (none currently besides the six lenses, confirmed by the same
  grep) must be re-checked individually before this pattern is assumed to generalize.

---

## G4 — AUDIT: today's shipped judgment calls vs. the no-invention bar

**Corpus:** [`research/teleprompter-apps-and-view-controls.md`](../research/teleprompter-apps-and-view-controls.md)
(eighth pass, 2026-08-27, added this session),
[`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
(third pass §c, added this session),
[`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
(addendum, 2026-08-27, added this session).

### (i) The prompter Play button shows the PAUSE glyph during the 3-2-1 countdown

**NOT confirmed as shipped-correctly — an invented third option, and the real
convention points the other way.** ADR 0132 §2's own words: "the way a player shows
pause while it buffers." Checked directly: the real convention for a "not yet playing,
something is happening" transport state is a **spinner**, not the pause icon — search-
aggregated UI-engineering consensus, corroborated from the code side by Video.js's own
architecture, which ships a SEPARATE `vjs-loading-spinner` component distinct from
`PlayToggle` (the exact component this studio's own icon pair was transcribed from).
The grounding pass ADR 0132 itself cites (T1(a)) never offered "show the pause glyph" as
an option — it offered exactly two: keep "Starting…" as text, or show the countdown
numeral, explicitly stating "no icon precedent found for a countdown in any player
checked." **Corrected form**: show the countdown numeral on the button face (the
grounding's own second option, and the closer match to a viewer's real expectation of a
timer counting down before something starts) — `aria-pressed="true"` stays, since the
second-press-cancels behaviour is real and independent of the glyph question.

### (ii) The "Untitled draft" default name for a blank-named version

**CONFIRMED as shipped-correctly, and the precedent is stronger than the original
grounding brief assumed.** Scrivener's own default for a blank-named snapshot is
"Untitled (Status)" — confirmed via a Literature & Latte forum thread's own title and
quoted text — an "Untitled"-family default, NOT a timestamp (the possibility the
grounding brief flagged as worth checking for). ADR 0134's "Untitled draft" is the same
family as the one real, checked precedent; the precedent's own bracketed qualifier
(Scrivener's document Status) does not transfer, because this studio has no equivalent
per-document Status field to echo — an honest, named gap in the match, not a
contradiction of it. Google Docs' own blank-submission behaviour could not be confirmed
either way this pass (a real, stated limit, not resolved by guessing).

### (iii) The promise heading badge in "quiet ink"

**The premise does not match the current state, and does not match the recorded plan
either.** Nothing has shipped on the canvas: ADR 0133 and OPEN-QUESTIONS §A17 (both
2026-08-27, re-verified via `git log` this pass) explicitly DEFER the badge, waiting on
the owner's "Promise" naming call. And the plan already on record — twice, in ADR 0133
and in `annotated-text-interaction.md`'s own "Extended 2026-08-27" section — says
**accent colour**, in the `.pc-marker` role-marker family, not quiet ink: `.pc-marker`
IS the studio's own real precedent for a section-level status word, and it is already a
small-caps ACCENT word with a recoloured heading hairline, not body-coloured ink. No
tool this corpus has surveyed for click/attach behaviour (Docs, Word, Notion, Confluence,
Scrivener, Ulysses, Final Draft) marks a section-level status in plain ink either — each
uses a distinctly-coloured marker, a margin icon, or a persistent tint. **If a future
pass builds the badge in quiet ink, that is a departure from the already-recorded plan,
not a continuation of it** — flagged here so it is caught before it ships. When §A17 is
settled, the badge's build spec is already written (ADR 0133's own): a small accent word
("SETUP" / "SETUP, PAYOFF DUE" / "PAYOFF") beside the heading, its own accent colour
(not `--w-accent-nile`, claimed by the role marker), clickable to the Inspector's
Promises card, decorated in `chrome.ts` beside the existing role-marker handler.

---

## G5 — removing the blank "Add document" while keeping BOTH legitimate Short routes

**Corpus:** [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
(third pass §a, added this session), ADR 0029, ADR 0038, ADR 0063 (§A2e), OPEN-QUESTIONS
§A18.

**Owner refinement, binding this section:** a Short is legitimately BOTH (a) derived
from the script by marking a section (`edit.promoteShort`, unchanged) AND (b) added from
scratch, planned alongside the episode and shot with it — related by production, not
derivation. **The cut is "no GENERIC blank add of any format," not "no document
creation except derive."**

### What is shipped today, confirmed by code

`file.addDocument.${format.id}` (`commands.ts:483-496`) iterates `ctx.formats` — ALL
FIVE Formats (Video script, Short, Newsletter, Thread, Article,
`packages/packs/src/formats.ts`) — with no filter beyond `formatsAtLimit` (the one-
Script cap). `addDocument(formatId)` (`AppShell.tsx:325-328`) is called from EXACTLY
this one command family and nowhere else (`grep` confirmed, 2026-08-27) — no tree
right-click, no tutorial, no empty-project flow calls it directly. `promoteShort`
(`StudioProvider.tsx:4500`, wired at `AppShell.tsx:365`) is a SEPARATE function, unrelated
to `createDocument`/`addDocument` — model (a) is structurally untouched by anything in
this section. **Model (b) — an original Short added from scratch — exists TODAY ONLY
through this generic blank-add list**: `file.addDocument.format.short-video` is the sole
route. Cutting the generic list without a replacement would silently break it, exactly
the blast-radius risk the brief asked to check for.

### The data flag — a per-Format declaration, ADR 0002's own rule

New optional field on `Format` (`packages/core/src/types.ts:79-126`), named for the
capability plainly: `standaloneCreation?: boolean` (default/omitted = false = derive-
only). Set `true` on `SHORT_VIDEO_FORMAT` (`formats.ts:127-163`) only — the one Format
today with a real, owner-confirmed from-scratch use. Every other Format
(`LONG_VIDEO_FORMAT`, `NEWSLETTER_FORMAT`, `THREAD_FORMAT`, `ARTICLE_FORMAT`) is derive-
only by omission, which is the SAME shape every other per-Format capability in this file
already takes (`aspectRatio`, `defaultFrameKind`, `deliverableSetIds` — optional, gated
on the real condition, never hardcoded to apply everywhere). This is the exact seam the
owner's own framing named: "a per-format declaration of 'can be created from scratch,'"
sitting beside the neighbours that already gate other capabilities the same way.

### The menu row — a single named command, not a one-item submenu

`commands.ts:483-496`'s generator changes from `ctx.formats.map(...)` to
`ctx.formats.filter((f) => f.standaloneCreation).map(...)`. With today's data, that
resolves to exactly ONE row — below Microsoft's own confirmed floor for keeping a
submenu at all ("the submenu would have three or more items," quoted verbatim in
`menu-ordering-and-command-names.md`'s third pass). **The evidenced form is therefore
not a shorter `Add document ▸` submenu — it is no submenu**: a single direct File-menu
row, named for the one thing it makes, the same collapse-a-single-item-submenu move the
same guide's own Insert-menu example performs ("use Text, Table, and Picture instead of
Insert text, Insert table, and Insert picture"). Proposed label: **"Add a Short"** — the
Format's own plain label (`SHORT_VIDEO_FORMAT.label`), matching this studio's existing
convention of naming a typed-creation row after the thing it makes rather than after a
generic verb+picker (the same modifier-in-the-label rule already governing "Add document
from Script" beside it). If a second Format is ever declared `standaloneCreation: true`,
the row set grows back to a real ≥3-item submenu automatically, at which point
`File ▸ Add document ▸` (or the collapsed row's own re-expansion) is the evidenced form
again — the data flag makes this a mechanical, not a hand-maintained, transition.

### What stays tolerant — existing data opens fine forever

No change to `createDocument`, `document.ts`, or any stored `formatId`. A `.ktb` archive
or an already-open project containing a blank Newsletter/Thread/Article/second-Script
document made under the OLD generic route continues to open, edit and save exactly as
today — the cut is at the CREATION menu row only, never at the read/open path. This
matches the tolerant-forever rule already stated for every other menu-only fix in this
corpus (`menu-ordering-and-command-names.md`'s own F6 section: label-only changes never
touch ids or stored data).

### Records to amend

- **ADR 0029** (one project = one video's job, exactly one Script) — add a dated note:
  the model's "no extra documents" reading is refined, not reversed, by
  `standaloneCreation` — a Short is production-related, not a free-standing companion.
- **ADR 0038** (repurpose targets / derived documents) — cross-reference the new flag as
  the SIBLING mechanism to `repurposeTargets`: one field says what a document turns INTO,
  the new one says what can be made WITHOUT turning from anything.
- **ADR 0063** (§A2e, the Format badge) — no change needed; this section does not touch
  the Documents-group-always-shown rule.
- **OPEN-QUESTIONS §A18** — this section directly answers the "should a project have
  extra documents at all" half for the ONE case the owner has now ruled on (Shorts);
  Duplicate/Move to's own scope question stays open exactly as §A18 already states.

### Guard obligations

- `fileMenuNamesAndGroups.test.ts` (or a sibling) needs a new assertion: `Add document ▸`
  never renders as a submenu with fewer than three live rows — collapses to a direct row
  instead — so the single-item state this section produces today is pinned, not merely
  incidental.
- `vocabulary.test.ts` — "Add a Short" uses "Short," already a reserved, policed word
  (ADR 0030); no new row needed, but the new label must be checked against the existing
  `word: 'reel'`/Short-family rows before shipping.

---

## G6 — PDF + Word export: the concrete build spec

**Corpus:** [`research/script-export-pdf-word.md`](../research/script-export-pdf-word.md)
(first pass, 2026-08-27, prior session; second pass, 2026-08-27, added this session),
[`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md),
[`research/shot-lists-av-scripts-and-paper-edits.md`](../research/shot-lists-av-scripts-and-paper-edits.md).

### Preset ids and the seam

New `ExportPresetId` members in `packages/core/src/export.ts:38-42`'s union:
`'export.pdf'`, `'export.docx'`. New `EXPORT_PRESETS` rows (`export.ts:605-636`),
matching the existing row shape exactly (`extension`, `mime`, `label`, `serialize`).
`Format.shipPresets` (`packages/packs/src/formats.ts`) gains both ids on
`LONG_VIDEO_FORMAT` and `SHORT_VIDEO_FORMAT` at minimum (the two Formats with a spoken/
handoff use for a printable script); Newsletter/Thread/Article can take DOCX/PDF too by
the same DATA mechanism with no new architecture, gated per-Format exactly as
`export.email-html` already is (ADR 0002 — never hardcoded to apply to every Format).

### File naming

Reuses `slugify()` (`export.ts`, already shipped) — no new naming convention. `.pdf` and
`.docx` files follow the SAME `{slugified-title}.{extension}` shape `export.ts` already
produces for every other preset; no divergence to design.

### The PDF route: print-stylesheet, not a client library

**Evidenced choice: `window.print()` + `@media print`/`@page`/`print-color-adjust:
exact`.** Zero added bundle weight (a CSS file, not a library) — the ONLY zero-cost
mechanism found across every real client-side PDF library checked (jsPDF ~95-230 kB
gzip depending on source, both readings threatening the 195 kB entry budget alone;
pdfmake has a real, named GitHub issue titled "pdfmake makes my bundle size huge";
pdf-lib is built for editing existing PDFs, not composing a new one; html2pdf.js is
flagged unreliable for long documents by its own comparison source — exactly the shape
a multi-page script export is). **Who really ships the print-stylesheet route**: this
pass could not directly confirm Notion's or Obsidian's PDF-export MECHANISM (both ship
"Export to PDF" as a feature, but neither's own docs state whether it is print-driven or
library-driven — an honest gap, not asserted either way) — the confirmed, cited
precedent for the mechanism itself is MDN's own `@media print` guide plus the general,
well-established fact that "Print to PDF" is a standard OS-level browser capability
every browser ships, needing no page-side library to produce a PDF file at all. The
trade-off, stated honestly: the OS print dialog owns the final "Save as PDF" UX, not the
studio's own code — acceptable, since the studio already defers to the writer's own
tools at every other export/handoff boundary (ADR 0027) rather than owning the whole
pipeline.

### The document shape

**Default: the manuscript form** — `toPlainText`'s own structure (`export.ts`'s existing
serializer), matching `shot-lists-av-scripts-and-paper-edits.md`'s own confirmed finding
that this studio's default script shape is the plain read-through, not a two-column AV
layout. **The two-column AV-script option (video/visual beside audio/narration, one row
per synchronized moment, Celtx's own words) is flagged as a real, later, separate
variant — not built in this pass.** This is a genuine SHAPE fork the entry itself warns
must be decided on purpose, not by accident of which serializer got extended first; this
spec decides it explicitly: manuscript-shape ships, AV-shape is deferred, named here so
nobody re-discovers the fork mid-build.

### The lazy-import pattern

ADR 0130's own already-shipped seam: a dynamic `import()` inside the export command's own
`run` handler (the same `EditorPage`/`LibraryPage` `React.lazy` boundary pattern, applied
to a LIBRARY import rather than a component import — `code-splitting-and-bundle-budgets.md`
already names this as the studio's own precedent for exactly this kind of feature). The
PDF route needs no library at all (print-stylesheet); the DOCX route's `docx` package
loads ONLY on the Export ▸ Word click, never touching the always-loaded 400 kB all-JS
figure. **One real, unresolved measurement, named honestly rather than assumed**: the
`docx` package's actual min+gzip bundle contribution could not be confirmed this pass
(its 4.7 MB figure is unpacked INSTALL size, not what a bundler ships) — the build's own
first step must be a trial lazy import measured with `pnpm --filter @katib/studio run
size` before the feature is considered safely scoped, exactly as ADR 0129's own gate
already requires for any new dependency.

### The Arabic/RTL obligations — real, named, and one confirmed live gap

**`docx`'s own real API**: `ParagraphOptions.bidirectional: boolean` (confirmed against
the package's own GitHub source, 2026-08-27) sets the same `w:bidi` OOXML property Word
itself writes. **A real, dated, currently-open bug**: `dolanmiu/docx#3419` reports
`bidirectional: true` alone leaves text LEFT-aligned rather than right-aligned — the
evidenced mitigation is pairing it with an explicit `alignment: AlignmentType.RIGHT` on
the same paragraph, not relying on `bidirectional` to imply alignment. This is a real,
testable gate obligation: an Arabic-script `.docx` export must be verified (opened, or
its XML inspected for `w:bidi` AND `w:jc w:val="right"` together), not assumed correct.
For PDF, the print-stylesheet route inherits whatever the studio's screen CSS already
gets right for RTL — the corpus's own already-confirmed `>`-mirrors-automatically and
logical-CSS findings (`rtl-and-localization.md`, `rtl-chrome-hardening-and-logical-css.md`)
apply unchanged to `@media print`, needing no new verification beyond what the existing
RTL screenshot-diff suite already covers.

### Guard obligations

- ADR 0129's bundle-budget gate (`pnpm --filter @katib/studio run size`) runs after the
  trial `docx` lazy import, before the feature is scoped as safe — stated above, repeated
  here as the literal CI-adjacent step.
- A new e2e test (extending `code-splitting-and-bundle-budgets.md`'s own cited pattern)
  asserts the `docx`/print-route code is NOT present in the entry bundle, only loaded on
  the export command's own click — the same assertion shape ADR 0130 already pins for its
  own code-split unit.
- A new test opens (or XML-inspects) a `.docx` export of an Arabic-authored document and
  asserts BOTH `bidirectional` and right-alignment landed — the `#3419` regression this
  spec already names, pinned before it can silently ship broken.

---

## G7 — the teaser/announcement deliverable: the concrete build spec

**Corpus:** [`research/episode-teaser-and-announcement-assets.md`](../research/episode-teaser-and-announcement-assets.md),
[`research/creator-content-types-and-project-axes.md`](../research/creator-content-types-and-project-axes.md)
(second pass), [`research/on-screen-text-and-quote-graphics.md`](../research/on-screen-text-and-quote-graphics.md).

### One deliverable, covering both YouTube mechanisms, with the Premiere fields joining Packaging

The research's own load-bearing distinction: the Community post is UNSTRUCTURED (an
image + free caption, the creator invents the message each time — a writing/marketing
task); the Premiere page is STRUCTURED (a real thumbnail field + a real date-time field +
a countdown-length setting — platform-enforced, not prose). **Decision, from the
entry's own evidence**: build ONE deliverable node for the teaser's WRITING half (image
slot + caption text — the Community-post kind, since that is what a pre-production tool
can meaningfully help DRAFT), and let the Premiere page's structured fields
(scheduled date-time; countdown length is a platform SETTING, not written material, and
stays out per the entry's own §3 item 4) join **Packaging** rather than the new node —
Packaging already holds the video's other platform-facing structured facts (title,
description, tags), and a scheduled premiere date-time is the same KIND of fact, not a
teaser-specific one. This keeps the new node scoped to what only pre-production writing
can offer (the caption's words, the thumbnail's slot) and avoids inventing a second home
for a fact Packaging already owns the shape of.

### The deliverable node — mirroring `deliverable.shorts`'s own shape

New row in `LONG_VIDEO_DELIVERABLES_PROFILE.nodes`
(`packages/packs/src/deliverableSpecs.ts:316-369`), the same `{id, label, blurb}` shape
every existing node already takes:

```
{
  id: 'deliverable.teaser',
  label: 'Teaser post',
  blurb: 'The photo and caption creators post to announce an upcoming episode — the words and the slot, never a finished image.',
}
```

("Teaser post" over bare "Teaser" — see the vocabulary obligation below.) Gated per
project type exactly as `deliverable.shorts` already is: a second project type that does
not premiere episodes on a fixed schedule simply does not carry this node in its own
`DeliverablesProfile.nodes` array — the feature-availability-is-data rule, satisfied by
construction since every node in this file already works this way.

### The data model — a document-level record, `ShortPlan`'s own shape

New interface in `packages/core/src/documentDeliverables.ts`, beside `ShortPlan`
(`:253-264`), at the SAME document-level grain (not per-section — a teaser is one fact
about the whole episode, like `ShortPlan` is one fact about one Short):

```
export interface TeaserPlan {
  /** The caption text — marketing copy, not a script line. Hashtags live here. */
  caption: string
  /** The scheduled premiere date-time, a plain fact — mirrors what Packaging's own
   *  structured facts already look like, not prose. */
  premiereAt: string | null
}
export const EMPTY_TEASER_PLAN: TeaserPlan = { caption: '', premiereAt: null }
```

`premiereAt` is nullable and writer-set — the research's own honest finding that "no
source ties a premiere time to anything the studio already computes" (no derivation, a
plain authored fact, exactly like `ShortPlan.title` is authored rather than derived).

### The static-template-frame rule for the image half

Reuses `DeliverablesProfile.shortFrame`'s own already-shipped shape
(`deliverableSpecs.ts:271-290`) — a labelled mock frame, aspect as DATA (this teaser's
own real spec: YouTube's own Premiere-thumbnail dimension, **1280×720, 16:9** — the SAME
number `packaging-safe-area-and-crop-zones.md` already uses elsewhere in this corpus, no
new figure to source), rendered with the identical hardcoded disclosure sentence the
Shorts frame already carries ("A drawing, not the real thing — and never a file.") —
ADR 0024's preview law, transcribed rather than reinvented: nothing false is drawn, it
says it is a drawing, it never becomes a file. No new frame COMPONENT — extend
`ShortFrame.tsx`'s own reusable shape (or lift its shared parts) rather than building a
second one, per ADR 0046 (one pattern, one implementation).

### The derive-from-script rule

The research names no real precedent for deriving teaser CONTENT from the script the way
`ShortPlan.hook` derives from a marked section — a teaser announces the EPISODE, not one
passage, so nothing in the manuscript is the natural source the way a Short's opening
line is. **No derive-from-script wiring is proposed**; the caption is authored fresh,
matching the Community post's own real-world shape (a creator writes it, it is not
pulled from anywhere).

### Vocabulary and precedent guard obligations

- `vocabulary.test.ts` — **"Teaser" needs a check.** No existing row claims it; add
  `word: 'teaser'`, home = `deliverable.teaser`'s label and its own document fields —
  the label above is "Teaser post" specifically to reduce collision risk with any future
  informal use of bare "teaser" in prose (a defensive choice, not a settled fact about a
  collision that already exists — confirm at build time). **"Premiere" also needs a
  check** if `premiereAt` reaches any writer-facing label — confirm it does not collide
  with an existing sense before the field ships with that word on screen.
- `precedents.test.ts` — the new node's rendering surface (wherever `deliverable.teaser`
  mounts, likely inside `DeliverablesView.tsx`'s existing per-node rendering) needs a
  `Precedent:` line citing `episode-teaser-and-announcement-assets.md`.

### Records to amend

- **ADR 0025** (or an addendum) — the static-template-frame law gains a second cited
  instance (the teaser frame, reusing `shortFrame`'s shape).
- **Roadmap/Feature Register** — a new `FR-U###` row per the standing rule (Working
  rules, CLAUDE.md): a recovered/new feature moves with its ADR/roadmap/NOW row in the
  same commit, and `pnpm run studio:feature-register` runs before that commit.

---

## G8 — inline input affordances: which members, and the implementation spec

**Corpus:** [`research/inline-slash-commands.md`](../research/inline-slash-commands.md)
(both passes), [`research/keyboard-and-popover-contracts.md`](../research/keyboard-and-popover-contracts.md),
[`research/mobile-text-editing-and-rtl.md`](../research/mobile-text-editing-and-rtl.md).

### The evidenced member set — the evidence genuinely splits; two defensible sets, not one forced pick

**Set A (narrowest, most conservative): none.** Every pure prose-writing tool checked —
Scrivener, Ulysses, iA Writer, Final Draft — ships NEITHER `/` nor `@`, and the entry's
own reasoned (not vendor-stated) account is that a popup interrupting typing is in real
tension with those tools' own stated minimalist philosophy. This studio's own genre
label is closer to these tools than to Notion's.

**Set B (the studio's actual nearest genre neighbour's own choice): `@` only, no `/`.**
The single most load-bearing finding in the whole discovery pass: **Google Docs — a
traditional, non-block-editor prose tool, this studio's own nearest genre neighbour —
ships `@` but has never shipped `/`.** That is real, first-party evidence the family's
members are INDEPENDENT choices, not a package deal, from the one comparator that shares
this studio's own document shape (continuous prose, not blocks). `/` is a docs-tool/
block-editor convention (Notion, Coda, Craft, Confluence) with no prose-tool precedent
anywhere found; `@` has ONE prose-tool precedent, Docs itself.

**The tradeoff, stated plainly rather than resolved**: Set A is the safer read of "this
studio's genre" taken strictly (zero prose tools ship anything); Set B is the evidenced
extension of "this studio's OWN nearest comparator already ships this one member." This
spec recommends **Set B** as the one with an actual first-party precedent to transcribe
rather than decline outright, but names Set A explicitly as the equally-defensible
alternative a build brief should weigh, not silently override. `[[` (PKM genre — no
mapping onto this studio's one-document-per-job model, ADR 0029) and `:` (chat/dev
emoji-shortcode genre — no mapping onto anything the studio has) are OUT under either
set; neither has a genre-appropriate target here.

### If `@` is adopted — the implementation spec

**Trigger detection + caret-anchored popup + commit transaction, as a ProseMirror
plugin.** Reference implementations (named as REFERENCE ONLY — nothing installed,
matching this studio's own posture of driving ProseMirror directly, no Tiptap dependency
in `apps/studio/package.json`, confirmed): `@tiptap/suggestion`'s own model (an actively-
maintained, real trigger-detection + positioned-popup + commit shape) and
`prosemirror-slash-menu` (a smaller independent package, useful for its plugin
architecture even though its own trigger is `/`, not `@`). **Do not install either** —
transcribe the shape: a `PluginKey`-based ProseMirror plugin watching keystrokes for the
trigger character at the START of a word (matching Notion's own documented behaviour,
the closest confirmed trigger rule found), rendering a DOM popup positioned off
`coordsAtPos` (the standard ProseMirror caret-coordinate API), filtering a candidate list
live as the writer types after the trigger, and committing via a real `Transaction` that
replaces the typed trigger+filter text with the chosen object's actual insertion (a
mention reference, a comment anchor — whatever `@` resolves to here).

**Seam to add the plugin at**: `apps/studio/src/pages/editor/canvas/keymap.ts`'s own
`canvasPlugins()` function — confirmed by direct read, 2026-08-27, as the ACTUAL plugin-
list assembly point (it already folds in the keybinding plugin and reads `chrome.ts`'s
decorations); `useProseCanvas.ts:542` merely calls `plugins: canvasPlugins(chromeBox)`
when building the `EditorState`. A new trigger-detection plugin is a new entry inside
`canvasPlugins()`'s own returned array, beside the existing keymap plugin — not a second
assembly mechanism, and not a change to `useProseCanvas.ts` itself.

**Command-registry reuse**: `CommandPalette.tsx`'s own `resolveCommands` seam
(`commands.ts:1949-1959`) is the right DATA source for what the `@` menu offers, per
this studio's own already-stated architecture ("nothing here decides what a command is
called, when it applies, or what it does — it only... lists what the registry already
resolved"). **What `@` CONTAINS here, mapped to real registry/data targets** (the
studio's own objects, since this studio has no people/pages to mention the way Notion or
Docs do): Materials (research items — no existing typeable short-name index; a new
lightweight lookup-by-name index over `activeDocument.materials` is needed, the entry's
own honest gap, not solved elsewhere in the codebase today), and — as a SEPARATE,
smaller menu member reusing the SAME plugin mechanism rather than a second one —
low-frequency insert actions this build wave's G2 section already routed to overflow
(on-screen text, quote card, shot list, DNT, pronunciation, breath mark): `@` becomes the
THIRD real insertion route the sixth pass of `toolbars-and-formatting-controls.md`
already named as legitimate alongside menu+shortcut, for the SAME set of actions,
reusing the SAME registry rows `commands.ts` already defines — no new command list.

**Literal-character escape**: Escape closes the popup and leaves the typed `@`+filter
text in place, unconsumed — Notion's own confirmed behaviour, and the SAME "Escape
dismisses a transient popup, never navigates" contract this studio's ten existing Escape
handlers already share (`sub-surfaces-and-the-way-back.md`'s own audit) — no new Escape
semantics to invent.

**Dismissal**: Escape (above), plus a real outside-click/blur close, matching every
other popover this studio ships (`keyboard-and-popover-contracts.md`'s own APG-derived
contract, already the studio's standing convention).

**Accessibility**: the ARIA combobox/listbox pattern (`keyboard-and-popover-
contracts.md`'s own APG citations) — the SAME pattern `CommandPalette.tsx` already
implements for ⌘K, reused rather than invented fresh, since no slash/at-menu-specific
ARIA guidance exists anywhere (a real, confirmed gap the entry names — the generic
combobox pattern is the correct fallback, not a guess).

**The RTL test obligation — real, load-bearing, not optional.** A confirmed, dated,
primary bug report exists for `@` specifically (Pachli/Mastodon, GitHub issue #870,
"@usernames should not determine bidi direction") — an `@mention` at the start of an
RTL-authored line can flip the WHOLE paragraph's rendering direction, with the
documented fix being a `bdi`/CSS bidirectional-isolation wrap around the mention. **This
is a real, different, and worse risk profile than `/`'s honest "nobody has documented
this" gap** — `/` has an absence of evidence; `@` has evidence of a real failure class.
A new e2e test, extending `app/playwright.config.ts`'s own already-shipped `desktop-ar`
project (`cross-browser-e2e-drivers.md`'s own cited precedent), must type `@` at the
start of and mid-paragraph in a `dir="rtl"` Arabic document and assert the paragraph's
rendering direction does not flip — pinned BEFORE the feature ships, not discovered
after, per this build-wave's own no-invention/verify-first standing rule.

### Guard obligations

- `precedents.test.ts` — the new plugin's rendering surface needs a `Precedent:` line
  citing `inline-slash-commands.md` (both passes, since the trigger-family reasoning and
  the Docs `@`-without-`/` finding span both).
- `patterns.test.ts` — the popup must be built from the studio's own real combobox/
  listbox shape (matching `CommandPalette.tsx`'s own implementation), not a hand-rolled
  third popover pattern (ADR 0046).
- A new RTL e2e test (above) is a hard gate, not a nice-to-have, given the real
  documented failure class named for this specific trigger.
- `vocabulary.test.ts` — no new writer-facing word from the trigger itself (a keyboard
  character, not a noun); any menu CONTENT label reuses existing registry command labels,
  already policed.

---

## Files written this pass

- `docs/studio/research/menu-ordering-and-command-names.md` — third pass (G1, G5)
- `docs/studio/research/teleprompter-apps-and-view-controls.md` — eighth pass (G4-i)
- `docs/studio/research/toolbars-and-formatting-controls.md` — seventh pass (G2)
- `docs/studio/research/view-switchers-and-window-chrome.md` — third addendum (G3)
- `docs/studio/research/script-export-pdf-word.md` — second pass (G6)
- `docs/studio/research/annotated-text-interaction.md` — addendum (G4-iii)
- `docs/studio/research/INDEX.md` — six bullets extended with one-line pointers to the
  above
- `docs/studio/reference/build-wave-grounding-2026-08-27.md` — this file

Nothing else on disk was touched. No app code, no browser, no commit.
