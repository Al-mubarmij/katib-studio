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

## G9 — annotated text edits like text; the annotation is a control only with a modifier

**Corpus:** [`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
(new 2026-08-27 section, "Extended 2026-08-27 (G9)"),
[`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
(the existing `MarkSpec.inclusive` pass, reused rather than repeated),
[`research/cross-browser-e2e-drivers.md`](../research/cross-browser-e2e-drivers.md)
(the `desktop-ar` Playwright project, reused for the new test obligation).

**One-line verdict:** the modifier is Ctrl(Win)/Cmd(Mac) — confirmed first-party from
Word and VS Code, with Shift refuted by Apple's own Pages help — and the change is a
straight reversal of the four modifier-guard lines already sitting in `chrome.ts`; the
"appended text joins the range" half is a real, currently-absent behaviour whose fix
belongs in `patchSectionText` (`packages/core/src/document.ts`), not in ProseMirror
marks, because the studio's anchors are not marks — they are quote-re-matched offsets.

### What is shipped today (`apps/studio/src/pages/editor/canvas/chrome.ts`), re-read for this pass

Two handlers, both already modifier-aware in the OPPOSITE direction from the owner's ask:

- `handleDOMEvents.mousedown` (lines 367-388): a press with any of
  `event.shiftKey || event.metaKey || event.ctrlKey || event.altKey` is handed back to
  "the engine's own answer" (line 378-382) — i.e. today a modifier already means
  "something else" and is deliberately NOT claimed here.
- `handleClick` (lines 404-421, the block headed "A CLICK ON A MARKED RANGE OPENS ITS
  RECORD"): opens `onOpenAnchoredRecords` on exactly the PLAIN click
  (`event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey ||
  event.altKey` → refuse, lines 407-409) and returns `false` either way — "this handler
  only OBSERVES," per its own comment.

`anchoredMarkDecorations` and `anchoredRecordsAt` (lines 268-343) are the shared
lookup both the `decorations` prop and `handleClick` use — unaffected by the modifier
question, since they only answer "what is under this position," not "should this click
open it."

The anchor substrate itself — confirmed by direct read this pass, not assumed from the
2026-08-21 corpus entry — is `packages/core/src/textRange.ts`: `captureDurableTextRange`
stores `{ start, end, quote, prefix, suffix, state }`; `reanchorDurableTextRange`
(lines 178-215) re-scans the WHOLE new body text for every occurrence of the stored
`quote`, scores each by how much of `prefix`/`suffix` still matches, and keeps
`start`/`end`/`quote` unchanged if the old quote is still uniquely findable — detaching
only on ambiguity, never growing. It is called per-family from `patchSectionText`
(`packages/core/src/document.ts:1220-1270`), which is the ONE call site holding both the
OLD body (`previousBody`, captured line 1233, already reused by the breath-mark remap
two lines below) and the NEW body (`patch.body`) together — every other reanchor call
site (`documentDeliverables.ts:783/876/954/1108`, `StudioProvider.tsx:3500/3938`) has
only the new body, no diff.

### The evidenced change, in two parts

**(i) The modifier gate — invert, don't redesign.** `chrome.ts`'s own four-modifier
check already exists in both handlers; the fix is swapping which branch each is used
for, not inventing new logic:

- `mousedown` (line 380): today "any modifier → hand back to the engine." The evidenced
  behaviour is unchanged for the CARET-PLACEMENT half — a plain press should still place
  the caret (ADR 0003), which is what happens today when nothing is held. Nothing here
  needs to move.
- `handleClick` (line 407-409): today "any modifier → refuse to open the record; only a
  PLAIN click opens it." The evidenced fix, grounded in Word's own Ctrl+Click convention
  and VS Code's own Ctrl/Cmd+Click convention (both fetched first-party this pass,
  corpus §(i)): flip the guard so `onOpenAnchoredRecords` fires only WHEN
  `event.ctrlKey || event.metaKey` is held (the platform-appropriate one — `metaKey` is
  Cmd on macOS, `ctrlKey` is Ctrl on Windows/Linux, the same split every source checked
  uses), and a plain click with none of the four modifiers held falls through and does
  nothing beyond the caret placement the `mousedown` funnel already gives it. `shiftKey`
  stays a refusal in BOTH handlers, unchanged — Shift already means "extend the
  selection" via the engine's own answer, and this pass found nothing that should change
  that (Apple's own Pages help, corpus §(i), confirms Shift's meaning is fixed
  elsewhere and must not collide with it).
- Discoverability once plain click no longer opens: the corpus's own reused finding
  (no tool reveals icons on hover; the standing cue is the tint/underline already
  drawn) means NOTHING new is required to keep a marked range legible — the `title`
  attribute Word's own modern-comments page suggests (a native tooltip naming the kind
  and the modifier, e.g. "Comment · Ctrl-click to open") is an optional, cheap addition
  to the three `Decoration.inline` calls (`chrome.ts:231, 239, 247`), not a load-bearing
  part of this fix.

**(ii) Boundary growth — a new, small addition inside `patchSectionText`, not a
ProseMirror change.** Because the anchors are quote-re-matched offsets and not marks,
`MarkSpec.inclusive` cannot be "set" here — there is no mark to set it on (the corpus
entry states this plainly, correcting the premise the brief's own framing invited). The
evidenced shape: before `patchSectionText` (`document.ts:1220-1270`) calls
`reanchorCommentsForSection`/`reanchorPassageLinksForSection`/etc. (lines 1254-1265), a
small pre-step checks each attached anchor whose OLD `end` offset lines up with where
`previousBody` and `patch.body` first diverge — i.e. the edit is a pure insertion
starting exactly at the anchor's old end, with everything before it and (after
accounting for the insertion length) everything after it unchanged — and if so, extends
that anchor's `quote`/`end` to include the inserted run BEFORE handing it to the
ordinary `reanchorDurableTextRange` call, which then re-verifies uniqueness exactly as
it does today. This keeps `textRange.ts`'s pure `(anchor, nextBody)` contract untouched
for its other five call sites (no diff available to them, and none should need one) and
adds growth only where `patchSectionText` already uniquely has both bodies in hand.
**Scope is END-boundary only** — no source checked this pass (ProseMirror's own
`inclusive`, RichEdit's `Gravity`, CKEditor's `TwoStepCaretMovement`, nor any vendor
comment-boundary page) describes a mark or anchor growing BACKWARD to absorb text
typed immediately before its start, so prepend-at-start is explicitly left un-built,
named as a gap rather than guessed at.

### Data change

None to the anchor SHAPE (`DurableTextRange` keeps its existing five fields). The
change is behavioural, inside `reanchorCommentsForSection`/
`reanchorPassageLinksForSection`/`reanchorScreenNotesForSection`/
`reanchorShotRowsForSection`/`reanchorDoNotTranslateForSection` and their shared caller
`patchSectionText` — each of the five families gets the same pre-step, since they all
already re-anchor "in the same breath" per `document.ts`'s own comment at line 1256-1259.
Pronunciation terms (`reanchorPronunciationTermsForSection`) are a first-mention marker,
not a range with a meaningful "end" to grow — excluded on the same grounds the corpus
entry names for breath marks (a point, not a range).

### Guard obligations

- A new unit test on `reanchorCommentsForSection` (or a shared helper if the five
  families end up sharing the pre-step function) pinning: text appended immediately at
  an attached anchor's end grows the anchor and keeps it attached; text appended
  elsewhere in the section does not touch an unrelated anchor's bounds; an edit that
  makes the (grown) quote ambiguous still detaches, exactly as today.
- A new e2e test extending `apps/studio/e2e/` (the `desktop-ar` Playwright project,
  `cross-browser-e2e-drivers.md`'s own cited precedent, reused verbatim) covering
  boundary-typing in ENGLISH and ARABIC per the corpus entry's own three-part
  obligation: end-boundary growth, non-boundary edits staying inert, and the existing
  detach-on-ambiguity path staying correct.
- `chrome.ts`'s own click-handler tests (wherever they live today — grepped as part of
  the canvas test suite) need their plain-click assertion inverted to a modifier-click
  assertion, and a new plain-click-does-nothing-to-a-mark case added, mirroring the
  corpus's own stated reversal.
- No `vocabulary.test.ts` or `precedents.test.ts` change: no new writer-facing word, and
  `chrome.ts`/`textRange.ts` are not surfaces under the `SURFACE_SUFFIX` net.

---

## G10 — the library front door: cards, press-anywhere-to-open, the ⋯ menu, the download icon, and no menu bar

**Corpus:** [`research/startup-and-project-models.md`](../research/startup-and-project-models.md)
(new 2026-08-27 section, "Extended 2026-08-27 (G10)"),
[`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
(fourth pass, 2026-08-27, added this session),
[`research/icon-systems.md`](../research/icon-systems.md) (new 2026-08-27 section).

**One-line verdict:** every one of the owner's four ProjectRow rulings (cards,
press-anywhere, the ⋯ menu, an icon for Download) has a real, checked precedent and a
concrete shipped seam to build from — most notably, the ⋯ menu's own MECHANISM
(`MoreIcon` + `ContextMenu`) was already built THIS SAME PASS for the toolbar's overflow
(§G2, ADR 0136) and needs no new component; the fifth ruling (no menu bar on the
library) is evidenced too, but re-homing its one genuinely orphaned command
("Import older writing") is a real, small, separate piece of work the spec below names
rather than glosses over.

### What is shipped today (`apps/studio/src/pages/library/`), re-read for this pass

- `ProjectRow.tsx` (56-180): a `<li>` row, not a card — a plain-text name, a
  `<span className="project-meta">` line, and a `project-actions` div holding FOUR
  buttons: `Open` (labelled, primary), `Download a copy` (labelled), a `PencilIcon`
  rename button (icon-only, `aria-label`-named already), and a `TrashIcon` delete
  button (icon-only, `aria-label`-named already, swapping to an inline
  `useInlineConfirm` row on press). Two of the four acts are already icon-only with a
  correct `aria-label` — the convention this spec extends to the other two, not a
  pattern invented for this pass.
- `LibraryPage.tsx` (365-367): `<ul className="project-list">` rendering `ProjectRow`
  per project — a plain list, no grid CSS, no card container. Already carries a
  `Precedent:` citation to ADR 0049 in its head comment (per `precedents.test.ts`'s
  own CENSUS, line 57) — the census entry does not need a new row for this change (its
  citation already covers "the project-first front door"), but its cited evidence is
  extended by this pass, not superseded.
- `apps/studio/src/app/AppShell.tsx:450` renders `<MenuBar>` unconditionally — the SAME
  bar shows on the library and inside a project; nothing in `AppShell.tsx` branches on
  `view`.
- `apps/studio/src/app/commands.ts`: of the whole registry, six rows are usable with no
  project open — `file.preferences` (861-877, explicitly "Enabled everywhere, including
  the library"), `file.importProject` (746-756, no gate), `file.importWriting` (773-780,
  gated the OPPOSITE way, `...NEEDS_LIBRARY_VIEW` — usable ONLY here), `help.home`
  (1858-1868), `help.tutorial` (1869-1880), and the Command palette itself
  (`Mod+K`, no gate). Every other row carries `NEEDS_PROJECT`/`NEEDS_DOCUMENT`/
  `NEEDS_EDITOR_VIEW` and greys with "Open a project first."
- `apps/studio/src/shared/icons.tsx:425-433`: `MoreIcon`, the studio's own vertical
  kebab glyph, shipped THIS SAME PASS for `FormattingToolbar.tsx`'s own overflow button
  (ADR 0136) — used in exactly one place today.
- `apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx:237-275`: the
  `MoreIcon`-bearing "More actions" button opening `ContextMenu` (`../ContextMenu`) as
  a pointer-anchored popup — the studio's own shared popover-menu mechanism, confirmed
  by direct read this pass to be the SAME component the manuscript right-click menu and
  the selection bar already use elsewhere.

### The evidenced arrangement, ruling by ruling

**(a) Cards, text-only, no invented image slot.** The corpus's own G10 §(a) verdict:
card-grid-with-preview is the dominant launch-surface form (Resolve — this studio's own
cited structural precedent — and Google Docs both ship it, and both ALSO ship a list
toggle), but the closest TEXT-ONLY peer, Craft, draws its card preview from the
document's own content rather than an invented graphic. Katib's projects have no
rendered visual to preview (a script is prose, not a video frame or a Craft-style cover
block), so the evidenced, no-invention form is a text-only card: the same facts
`ProjectRow.tsx` already carries (title, type label, count, last-worked time) laid out
in a bounded card rather than a list row. `LibraryPage.tsx`'s `<ul className=
"project-list">` becomes a CSS grid container; `ProjectRow.tsx`'s root `<li>` becomes
the card (className changes; the semantic list/listitem structure can stay, which is
the same base structure Inclusive Components' own pattern assumes — a heading inside a
list item, not a bespoke non-list container).

**(b) Press-anywhere-to-open, transcribed from Inclusive Components' "Cards" pattern.**
The project NAME (`<h2 className="project-name">`, currently plain text with a
`onDoubleClick` handler for rename) becomes the real interactive element carrying
`onOpen` — matching the pattern's own recommendation to put the link/control on the
HEADING rather than wrapping the whole card, for a real, unique accessible name (today's
`aria-label={\`Open ${project.title}\`}` on the separate Open button is the exact name to
carry forward onto the heading control). The card's own `position: relative` plus a
stretched pseudo-element (or an equivalent full-card overlay button, `position: absolute;
inset: 0`) makes the WHOLE card pointer-clickable without changing what is focusable —
the `Open` button itself is then removed (its job is now the heading), which is the
direct implementation of "no Open button, press anywhere." Double-click-to-rename
(`rename.start`) stays wired to the same heading element; a plain click opens, a
double-click still renames — no new gesture, the existing `useInlineRename` contract
already distinguishes single from double click at the DOM level (native `onDoubleClick`
vs. `onClick` are already separate handlers, not something this change has to
disambiguate itself).

**(c) The ⋯ menu — reuse, not a new component.** Content (Rename / Download a copy
(.ktb)… / a separator / Delete) is Material Design 3's own card-overflow rule
(`menu-ordering-and-command-names.md`'s fourth pass) combined with this file's own
established destructive-last-fenced rule, mapped onto `ProjectRow.tsx`'s real three
remaining acts (Open moves to the card itself, per (b) above; there is no project-level
Duplicate — ADR 0135 cut the DOCUMENT-level one, a different act). Mechanism: the exact
`MoreIcon` + `ContextMenu` pair `FormattingToolbar.tsx` already ships (ADR 0136,
re-read directly this pass) — a "More actions" button (relabel to
`aria-label={\`More actions for ${project.title}\`}`, following the per-project naming
`ProjectRow.tsx` already uses on its other buttons) opening the same shared popover
component with three rows. The Delete row's confirm step reuses `useInlineConfirm`
(already the hook driving this exact card's own delete confirm today) to swap the OPEN
menu's own content to "Delete “X”? [Delete] [Cancel]" rather than inventing a modal —
the same hook, a new host. This satisfies ADR 0046 (one pattern, one implementation)
by construction: no second kebab glyph, no second popover mechanism, no second confirm
pattern.

**(d) The download icon.** Lucide's `download` glyph, transcribed verbatim from source
this pass (`icon-systems.md`'s new section carries the exact path data) as a new
`DownloadIcon` in `apps/studio/src/shared/icons.tsx`, in the file's own house style
(`viewBox="0 0 24 24"`, the shared `STROKE` spread, `DEFAULT_ICON_SIZE`). The ⋯ menu's
Download row carries the icon plus the SAME label text the button carries today
("Download a copy (.ktb)…" — unchanged from ADR 0134's own naming work; this pass
changes the row's FORM, not its word) as the row's own visible text (a menu row, unlike
a bare icon button, keeps a text label per Material's own "single word or short phrase"
guidance — the icon is decorative reinforcement inside the row, not a replacement for
the row's text the way it would be on a bare corner button).

**(e) No menu bar on the library — evidenced, with the one real gap named rather than
glossed over.** Figma's own file-browser precedent (fetched first-party this pass,
`help.figma.com`) is direct evidence that a real launch surface carries CORNER
controls (an account/settings control, a separate Help control) rather than the
editor's own menu bar. Mapped onto the six commands actually live from the library
today: the Command palette (already usable, no gate) already reaches
`file.preferences`/`help.home`/`help.tutorial` with no new work; `file.importProject`
already has a redundant on-page button (`LibraryPage.tsx:343-345`, confirmed calling the
SAME `importProject` action) so hiding the bar costs it nothing; **`file.importWriting`
("Import older writing…") has NO on-page control today** (`openBackCatalogueImport` is
never called inside `LibraryPage.tsx` outside the command definition, grepped directly)
— hiding the bar without giving this ONE row a home would silently remove its only
reachable UI entry point beyond the palette, which this studio's own standing
"a pointer must be actionable, not just findable" rule
(`pointing-at-a-fact-that-lives-elsewhere.md`) argues against. The evidenced fix: a
second on-page button beside the existing "Add a Project Copy (.ktb)…" one (the same
`import` group `commands.ts` already keeps them in), calling
`openBackCatalogueImport()` directly — small, and already has the exact sibling button
to copy the shape from. **This REVISES how ADR 0049 §3 should be READ, not what it
built**: its "menu bar stays and greys itself" line answered a question about menu
ROWS staying browsable inside an app with a workspace, correctly, against Apple's own
dim-don't-remove rule — but no launch-surface survey at the time checked whether the
CHOOSER screen itself should carry the editing menu bar at all. A dated owner-decision
addendum to ADR 0049 (or the build's own new ADR) is where this gets recorded, per the
standing "owner decisions outrank records" rule — this spec supplies the evidence, not
the ruling.

**(f) The root-cause note, for the record.** `commands.ts`'s own comment on
`file.exportProject` cites Excalidraw's menu row "Download as .excalidraw file" — a
correct citation for a MENU ROW, where text is the only available form.
`ProjectRow.tsx`'s labelled "Download a copy" button then carried that SAME citation
onto a different surface type (a row/card button), where every comparable per-item
action button surveyed this pass (Canva's own, this studio's own `PencilIcon`/
`TrashIcon` pair on the same row) uses an icon, never a label. **The rule for the
precedents guard's own practice, stated once for reuse:** a `Precedent:` citation
settles the WORD/content question and the SURFACE-TYPE question independently — citing
a source that settles one does not settle the other, and a menu-row precedent cannot by
itself justify a button-row's form.

### Data change

None. Every change here is presentational (card layout, icon-vs-label, menu placement)
or a wiring move (which control calls which already-existing provider action) — no
`ProjectRowModel`, `projectsView.ts`, or provider-action shape changes.

### Guard obligations

- `precedents.test.ts` — `LibraryPage.tsx`'s existing CENSUS row and `Precedent:` line
  (already citing ADR 0049, line 57) should be extended to also cite
  `research/startup-and-project-models.md`'s 2026-08-27 (G10) section and Heydon
  Pickering's Inclusive Components page for the card/press-anywhere form specifically,
  since the shape is materially changing from a list to a card. `ProjectRow.tsx` itself
  stays outside the `SURFACE_SUFFIX` mechanical net (no `Row.tsx` in the pattern) —
  covered by its parent page's citation, as today.
- `patterns.test.ts` — the ⋯ menu must be built from `ContextMenu`/`MoreIcon`
  (ADR 0046); a second hand-rolled popover or a second kebab glyph fails the spirit of
  the guard even where no literal duplicate-component row exists yet to catch it
  mechanically.
- `app/patterns.test.ts`'s `elements: ['svg']` row already covers the new
  `DownloadIcon` — it must live in `icons.tsx`, not inline in `ProjectRow.tsx`.
- No `vocabulary.test.ts` change: "Download a copy" is an existing, already-policed
  label (ADR 0134); no new writer-facing word is introduced by moving it into a menu
  row.
- A new a11y check (or an extension of the studio's existing `pnpm run studio:a11y`
  suite) for the card-as-single-target pattern specifically: the card's accessible name
  must remain the heading text alone (not the whole card's content), and the nested
  ⋯ button must remain independently focusable and NOT swallowed by the card's own
  stretched click target — the exact failure mode Inclusive Components' own page warns
  against.

---

## G11 — repurposing that actually links

**Corpus:** [`research/derived-content-sync-models.md`](../research/derived-content-sync-models.md)
(new entry, this pass) — extends, without duplicating,
[`research/seeded-section-templates-and-roles.md`](../research/seeded-section-templates-and-roles.md)
(the role-matching read of `derivedDocument.ts`) and
[`research/transcripts-captions-and-translation.md`](../research/transcripts-captions-and-translation.md)
(the translation-memory staleness-flag precedent).

**The question, verbatim (owner):** *"it now just copies the whole script into them
when you create a newsletter or the other documents, but how does it relate to the
script... if it's just a blank newsletter that has the script copied to it then it's as
good as a google doc, we need those two things linked somehow, to make them really one
project... when the main text changes the other documents should necessarily
change... they should be linked somehow, because they are one project, maybe my idea is
not good or too tight, then we should think of 20 things... research how do we make the
repurposing actually useful and not just dumb the whole text there."*

**This is a DISCOVERY question, not an implementation one — it names no winner.** The
table and the two picks below are a recommendation flagged for the owner's decision, per
the discovery-research rule (CLAUDE.md, Working rules): the corpus entry went wide
first, and picked only after.

### What ships today (re-read for this pass, not changed)

`packages/core/src/derivedDocument.ts` (ADR 0038): `File ▸ New from Script` copies the
source's sections into a new document **once**, matched by `SectionSlot.role` where two
Formats agree, dropped into the target's one repeatable slot otherwise. A
`DerivedAncestry` stamp records the source document and its newest SAVED version at
copy time. `derivedSourceState()` compares that stamp to the source's current version
history and returns `source-missing` / `unchanged` / `saved-since` — a plain sentence,
never a diff, never automatic. **There is no update mechanism of any kind today** — not
per-document, not per-section, not on request. That absence is exactly the owner's
complaint: the stamp can say a save happened; it cannot help the writer carry anything
over.

### The landscape, in one table (full detail and citations in the corpus entry)

| # | Model (tool) | Grain | On source change | Local-edit protection | Honest cost |
|---|---|---|---|---|---|
| 1 | This studio today (ADR 0038) | whole doc | passive "saved since" flag | total (nothing re-touches it) | no way to ever pull anything after copy |
| 2 | Scrivener duplicate / Collections | whole doc / binder item | duplicate: none. Collection: same doc, always current | duplicate: total. Collection: n/a (one copy) | Collection ≠ a rewrite in a new voice |
| 3 | Ulysses glue / duplicate | sheet | glue: shared read; duplicate: none | duplicate: total | same fork as Scrivener |
| 4 | Descript compositions | recording | source read-only, compositions independent | total | source never itself gets rewritten |
| 5 | Git cherry-pick `-x` | one commit | none — note only | total | provenance-only, matches ADR 0038's own stamp almost exactly |
| 6 | Git submodule | pinned commit | never auto — explicit `update` only | n/a | silent staleness is the *default*, not a bug |
| 7 | Confluence Excerpt/Include | marked section | **automatic, no accept step** | **none — not independently editable** | live works only because nothing is rewritten downstream |
| 8 | Notion synced block | block | automatic, bidirectional | none until unsynced | same trade as #7 |
| 9 | WordPress Synced Patterns | block | automatic, bidirectional | **"Detach" = explicit, irreversible fork** | names the exit hatch #7/#8 lack |
| 10 | Obsidian transclusion | note/heading/block | automatic | **read-only at the embed site by design** | honest about being a mirror, not a copy |
| 11 | DITA conref/conkeyref | fragment | automatic | none | "nothing to go stale" — pure rendering |
| 12 | AsciiDoc/reST/LaTeX include | file/region | next BUILD, not live | n/a | assumes zero divergence between outputs |
| 13 | Contentful External Reference | field | resolved fresh at delivery | none — never copied at all | nothing local to rewrite |
| 14 | Word/Excel OLE Paste Link vs. Embed | whole object | Link: on open/F9. Embed: never | Embed: total | industry's own name for the fork ADR 0038 already made |
| 15 | Google Sheets IMPORTRANGE | cell range | automatic (~30–60s) | none inside the range (extend beside it) | fine for values, not prose |
| 16 | Airtable lookup/rollup | field | automatic | none | **broken link goes silently blank** — the one real anti-pattern found |
| 17 | Zotero Word-plugin citation fields | one citation | explicit **Refresh**; irreversible **Unlink** | prose around the field is untouched | small, bounded, hybrid — a live FACT inside static prose |
| 18 | Word field codes (`REF`/`TOC`) | one field | on demand (F9) / on open | same as #17 | the general mechanism #17 is built on |
| 19 | Figma instance ← main component | **per property** | automatic, EXCEPT overridden properties | **per-property override, protected automatically**; explicit "push override to main" | finest-grained model found; a documented edge case (nested "slot" overrides can block sibling propagation) |
| 20 | Adobe InCopy ↔ InDesign | linked story | check-in/check-out; changes **tracked, accept/reject** | human-reviewed, not silent | assumes a server workflow this studio doesn't have |
| 21 | MadCap Flare snippets/conditions | any span | automatic; conditions vary OUTPUT without forking | n/a — never forks into a 2nd doc | the one model that isn't "sync" at all — outputs are views, not owned documents |
| 22 | Mailchimp RSS-to-email | n/a | recomputed fresh at SEND time | n/a — no persistent draft | different AXIS (when, not how) — wrong fit, no authored rewrite step |
| 23 | NLE relink (Premiere/Resolve) | external file | manual relink; loud "offline" state | n/a (asset pointer, not content) | closest sibling to this studio's own `MaterialPassageLink` attach/detach |

### The strongest against-the-grain finding

ADR 0038 already refused live transclusion, reasoning from this studio's own laws
(ADR 0003's non-modal direct manipulation; the guard's own point requires a real gap to
flag). This pass finds **independent, converging evidence for the SAME conclusion from
five unrelated tools that all ship real, working, automatic live-sync** (#7, #8, #9,
#10, #11): **every one of them achieves "automatic, no accept step" by giving up
independent local editing at the destination.** Confluence's include is not
separately editable; Notion's and Obsidian's are read-only or become a WordPress-style
irreversible fork the moment someone needs one instance to diverge; DITA's conref has
"nothing to go stale" because it renders the same words, not different ones. **Nobody
in this landscape ships "automatic live update" AND "the copy is a real, independently
rewritable document" at the same time.** That sharpens ADR 0038's reasoning with primary
sources it didn't have, rather than merely repeating it — and it directly answers the
owner's "maybe my idea is not good or too tight": the instinct that something should
update automatically is exactly what every live-sync tool promises, and exactly what
none of them combines with "and you can still rewrite it in your own voice." The two are
in real, trade-wide tension, not a gap unique to this studio.

The one model that escapes that tension is **Figma's override protection (#19)**: it
gets automatic propagation AND local editing at the same time, but only by tracking
divergence at a granularity FINER than "whole document" — per property. That is the
seam the fit picks below actually use.

### Fit picks — flagged for the owner's decision, not decided here

**Pick 1 — section-grain, opt-in pull, protected by a local-edit flag.** Extend, don't
replace, what already ships: `derivedDocument.ts` already knows, at copy time, which
target section came from which source section (the role match, or position in the body
slot — `seeded-section-templates-and-roles.md`'s own finding that this is the only
behavioral use of `role` today). Keep that correspondence on the document (a small
extra field, not a new mechanism) and add ONE per-section, explicit action — "Pull
latest from Script" — visible only on a target section the writer has not edited since
it was derived. The instant the writer types into that section, it silently becomes
"touched" and the pull action for it disappears — the same automatic protection Figma's
override gives a design property, applied to a section instead. This is Google Docs'
own linked-object "Update" button (already ADR 0038's adopted precedent, #14/Google
Docs family) moved down from whole-document grain to SECTION grain, using a
correspondence the studio has already computed once and thrown away. No AI, no merge,
no automatic write — every pull is a person clicking a button that says exactly what it
does, which keeps ADR 0004 and ADR 0038's "never automatic" rule intact word for word.
**Reasoning chain:** the owner's complaint is specifically that nothing can be pulled
after the initial copy, not that the initial copy is wrong; the cheapest fix that is
still honestly "linked" is a manual per-section pull, not a live merge; the studio
already has the exact correspondence data this needs, unused since the moment of
derivation.

**Pick 2 — lift `MaterialPassageLink` (ADR 0020) cross-document, for FACTS, not whole
sections.** ADR 0038 §3(c) already named this as "real, valuable, later" and never
built. This pass adds the missing evidence: two independent tools (#17 Zotero, #23 NLE
relink) both show the same shape working in production — a bounded, exact reference
(one citation; one external file) that goes visibly stale/missing rather than silently
wrong, repaired by one explicit act, and otherwise leaves 99% of the surrounding prose
alone. Applied here: a specific stat, quote, or claim written into the newsletter could
carry an exact link back to the words in the Script it came from (reusing ADR 0020's
own attach/detach anchors, extended from within-document to cross-document) — "repair
visibility, not a quality verdict," the studio's own phrase, unchanged. **Reasoning
chain:** this is the only pick that gives the derived document a link finer than "the
whole thing," it reuses a mechanism this codebase has already built and proven once, and
it is the one option research already flagged as intentionally deferred rather than
rejected — picking it up is not new invention, it's finishing a named thread.

**Considered and set aside, with reasons stated (not silently dropped):** full live
transclusion (#7/#8/#10/#11) — refused on the against-the-grain finding above, now with
primary-source backing ADR 0038 didn't cite. Single-sourcing/conditional-text (#21,
MadCap/DITA) — the single most architecturally different option found, and genuinely
worth the owner's own look, but it would mean the newsletter/thread/article are VIEWS
of the script rather than documents the writer owns, which contradicts ADR 0038's
opening promise ("the moment the derived document exists it is an ordinary document the
writer owns completely") — a bigger pivot than a sync-model change, named here rather
than silently ruled out. Derive-at-export (#22, Mailchimp) — wrong axis: this studio's
whole point is the writer REWRITING in a new voice over time, which a fresh-every-time
recompute cannot support.

### What this pass does NOT decide

Neither pick is built. Whether to build either, both, or neither — and which fields of
`DerivedAncestry`/`derivedDocument.ts` would carry the per-section correspondence — is
an owner decision, not implied by this research. No app code was touched.

---

## G12 — toolbar actions as icons, not a text-labelled kebab menu

**Corpus:** [`research/icon-systems.md`](../research/icon-systems.md) (extended
2026-08-27, G12), [`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
(eighth pass, 2026-08-27, added this session).

**One-line verdict:** the owner is right, and ADR 0136's own text-labelled kebab-menu
reading of "all actions in the toolbar" was a narrower, over-conservative reading of the
evidence than the corpus actually supports — real icon glyphs exist for four of the five
overflowed actions (one an honest reach, named as such), and the kebab's real, evidenced
job is the responsive-collapse target, exactly as the owner names it ("that's just for
the library or when it collapses due to viewport").

### The correction, stated plainly

ADR 0136 (§G2 of this file's own first pass) built the five low-frequency selection
actions as TEXT ROWS inside a `ContextMenu` behind a "More actions" kebab — reading
"formatting + overflow" from the seven-pass toolbar survey correctly, but reading
"overflow" as "an always-present menu" rather than "the responsive-collapse target"
specifically. The owner's row-30 correction is precise: **"noooo why you made the
toolbar buttons as a threedoted menu, that's just for the library or when it collapses
due to viewport... it actually needs to be icons just like the other tools not this long
labels."** Checked directly, `ContextMenu.tsx`'s own row renderer
(`<span className="ed-menu-label">{item.label}</span>`, confirmed 2026-08-27) proves the
five rows really are text-only today — the owner's "long labels" complaint is literal,
not a misreading.

### The five glyphs, transcribed from Lucide (icon-systems.md's own new table)

| Action (command id) | Glyph | Confidence |
|---|---|---|
| Add on-screen text (`edit.addOnScreenText`) | `captions` | Medium — no glyph anywhere is drawn specifically for "lower third"; this is the nearest honest option, not a confirmed convention, so it should keep a tooltip |
| Add quote card (`edit.addQuoteCard`) | `quote` | High — a literal quotation mark, the most direct match of the five |
| Add to shot list (`edit.addShotRow`) | `clapperboard` | High — the standard film-production glyph |
| Keep as-is / do-not-translate (`edit.addDoNotTranslate`) | `lock` | High — universal, already this studio's own "protected" convention elsewhere |
| Add pronunciation guide (`edit.addPronunciation`) | `volume-2` | Medium-high — real and common, disambiguated by context (attached to one selected word) the same way this corpus's own B/I/U pass already found context does the work for reused letterform glyphs |

### The shipped seam to change

`apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx:237-275` — the "More
actions" `MoreIcon`+`ContextMenu` pair (ADR 0136) is REPLACED, for these five rows, by
five real icon buttons appended to the SAME `<div role="toolbar">`, joining the existing
roving-tabindex group (`toolbarItems()`, `:82-87`) exactly the way Link/Comment already
do — no new keyboard mechanism, the same one the bar already runs. Each button keeps its
OWN greyed-with-reason state, resolved from the SAME `commands.ts` rows the manuscript
right-click menu already resolves (`edit.addOnScreenText`/`addQuoteCard`/`addShotRow`/
`addDoNotTranslate`/`addPronunciation`) — `contextMenus.ts`'s `TOOLBAR_OVERFLOW_ROWS`
constant (`:258-266`) is no longer the toolbar's overflow content but stays, unchanged
in shape, as the resolver for the two surfaces that still legitimately need it (below).

### The kebab's real, narrowed job — two places, both already named by the owner

1. **The library card's ⋯ menu** (ADR 0138/G10, `ProjectRow.tsx`'s own Rename/Download/
   Delete rows) — unaffected by this change; a different command SET, a different
   surface, kept exactly as shipped.
2. **The formatting toolbar's own responsive-collapse target**, when the viewport is too
   narrow to show all five (now-icon) buttons plus the marks row plus Link/Comment.
   `icon-systems.md`'s own new section names the mechanism: Fluent UI's `CommandBar`
   "dynamic overflow" (items move into overflow as width shrinks, back out as it grows)
   and PatternFly's own Toolbar/Overflow pattern — the SAME `MoreIcon`+`ContextMenu`
   pair ADR 0136 already built is the correct component for THIS job, just re-scoped:
   instead of being always-present with a fixed five-row content, it renders only when
   a width measurement says the bar's own items do not fit, and its content is
   whichever trailing items were pushed off — priority order = declaration order
   (formatting first, the five action icons last, matching "the actions you reach for
   least are the first to tuck away").

### Data change

None to pack data. Code change: `FormattingToolbar.tsx` gains five new
`<button aria-haspopup="false">`-style icon buttons (plain buttons, not menu triggers)
using the five glyphs above; `icons.tsx` gains whichever of `CaptionsIcon`/`QuoteIcon`/
`ClapperboardIcon`/`LockIcon`/`VolumeIcon` do not already exist (checked: none of the
five currently exist in `shared/icons.tsx`, confirmed by the file's own icon list read
during G10's own pass). The always-present ADR 0136 overflow menu is replaced by a
WIDTH-TRIGGERED one, a real behavioural change (new: a `ResizeObserver` or container-
query-driven visibility check on the toolbar's own root, the studio's own first use of
this specific mechanism — flagged as new, not reused, since no existing studio surface
does responsive item-collapse today).

### Guard obligations

- `precedents.test.ts` — `FormattingToolbar.tsx`'s own citation (ADR 0136, PatternFly)
  gets extended to the new icon sources (`icon-systems.md`'s G12 section) and the
  Fluent UI dynamic-overflow citation.
- `patterns.test.ts` — the five new icons must live in `shared/icons.tsx` (the
  `elements: ['svg']` rule); the collapse menu, when it DOES render, must still be the
  same `ContextMenu` shape (ADR 0046) — no second popover component for the narrow-width
  case.
- `vocabulary.test.ts` — no new writer-facing word (icon buttons keep their existing
  `aria-label` text, unchanged from today's menu-row labels).
- A new a11y/e2e check: at a narrow viewport, the five icon buttons collapse into the
  kebab in a stable, testable order, and every button (visible or collapsed) keeps its
  own accessible name and greyed-with-reason state — the exact contract ADR 0136 already
  pinned, now asserted at TWO widths instead of one.
- This directly supersedes ADR 0136's own "always-present kebab" build — the record
  needs a dated owner-decision addendum (or a new ADR) per the standing "owner decisions
  outrank records" rule: ADR 0136 was a considered, evidenced call at the time; the
  owner's live correction is a real, stated reversal of its literal form, not a
  contradiction of the underlying seven-pass survey (which never claimed a text-menu was
  the ONLY evidenced shape — it under-specified the icon question, which this pass now
  answers).

---

## G13 — one "Add document" entry, nesting both creation routes

**Corpus:** [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
(fifth pass, 2026-08-27, added this session).

**One-line verdict:** the owner's ask splits into two questions the evidence answers
differently — ONE top-level File-menu entry point is directly supported (every real tool
checked funds exactly one), but folding create-from-scratch and derive-from-source into
one INDISTINGUISHABLE gesture is not (no tool merges the two acts); the buildable
resolution nests both as sibling rows inside one dropdown, which is ordinary menu
composition, not a merge of the mechanisms.

### What is shipped today, confirmed by code (2026-08-27)

Two TOP-LEVEL File-menu rows: `file.addDocument.short-video` ("Add a Short," `commands.ts`,
filtered by G5/ADR 0135's own `standaloneCreation` flag to the one Format that carries
it) and `file.newFromScript` ("Add document from Script ▸," a submenu of derivable
Formats). Two structurally different acts, two separate top-level entries.

### The evidenced arrangement

Checked against Docs' own several-different-apps New menu, Word's template gallery,
Scrivener's binder-add control, and Notion's "+"/New page menu (full detail in the
corpus entry). Only Scrivener shares Katib's real shape — several genuinely different
KINDS of creatable object inside one project, offered from one control — and its own
answer is ONE entry point revealing whatever kinds exist underneath, never a family of
separately-named top-level commands; but even there, create-from-nothing and derive-
from-existing content stay separately labelled acts under that one entry point (a leaf
row beside a nested submenu), never merged into one indistinguishable pick.

### The spec

Replace today's two top-level rows with ONE: **"Add document ▸"**, opening to reveal:

```
Add document ▸
  Add a Short              (today's file.addDocument.short-video, unchanged — a direct
                             leaf row since exactly one Format is standaloneCreation
                             today, per G5's own data-driven collapse rule)
  Add document from Script ▸  (today's file.newFromScript, unchanged internally — a
                                nested submenu, exactly as shipped)
```

This is a MENU-STRUCTURE change only — mixing one leaf row and one nested submenu inside
a single parent dropdown is standard menu composition (Word's own File ▸ New mixes a
direct "Blank document" row with further template rows in the same list; this is not a
novel construction). Microsoft's own submenu-floor rule (already in this corpus, third
pass — a submenu needs three-or-more SAME-KIND items or collapses to a direct row) does
not block this: the floor concerns collapsing a list of same-shaped picks down to one
row when there is only one; it says nothing against a parent holding a mix of one leaf
and one nested submenu, which is what every precedent checked already does. If a second
Format is ever declared `standaloneCreation: true`, "Add a Short" grows into its own
short list of leaf rows beside the still-nested "from Script ▸" submenu — the same
data-driven growth ADR 0135 already built, one level deeper.

### Data change

None. Both underlying commands (`file.addDocument.*`, `file.newFromScript`) keep their
ids, behaviour and greyed-with-reason states exactly as shipped — this is a
`commands.ts` MENU-TREE restructuring (nesting two existing top-level rows under one new
parent id), not a data-model or provider-action change.

### Guard obligations

- `fileMenuNamesAndGroups.test.ts` (the existing File-menu guard) needs its expected
  structure updated: two top-level rows collapse into one parent with two children.
- `vocabulary.test.ts` — "Add document" is not a new word (it is the SAME label the cut
  generic list used to carry, per ADR 0135's own history) — confirm it still resolves
  cleanly as the new PARENT row's label before shipping.
- No `precedents.test.ts` change beyond the existing File-menu citation — this is a
  restructuring of already-cited rows, not a new surface.

---

## G14 — Navigator: a unique document's name is its type, and documents sit as siblings

**Corpus:** [`research/startup-and-project-models.md`](../research/startup-and-project-models.md)
(extended 2026-08-27, G14, added this session).

**One-line verdict:** the sibling structure is already correct (ADR 0063, confirmed by
direct read of `projectTreeModel.ts`); the naming default has two real, confirmed leaks
— both traced to a fallback chain that reaches for content when the writer has not yet
typed a real title — and three of four real precedents (Scrivener, Notion, Craft) back
fixing them to the plain type label, with Ulysses named honestly as a real counter-
example that does not transfer to a multi-type tree.

### The two leaks, confirmed by direct read (2026-08-27)

1. `promoteShortToDocument` (`packages/core/src/shortDocument.ts:131`):
   `const title = plan.title.trim() || section.title.trim() || \`Untitled ${format.label}\`
   ` — falls back to the marked SECTION's own title before falling back to the type
   label, the literal "first section's words" pattern.
2. `derivedTitle` (`packages/core/src/derivedDocument.ts:118-119`):
   `return base ? \`${base} — ${target.label}\` : \`Untitled ${target.label}\`` — leads
   with the source Script's own title, demoting the type to a trailing suffix.

`createDocument` itself (`packages/core/src/document.ts:570-603`,
`title: opts.title ?? \`Untitled ${format.label}\``) is already correct — the generic
creation route never produces a content-derived title; only the two derived-creation
paths above leak.

### The evidenced fix

Both fallback chains drop their content-derived rung and default to the plain
`format.label` — `promoteShortToDocument` drops `section.title.trim()`;
`derivedTitle`'s base case drops the `${base} — ` prefix, reading `target.label` alone.
The writer's own explicit Rename… (already shipped, ADR 0039-policed) stays the only way
a Katib tree row ever carries content-derived words — the Scrivener/Notion/Craft shape,
confirmed against Ulysses' own real counter-example (sheet titles ARE content-derived
there) by naming why it does not transfer: Ulysses holds one undifferentiated kind of
sheet, so a content-derived title costs nothing; Katib's tree holds several DIFFERENT
kinds side by side, and the type is the fact that tells the rows apart — overwriting it
with content destroys the one thing the label does.

### Siblings — already correct, no change needed

`projectTreeModel.ts:520-546`'s `Documents` group already renders every document as a
flat sibling row (ADR 0063, re-confirmed this pass); no precedent argues for adding
per-document nesting.

### Two documents of the same type

The evidenced, minimal answer (Scrivener's own convention, corroborating the studio's
already-established "Untitled ..." family default): a second same-type document created
before either is renamed gets a numeral suffix ("Short 2") — not a new naming scheme.

### Data/code change

`shortDocument.ts:131` and `derivedDocument.ts:118-119`, two one-line fallback-chain
edits. No data-model change; `title` stays a plain `string` field on `StudioDocument`.

### Guard obligations

- A unit test on `promoteShortToDocument` asserting the promoted title is `format.label`
  (or the writer's own `plan.title`) when no Packaging title was set, never the marked
  section's own words.
- A unit test on `derivedTitle` asserting the blank-`plan.title` case reads the plain
  target label, not the source-prefixed form.
- No `vocabulary.test.ts`/`precedents.test.ts` change — this is a default-value fix
  inside already-shipped functions, not a new surface or word.

---

## G15 — the Trash on the landing page

**Corpus:** [`research/trash-and-version-history-patterns.md`](../research/trash-and-version-history-patterns.md)
(Part C, 2026-08-27, added this session).

**One-line verdict:** documents already have a real, working soft-delete
(`trashStore.ts`) that leaks onto the landing page as inline rows instead of living
behind one entry point; projects have NO soft-delete at all today — `deleteProjectAction`
refuses (rather than trashes) a non-empty project, so a real project-level Trash store is
new code, not a relabeling, and it is also the first mechanism that would let a
non-empty project actually be deleted at all.

### What is shipped today

`apps/studio/src/shared/persistence/trashStore.ts` — a `TrashRecord` per trashed
DOCUMENT, already read by `StudioProvider.tsx` (`trashedDocuments`), rendered as its own
inline `<section aria-labelledby="trash-heading">` directly on `LibraryPage.tsx:409-427`
— real rows leaking onto the front door, exactly what the owner's "don't invent things"
is reacting to (his words describe the CURRENT form, `LibraryPage.tsx:413-418`).
`deleteProjectAction` (`StudioProvider.tsx:2581-2607`) calls `projectsRepo.delete(id)`
directly but is guarded to REFUSE whenever the project still holds live OR trashed
documents — there is today no single gesture that removes a non-empty project, soft or
hard.

### The evidenced form

Notion's Trash (a fixed sidebar entry, a flat searchable/restorable list, 30-day
auto-purge), Figma's Trash (reached from the file browser, full-fidelity restore where
the original folder still exists, no confirmed auto-purge), and Google Drive's Trash
(30-day auto-purge, one-click restore, "Delete forever" bypass) all converge on: ONE
fixed entry point (never a card generated per deletion), opening a flat list of the
deleted items themselves, each with Restore and a permanent-delete action, retention
policy stated where one exists.

### The spec

1. **Data model (new code)**: a `ProjectTrashRecord` (or a soft-delete flag on the
   project record), mirroring `TrashRecord`'s own shape. `deleteProjectAction` moves the
   project (and, per the owner's own "one unit" model already ruled in ADR 0135, its
   documents) into this store instead of refusing outright; a
   `restoreProjectAction`/`eraseProjectAction` pair completes it.
2. **The card**: ONE fixed card in `LibraryPage.tsx`'s own project grid (the `TrashIcon`
   already shipped, per `icon-systems.md`), showing a count, opening the Trash page —
   this REPLACES the existing inline `trash-heading` section outright; the already-
   working document Trash moves behind this same card rather than getting a second UI.
3. **The Trash page**: reuses `TrashCard.tsx`, extended to also render a deleted
   project's row in the same flat list (ADR 0046 — one pattern, not two visually
   different trash rows for the two object kinds), each carrying `deletedAt` and its own
   Restore/Delete-forever actions unchanged in meaning. A back control per this corpus's
   own `sub-surfaces-and-the-way-back.md` convention.
4. **Retention wording**: no auto-purge is proposed (the survey splits — Notion/Drive
   purge at 30 days, Figma does not — and stating a policy the app does not enforce
   would violate ADR 0004's honesty rule); a future retention policy is a separate,
   explicit decision.

### Guard obligations

- `precedents.test.ts` — the new Trash card/page need a `Precedent:` line citing this
  entry (Notion/Figma/Drive).
- `vocabulary.test.ts` — "Trash" is already an internal name (`TRASH_KEY`); confirm no
  collision before it becomes a second visible writer-facing surface.
- A data-compat check: existing `.ktb` archives and already-open projects predate the
  new store and must read-forward cleanly, the same way `trashStore.ts`'s own
  `deletedAt` comment already documents doing for documents.

---

## G16 — the new-project control on the launcher

**Corpus:** [`research/startup-and-project-models.md`](../research/startup-and-project-models.md)
(extended 2026-08-27, G16, added this session).

**One-line verdict:** every real card-grid launcher checked puts its "new" control in a
fixed CORNER/header position, never as a tile inside the grid, and defers a type choice
to a second step rather than encoding it in the button's own label — the shipped
full-width in-list "New video" row matches neither half of the pattern, confirming the
owner's "nothing looks like this" on both position and content.

### What is shipped today

`apps/studio/src/pages/library/LibraryPage.tsx:336-351`'s `.new-start__primary` — a
long, full-width row button inside the project list, its label naming the one project
type outright ("New video").

### The evidenced form

Figma (a corner "New design file" control, reasoned from the corpus's own already-
confirmed G10 Figma citation on corner controls), Canva ("Create a design," a header
control opening a type/size picker as a separate step), Notion (a sidebar "+ New page,"
blank-vs-template as the next choice), and Craft (a sidebar "+"/⌘N, opening directly to
a blank document since Craft has only one kind) — four for four on CORNER/HEADER
position, and every one with more than one creatable kind defers the choice to a SECOND
step rather than baking it into the button's own label.

### The spec

A corner primary control on `LibraryPage.tsx` (paired with G10's own already-adopted
card-grid launcher), replacing the in-list row outright. Per this corpus's own G10 §(d)
icon-vs-label rule for a bare corner control (a button, not a menu row, takes an icon):
labelled generically ("New project") or icon-only with a tooltip. With exactly one
project type shipped today (`packages/packs/src/projectTypes.ts`), the evidenced form
creates that one type directly on press — the SAME "collapse to a direct action until
there is something to choose between" principle this build wave's own G13/G5 already
established for `Add document ▸`'s single-Format case, recurring at a different surface
rather than being invented fresh here. If a second project type ships later, the control
opens a type-choice step first, matching Canva/Notion's own precedent for that case.

### Data change

None. Presentational/wiring change only — same `createProject` provider action, a new
corner control calling it.

### Guard obligations

- `precedents.test.ts` — the new corner control needs a `Precedent:` line citing this
  entry (Figma/Canva/Notion/Craft).
- No `vocabulary.test.ts` change if the label stays "New project" (check against
  existing rows before shipping any other wording).

---

## G17 — Keywords: identity and UI, options for the owner

**Corpus:** [`research/keyword-and-tag-systems-in-writing-tools.md`](../research/keyword-and-tag-systems-in-writing-tools.md)
(new entry, this session).

**One-line verdict:** shipped "Keywords" is genuinely two features wearing one name — a
per-section tag (Inspector-assigned, `Section.threads`) and a document-wide filter
dropdown (the masthead's "burger menu," the surface the owner is actually naming) — with
a real, checked precedent for the CURRENT model (Scrivener's own Keywords panel +
filterable Binder) and a real, already-recorded honest gap (`FR-U173`) that argues for
either fixing the framing or cutting the feature; this section reports both, per the
discovery rule, rather than picking.

### The record and the code, read directly

`FEATURE-REGISTER.md:62` (`FR-U023`) records only a LABEL rename to "Keywords," no
design study. No ADR exists (grepped `docs/studio/decisions/` for "keyword"/"thread"/
"lane" — none found). `FEATURE-REGISTER.md:64` (`FR-U173`) already, independently,
states the gap: "every tool surveyed gives an open tag a PLACE to go where Katib gives
it a toggle." The underlying field is `Section.threads?: string[]`
(`packages/core/src/document.ts:105-119`, "a plain label the writer can later 'solo'").
Two surfaces: assignment (`InspectorTab.tsx:237-`, a chip list + datalist input — this is
NOT the burger menu) and soloing/filtering (`ManuscriptMasthead.tsx`'s `LanesMenuDrop`,
`:38-`, the masthead dropdown — this IS the burger menu the owner names).

### The real precedents

Scrivener's Keywords panel (a dedicated HUD, per-document assignment, drives Binder
search/Corkboard colour/Collections — the closest real match to Katib's own filter/
organize use). Ulysses (a per-sheet Keywords field in the inspector, filtering in the
Library's own filter bar — same assignment/filter split Katib already has). Notion's
select/multi-select properties (a different job: status tracking and board-grouping, at
a coarser per-PAGE grain, no sub-page tag equivalent).

### Verdict — two options, not picked

**Option 1**: re-ground the masthead control's own framing as a FILTER (the model is
correct, Scrivener's own precedent backs it; the confusion is the control not reading as
"filter by," conflatable with "assign here"). **Option 2**: cut it, per `FR-U173`'s own
already-recorded gap, if the Reels/Shorts single-flag pattern already covers most of
what a lightweight tag needs to do and Keywords is not earning its complexity.

### Guard obligations (either path)

- If kept and re-framed: no data change; a labelling/interaction fix to
  `ManuscriptMasthead.tsx`'s own control, `precedents.test.ts` gains a citation to the
  new corpus entry.
- If cut: per the standing "cut with an ADR, never half-drop" rule — `Section.threads`,
  its Inspector card, and the masthead control all go together, recorded in one ADR, not
  left half-removed.

---

## G18 — Takes: tucked form, real labels, focus preservation, and the Inspector-wide pattern

**Corpus:** [`research/alternate-versions-and-takes-across-tools.md`](../research/alternate-versions-and-takes-across-tools.md)
(new entry, this session).

**One-line verdict:** Final Draft's Alternate Dialogue supplies the exact tucked form the
owner asked for (an "x of y" indicator + arrows, click-to-expand-menu); Scrivener
Snapshots supplies the default-label convention (timestamp-first, never full text); the
section grain is independently corroborated by both document-grain precedents; "why not
whole" is already answered by the studio's own separate, already-shipped VersionsTab/
History, not a Takes gap; and the tucked-summary-plus-expand shape is named as the
reusable, Inspector-wide fix for every accumulating list, not a Takes-only patch.

### The record

`packages/core/src/takes.ts:1-27`'s own doc comment already names its precedent (Logic
Pro take folder / Final Cut Audition); grain is per-SECTION only
(`TakesGroup`'s props, `InspectorTab.tsx:699`).

### The real precedents

**Scrivener Snapshots**: per-DOCUMENT grain, a dedicated Inspector tab, rows labelled by
date/time plus an OPTIONAL writer title (never full text), a "+" to add, Compare
(red-strikethrough/blue-underline diff) and Roll Back (which offers to snapshot the
CURRENT state first, so rolling back never destroys what is being left). Many snapshots
stay a plain list in the tab; a separate Snapshots Manager is Scrivener's own answer for
"many," not a tuck/collapse of the inline list. **Final Draft's Alternate Dialogue**: the
genre's own closest precedent, and the exact tucked form — per DIALOGUE-PARAGRAPH grain
(finer than a section), an "x of y" indicator with Previous/Next arrows beside the
paragraph, **clicking "x of y" opens a menu listing every alt** (the alternates do not
sit as visible rows — they live behind one compact control), "+"/"-" to add/remove, and
the swap happens IN PLACE — no jump to a separate panel, so focus is never lost.

### The spec

**(a) The tucked form**: `InspectorTab.tsx`'s `ed-takes-list` (an always-expanded `<ul>`)
becomes a compact "N of M" control (current take's ordinal / total) opening the full list
via the SAME `ContextMenu` popover mechanism this build wave's G2/G16 sections already
establish as the studio's one popover implementation (ADR 0046) — not a `<select>` (no
precedent renders it that way) and not a new component. **(b) Default labels**: the
tucked control's summary line leads with `relativeTime(take.createdAt)` (already
computed, `InspectorTab.tsx:740`), matching Scrivener's timestamp-first convention; the
capped `take.preview` (already capped by `takePreview()`, `takes.ts:71-80` — the "copies
the whole section" complaint is most plausible against the unbounded LIVE-in-section
preview span, not this field) is demoted to secondary/expanded-only text. **(c) Focus
preservation**: neither precedent moves the writer's cursor/scroll out of the document on
a swap — `chooseTake` must keep the canvas selection/scroll position untouched across a
take switch, a behavioural fix, not a new UI element. **(d) The Inspector-wide pattern**:
the tucked-summary-plus-expand-on-demand shape is the reusable answer for any other
Inspector card that accumulates rows without bound (Comments, Promises, Sources — each
currently a full always-expanded `<ul>`) — named here as the pattern a broader Inspector
pass should adopt, not re-litigated per card in this section.

### Data change

None to `Take`'s shape. Presentational: `TakesGroup`'s own rendering changes from an
always-expanded list to the tucked control; `chooseTake`'s own effect on canvas focus is
a behavioural fix inside the existing provider function.

### Guard obligations

- `precedents.test.ts` — `TakesGroup`'s citation extends to this entry (Scrivener/Final
  Draft).
- `patterns.test.ts` — the tucked control's popover must be the shared `ContextMenu`
  shape, not a new dropdown component.
- A new unit/e2e test: switching a take does not move canvas scroll/selection away from
  the section being switched.
- No `vocabulary.test.ts` change — no new writer-facing word.

---

## G19 — comments: add from the Inspector, and a real review surface

**Corpus:** [`research/comment-review-surfaces-and-add-flow.md`](../research/comment-review-surfaces-and-add-flow.md)
(new entry, this session).

**One-line verdict:** the add flow already matches the real convention (Google Docs
itself has no way to start a comment from its own sidebar either — selection-first is
standard, not a gap); the real fix is legibility of the Inspector's own already-gated
compose form. A whole-document review view has real precedent (Docs' sidebar, Word's
Review-pane List view — both RIGHT-docked) but its home is flagged, not decided, against
two adjacent open records questions.

### What is shipped today, confirmed by direct read

Starting a comment is canvas-only (`edit.addComment`, the toolbar button, or
`SelectionCommentBar` — all selection-first). `CommentsGroup`
(`InspectorTab.tsx:420-`) DOES render a compose form, but only while a selection is
already live (`:435-454`) — there is no button INSIDE the card that starts a comment
from nothing. No file renders every comment in the document at once —
`CommentsGroup` filters to one section (`:479-482`).

### The real precedent

Google Docs: selection-first (toolbar icon or Ctrl+Alt+M) — the SAME shape Katib already
ships, and Docs has no sidebar-initiated add either, a direct structural match, not a
gap unique to this studio. Docs' "Open all comments" sidebar (a persistent right panel,
whole-document, filterable For you/Open/Resolved) and Word's Review pane (a Contextual-
vs-List toggle, Word's own name for exactly this fork) are the real precedent for a
whole-document view — both RIGHT-docked, neither bottom.

### The spec

**(a) The add flow — legibility, not a new entry point.** The Comments card should
visibly light up / scroll into view the moment a selection goes live, reusing the
EXISTING `reveal`/`onRevealed` mechanism (`:424-425`, which already moves focus to a
specific EXISTING comment's card) pointed at the compose form instead — no new
component. **(b) A whole-document view — flagged, not decided.** Removing
`CommentsGroup`'s section filter and adding a per-comment "jump to section" locator
(the Navigator's own existing `locator` action-kind convention) is all the DATA change
needed — `activeDocument.comments` already carries everything. The HOME question is
explicitly left open: it touches **OPEN-QUESTIONS §A11** (the Shelf/Findings naming and
its own "checks dock right, not bottom" fork) and **§A13** (the Inspector dock itself
under live owner review, "I'm questioning it") — this section names the real precedent
(right-docked, contextual-or-list) for whoever resolves those two rows to weigh, rather
than pre-empting them.

### Data change

None — a new rendering of existing data (remove the section filter, add a locator
affordance), not a new store or field.

### Guard obligations

- Whichever surface hosts the whole-document view needs a `precedents.test.ts` citation
  to this entry.
- If it lands as a new Inspector tab, ADR 0013's container-4 tab budget ("anything after
  this... needs its own ADR," OPEN-QUESTIONS §A13's own quote) is the binding constraint.
- No `vocabulary.test.ts` change is anticipated unless the resolved surface introduces a
  new label (e.g. "Review") — check at build time.

---

## G20 — the recovery banner: a fixed slot below the toolbar, not an overlay over it

**Corpus:** [`research/error-boundaries-and-recovery-ui.md`](../research/error-boundaries-and-recovery-ui.md)
(§7, 2026-08-27, added this session).

**One-line verdict:** every real precedent checked keeps a recovery notice OUT of the
toolbar's own space — a genuine side panel (Word's Document Recovery), a bar in its OWN
reserved slot the toolbar's layout already accounts for (Word/Excel's AutoRecover yellow
bar, Chrome's infobar), or a corner toast disconnected from the toolbar's axis (VS Code)
— and NONE of the four ships the studio's current shape (an overlay covering an
already-rendered toolbar); the fix reserves the banner's own slot BELOW the toolbar,
which keeps the toolbar both stable and visible, closing the gap without reopening the
real production bug (C-021) that made it an overlay in the first place.

### The history that has to be reckoned with

`.ed-banner`'s own code comment (`editor.css:255-260`) records that it used to be a
normal-flow push-down row ABOVE the toolbar, and that shape caused a real bug — "a
production Save-click landed on Duplicate during exactly that shift" (C-021) — so it was
converted to an overlay. Any fix must not reintroduce a moving toolbar.

### The real precedents

Word's Document Recovery task pane: a genuine SIDE panel, not a top banner at all —
structurally different, does not compete with the toolbar's own axis. Word/Excel's
AutoRecover yellow bar: a push-down bar, but in its OWN reserved slot BETWEEN the ribbon
and the document body — the ribbon never moves or gets covered, because its layout
already accounts for the bar's slot. VS Code's restore notification: a corner toast,
never over the editor chrome at all. Chrome's "Restore pages" infobar: reasoned (not
citable this pass) to sit in its own reserved slot below the toolbar strip, consistent
with the yellow-bar shape.

### The spec

Move `.ed-banner`'s anchor from directly below the project bar (ahead of the toolbar,
`editor.css:261-` currently `inset-block-start: var(--w-topbar-height)`) to a slot
reserved in normal flow BETWEEN `FormattingToolbar` and the manuscript body — the
toolbar's own position never changes; only the manuscript pane below an ALREADY-STABLE
toolbar shifts down when the banner mounts. This is a third position, distinct from
both the original bug (banner ABOVE the toolbar, so the toolbar moved) and the current
overlay (banner covering the toolbar) — evidenced by Word's own yellow-bar precedent.

### Guard obligations

- A new regression test asserting the formatting toolbar stays hit-testable/visible
  while `.ed-banner` shows, mirroring this build wave's own menu-drop fix for a
  structurally similar "something covers a control it isn't about" bug
  (owner-feedback issue 7, `menubar.test.ts`/`e2e/menus.spec.ts`).
- No `vocabulary.test.ts`/`precedents.test.ts` change — a layout fix to an existing
  surface.

---

## G21 — promises and open loops: grounding ADR 0015 against real craft

**Corpus:** [`research/promises-open-loops-and-story-craft.md`](../research/promises-open-loops-and-story-craft.md)
(new entry, this session).

**One-line verdict:** ADR 0015's own text confirms the owner's premise — the Promise
tracker was decided as an engineering shape (reuse the marker pattern) with no craft
citation. Real craft independently corroborates the SECTION grain and one-to-one
setup→payoff pairing already shipped, but finds a genuine, evidenced gap: real scripts
run a two-tier hierarchy (one spine-level loop from the hook, several nested/chained
segment-level loops inside it) that the shipped FLAT list has no way to represent. No
screenwriting or creator tool was found shipping a dedicated plant/payoff tracker — a
real negative result naming why the UI form itself has no software precedent to check
against.

### The record

`docs/studio/decisions/0015-honest-proxies.md`'s own words, quoted in full in the corpus
entry: "a plain marker system... No proxy, no score, no decision needed... Building it
now alongside the above." No craft source is cited anywhere in the ADR.

### The craft findings

The unit is CONFIRMED at SEGMENT grain (`humbleandbrag.com`'s own framework: "Each body
segment follows a Setup-Tension-Payoff loop... a 10-15 minute video should contain five
to seven of these loops") — the craft's own natural unit is closer to a Katib SECTION
than to a sentence, paragraph, or the whole document, independently supporting ADR
0015's own grain choice even though the ADR never cited this reasoning. How many are
open at once is a real, structural TWO-TIER pattern, not a flat count: one spine-level
loop (the hook/title, closed near the end) with several segment-level loops CHAINED
inside it ("each resolved question is immediately replaced by a new one" — sequential,
not many held open at the segment level simultaneously). Payoff patterns are one-to-one
everywhere checked — no source describes one setup with multiple payoffs, or one payoff
closing multiple unrelated setups; "more than one promise" is answered by the NESTING
finding, not by payoff multiplicity. No software precedent exists for a dedicated
plant/payoff tracker (StudioBinder's own notepad is freeform; Save the Cat's Story Suite
structures around its 15 beats, a different concept) — a real, confirmed negative
result.

### The honest mapping

**Matches**: section grain, one-to-one pairing, plain unscored marking (ADR 0004).
**Does not match**: the FLAT single list — the shipped model has no way to mark a
promise as SPINE-LEVEL (the hook) versus a smaller nested segment-level aside, nor any
notion that one loop nests inside another.

### Flagged for the owner — not pre-picked

1. Whether a PRE-PRODUCTION planning tool (still-drafting stage) needs to model the same
   spine/nested hierarchy real FINISHED scripts exhibit, or whether the flat list is an
   acceptable simplification for a tool that helps decide structure rather than measure
   a finished cut's pacing.
2. This sits beside OPEN-QUESTIONS §A17 (the "Promise" naming split, `PromiseStrip.tsx`
   vs. the setup/payoff feature) — any hierarchy rework should land after or alongside
   that naming decision, since both touch the same surface.

### Data/code notes

No data change proposed in this pass — this is a DISCOVERY report; a hierarchy rebuild
(if adopted) would need a new field on `StoryPromise` (e.g. a `spine: boolean` flag or a
`parentPromiseId`) — named as the shape a future build would need, not specified further
here, per the discovery rule.

---

## G22 — annotations must survive interior edits

**Corpus:** [`research/annotated-text-interaction.md`](../research/annotated-text-interaction.md)
(extended 2026-08-27, G22, added this session).

**One-line verdict:** Word and Google Docs comments are widely, consistently documented
as growing/shrinking with an edit made INSIDE the commented range rather than detaching
— only destroying the whole quoted run detaches — and the studio's own
`growDurableTextRangeAtEnd` (ADR 0139) is confirmed, by direct code read, to be scoped to
END-of-range append only; a new diff-aware sibling function, composed the same way, is
specified with its honest limits named rather than silently exceeded.

### The real standard

Search-aggregated Word/Docs end-user consensus (neither vendor publishes a formal spec
for this specific behaviour): typing inside a commented/highlighted range extends the
span and keeps the comment attached; only deleting the ENTIRE anchored text detaches it.
Google's own Drive API docs describe an "anchored comment" as tied to "a specific
location... within a specific version of a document" — consistent with re-resolving
against the current version rather than pinning to a fixed byte offset.

### The exact gap, confirmed by direct read

`packages/core/src/textRange.ts`'s `growDurableTextRangeAtEnd` (`:243-264`) requires
`previousText.slice(0, end) === nextText.slice(0, end)` — nothing before the anchor's
old END changed. An INTERIOR edit fails this by construction (the new text at the old
`end` offset now contains shifted content), so `reanchorDurableTextRangeAfterEdit`
(`:274-287`) falls through to the plain exact-string `reanchorDurableTextRange`
(`:178-215`), which cannot find the now-changed old quote and detaches — reproduced
directly from the code, not inferred, and matching ADR 0139's own stated limit ("typing
INSIDE a range still detaches").

### The spec

A new sibling function (`growOrRemapDurableTextRangeInterior`, beside
`growDurableTextRangeAtEnd` in `textRange.ts`) that finds the single edit region via
longest-common-prefix (`p`)/longest-common-suffix (`s`) between the two body strings.
**Contained-interior case** (`p >= anchor.start && previousText.length - s <=
anchor.end`): compute `delta`, `newEnd = anchor.end + delta`, recapture via the existing
`captureDurableTextRange`, then re-verify uniqueness through the ordinary
`reanchorDurableTextRange` — same compose-then-verify shape the end-growth path already
uses. **"Destroyed"** is spelled out precisely: the edit region entirely CONTAINS the
anchor (`p <= anchor.start && previousText.length - s >= anchor.end`) — no character of
the original quoted text survives in the diff's unchanged prefix/suffix — and detaches
with no special-casing, exactly as today. **Named honest limits**: a replacement
spanning a boundary (crossing `start` or `end` without fully containing the range) is
NOT specially handled, mirroring ADR 0139's own precedent for the START edge (no engine
checked handles a boundary-crossing edit either); multi-edit diffs (e.g. a Replace-All
touching several disjoint spots in one call) are out of scope, since the prefix/suffix
technique can only represent one contiguous edit region — the same class of limit
`growDurableTextRangeAtEnd`'s own doc comment already names for its single-edit
assumption, extended honestly rather than silently exceeded.

`reanchorDurableTextRangeAfterEdit` gains this as a second attempt between the existing
end-growth call and the final exact-match fallback — try end-growth, then interior
remap, then plain match, the same try-in-order shape extended by one step.

### Data change

None to `DurableTextRange`'s shape. The five existing call sites inside
`patchSectionText` (`document.ts:1220-1270`) inherit the fix automatically through the
shared composition function — no call site needs its own edit. Pronunciation terms stay
excluded (a first-mention marker, not a range with meaningful interior content).

### Guard obligations

- Unit tests on the new function: interior edit grows/shrinks and re-verifies; whole-run
  destruction still detaches; a boundary-spanning edit is not specially handled (falls
  through, not silently wrong); a second, disjoint edit elsewhere does not corrupt an
  unrelated anchor.
- The SAME e2e boundary-typing suite this file's own prior G9 section specifies
  (`apps/studio/e2e/marks.spec.ts`, `desktop-ar` Playwright project) gains a new case:
  a MID-range replacement, in both an English and an Arabic section, asserting the mark
  survives with correct new bounds.
- No `vocabulary.test.ts`/`precedents.test.ts` change — a behavioural fix inside an
  existing, already-cited mechanism.

---

## G12b — the redundant state-label sweep

**Corpus:** [`research/view-headers-and-standing-explainers.md`](../research/view-headers-and-standing-explainers.md)
(extended 2026-08-27, G12b, added this session).

**One-line verdict:** a systematic grep census (every `aria-pressed` site plus every
`condition ? 'StateWord' : 'OtherStateWord'` ternary across `apps/studio/src`) finds the
pattern is NOT widespread — most toggles already avoid it — with one clean removal
candidate and one mixed, partially-redundant candidate, listed for a removal pass rather
than fixed here.

### The two candidates

**Clean — `InspectorTab.tsx:883` (`ReelRow`).** `<span className="w-value
ed-reel-state">{marked ? 'Marked' : 'Not marked'}</span>` sits beside a button whose own
label ("Mark as a Short"/"Remove mark") and `aria-pressed` already carry the state — the
span adds nothing a sighted reader cannot already infer. **Mixed — `InspectorTab.tsx:397`
(`CommentsGroup`'s status line).** `{comment.state === 'open' ? 'Open' : 'Resolved'} ·
{comment.anchor.state === 'attached' ? 'Attached' : 'Detached — ...'}` — the Open/
Resolved half is arguably redundant with the Resolve/Reopen button pair below it; the
Attached/Detached half is NOT redundant — it is the only place that fact appears
anywhere on screen. A removal pass must not delete the whole line.

### What the sweep confirmed as already correct

Every `aria-pressed` site checked across the status bar, Preview/Teleprompter lenses,
Find/Replace, the masthead, mobile menu, Findings panel, Packaging, and
`FormatMarkControls.tsx` is already either icon-only (state carried by `aria-pressed`
plus a tooltip, no text echo) or a correctly-legible menu row — the norm, not the
exception, per the owner's own global "no over-explaining" rule.

### Guard obligations

- No new guard; this is a removal-pass census. Whoever executes the removal should apply
  it exactly as scoped above — fix #1 outright, split #2's compound line so the
  Attached/Detached half survives regardless of what happens to the Open/Resolved half.

## Files written — first batched pass (G1–G11)

- `docs/studio/research/menu-ordering-and-command-names.md` — third pass (G1, G5);
  fourth pass (G10)
- `docs/studio/research/teleprompter-apps-and-view-controls.md` — eighth pass (G4-i)
- `docs/studio/research/toolbars-and-formatting-controls.md` — seventh pass (G2)
- `docs/studio/research/view-switchers-and-window-chrome.md` — third addendum (G3)
- `docs/studio/research/script-export-pdf-word.md` — second pass (G6)
- `docs/studio/research/annotated-text-interaction.md` — addendum (G4-iii); extended
  2026-08-27 (G9)
- `docs/studio/research/startup-and-project-models.md` — extended 2026-08-27 (G10)
- `docs/studio/research/icon-systems.md` — extended 2026-08-27 (G10)
- `docs/studio/research/derived-content-sync-models.md` — new entry (G11)
- `docs/studio/research/INDEX.md` — ten bullets extended with one-line pointers to the
  above, plus one new bullet for the new entry (G11)

## Files written — second batched pass (G12–G22, G12b)

Extended (new dated sections, same files as the first pass or the wider corpus):

- `docs/studio/research/icon-systems.md` — extended again (G12: five real toolbar-action
  glyphs, the responsive-collapse mechanism)
- `docs/studio/research/toolbars-and-formatting-controls.md` — eighth pass (G12:
  Fluent UI `CommandBar` dynamic overflow + PatternFly, the collapse-target correction)
- `docs/studio/research/menu-ordering-and-command-names.md` — fifth pass (G13: File/New
  nesting across Docs/Word/Scrivener/Notion, the two-question split)
- `docs/studio/research/startup-and-project-models.md` — extended again (G14: singleton
  document naming; G16: the launcher's own "new" control)
- `docs/studio/research/trash-and-version-history-patterns.md` — Part C (G15: a
  project-level Trash, the existing document-Trash leak, the missing project soft-delete)
- `docs/studio/research/error-boundaries-and-recovery-ui.md` — §7 (G20: the recovery
  banner's push-down-vs-overlay form, reconciled with C-021)
- `docs/studio/research/annotated-text-interaction.md` — extended again (G22: annotations
  surviving interior edits)
- `docs/studio/research/view-headers-and-standing-explainers.md` — extended (G12b: the
  redundant state-echo label census)

New entries:

- `docs/studio/research/keyword-and-tag-systems-in-writing-tools.md` (G17)
- `docs/studio/research/alternate-versions-and-takes-across-tools.md` (G18)
- `docs/studio/research/comment-review-surfaces-and-add-flow.md` (G19)
- `docs/studio/research/promises-open-loops-and-story-craft.md` (G21)

Index and this file:

- `docs/studio/research/INDEX.md` — pointer sentences added to every extended entry
  above, plus four new bullets for the four new entries, under the existing "Owner
  live-review pass, 2026-08-27" heading
- `docs/studio/reference/build-wave-grounding-2026-08-27.md` — this file, sections
  G12–G22 and G12b appended

Nothing else on disk was touched. No app code, no browser, no commit.

---

## G23 — the craft-dimension list and audit

**Owner's words, verbatim:** "research the animation and hover and other css that actually
make this a professional app and not this generic webpage that feels vibecoded, i want what
real products do. listen clearly, i mentioned two things animation and hover, and i mean
EVERYTHING that has to be done that is not done well or not done or not implemented right, i
swear if you only look for those two things and not the other things professional developers
do we are going to have a problem, first you'll see what completes this list and then we will
research based on that and ground."

**What this is.** A DISCOVERY pass, not implementation grounding — the owner asked for the
LIST first. Full write-up, every dimension with citations and confidence marking:
[`research/interaction-craft-and-polish.md`](../research/interaction-craft-and-polish.md).
This section is the short pointer + the audit table + the proposed order for whoever grounds
the next phase.

**The count.** **34 dimensions**, grouped into seven families: feedback states (A1–A6),
motion/timing/restraint (B1–B6), perceived performance (C1–C3), scroll/viewport (D1–D5),
text/selection (E1–E3), transient UI/overlays (F1–F5), and structural/system-level polish
(G1–G6, this studio's own bidi-motion dimension included as G6 since no general source
covers it). The owner's two named examples (animation, hover) map onto exactly two of the
34 — B1/B2 and A1 — confirming the brief's own worry would have been founded had this pass
stopped at those two.

**The audit, condensed** (full table with file:line evidence in the corpus entry):

| Verdict | Count | Dimensions |
|---|---|---|
| DONE WELL | 20 | A1, A3, A4, A5 (mostly), B2, B4, C1, C2, C3, D1, D2, D3, D4, E2, F3, F4, G1, G2, G4, G5 |
| DONE PARTIALLY | 4 | A2, B1, F5, G3 |
| NOT DONE | 6 | A6, B6, E1, E3, F1, F2 |
| DONE WRONG | 1 | B5 |
| N/A — assessed, not a real gap | 3 | B3 (diagnostic, not a surface), D5, G6 |
| Not audited this pass (flagged open) | 0 | — none remaining, see the 2026-08-27 audit note below |

**Audit completed 2026-08-27:** the seven previously-open dimensions (B3, C2, C3, D3, E2, G3,
G6) were each given the studio-side audit (real CSS/components, file:line) the canon-side
already had in `research/interaction-craft-and-polish.md`'s own Part 1; full reasoning, cited
sources, and file:line evidence for all seven in that entry's own new "Audit completed
2026-08-27" section. Short version: six came back clean (C2, C3, D3, E2 all DONE WELL; B3
confirmed diagnostic-only, folding into A2/F5 rather than standing alone; G6 confirmed N/A —
no directional motion ships anywhere in the app today for bidi to mirror incorrectly). One
real, newly-confirmed gap: **G3 (theme transition) is DONE PARTIALLY** — `index.html` hardcodes
`data-theme="paper"` with no pre-paint script, and `PreferencesProvider.tsx` only corrects it
inside a `useEffect` (after first paint), so a writer using the dark theme sees a flash of the
light theme on every load; the toggle-snaps-rather-than-animates half is fine. Cost to close is
small (an inline pre-paint script reusing the already-written `resolveTheme`/`prefersDarkNow`
logic) but not decided here — the owner picks what grounds next, per this section's own
standing rule.

**G4 re-checked and moved**, same date: the "NOT DONE" verdict was written before ADR 0143
shipped a real `@media print` stylesheet the same day
(`apps/studio/src/shared/printSheet.css`) for the new PDF export. Re-read directly: it hides
app chrome, sets print margins without forcing paper size, and deliberately keeps the writer's
highlight/text-colour marks via `print-color-adjust: exact` (a reasoned, stated exception to
"minimize ink," not an oversight) — G4 now reads **DONE WELL**, moved out of NOT DONE into
DONE WELL above.

**Also worth naming, though out of this pass's own assignment to re-score:** five of the "five
worst findings" below — F1, F2, B5, E1, A6 — have themselves already been built and shipped in
commits since the original discovery pass (`bf6b633`, `29cc703`, `9834184`), confirmed by
reading the shipped code. The list immediately below is accordingly the historical record of
what THIS discovery pass found, not the app's current state — see the corpus entry's own
"Audit completed" section for what's now shipped.

**The five worst findings** (full reasoning in the corpus entry's own closing section):

1. **F1 — no tooltip system.** 76 native `title=` call sites across the app; zero dedicated
   Tooltip component despite custom overlay primitives (`CommandPalette`, `ContextMenu`,
   `MenuDropPortal`) existing for everything else.
2. **F2 — the toast has zero motion.** `noticeToast.css` — the one shared component every
   async action surfaces through — has no `transition`/`animation` at all; hard-cut appear/
   disappear, despite the exact token it needs (`--w-motion-overlay`) already existing and
   being used correctly elsewhere in the same app.
3. **B5 — `prefers-reduced-motion` bypassed, `teleprompter.css:179,335`.** The only real
   accessibility regression found: two hardcoded `150ms`/`200ms` transitions sit outside the
   otherwise-elegant central mechanism (`warraq.css:324-331` zeroes the shared motion tokens
   in ONE place) the rest of the app correctly relies on.
4. **E1 — no `::selection` styling, in a writing app.** Text selection is one of the single
   most frequent interactions in the whole product; it renders in the browser's unstyled
   default (OS blue) against the studio's own warm paper/dark-ink palettes in both themes.
5. **A6 — no tap-highlight suppression** despite a real mobile foundation (`mobile.css`,
   ADR 0110) already gating other touch-only rules correctly — a small addition to an
   already-built seam, not a new one.

**What this pass also found, and is worth naming here because it cuts the other way:** the
studio's scrollbar treatment (`scrollbars.css`) is, on the evidence gathered across every
source checked in this pass, MORE deeply reasoned than most published design-system guidance
on the same question — a fully standards-based implementation with its own from-first-
principles argument for why `::-webkit-scrollbar` and `scrollbar-width: none` are both traps,
citing the spec and the W3C accessibility group directly. The reduced-motion token mechanism
(`warraq.css`), the deliberate no-spinner policy (`EditorPage.tsx`/`AppShell.tsx`), and the
motion-restraint carve-out (ADR 0090) are three more places this pass found the studio ahead
of, not behind, the general canon. **The audit is not "the studio is unpolished" — it is
uneven**: a small number of real, concrete, cheap-to-close gaps (tooltips, toast motion, one
reduced-motion bypass, text selection, tap highlight) sitting alongside some of the most
carefully reasoned CSS this pass's research surfaced anywhere, including in the cited canon.

**Proposed grounding order for the next pass, by owner-visible impact and cost to close**
(not decided — the owner's/orchestrator's menu):

1. **F1 (tooltips)** — highest surface count, most visible on every hover-capable control;
   needs a real design pass (a shared `Tooltip` component, NN/g's delay numbers, a
   `patterns.test.ts` entry so it doesn't re-fragment).
2. **B5 (the reduced-motion bypass)** — smallest fix of the whole list (two lines, swap
   hardcoded values for the existing tokens), and the only accessibility-obligation violation
   found; cheap enough to close without a separate grounding pass.
3. **F2 (toast motion)** — one shared component, the token to use already exists elsewhere in
   the same codebase; largely a "finish what's already started" fix, not a new pattern.
4. **A6 (tap highlight)** — same shape as B5: a small, mechanically simple addition to an
   already-built seam (`mobile.css`).
5. **E1 (text selection)** — needs a real per-theme color decision (contrast-checked against
   both the paper and ink palettes) more than deep research; a short grounding pass, not a
   long one.
6. **A2/F5 (press states, `grabbing` cursor)** — pattern-level fixes across many existing
   controls rather than one surface; likely batched with whichever other pass touches
   `patterns.test.ts` next.
7. **B6 (view transitions), G4 (print), G3 (theme-flash), D3 (scroll anchoring), G6 (bidi
   motion), C2 (optimistic UI)** — genuinely lower owner-visible impact today, or (B6, G4)
   plausibly out of scope by the studio's own pre-production/no-invented-feature rules;
   worth a owner confirmation of scope before spending a grounding pass on any of them.

### Guard obligations

None yet — this is a discovery pass with no shipped code. Whichever dimension is picked next
inherits the studio's own standing rules: implementation grounding names the real source AND
the exact shipped control it reuses (file:line) before any code is written; a new shared
component (Tooltip) needs a `patterns.test.ts` row; any new motion needs its reduced-motion
answer verified, not assumed, given B5's own finding in this same pass.

### Files written

- `docs/studio/research/interaction-craft-and-polish.md` — new corpus entry (the full
  31-dimension list, citations, confidence marks, and the detailed per-dimension audit with
  file:line evidence)
- `docs/studio/research/INDEX.md` — one new bullet
- `docs/studio/reference/build-wave-grounding-2026-08-27.md` — this section (G23)
- `docs/studio/reference/owner-feedback-2026-08-27.md` — row 44

No app code, no browser, no commit.
