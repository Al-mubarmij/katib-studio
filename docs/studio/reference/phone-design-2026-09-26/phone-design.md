# The phone studio: one design, screen by screen (2026-09-26)

**Provenance:** Opus 5.5 · subagent · 2026-09-26. Mocks 13 to 86 drawn by five Opus 5.5 helpers on disjoint screens from this file; what their drawing changed is folded in (Part 2's second list); their reports are in `data/helper-reports/`. Made from the three design passes of the same day (`phone-plan-C-the-frame.md`, the map; `phone-plan-A-the-page.md`, the writing screen; `phone-plan-B-the-project-views.md`, the project's instruments), their brief (`phone-plan-brief.md`) and its correction from the owner, `phone-keyboard-findings.md`, and the three research files they wrote (`docs/studio/research/phone-app-map-and-notices.md`, `phone-writing-screen-precedents.md`, `phone-instrument-screens.md`). The mocks are in `mocks/`, drawn by `scripts/mock.cjs` and its screen files.

**What this file is.** The one phone design builders build from. Where the three plans differed, Part 2 says which way each went and why. Where this file and a plan still differ, this file holds. A plan section is cited only as the source of a precedent or a measure, never as a second instruction.

**The owner's ruling this answers:** "plan how it should be regardless of how it's looking now ... it's not about fixing it's about actually fucking designing it for mobile".

---

## Part 0. Sizes, colours and type (one table for every screen)

| What | Value | Source |
|---|---|---|
| The phone | a window under 600px wide, **or under 480px tall** (a phone on its side) | Material's width classes (ADR 0247 point 8); Android's compact height, "height < 480dp", 99.78% of phones in landscape (`phone-app-map-and-notices.md` §1) |
| The drawn phone | iPhone 13, 390×844. Status bar 47. Safari's bottom bar 133 (the address pill, the toolbar, the home indicator), so the page has 664px (47 to 711) | Playwright's iPhone 13 profile; `phone-keyboard-findings.md` §1 |
| The keyboard | 336px, with its predictions row, from the screen's foot | the PH-2 builder's observed figure; Apple's forum, 346pt with suggestions on a wider phone (`phone-instrument-screens.md` §7) |
| The number pad | 291px from the screen's foot; with Safari's row the page keeps 462px above it (mocks 74, 78) | the iPhone's number pad, drawn |
| Safari's row above the keyboard | 44px (∧ ∨ Done), drawn on every keyboard-up screen. While the keyboard is up Safari's bottom bar is gone | "iOS Safari's input accessory view appears automatically whenever a form control has focus" (ionic keyboard guide, muxplex issue #17, read 2026-09-26). Device checks K1 and K10 confirm it for the page |
| Room with the keyboard up | 844 − 47 − 44 − 336 = **417px** for the studio, top bar included | the three rows above |
| Type | the phone scale in `warraq.css`: Body 17, Subheadline 15, Footnote 13, Caption 12, Title 3 20, Title 2 22, Title 1 28 | HIG Typography; ADR 0247 point 9 |
| Faces | the interface: IBM Plex Sans Arabic (its Latin and Arabic), 400/500/600. The writing: Newsreader (Latin), Noto Naskh Arabic (Arabic) | `fonts.css`, `base.css` (`--w-font-ui`, `--w-font-reading`) |
| The writing | 17px on a 27.2px line (Latin); 17px on 28.9px (Arabic) | A §3.3, measured |
| Targets | at least 44×44, 48×48 in bars and rows | HIG 44pt; Material 48dp; ADR 0247 point 9 |
| Side margin | 16px (`--w-gutter-phone`) | Material compact margin |
| Colours (Ink, the default) | page `--w-surface-page` #101114; the writing's page and cards `--w-surface-card` #1D1F25; sheets and menus `--w-surface-overlay` #262933; sunken `--w-surface-sunken` #0C0D10; ink `--w-ink-primary` #ECEDF0; secondary `--w-ink-secondary` #A9ABB4; faint `--w-ink-faint` #9DA0A9; hairline `--w-line-hairline` rgb(255 255 255 / .14); a field's edge `--w-line-control` rgb(255 255 255 / .44); accent `--w-accent` #E08A72 (terracotta); on the accent `--w-ink-on-accent` #0B1214; red `--w-status-block` #E97264; the promise tag `--w-chart-2` #7DA2E8; a comment's wash `--w-comment-wash` and its 2px edge `--w-comment-edge` #E0A93E; the scrim `--w-surface-scrim` | `warraq.css` with `base.css`'s Ink block, read from the running studio |
| Paper | every value above has its Paper token; nothing on a phone names a colour outside the tokens | `warraq.css` |

**List rows.** One line 48; two lines 64; three lines 88, top-aligned. Line 1 at 17 in the ink; lines 2 and 3 at 15 in the secondary ink. Text starts 16px from the edge. A hairline separates rows, inset to the text. A value trails at 17 secondary; a chevron (18px glyph, faint ink) trails 16px from the edge. Material 3 Lists; HIG Lists and tables.

**Two list styles, each with its job** (HIG Lists and tables names both):
- **Plain**: rows edge to edge on the screen's colour. For a list of one kind of thing: projects, shots, materials, cuts, versions, findings, comments, the outline, a menu's rows.
- **Grouped**: rows inside rounded cards (`--w-radius-card` 10, `--w-surface-card`), 16px from the screen's edges, a heading above each card and an optional footer under it. For a screen of groups and for forms: the project screen, Preferences, Hand off, Packaging's parts, a record's choices, the account. Notes' folder list and iOS Settings.
- Inside a sheet over the page, rows are plain on the sheet's colour (`--w-surface-overlay`), because a card darker than the sheet would read as a hole.

**Group headings and small labels.** Footnote 13, 18px line, the secondary ink, in capitals with 0.06em spacing in English (iOS's grouped-list header; the desk's card-title case), and as typed in Arabic, with no case and no spacing (ADR 0243 point 3). A heading sits 32px tall over its card, its text aligned with the rows' text. A footer is Footnote 13, secondary, 8px under its card, 24px before the next heading.

**Fields.** The label above at Subheadline 15, secondary; the field full width, 48px for one line, growing 22px a line as the text wraps; the text at 17; a 1px `--w-line-control` edge, radius 10, `--w-surface-card` fill. A field's own help shows under it at Footnote 13 only while it has focus. A count against a cap sits under the field, the studio's `CharacterCount` (quiet until 75% of the cap; over the cap it reads, in the Inspector's words, "27 characters too many of 100."). A screen that shows the count keeps its line even while it is quiet, so nothing jumps. Material 3 Text fields; GOV.UK's character count.

**A choice** is a row: the label leading, the answer trailing at 17 secondary, a chevron, when both fit one line; otherwise the answer is the row's second line (64: "What this copy must do" over "Acquire new customers", mock 71a); a tap pushes the answers as an option list with a checkmark on the chosen one and each answer's help as its second line. **A yes or no** is a switch (51×31) in its row. **A whole number that moves by one** is a stepper beside its value. HIG Toggles, Steppers, Lists and tables.

**Words.** The desk's words everywhere. The new words are listed in Part 11, each with its source. No Arabic word is the studio's own: the chrome stays English (D11; ADR 0243 §2 and ADR 0247 point 11), and every Arabic word on a mock is the owner's («النص», «المقدمة», «الخاتمة») or the tutorial's own Arabic.

---

## Part 1. The map

### 1.1 Who picks up the phone, to do what

Ranked by how often, from C §1.1 (the ranking is the passes' reading of the studio's jobs against what each precedent's phone app is built for; the studio collects no usage data):

1. Read back a piece under way, fix a line, write a passage (daily while a project is live).
2. Review with the team: open an invitation or a comment email, read, comment, reply (daily in a round).
3. Rehearse and record from the prompter (each recording; video and Short).
4. Catch material: a link, a photo, a passage (several times a week).
5. Title and package the video: try a title and see it as a viewer's phone shows it (B §1.1, rank 1 for a video writer away from the page).
6. Hand off: send the folder, or one file (once per project).
7. Start a project from an idea (now and then).
8. Settings, account, help, the Trash (rarely).

Rarely on a phone: long structural work across many documents. Everything stays reachable (principle 17); the screens are laid out for jobs 1 to 7.

### 1.2 Five rules the whole map follows

1. **Nothing stands between the writer and the work.** No banner, pill, readout or bar a precedent does not have on that screen (principles 11, 12). Notes, Pages and Docs show a document under one top bar.
2. **The phone opens where the writer left off.** The stack is in the address, so a reload, a return to the tab and the Home Screen icon land on the last screen (HIG Launching).
3. **Files go out through the phone's share sheet, and come in through the phone's file picker**, which offers Photos and the camera (ADR 0247 point 6).
4. **An email link lands on its thing**, with the stack built under it so Back walks up (Library, project, document).
5. **An act lives where its object is.** An act on one document is reached from the document's screen; on the whole project, from the project's screen; on the studio, from the Library (HIG Settings: "task-specific options belong in the screens they affect"; the desk's own scopes `NEEDS_DOCUMENT`, `NEEDS_PROJECT`).

### 1.3 The places

| # | Place | For | Reached from | Precedent |
|---|---|---|---|---|
| S1 | **Library** | open, start or find a project | the app's start; Back from a project | Notes' list; Docs' home |
| S2 | **Trash** | bring a project back; delete it for good | the Library's last row | Notes' Recently Deleted |
| S3 | **Project** | the project's home: its documents, its instruments, its hand-off | a Library row | Notes' folder list; Scrivener's binder; iOS Settings' grouped list |
| S4 | **Document** | read and write | a document row; an email link | Pages, Notes, Docs |
| S5 | **An instrument** | work one instrument: Packaging, Deliverables and each deliverable, Shorts to cut, Cuts, Brief, Materials, Names and terms, Keywords, Hand off, Version history, a Campaign's Sequence | a row of S3; Hand off in S3's bar; Version history in S4's More | Part 7 |
| S6 | **A record** | read or edit one item, with Previous and Next | a row of S5 | Numbers' form on iPhone |
| F1 | **Teleprompter** (full screen) | rehearse and record | S4's More | Pages' Presenter Mode; teleprompter apps |
| F2 | **Preview** (full screen) | see the piece as its reader will | S4's More; Packaging | Pages' reading view |
| F3 | **Side by side** (pushed, a Campaign) | choose which alternative goes in the hand-off, reading them part by part | S4's More | a list that opens a record |

Over the places:
- **Sheets for a task** (HIG Modality, "a scoped task that's closely related to their current context"). *Panel sheets*, nonmodal, medium height first, with a grabber: the Outline, Comments, Properties, Review writing, Word count, a material beside the writing, the Format and Insert sheets (in the keyboard's place). *Windows*, modal, full height: New project, Preferences, Studio help, Sign in, the account, Share, the command palette, Import older writing, About.
- **Menus**: each screen's More, a row's menu, a create button's menu, the section's menu. A menu opens below its button when its rows fit, and as a sheet from the bottom when they do not (ADR 0247 point 2).
- **The phone's own surfaces**: the share sheet, the file picker, the photo picker, the date picker.
- **The notice** at the bottom and **the alert** in the middle (3.11, Part 9).

### 1.4 How the writer moves

- **A stack with Back.** A row pushes its screen; Back returns to the list with the row still marked. Every push is one browser history entry, so Safari's Back and Android's back gesture each go back one screen. No studio gesture starts at a screen's edge.
- **Opening a project shows the project's screen** (S3), with the document last open marked at the top. This replaces ADR 0247 point 1 ("shows the document last open"): four of the phone's jobs start at the project (review, rehearse, catch, hand off), every container app opens onto its list (Notes, Ulysses, Scrivener, Files), and principle 1: the project's screen is where the instruments are. Job 1 loses nothing: the phone reopens where the writer left off (rule 2).
- **A document opens in Reading** (the keyboard down) at the place last left. A tap on a word places the caret and raises the keyboard (Writing). A document shared with the writer as Commenting or View only opens in **Reading View**, where taps open marks instead of placing a caret (Pages: "When you send a Pages document to someone else or someone sends a document to you, it opens … in reading view").
- **No tab bar, no drawer.** One hierarchy (Library, project, document). HIG Tab bars: "Use a tab bar to support navigation, not to provide actions."

```
 S1 Library ─────────────────────────────────────────────────────────────────┐
   bar: Library · [account] · ⋯          ⋯ ▸ Sign in · Preferences · Studio help ·
   search                                    Open the tutorial project · Command palette · About
   rows: projects, newest first; the Trash row last ─▶ S2 Trash
   (+) ─▶ New project (window) · Add a Project Copy (.ktb)… · Import older writing…
   a row: tap ─▶ S3 · ⋯ or hold ▸ its menu · swipe ▸ Move to trash
 S3 Project ───────────────────────────────────────────────────────────────────┤
   bar: ‹ · [project] · ⋯ · Hand off ─▶ S5 Hand off
   DOCUMENTS: rows ─▶ S4
   [THE OPEN DOCUMENT]: Packaging · Deliverables · Shorts to cut · Cuts ─▶ S5 ─▶ S6
   (gap): Brief · Materials · Names and terms · Keywords (per type) ─▶ S5 ─▶ S6
   (+) Add ─▶ Add a Short · Add document from "[open document]" ▸ · Add a material ▸
   ⋯ ▸ Share… · Rename… · Language ▸ · Download a copy (.ktb)… · Show deleted documents · Studio help · Move to trash
 S4 Document ──────────────────────────────────────────────────────────────────┘
   Reading bar: ‹ · [document] · [comments n] · Outline · ⋯
   Writing bar: ‹ · [document] · ⋯ · Done        + the bar on the keyboard: Aa B I | Comment | + | Undo Redo
   Reading View bar: ‹ · [document] · [comments n] · Outline · ⋯ · Edit
   sheets: Outline · Comments · Properties (Inspector · Craft) · Review writing (Findings · Rhythm)
           · Word count · a material beside · Format (Aa) · Insert (+) · the section's menu (⋯ on the heading)
   ⋯ ▸ Teleprompter (F1) · Preview (F2) · Side by side (F3) · Find and replace · Comments · Review writing
        · Word count · Properties · Reading View · View options ▸ · Rename… · Version history (S5)
        · Export ▸ · Command palette · Studio help · Delete
 Email links ─▶ S3 or S4 with the stack under them.   Files out ─▶ the share sheet.
```

### 1.5 Where each kind of control lives (the same on every screen)

| What | Where | Size | Precedent |
|---|---|---|---|
| Back | the top bar's leading corner, the chevron alone; named "Back to [previous title]" | 48×48 | HIG Toolbars: "Use the standard Back and Close buttons" |
| The screen's title | after Back, leading-aligned, one line, cut with an ellipsis in its own direction; a second line at 13 only while there is a state to say | 17 semibold (13 under it) | Material top app bar; Docs for Android puts "View only" under the title |
| One standing icon | the trailing side, before More: the Library's account, the document's Outline, a material's "Sources and passages". The document's comment count is added only while it has open threads | 48×48 | HIG Toolbars; Ulysses shows its annotations icon beside the dashboard icon only "once your sheet contains … an annotation" |
| More (⋯) | the trailing side, after the icons | 48×48 | HIG Toolbars: "Add a More menu to contain additional actions" |
| The screen's one primary act | **last**, after More, as text in the accent: "Done", "Hand off", "Edit", "Make the folder", "Choose", "Restore" | text 17 semibold, 48 tall | HIG Toolbars: "Only specify one primary action, and put it on the trailing side of the toolbar"; Notes' Done |
| Making something new in a list | one create button at the bottom trailing corner | 56 round, 16 from the edges | Docs: "In the bottom corner, tap New"; Material FAB |
| Searching a list | a search field at the top of the list, scrolling with it | a 36 field in a 52 band | HIG Search fields |
| A row's acts | ⋯ at the row's end and touch and hold; a swipe for its one act | — | Drive; Notes |
| A record's Previous and Next | a docked toolbar at the screen's foot; it stands down while the keyboard is up | 56 | Numbers' form ("Previous record", "Next record"); Material 3 Toolbars |
| Editing the text | the bar on the keyboard (6.4) | 45 | Notes, Pages, iA Writer, Ulysses |
| A panel beside the writing | a sheet, medium height first, with a grabber | — | HIG Sheets; `a-sheet-and-its-heights.md` |
| A studio window | a full-height sheet; a category row pushes its page inside it | — | iOS Settings; `a-window-on-a-phone.md` |
| What just happened | one notice at the bottom, one line, at most one action, gone after 10 seconds | 48 | Material snackbar |
| A failure that loses work | an alert at the moment, with the way out | — | HIG Alerts |

### 1.6 Every More, by rule 5

A More holds only the commands whose object is on its screen. A command that can never run there (on a phone, in this type) is left out; one that cannot run now is dimmed, its reason as the row's second line (a 64px row), unless its label already says why ("Already a Short document"). Desk shortcuts are never printed; where a desk sentence names one, the phone drops it ("Restore this version? Your current draft stays one Undo away."). **Every More ends with "Studio help", opened on that screen's topic** (Part 2, decision 8). A More of up to eight rows opens below its button as a pull-down menu (250px wide, 48px rows, 17px, groups parted by an 8px band); a longer one opens as a sheet from the bottom, as tall as its rows up to the large height, its close glyph named "Close menu".

- **Library:** "Sign in…" (signed out only) · "Preferences…" | "Open the tutorial project" · "Command palette" | "About Katib Studio" · "Studio help".
- **Project:** "Share…" · "Rename…" · "Language" ▸ (File ▸ Language's rows: Automatic, Arabic, Arabic (Egyptian), Arabic (Levantine), Arabic (Gulf), Arabic (Moroccan / Maghrebi), English, Arabic and English; the one in force ticked, and its name trailing the row) | "Download a copy (.ktb)…" · "Show deleted documents" | "Studio help" | "Move to trash" (red, last).
- **Document** (a sheet: it is long): see 6.9.
- **Every S5 and S6 screen:** its own rows (Part 7), then "Studio help".

Left out of every phone More, and where the job is: "Back up now" (no phone browser has a folder; "Download a copy (.ktb)…" in the project's More); "Preferences…" on the document (the Library's More; Text size is in View options); Show navigator, the editor widths, Default layout, Hide panels, Save current layout, Restore saved layout, Close, Back (ADR 0247 point 2; the project's screen is the navigator, the bar has Back).

### 1.7 What scrolls, and Safari's bars

- **Every list screen scrolls the window** (S1, S2, S3, S5, S6). The top bar is `position: sticky`; the create button and a docked toolbar follow the visual viewport's foot. Safari then shrinks its bars as the writer scrolls, and a tap on the status bar goes to the top.
- **The document scrolls the window while the keyboard is down**, so Safari's bars shrink while reading (about 100px on an iPhone 13, device check K8). While the keyboard is up, the frame follows the visual viewport (PH-2's frame), so the bar on the keyboard stands on the keyboard.
- **The top bar of the document hides when the writer drags the page up and comes back on a drag down** (iA Writer: "By default, iA Writer hides the toolbars above and below the Editor and Preview when scrolling"; HIG Toolbars allows it with a reliable way back). Only the writer's drag hides it, never the page's own scroll that keeps the caret in view. List screens keep their bar (Notes, Settings).
- **A Home Screen app** has no browser bars; nothing in the layout changes.

### 1.8 What stays from ADR 0247, and what this design changes

| ADR 0247 | Here | Why |
|---|---|---|
| Point 1: the stack of Library, project, document; no tab bar | kept | every precedent |
| Point 1: opening a project shows the last document | **changed**: the project's screen, the last document marked; the phone reopens where it was left | 1.4 |
| Point 2: each screen's top bar and its own More | kept, with the rules of 1.5 and 1.6 | — |
| Point 3: panels as sheets; windows as full-height sheets | kept; Comments is its own sheet; the Properties sheet holds Inspector and Craft | Part 2, decision 1 |
| Point 4: the Library; "Sign in or the account's initial" in its bar | kept; signed out, "Sign in…" is the first row of the Library's More | HIG: "Delay sign-in for as long as possible" |
| Point 5: the outline from "a position control at the page's foot"; the section's control "revealed by the caret"; the lenses in View options | **the Outline is an icon in the top bar**; the section's ⋯ stays revealed by the caret; Teleprompter, Preview and Side by side are More's first rows, and Skim, Coverage, Shorts and the Keywords filter are the Outline | Part 2, decisions 2, 4, 5 |
| Point 6: Hand off "from the project's title menu" | **"Hand off" is the project bar's primary act** | the desk's project bar holds it at its trailing end; HIG's one primary act |
| Point 7: "The status readout shows the save state" | **no readout on the page**; trouble shows on the bar's second line | Part 9 |
| Point 8: compact is width under 600 | **width under 600 or height under 480** | 0 |
| Point 9: sizes | kept; the top bar is 48px (the 56 of `--w-topbar-height` has no source) | 1.5 |

---

## Part 2. What the three plans disagreed on, and how each is settled

Each line: the decision, then the principle and the source that settle it.

| # | Where they differed | Decision | Settled by |
|---|---|---|---|
| 1 | Comments: a sheet of their own (A) or a segment of the Properties sheet (B, ADR 0247 point 3) | **Their own sheet**, from the top bar's count, More ▸ Comments, and "View comment" on the bar. The Properties sheet keeps Inspector and Craft | Principle 6: Docs on iPhone opens comments from "the number" in the top right, Ulysses from its annotations icon; neither puts them in a properties panel. Principle 13: no tab switch without a purpose |
| 2 | Teleprompter, Preview and Side by side: More's first rows (A) or View options (C, ADR 0247 point 5) | **More's first group, the type's instruments**, each opening its full screen; View options keeps only settings of the page | Principle 2, the instruments come first; principle 6: Pages lists Presenter Mode in its More, not in View Options |
| 3 | The first figure: the format's own length unit (A) or reading time where a pace is stated (C) | **The format's own unit** (`lengthUnit`): run time for a script, seconds for a Short, read time for a newsletter, words for an article, posts for a thread, characters for an ad, lines for the sheets. On the Outline's head line, Word count and the opt-in counter | Principle 4, no false figures: the tutorial shows "Reading ≈ 3 min" beside "576 words · 4 min run" for a script that is spoken; principle 15, fix the class |
| 4 | The Outline: an icon in the top bar (A) or a position control at the page's foot (ADR 0247 point 5, `jumping-through-a-long-document.md`) | **An icon in the top bar** | Principle 11: the owner's ruling against the floating pill; the foot belongs to the bar on the keyboard and the notice. Docs opens its outline from the top (More), Bear from the top |
| 5 | The heading's ⋯: always shown (A) or revealed by the caret (ADR 0247, `a-section-heading-on-a-phone.md`) | **Revealed on the section the caret is in**, at the end of the heading's small line | Principle 6: Word on touch ("tap to place your cursor in the heading to see the triangle") and Notion's mobile ••• both reveal. The section's acts stay reachable without the caret: a long press on its Outline row, and More ▸ Properties |
| 6 | Done and More: Done last (A) or More always last (C) | **The primary act is last, More before it, on every bar**: "⋯ Done", "⋯ Hand off", "⋯ Edit", "⋯ Choose", "⋯ Make the folder" | HIG Toolbars: "put it on the trailing side of the toolbar"; Notes puts Done after its More; principle 15, one rule |
| 7 | Deliverables' count: 9 (C) or 8 (B) | **8**: "Shorts export" joins "Shorts to cut", which the project screen already lists | One fact, one home (ADR 0221 rule 1); principle 15 |
| 8 | "Studio help": in the Library's and document's More (C) or in every More (B) | **Last row of every More**, opened on that screen's topic | Principle 12 sends every standing explanation to Help, so each screen needs its door; Google's apps end every overflow menu with "Help & feedback" |
| 9 | A sheet's close: "Close" as text at the leading end (A, B, C) | **A close glyph (×) at the sheet bar's trailing end**, named with the desk's word ("Close", "Hide properties", "Hide shelf", "Close menu"). A sheet holding a form not yet sent has "Cancel" at the leading end and its act trailing | Principle 6: HIG Sheets, Cancel leading and Done trailing "or a close glyph"; Pages' Format sheet closes from its trailing corner |
| 10 | A bar's title: leading-aligned (C's screens), centred (unsaid for sheets) | **Leading-aligned on every bar, screens and sheets** | Material's top app bar and full-screen dialog; principle 15 |
| 11 | Files out: "Send a copy…" beside the desk's download rows (B) or the desk's rows (C) | **The desk's own rows** ("Export ▸" and its kinds, "Download CSV", "Download a readable page", "Download a copy (.ktb)…"), each ending in the phone's share sheet where the browser can share that file, else a download. No "Send a copy…" row | ADR 0247 point 6; principle 6: Pages on iPhone goes More ▸ Export ▸ a kind ▸ the share sheet. One act, one row |
| 12 | Undo and Redo as rows of the document's More (A) | **Not in More.** They are on the bar on the keyboard, and the notice after an act carries Undo | One place (principle 15); Notes and Pages keep undo on their editing bars; Gmail's Undo is on its notice |
| 13 | "Name this draft…": a row of the document's More (C) or the field at the top of Version history (B) | **The field at the top of Version history only** | One act, one place; Docs keeps "Name current version" under Version history |
| 14 | Review writing and Rhythm as two rows of More (A) | **One row, "Review writing"**, opening the sheet at Findings; Rhythm is the sheet's second segment | One sheet, one door; the desk's Shelf is one dock with two tabs |
| 15 | A capped section's count: on the bar above the keyboard (B's ask of A) | **The last fact on the heading's small line**, in the Inspector's words ("6 characters left of 30.", "6 characters too many of 30.") | Principle 11: no new control, and a capped slot is short, so its heading is in view while it is typed; Google Ads shows the count by its field |
| 16 | A Preview icon in the top bar for ad formats (B) | **Not added.** Preview is in More's first group for every format | Principle 15 (decision 2); the top bar keeps one standing icon |
| 17 | Icons in the document's bar: at most one (C) or Comments and Outline (A) | **One standing icon (Outline), and the comment count only while there are open threads** | Ulysses' rule, quoted in 1.5; Docs' number in the top right |
| 18 | New project: a sheet of types with Language behind its More (C) | **The window being built on the owner's decision**: a full-screen sheet, "Cancel" and "Create" in its bar, the types as a list, "Language" one row that opens its list | Principle 19, the owner's live decision |
| 19 | Group headings in capitals (B) or unsaid (C) | **Footnote 13 in capitals in English, as typed in Arabic** | iOS grouped-list headers; the desk's card-title case; ADR 0243 point 3 |
| 20 | Plain or grouped lists (unsaid in every plan) | **Plain for one kind of thing, grouped for screens of groups and forms, plain inside panel sheets** (Part 0) | HIG Lists and tables' two styles; Notes' folder list; iOS Settings |
| 21 | The keyboard-up room: the plans took Safari's bottom bar as staying (664 − 336 = 328px) | **Drawn with Safari's own row (44) above the keyboard and its bottom bar gone: 417px** | One check (Part 0); device checks K1 and K10 settle it on a phone |
| 22 | Arabic mocks with Arabic chrome words (A's M7 drew «تم» for Done) | **An Arabic project under today's English chrome**; the mirror rules for an Arabic interface stand ready in Part 10 | D11 (CHARTER principle 7); ADR 0243 §2, "The studio writes no Arabic word of its own"; ADR 0247 point 11 |
| 23 | Craft: the third segment after Comments (B) | **The Properties sheet's second segment** | follows decision 1 |
| 24 | The opt-in counter: fixed at the page's foot (C) or near the bottom, draggable to a corner (A) | **Near the bottom, draggable to a corner** | Pages' own words: "you can drag it to a corner to reposition it" |
| 25 | Materials beside: "Materials beside the script" as a View options row (B) or "Read beside ▸" (A) | **View options ▸ "Read beside" ▸ the materials** (the desk's group); the Materials row menu's "Read beside the script" (the desk's `view.readBesideMaterial` word) | The desk's words; the desk's beside pane has no phone form, the sheet's own More lists the materials |
| 26 | Adding a material from the project's create button (C) and from the Materials screen's own (B) | **Both**: each list's create button makes what that list holds | Drive's New in every folder; not two implementations (one sheet of three ways) |

**What drawing the mocks changed.** Each line was wrong or unsaid until it was drawn; the section named holds the new rule.
1. The section's menu is titled with the section's full title; its rows take the desk's short labels; 13 rows make it a menu sheet at the large height, the keyboard down (6.7, 3.3).
2. A dimmed row gives its reason as line 2 (64px) only when its label does not already say why (1.6, 3.3).
3. Highlight and Text colour are rows that open six swatches and "No colour"; the Format and Insert sheets' own bar is named (6.6).
4. The Outline opens at the large height; its head line and filter share one 44px row; the format's unit leads the head line (6.10).
5. The document's More is 15 rows with 11 in view; View options drops to its rows' height so the page shows above it (6.9).
6. Comments: rows of about 110px; "All types" in every project; a new comment's sheet has "Cancel" and "Comment" and no title; a thread's page is titled "Comment" (6.11).
7. A finding is a 64px row; the finding bar sits at the page's foot while the keyboard is down (6.13).
8. Rhythm draws one bar per sentence and Curves as a row per section (6.13).
9. Word count is as tall as its rows, its length row named "Length" (6.14); "Open in full" moves into a material's More (6.15).
10. The Teleprompter keeps the desk's settings words, gets its Restart, Previous section, Play, Next section and clock, opens at 24 pt, and reads at 40% of the stage (6.17).
11. Every time takes the desk's "~01:20" form; "≈" is for lengths only (6.18, 7.2, 7.8).
12. Side by side chooses one whole alternative for the hand-off, then reads them part by part (1.3, 6.19).
13. Version history shows each version's date; a version's Back is "Back to Version history"; Restore's alert prints no shortcut (6.20).
14. On its side a phone has 41px under the bar in Safari and 133 from the Home Screen; the bar hides on typing (6.21).
15. Every drawn frame sits in the desk's preview card, 326px wide, because the plate alone is invisible on the phone's page (3.10).
16. Captions show at 15 in rows of 48 or 64 under a one-line heading (7.5).
17. Hand off shows the studio's own default ticks in rows of 48, with no "Ready" on each row (7.12).
18. A checkmark trails in an option list and leads where the row also opens something or many can be ticked (3.4).
19. A long answer goes to a choice row's second line; an option list row with a two-line help is 88 (Part 0, 3.5).
20. A count over its cap reads "27 characters too many of 100." (Part 0).
21. Help's pages read the phone's way on a phone (Part 8).
22. Import older writing offers only existing projects, as the desk does (4.4).
23. The Cuts notice keeps the desk's words, "Section and its attached records moved to Cuts." (Part 9).
24. Sign in's "Continue" is a button in the body, not a bar act (3.2).
25. The Description shows both running counts always and "Done" in the bar; "Add" is a pull-down (7.11).
26. Preview from Packaging is pushed, with Back (7.11).
27. The Arabic project's counts agree across its mocks: one Short, one cut, two materials (Part 5).

**Checked and found agreeing** (no decision needed): the stack; one top bar of 48; the bar on the keyboard; the backup banner and the recovery strip gone; the notice's one form; the bar's second line for "View only", "Commenting", "Offline", "Unsaved changes"; a phone on its side is a phone (width under 600 or height under 480); Hand off in the project's bar; the promise line as a row of the Inspector's Document group; the finding bar replacing the bar on the keyboard during a round of findings.

---

## Part 3. The shared parts (build these once; every screen uses them)

### 3.1 The top bar

- 48px plus the top safe area (`env(safe-area-inset-top)`; in Safari the status bar is Safari's own). Background: the screen's own colour (`--w-surface-page` on list screens, `--w-surface-card` on the document). A hairline under it once the screen has scrolled.
- Leading: Back, a 24px chevron in the accent inside 48×48, named "Back to [title]". No Back on the Library.
- Title: leading-aligned, 4px after Back (16px from the edge where there is no Back), 17 semibold, the ink, one line, cut at its end in its own direction (`dir="auto"`). An Arabic title sits in the same leading place, reads right to left inside its own run, and is cut at its own end, the left (mocks 08-ar, 11-ar): a bar title never drifts to the icons' side. A second line, 13 secondary, only while there is a state to say ("View only", "Commenting", "Offline", "Unsaved changes", joined " · "); the two lines share the 48px.
- Trailing, in this order: at most one standing icon, the comment count on the document only while threads are open, More (⋯), then the screen's one primary act as text (17 semibold, the accent, 12px padding, 48 tall). Icons are 24px glyphs in the accent inside 48×48 targets, named on hover and to screen readers.
- Renaming in place: "Rename…" turns the title into a field in the bar with the keyboard up; Return or a tap away keeps it, Escape keeps the old one.
- One bar, never two. Sticky on list screens; on the document it hides on the writer's drag (1.7).

### 3.2 A sheet

Two kinds, one component:

| | Panel sheet | Window |
|---|---|---|
| Used for | Outline, Comments, Properties, Review writing, Word count, a material beside, the section's menu, a menu that is long | New project, Preferences, Studio help, Sign in, Account, Share, Command palette, Import older writing, About |
| Modal | no: the page above stays live (HIG: "Notes on iPhone and iPad uses a nonmodal sheet") | yes: the screen behind is dimmed by `--w-surface-scrim` |
| Heights | medium (half of the visual viewport) first; dragged up, large (the full visual viewport less 12px, so the screen behind shows at the top) | large only |
| Colour | `--w-surface-overlay`, radius 14 at the top corners, `--w-shadow-overlay` | the screen colour (`--w-surface-page`) with cards, radius 14 at the top |
| Grabber | a 36×5 bar, radius 3, `--w-line-control`, 5px from the top; a 44×44 target named "Drag handle": drag it, tap it to cycle heights | none |
| Bar | 48px starting 8px from the top: the title leading-aligned at 16px (17 semibold); trailing, the sheet's one act as text (if any), then the close glyph (× in a 30px circle of `--w-surface-sunken`, inside 48×48) named by the desk's word: "Close", "Hide properties", "Hide shelf", "Close menu" | 48px: the same, no grabber. A form not yet sent: "Cancel" (text, accent) at the leading end, the title after it, the act ("Create", "Send", "Import", "Save") last, dimmed until it can run. A step of a flow (Sign in's "Continue") is a full-width button in the body, not in the bar |
| A page pushed inside | Back replaces the leading end; the page's title takes the title's place; the close glyph stays trailing | the same |
| Closing | the close glyph; swipe down; the system back | the close glyph or Cancel; swipe down (asks first when typed words would be lost, HIG Modality) |
| Rows | plain, on the sheet's colour | grouped cards |
| The keyboard | the sheet rises with the frame so its focused field and its act stay above the keyboard | the same |

One sheet at a time (HIG). The bottom safe area pads the sheet's foot while the keyboard is down.

### 3.3 A menu

- **A pull-down menu**: opens under its button (its trailing edge under the button's), 250px wide, `--w-surface-overlay`, radius 14, `--w-shadow-overlay`; rows 48px, 17px, 16px padding; a checked row shows a checkmark at its trailing end, a submenu row a chevron, and a submenu opens in place with a first row "Back to [menu]"; groups are parted by an 8px band of `--w-surface-sunken`; a destructive row is `--w-status-block` and stands last in its own group; a dimmed row is the faint ink with its reason as a 13px second line (64px; no reason line when the label says why). The screen behind is not dimmed; a tap outside closes it. HIG Pull-down buttons.
- **A menu sheet**: the same rows in a panel sheet from the bottom, as tall as its rows up to large, titled with its object in full ("The word for coffee", "The sound change that got you here"), its close glyph named "Close menu". Its rows do not name the object again: they take the desk's short labels ("Move section up", not "Move "[title]" up"). Used when the rows do not fit under the button (more than eight). The keyboard goes down while a menu sheet is open.
- **A row's menu** (touch and hold, or its ⋯): a pull-down menu beside the row, the row lifted and the rest dimmed (Notes, Drive).

### 3.4 Rows and lists

As Part 0: plain or grouped; 48, 64, 88; line 1 at 17, lines 2 and 3 at 15 secondary; values trailing at 17 secondary; a chevron on a row that opens a screen; a count trailing at 15 secondary before the chevron. A row that is the current one (the document last open, the section in view) is marked with the accent's tint (`--w-accent-nile-tint`) and a 3px accent bar at its leading edge, and read as "current" by a screen reader (HIG: the selected row stays highlighted "to clarify the path"). A tinted act row ("Add another title", "Add a language", "Add take") is text in the accent, no chevron.

**Where a checkmark goes.** In an option list, where a tap only chooses, the checkmark is at the row's trailing end (Settings; New project's types; Side by side's "IN THE HAND-OFF"). Where the row also opens something (a chevron trailing: Packaging's candidates) or many rows can be ticked (Hand off), the checkmark is at the leading end, as iOS's Wi-Fi list and its edit lists do.

**Swipe** a row toward the leading edge for its one act (Move to trash, Restore, Remove, Choose), which shows at the trailing end; a full swipe runs it (Notes). A destructive swipe is red and followed by the notice with Undo. Every swipe act is also in the row's menu (WCAG 2.5.1).

### 3.5 Controls

- **Field**: Part 0. Return moves to the next field (`enterkeyhint="next"`), "done" on the last; a field that holds several lines takes Return as a new line.
- **Option list** (a pushed page): rows of 48; 64 with a one-line help as line 2; 88 when the help takes two lines (mock 71c); a checkmark at the trailing end of the chosen one; a tap chooses and goes back.
- **Switch**: 51×31 in its row, on in the accent; the row's label is its name.
- **Stepper**: two 44×32 halves (− +) beside the value, in the row's trailing end.
- **Segmented control**: 36px tall inside a 48px row, a track of `--w-surface-sunken`, the chosen segment `--w-surface-card`, 15 semibold, at most three segments on a phone. Used only where the desk's one dock holds two views of one object (Properties: Inspector · Craft; Review writing: Findings · Rhythm; Comments in a shared project: All comments · For you).

### 3.6 The create button

56px round, the accent's fill, a 24px "+" in `--w-ink-on-accent`, `--w-shadow-overlay`; 16px from the trailing edge and 16px above the bottom safe area (in Safari, above Safari's bar). Named on hover and to screen readers ("New project", "Add", "Add a material", "Add a term", "Add a word"). Its menu is a panel sheet with its own title. It hides while the keyboard is up. The list under it ends with 88px of room so the button never covers the last row. A notice rises above it.

### 3.7 The search band

52px: a 36px field (radius 10, `--w-surface-card`, a 17px magnifier glyph and the placeholder in the secondary ink, text 17), 16px margins. It scrolls away with the list. Focused, it pins under the top bar, "Cancel" (text, accent) appears at its trailing end, and the keyboard is the search keyboard (`enterkeyhint="search"`). HIG Search fields; Notes.

### 3.8 The docked toolbar (a record's Previous and Next; a selection's acts on a source)

56px at the screen's foot above the bottom safe area, `--w-surface-page` with a hairline on top; two text buttons (17, the accent) at its two ends, 16px in; a dimmed button at the first or last record. It stands down while the keyboard is up and comes back when it goes. Numbers' form; Material 3 Toolbars.

### 3.9 The bar on the keyboard

Part 6.4.

### 3.10 A drawn frame (a preview inside a screen)

The desk's own frame component inside the desk's own preview card (`.pk-preview`): the card at the column's width (358px at 390, 16px from the screen's edges, `--w-surface-card`, radius 10), the frame inside it with the card's 16px padding, so the frame is 326px wide. The card is what makes the frame's dark plate and grey bars visible: on the phone's page colour they are about 1.03:1. Each frame is drawn at that width as the desk draws it (the desk's frames sit in a 22rem column; none has a wider "real width"); a thumbnail's words scale with their picture, as an image does. It scrolls with the screen; it never floats. A tap on it opens the full Preview.

### 3.11 The notice and the alert

- **The notice** (Material snackbar): 48px (64 with two lines, 76 where they are Arabic, ADR 0243 point 3), 16px from the sides, radius 10, `--w-surface-overlay` with a hairline edge, text 15 in the ink leading, at most one action (15 semibold, the accent) trailing. Gone after 10 seconds; an error stays until dismissed and carries "Try again" where running it again can work. Where: 8px above the bar on the keyboard when the keyboard is up; 16px above the bottom safe area or Safari's bar when it is down; above the create button on a list screen; never over a top bar. One at a time.
- **The alert** (HIG Alerts): centred, 270px wide, `--w-surface-overlay`, radius 14; the title 17 semibold, the message 13, both centred; buttons 44px, parted by hairlines, side by side when two short ones fit, stacked otherwise; the destructive one in red; the screen behind dimmed.
- Which notices exist and which go: Part 9.

---

## Part 4. The Library, the Trash, New project

### 4.1 The Library (S1): mocks 01 (EN, AR), 02 (first run), 03 (search), 04 (its More), 05 (a row's menu)

**Jobs, ranked.** Open the project I am working on; open one shared with me; start a new one; find a project or a passage; tidy (rename, duplicate, trash); settings, help, account; bring work in.

**Precedent.** Notes' list on iPhone and Docs' home on Android: search at the top, one full-width list newest first, the create button at the bottom trailing corner, a row's acts on ⋯ and touch and hold, a swipe to delete, the deleted items last (C §2.2).

**Layout, top to bottom (iPhone 13 in Safari, signed out):**

| Band | Height | What |
|---|---|---|
| Top bar | 48 | "Library" (17 semibold) at 16px; trailing: the account button when signed in (the account's initial in a 32px circle of the accent's tint, inside 48×48; it opens the account menu: the name and address, "Manage account", "Sign out"), then More. Signed out, no account button |
| Search band | 52 | "Search all your writing…" (3.7). Shown once the Library holds writing |
| List header | 40 | signed in and the shared list loaded only: "PROJECTS 3" leading (Footnote 13 caps), and "Shared with me" trailing as a toggle (15, pressed or not). A writer who is not signed in has no header |
| Project rows | 64 each | line 1 the title (17, one line, its own direction); line 2 "YouTube video · 3 documents · just now" (the desk row's facts, 15 secondary). Trailing: a people glyph on a shared project, then ⋯ (48×48). The row opens the project |
| The Trash row | 48 | a trash glyph, "Trash", the count ("1 item"), a chevron. Hidden on the very first run |
| Room | 88 | so the create button never covers the Trash row |
| Create button | 56 | "New project" (3.6). Its menu (a panel sheet titled "New", Drive's New menu): "New project…" (opens the New project window, 4.3) | "Add a Project Copy (.ktb)…" (the file picker) · "Import older writing (.txt, .md, .docx)…" (4.4). ADR 0247 point 4 puts the two imports in this menu |

**What it shows.** 8 project rows under the bar and the search band in Safari (664px); 9 in a Home Screen app. Today: 6 (rows of 69px, a 56px bar, a 64px search band).

**A row's acts.** Tap: the project (S3). ⋯ or touch and hold: the row's menu (3.3). Own project: "Rename…", "Duplicate", "Download a copy (.ktb)…" | "Move to trash". Shared project: "Copy link", "Share", "Duplicate", "Rename" | "Move to trash" (owner) or "Leave". Swipe toward the leading edge on an own project: "Move to trash", with the notice "Moved "[title]" to Trash" and Undo. A shared project takes no swipe. "Rename…" edits the title in the row, in place, with the keyboard up.

**The Library's More** (a pull-down, 1.6): "Sign in…" (signed out) · "Preferences…" | "Open the tutorial project" · "Command palette" | "About Katib Studio" · "Studio help".

**Search (mock 03).** Tapping the field pins it under the bar, shows "Cancel", raises the search keyboard, and hides the create button. Results replace the list: a row per match, as the desk lists them (one per section that matches), 64px: line 1 the document's title, line 2 its project and the matching words, the matched words in the ink semibold. Line 2 keeps the chrome's order (the project, then the words), each part an isolate in its own direction, so an Arabic project name and an Arabic passage never swap places or lose the match to the cut. With the keyboard up (417px): bar 48, search 52, then **4 result rows** of 64 and part of a fifth. A tap opens the document with the stack under it.

**First run (mock 02).** No search, no header, no Trash row. Centred in the space under the bar: "No projects yet." (17, secondary) and, 16px under it, "Open the tutorial project" as a plain button (48 tall, its own width, the accent's text, a `--w-line-control` edge). The create button is the one "New project". No box, no brand block. In a Home Screen app on an iPhone whose Library is empty, the line is A30's, in the owner's words, and gone once there is a project (open question 2).

**Arabic (mock 01-ar).** Today's chrome is English: the bar, the header, "Trash" and the facts line stay left to right; each title reads in its own direction inside its row (`dir="auto"`), right-aligned in its line when it is Arabic; the ⋯ stays at the right end. A mixed title («قهوة. kahve. koffie. coffee.») is one isolate. Search takes Arabic and shows Arabic matches right to left in line 2.

**Against today.** Rows 69 → 64; rows in view 6 → 8; the Trash row 61 → 48; a trashed row 129 → 64; the backup banner (161px above the bar) gone; "PROJECTS" shown only beside the shared toggle; Sign in moves from the bar to the More (1 tap → 2, HIG "Delay sign-in").

### 4.2 The Trash (S2): mock 07 (EN, AR)

**Jobs.** Bring a project back (first); delete one for good; empty the Trash.

**Precedent.** Notes' Recently Deleted (a pushed list; recover by a swipe); Drive's Trash ("Delete forever" on a row, "Empty trash" in its More).

**Layout.** Top bar: ‹, "Trash", More ("Empty trash", red, which asks in an alert: "Delete forever" / "Cancel"; then "Studio help"). Plain rows of 64: line 1 the name; line 2 "Project · trashed 2 days ago" or "Document · trashed …". A row's menu: "Restore" | "Delete forever" (red), which asks in an alert with the desk's words ("Permanently delete project", "You're about to delete the project "[title]" forever. You won't be able to restore it.", "Cancel", "Permanently delete"). The swipe is "Restore"; nothing deletes on a swipe. While the Trash holds a shared project, the list's footer (Footnote 13): "Shared projects remain in Trash for 30 days, then they're deleted forever." (a rule the writer is bound by, where Drive states its own). Empty: "Nothing in Trash." centred, 17 secondary.

**The keyboard.** Nothing here raises it.

**Against today.** A row 129 → 64; the always-shown "Restore" and "Delete forever" pair under each name goes into the row's menu and the swipe.

### 4.3 New project (a window): mocks 05b (the create button's menu), 06 (EN, AR)

Being built now on the owner's decision; this design places it and does not redesign it.

- A window (3.2): "Cancel" leading, "New project" as the title, "Create" last (dimmed until a type is chosen).
- A grouped card of the project types, 16px under the bar and with no heading over it (the rows say what they are), one row each, 88px (two lines of description): line 1 the type's name ("YouTube video", "Campaign"), line 2 its one-line description from the pack ("A video script, its packaging, and what the edit needs.", "One message, and every asset cut from it, handed over as one deck."); the chosen one ticked.
- A card with one row, "Language", its value trailing (the one in force, "Automatic" before any choice, then the writer's last choice on this device); a tap pushes File ▸ Language's rows as an option list (1.6).
- "Create" makes the project in that language, named after its type, and opens its screen (S3). An Arabic video project is born with «النص» and its parts «المقدمة» … «الخاتمة» (ADR 0243 point 2).
- Arabic: the mock shows Language set to "Arabic"; the rows are the pack's English words under today's chrome.
- The two imports stay in the create button's menu, not in this window (it is being built as the owner decided). What comes in keeps its own language.

### 4.4 Import older writing (a window): mock 82

A window (3.2): "Cancel", "Import older writing", "Import" last (dimmed until files are chosen). A card of three rows: "Project" (a choice row: one of the writer's projects, as the desk offers; with none, the desk's line "Make a project first, then come back."), "Format" (a choice row, the desk's formats), "Files" ("Choose files…" opens the phone's file picker; the chosen names list under it as 48px rows with a swipe to remove). After Import, the results replace the form: "[n] imported; [n] not imported." and a row per file with its outcome. The desk's line "Imported work is marked as having no known source trail." is Help's.

---

## Part 5. A project's own screen (S3): mocks 08 (EN, AR), 09 (its More), 10 (its Add menu), 68 (a Campaign, EN and AR)

**Jobs, ranked.** Open the writing (the document last open, or another); go to the instrument for today's job (hand off, materials, the brief, packaging, deliverables); add a document or a material; share it; the project's own acts (rename, language, a copy out, deleted documents, trash).

**Precedent.** Notes' folder list and iOS Settings' grouped list, with Scrivener's binder for the content: the project's parts as rows in groups, a tap opens each full screen (C §3.2).

**Layout (the tutorial, iPhone 13 in Safari):**

| Band | Height | What |
|---|---|---|
| Top bar | 48 | ‹ "Back to Library"; "Tutorial project"; trailing: More, then **"Hand off"** (the primary act, last). For a type with no hand-off recipe "Hand off" is dimmed and its reason is the first row of More. The bar's second line (13) only while there is a state: "Unsaved changes", "View only", "Commenting", "Offline" |
| DOCUMENTS | 32 + rows | a grouped card, one 48px row per document in the project's order: "The word for coffee", "Where the word 'coffee' comes from", "Newsletter". The document last open is the current row (3.4). A row's menu: "Rename…", the hand-off rows where the type hands off one of several ("Use this one in the hand-off", "Set aside", "Bring back"), "Delete "[title]"" (red) |
| [THE OPEN DOCUMENT'S TITLE] | 32 + rows | its own tools, the rows the type declares under a document (ADR 0002): Packaging · Deliverables (count "8") · Shorts to cut ("1") · Cuts ("1"). They follow the document last open |
| (gap) | 24 | a card with no heading |
| The project's rows | 48 each | the type's root rows other than Documents, in the type's order: Brief · Materials ("1") · Names and terms · Keywords ("2"). A count shows only while there is something to count |
| Room | 88 | |
| Create button | 56 | "Add" (3.6). Its menu (a panel sheet titled "Add"): "Add a Short" (and each format the type lets a writer start: a Campaign's "Message", "Naming sheet", "Strings sheet"…), "Add document from "The word for coffee"" ▸ (the formats that can be made from the open document: Newsletter, Thread, Article…), then a band, then "Add a material" ▸ ("From a file…", "From a web address…", "Paste text") |

**The project's More** (a pull-down, 1.6): "Share…" · "Rename…" · "Language" ▸ | "Download a copy (.ktb)…" · "Show deleted documents" | "Studio help" | "Move to trash" (red).

**What it shows.** 48 + 3×32 + 24 + 11×48 = 696px for the tutorial: every row but the last in Safari's 664, all of it in a Home Screen app. Every instrument is one tap from here.

**Not on this screen, and where it is:** a document's sections (the Outline sheet on the document); Version history (the document's More); the promise line (the Inspector's Document group); the type's name (the Library row's line 2).

**The keyboard.** Only "Rename…" raises it (the title becomes a field in the bar).

**A Campaign (mock 68).** Documents: its Messages, emails, ads and sheets, as the writer added them (the tutorial's Campaign, from the sponsor read: "Word histories", "At no charge", "Where a word came from", "Three months of the full plan"). Under the open document: "Translations" (its only deliverable, a row of its own, not a Deliverables list of one) and "Cuts". The project's rows: Brief · Sequence ("2") · Materials · Names and terms · Keywords.

**Arabic (mock 08-ar).** An Arabic video project: the bar's title «قهوة. kahve. koffie. coffee.»; the document row «النص», its group headed «النص» as typed (no capitals); every English row as today's chrome. Rows keep the English layout; each Arabic title reads right to left in its row. Its counts agree with its other mocks: Shorts to cut "1" (the payoff, mock 11-ar), Cuts "1" (its sponsor section, mock 67-ar), Materials "2" (the English source beside it, mock 29-ar, and the verse, mock 63-ar).

**Against today.** Today the tutorial's screen is the desk's tree: 29 rows nested four levels, sections from the third row, 12 rows in view (the six sections among them). Here: 11 rows, one level, every instrument but the last in view. Taps: Materials, a scroll and 1 → 1; Hand off 2 → 1; a deliverable 1 after a scroll → 2 (the Deliverables list).

---

## Part 6. The document (S4), its sheets and its full screens

### 6.1 Jobs and precedent

**Jobs, ranked** (A Part 1): read the draft back; fix a word; answer the team's comments; write a new passage; jump to a section and see the piece's shape; rehearse (video, Short); see it as the reader will; work a section (mark a Short, add a take, link a source, move it); find a word and change it everywhere.

**Precedent.** Pages and Notes on iPhone: the document fills the screen under one top bar and nothing else; editing acts on a bar above the keyboard; formatting one tap away in a sheet; Presenter Mode, Find, View Options and Reading View in More; the count off until asked. Ulysses for the outline, figures and annotations in one overlay. Docs for comments (a highlight on the page, the thread on request, a count at the top). iA Writer for the bars hiding on scroll.

### 6.2 Three states, one screen: mocks 11 (Reading, EN, AR), 12 (Writing, EN, AR), 30 (Reading View)

| State | When | Top bar (leading → trailing) | At the foot |
|---|---|---|---|
| **Reading** | the page is open, the keyboard down | ‹ · the document's title · [comment count, while threads are open] · Outline · ⋯ | nothing (Safari's bar) |
| **Writing** | the caret is in the page, the keyboard up | ‹ · the document's title · ⋯ · **Done** | the bar on the keyboard, on Safari's row, on the keyboard |
| **Reading View** | More ▸ Reading View, or a shared document opened as Commenting or View only | ‹ · the title · [count] · Outline · ⋯ · **Edit** (only when the writer may edit) | nothing |

- **Back** is "Back to [project]". **The title** is the document's title (it is not a line of the page, the owner's ruling of 2026-09-26); "Rename…" in More turns it into a field in the bar. The second line (13): "View only", "Commenting", "Offline", "Unsaved changes".
- **The comment count**: a speech-bubble glyph and the number of open threads (15 semibold), 48 tall, as wide as it needs; it opens the Comments sheet. Absent when there are none.
- **Outline**: a list glyph, 48×48; it opens the Outline sheet. Filled while a filter is on.
- **Done** ends typing: the keyboard goes, the bar goes, the page stays where it was. In Safari on an iPhone, Safari's own row above the keyboard also has a Done that does the same (mock 12 draws both); the studio's stays, because Android's keyboard has none and Notes puts Done in the same place.
- **Edit** leaves Reading View without placing a caret; the next tap places it.
- Reading opens where the writer left off; a tap on a word places the caret and raises the keyboard (the tap is the gesture iOS needs). A new document opens on its first section's empty line with the keyboard up (the tap on "Add" made it).
- The top bar hides on the writer's drag down the page and comes back on a drag up or a tap on the status bar (1.7). In Focus it also hides as soon as the writer types.
- **While a sheet's own field has the keyboard** (a new comment, 6.11), the Reading bar stays: the page is not being typed in. **During Find** (6.8) the Writing bar stays: its Done lowers the keyboard and the find row stays at the foot.

### 6.3 The page

| Element | Size and type | Notes |
|---|---|---|
| Column | the width less 16px each side (358 at 390); `--w-surface-card` | no page edge: one continuous page (ADR 0014), as Notes |
| Space under the top bar | 16 | |
| A section heading | **two lines, 59px** (Arabic 64): the small line 18 + 4 + the title 28 (Arabic 33) + 9 | below |
| The writing | 17 on 27.2 (Newsreader); Arabic 17 on 28.9 (Noto Naskh Arabic); each paragraph `dir="auto"` | the text-size setting gives 19 and 21 |
| Between paragraphs | one blank line, 27.2 | the desk's page |
| Between sections | 37 above the small line | the desk's |
| "Add section" | a 48px row after the last section, 24 above it: a 24px "+" and "Add section" at 17 in the accent | the desk's end-of-page row; Reminders' "New Reminder" |
| Space after | 48, plus the bottom safe area when the keyboard is down | |

**The section heading** (the owner's "the section titles get stacked in the worst way possible"):
- **The small line**, Footnote 13 on 18, the interface face: the role word in the accent (English capitals, 0.06em; Arabic as typed), " · " and the promise tag ("SETUP", "PAYOFF") in `--w-chart-2`, then " · " and the section's facts as words in the secondary ink: "Short", "1 source", "2 takes", "Held Beat", and for a capped section its count in the Inspector's words ("6 characters left of 30."). No boxes. One line; if it runs past the column it ends in "…" in its own direction (the full list is in Properties). The role word is left out when it is the title's own word («المقدمة» titled «المقدمة»). A section with no role, tag or fact has no small line.
- **The title**, Title 2 22 on 28, Newsreader 600 (Arabic: Noto Naskh Arabic 700 on 33), the full column width, wrapping between words only. A tap on it places the caret like any text.
- **The ⋯** "More actions for "[title]"": a 44×44 target, a 24px glyph in the secondary ink, at the small line's trailing end, **shown only on the section the caret is in** (Word on touch, Notion's mobile •••). It costs no line: the small line is there anyway. A section with no small line shows the ⋯ at the end of its title's first line, and that line's width always leaves the 44px, so nothing moves when it appears.

**Marks on the page.** A comment is its wash and 2px edge (`.pc-comment`), nothing in a margin. The studio's marks (source links, screen-note anchors, shot passages, kept as-is, pronunciation, breath marks, emphasis) draw inline as on the desk, chosen in View options ▸ Marks, each with its own underline style so colour never carries it alone (WCAG 1.4.1). In Reading View a tap on a mark opens its place (the thread, the source passage, the shot's record); while writing, a tap places the caret, and the mark's place is the first row of the Insert sheet ("View comment", "Open "[material]"").

**Selecting.** The phone's own edit menu stays (Cut, Copy, Paste, Look Up, Share); a web page cannot add to it, so the studio draws none over it. The studio's acts on a selection are on the bar on the keyboard, one row below the words.

### 6.4 The bar on the keyboard: in mock 12

- 45px, `--w-surface-panel`, a hairline on top, the full width; it stands on Safari's row, which stands on the keyboard (a hardware keyboard: on the screen's foot).
- Seven 44×44 targets spread across the column, in three groups: **Aa** "Format", **B** "Bold", **I** "Italic" | **Comment** "Add comment" (it reads "View comment" when the caret is in commented words) | **+** "Insert" | **Undo**, **Redo**. B and I show pressed when the selection carries them.
- Shown whenever the page has the caret or a selection; never with the keyboard down.
- During a round of findings (6.13) the finding bar takes its place.

### 6.5 The room, measured on the mocks (iPhone 13 in Safari)

| State | Room for writing | Lines | Today |
|---|---|---|---|
| Reading, the document's top | 616 under the bar | 14 text lines with the headings and paragraph gaps (mock 11, English and Arabic) | 8 |
| Reading, mid-document | 616; 664 when the bar has slid away | 19 to 21 | 12 |
| Writing, keyboard up | 417 − 48 − 45 = **324** | **11** in the middle of a section; 9 with a heading in view (mock 12, English); 6 under a two-line Arabic heading (mock 12-ar); 13 once the bar slides away | 8 in the page, 3 at the top |
| Writing, the document's top | 324 − 16 − 59 = 249 | 8, the paragraph gap taking one (mock 12b) | 3 |
| If Safari draws no row for the page (K10) | +44 | +1.6 | — |
| Home Screen app, keyboard up | 844 − 47 − 336 − 48 − 45 = 368 | 13; 15 with the bar hidden | — |

Every band left earns its line (A §4.8): the top bar holds Done, Back and More and hides on scroll; the bar on the keyboard is the studio's only home for its acts while typing; a heading is the writer's structure, already two lines.

### 6.6 The Format and Insert sheets: mocks 14 (Format, EN, AR), 15 (Insert)

Both open **in the keyboard's place**: the keyboard goes down and the sheet fills from the bar to the screen's foot (to the top of Safari's bar, which comes back when the keyboard goes: 247px on an iPhone 13 in Safari, 380 in a Home Screen app), with the bar still standing where it stood and its button pressed; the page does not move and the selection stays in view. A tap on the pressed button, or on the keyboard glyph at the sheet's trailing top, brings the keyboard back. (The form is Pages' and Docs' Format sheet; opening it in the keyboard's place is the studio's own mechanism, to keep the writer's lines, principle 7.) Rows are 48 (64 with a reason); the sheet scrolls inside its height. Its own 48px bar holds its name ("Format", "Insert") leading and the keyboard glyph "Show keyboard" trailing; no grabber, no close glyph. The cost, stated: in 247px Format shows 4 of its 7 rows and Insert 4 of its 15; the rest are a scroll away, while 9 lines of the page stay in view above (mocks 14, 15).

**Format (Aa)**, one list, no tabs, the desk toolbar's order and words: a row of four 44px toggles (Bold, Italic, Underline, Strikethrough) · "Emphasis mark" (a switch; formats spoken aloud only) · "Highlight" and "Text colour", each a row with its colour trailing ("No colour", the desk's word) that pushes the six swatches and "No colour" as a checked list · the direction pair ("Right-to-left text direction", "Left-to-right text direction") · "Clear text formatting" · "Arabic" ▸ (Remove diacritics, Remove tatweel, Restore ordinary letters, Use Arabic punctuation, Arabic-Indic digits, Western digits).

**Insert (+)**, the desk's Insert and Edit menus' groups and words; a row the type never has is left out, a row that cannot run now is dimmed with its reason:
- Where the caret is (only when it is in such a mark): "View comment" · "Open "[material]""
- On the selection: "Add comment" · "Link source passage" · "Add to Names and terms" · "Add on-screen text" · "Add quote card" · "Add to shot list" · "Keep as-is (do not translate)" · "Add pronunciation guide" · "Save this line" · "Park a worry"
- At the caret: "Add breath mark" · "Insert a section here" · "Split "[title]" here"
- The section: "Add take to "[title]"" · "Add Held Beat to "[title]""

### 6.7 The section's menu: mock 13 (EN, AR)

Opened by the heading's ⋯, or a long press on its Outline row. For the tutorial's payoff it holds 13 rows, more than eight, so it is a menu sheet at the large height (652px; 11 rows in view, the last two a scroll away), titled with the section's full title. The keyboard goes down while it is open (with the keyboard up the sheet could be at most 405px, about 6 rows). Its rows do not name the section again; they take the desk's own short labels:
1. "Properties" (the Properties sheet at this section)
2. "Add section" · "Join with "[next title]"" (the only row that names a section: the next one) · "Move section up" · "Move section down"
3. "Mark as a Short" (or "Remove Short mark") · "Make this a Short document" · "Mark as setup" · "Mark as the payoff" (per type)
4. "Add take" · "Add Held Beat" (per type)
5. "Studio help"
6. "Remove section" (red, last): it moves the section to Cuts at once; the notice is the desk's, "Section and its attached records moved to Cuts.", with Undo.

A row that cannot run now is dimmed with its reason as line 2 (3.3).

### 6.8 Find and replace: mock 16 (EN, AR)

Pass B's design, taken whole (`find-on-a-phone.md`). More ▸ Find and replace; the keyboard rises with the field focused. The find row docks in the bar's place on the keyboard, 48px: the field "Find in document" with "3 of 12" inside its trailing end (search key), Previous match ∧, Next match ∨, "Find options" ⋯ (Match case; Show replace), and the close glyph. Replace adds a second 48px row above it: "Replace with", "Replace", "Replace all". Matches are washed on the page, the current one in the accent. With the keyboard down the row stays at the foot so the writer steps through matches while reading. Room with the keyboard up: the find row is 3px taller than the bar, so 321px (11 lines); with Replace, 273 (9 to 10 lines, by where a paragraph break falls). The find row's ∧ ∨ sit just above Safari's own ∧ ∨ Done row, which moves between fields, not matches: two pairs of arrows. Device check K10 settles whether Safari's row is there for the page at all; if it is, the find row's arrows stay (they are the only way to step through matches) and the pair is the cost.

### 6.9 The document's More, and View options: mocks 17, 18

A menu sheet (it is long), titled with the document's title. Its groups:
0. "Ask to edit" (a viewer or commenter only; the answer is the notice "Your request to edit was sent.")
1. The type's instruments, per type as data: "Teleprompter" (formats read off a prompter) · "Preview" (formats that declare a frame) · "Side by side" (a Campaign)
2. "Find and replace" · "Comments" (its count trailing) · "Review writing" · "Word count"
3. "Properties" · "Reading View" (or "Edit" while in it) · "View options" ▸
4. "Rename…" · the hand-off rows where the type hands off one of several ("Use this one in the hand-off", "Set aside", "Bring back") · "Version history" · "Export" ▸ (the format's kinds; each ends in the share sheet)
5. "Command palette" · "Studio help"
6. "Delete "[title]"" (red)

For the tutorial's script that is 15 rows (720px of rows, 760 with the group bands); the sheet opens at the large height with 11 in view and scrolls.

**View options** (a page pushed inside the sheet, as Pages' View Options is; the sheet drops to its rows' height, 352px, so the page it changes shows above it, mock 18): "Focus" (a switch) · "Text size" ▸ (Standard, Large, Largest) · "Marks" ▸ (All, None, Source links, Screen-note anchors, Shot list, Kept as-is) · "Show comments" (a switch; off hides the washes) · "Show Word Count" (a switch) · "Read beside" ▸ (the project's materials; a choice opens it beside the writing, 6.15). Not on a phone: Editor width; Expand and Minimize comments (they size the margin's cards).

### 6.10 The Outline: mock 19 (EN, AR)

Replaces the desk's navigator section rows, Skim, Coverage, the Shorts lens and the Keywords filter with one list and one filter (Ulysses' dashboard; Pages' table of contents).
- A panel sheet that **opens at the large height** (mock 19): at half height it shows 2 of 6 sections, which fails the Outline's job of showing the piece's shape; a tap on a row closes it anyway. Dragged down it keeps the medium height (mock 19b). Bar: "Outline"; trailing "Edit", then the close glyph.
- **The head line and the filter share one 44px row** under the bar. The head line leading, Subheadline 15: the length in the format's own unit in the ink first, then the second figure and the target in the secondary ink. Video script: "4 min run · 576 words · target 5 min"; Short: "≈ 45 s · 112 words · limit 60 s"; Newsletter: "≈ 6 min read · 1,240 words"; an article or page: "1,240 words · ≈ 6 min read"; a thread: "7 posts"; an ad: its slot counts; the naming, line and strings sheets: "24 lines". A tap on it opens Word count.
- **The filter** trailing in the same row, a pop-up button in the accent, 15: "All sections" · "Marked as a Short" · "Linked to a source" · "No source linked" · each keyword. A choice filters this list and the page, and the head line reads "1 of 6 sections".
- **Rows**, plain, 88px, or 64 for a section with no small line, top-aligned (Material 3 Lists): line 1 the small line as on the page; line 2 the title, 17 semibold, up to two lines; line 3 the opening words, 15 secondary, one line, and at its trailing end the section's length in the format's unit ("0:24"). The section in view is the current row (3.4).
- A tap closes the sheet and puts that heading at the top of the page. "Edit" shows a reorder handle at each row's trailing end; a drag moves a section and the page follows; "Done" ends it. A long press opens the section's menu (6.7), whose Move up and Move down are the single-tap way to reorder (WCAG 2.5.7).
- With the keyboard up the Outline is not in the bar; Done first.
- Arabic: the rows of an Arabic document read right to left; the current bar sits at the row's right edge; the length at line 3's left end.

### 6.11 Comments: mocks 20 (the list), 21 (a thread, EN, AR), 22 (a new comment)

The owner's ruling "Highlight only": a comment on the page is its wash.
- **All of them**: the top bar's count, or More ▸ Comments. A panel sheet, "Comments". Under the bar, "All types" as a pop-up (All types, Resolved) in every project; in a shared project the segmented control "All comments · For you" joins it. Plain rows of about 110px: line 1 the author and the time (13 secondary; a writer's own project shows no author), line 2 the comment (17, two lines), line 3 the commented words in quotes (15 secondary). The list is newest first, as the desk's is; Previous and Next on a thread walk the threads in page order. A tap picks the thread: the page above scrolls its words into view, washed stronger, and the sheet shows the thread.
- **A thread**: a page pushed inside the sheet, titled "Comment", at medium height with the words in view above it. The card: the author and time, the text (17), each reply, then a "Reply" field at its foot; "Resolve" (or "Re-open") at the bar's trailing end before the close glyph; the thread's ⋯ holds "Edit", "Delete", "Link to comment". "Previous" and "Next" in a docked toolbar at the sheet's foot walk the threads in page order (Word's Review ▸ Previous and Next). With the keyboard up the sheet takes the large height and the field and its "Reply" button stay above the keyboard.
- **A new comment**: select words (or put the caret in a word), tap Comment on the bar. A sheet stands on the keyboard, its field focused: "Cancel" leading and "Comment" last (Docs' word for posting, dimmed while empty), no title. The field grows a line at a time; the commented words stay washed above it (128px of sheet, 7 lines of the page in view, mock 22).
- Nothing floats over the page: no card beside the text, no margin icon.

### 6.12 Properties: mocks 23 (Inspector, EN, AR), 24 (Craft)

Opened from More ▸ Properties or the section menu's "Properties", at the section the caret is in (else the first section on screen). A panel sheet, medium first; the bar holds the segmented control "Inspector · Craft" and the close glyph "Hide properties".

**Inspector**, plain rows with group headings, the section's groups first (B §3.15):
- [THE SECTION'S TITLE]: "Role" (a choice: the format's roles, "No role") · "Awareness" (a choice, only where the format has the ladder) · "Short" (a switch, "Mark as a Short") · "Appears at" (a value, only when marked) · "Words" · "Length" (a capped section only: the Inspector's sentence, its limit's source as the group's footer) · "Runtime" (spoken formats)
- TAKES: "Take" "1 of 2" › (pushes the takes list: "In the section now" with its checkmark, each kept take by its name or time and opening words; a take's menu "Say why", "Remove"; then "Removed" and "Lost their place" groups) · "Add take" (an act row, dimmed while the section is empty)
- KEYWORDS: the desk's chips (each a 48px target) and "+ keyword"; a chip's name pushes "Sections tagged "[keyword]""
- SOURCES: a row per link (the material, its quote, "Source attached · Manuscript attached"); a tap pushes the link: both quotes, "Go to passage", "Go to source", "Reattach manuscript", "Unlink" (red)
- PROMISES: "Mark as setup" (an act row), then the desk's lists ("Open", "Kept elsewhere", "Open elsewhere", "Kept here", "Paid off"), a row each with its one act as its swipe
- HELD BEATS: a row per beat (its seconds, its intention), reordered by drag in edit mode; "Add Held Beat" (pushes "Duration in seconds" with the number keyboard and "Playable intention (optional)", "Cancel" and "Add Held Beat" in its bar)
- NOTES: a Campaign's hand-off note, where its recipe has one
- DOCUMENT, last: "Promise" (read-only, the joined promise, for types with one) · "Format" · "Length" · "Time" · "Words" · "Plays" · "Created" · "Updated" · "Imported" · "Status" (a choice: Draft, Revised, Final) · "Runtime target" and "Pace" (number fields in their rows, decimal keyboard)
- No section: the section's group shows "No section selected." and the Document group stays.
- The Promises sub-lists ("Open", "Kept elsewhere", "Paid off" and the rest) are each named by a 13px secondary line over their rows (mock 23b).

**Craft**: three rows, "Method", "Ideate", "Memory", each pushing its page inside the sheet; on each page the desk's cards stack in one column (method pickers as rows of the name, the summary up to two lines and its credit, about 106px; a method's checklist as rows with checkmarks; the act ruler's "Acts" as a four-segment control; Ideate's cards; Memory's Spark field, Worries with "Park it" and "Let it go" as the swipe, "Lines you kept").

The desk's method notes and standing sentences ("Counted from your words: reading at 240 words a minute…") are Help's.

### 6.13 Review writing: mocks 25 (Findings), 26 (a finding at the page's foot), 27 (Rhythm)

More ▸ Review writing opens the sheet at Findings and runs the checks (the desk's `tools.review`). A panel sheet, medium; the bar: the segmented control "Findings · Rhythm", the close glyph "Hide shelf".
- **Findings**: the first row is the desk's readout ("Not run yet", "Nothing flagged", "12 to look at") with "Run" or "Run again" trailing; then one row per kind with findings, count trailing, "All" first, "Ignored" last; the desk's two conditional notes as the list's footer (they stop a clean list reading as a clean pass, ADR 0004); then "Find sections by role" (pushes Role and Condition as choice rows and the matching sections). A kind pushes its findings: rows of 64: the flagged words in their line, the word in semibold; then the section's title. The check's sentence is the finding bar's line 2, not the row's (it names the section already).
- **A finding at the page's foot** (Docs for Android's spelling bar: "Spelling suggestions will show at the bottom"): a tap on a finding lowers the sheet and shows the finding bar, the words selected on the page above: at the page's foot above Safari's bar while the keyboard is down, in the bar-on-the-keyboard's place while it is up. Line 1 the kind and the words (13 secondary) and the close glyph beside it; line 2 the check's sentence (15); a 48px row of the fix (its label, when there is one), "Ignore", and "More" ("Ignore all"; on a spelling finding "Add to Names and terms"). About 118px; 14 lines of the page stay in view (mock 26). After an act the next finding of that kind comes; the close glyph ends the round and brings the sheet back.
- **Rhythm**: "SENTENCES", a row per section: its title (15), one bar per sentence (up to 28px wide, 4 to 32px tall, the whole row's width), its stats (13, "12 sentences · avg 14 · 4-31 words"). Then each lane the format declares as a group ("SECTIONS", "KEYWORDS", "PROMISES", "SHORTS", "HELD BEATS", "TAKES", "AWARENESS"): a row per card in section order, a tap lowers the sheet and goes to the section; a card's "Setup —" and "Payoff —" prefix is dropped (its third line says it). "EXPOSURE" stays one bar across the width; "CURVES" is a row per section: its title, a bar and its percentage. A lane's empty sentence keeps only its first clause; the lanes' standing captions are Help's.

### 6.14 Word count: mock 28 (EN, AR)

More ▸ Word count, or a tap on the Outline's head line or on the counter. A panel sheet titled by the format ("Video script"), as tall as its rows (360px; 6 lines of the page stay above). Plain rows, label leading and value trailing (Settings' form), 48 each: "Language" · "Saved" (the save state, the one place it is shown when nothing is wrong) · "Length" (the format's unit, "4 min run") · "Words" ("576") · "Reading" ("≈ 3 min", where the format states a reading pace) · "Speaking" ("≈ 4 min") · "Runtime target" ("5 min", spoken formats with a target). With words selected, the rows count the selection and the title reads "Selection" (Pages: "the count updates to reflect only the selected text").

**The counter** (View options ▸ Show Word Count, off by default, remembered per writer): the lead figure (the format's unit) as a 13px counter in a 32px pill (`--w-surface-overlay`), inside a 44px target, near the bottom of the page, which the writer drags to any corner (Pages: "you can drag it to a corner to reposition it"). A tap opens Word count. Hidden while the keyboard is up.

### 6.15 A material beside the writing: mock 29 (EN, AR)

View options ▸ Read beside ▸ a material, a passage link on the page, or the Materials row menu's "Read beside the script". A panel sheet at medium height over the page's lower half; the page above stays live with its caret. The bar: the material's title, More, the close glyph. More holds "Open in full" first (it pushes the material's page), then the project's materials with a checkmark on the one shown. With a third control in the bar the title would keep only "How the Word "…". The source's text at 17 in the reading face. Selecting words in it brings the docked toolbar at the sheet's foot: "Keyword" and "Insert into the writing" (it puts the passage at the caret above, cited). While the keyboard is up the sheet drops to its lowest height, its bar alone (ADR 0247 point 6).

### 6.16 Reading View: mock 30

As Reading, with "Edit" last in the bar (only where the writer may edit). A tap on a comment's wash opens its thread; a tap on a mark opens its place; a tap on text does nothing; the keyboard never rises. A viewer's or commenter's second line says "View only" or "Commenting"; "Ask to edit" is More's first row for them.

### 6.17 The Teleprompter (F1): mocks 31 (paused, EN, AR), 32 (its settings)

The record `the-prompter-on-a-phone-and-a-tablet.md` (18 elements, 6 steps) stands; this is its phone layout.
- More ▸ Teleprompter (Video script, Short). The whole screen, the prompter's own dark theme (`--w-tp-dark-*`), the script only, one sentence to a line, 16px margins, starting at the section that was on screen. The screen stays awake while it is open. On a phone it opens at 24 pt, the desk's smallest size (3 to 4 words a line; at the desk's 48 pt the column held one word a line); K-P1 checks it at a metre.
- **Paused** (mock 31): a 48px bar at the top: the settings gear "Teleprompter settings" leading, the section's title (17) with "Section 3 of 6" under it (13), "Done" last. The reading line sits at 40% of the stage (the desk's reading position). At the foot: "~01:20 elapsed · ~02:50 left" (13) over a 56px row: "Restart" at the leading end, then "Previous section", "Play", "Next section" in the middle.
- **Playing**: no bar. A tap pauses; a drag moves the text and pauses.
- **Settings** (mock 32): a panel sheet at medium height with the text still visible above, the desk's rows in the desk's order and words: "Size" (− 24 pt +) · "Cue line" · "Focus current line" · "Countdown before play" · "Mirror" · "Speed" (1×) · "Line spacing" · "Reading theme" · "Text alignment" · "Diacritics". "Column width" is left out on a phone (it only makes the column wider). Footer: the desk's readout, "576 words · 150 wpm".
- **In a Safari tab** Safari keeps its bottom bar: the stage is 506px, not the Home Screen app's 639 (a page cannot hide Safari's bars).
- Arabic: lines run right to left; the controls stay as today's chrome.

### 6.18 Preview (F2): mock 33 (EN, AR)

More ▸ Preview. A full screen: a 48px bar, the frame's name as the title ("Video", "Email", or an ad frame's own name as the desk shows it, "Google search result", "Facebook feed"), "Done" last (in a Safari tab Safari's bottom bar stays under it). Under it the frame the format declares, at the phone's width: a video (a 16:9 player at the full width with the captions over it; under it the bar: "Play", the scrubber with a gap at each section's start, "~01:20 / ~04:10", "Captions" (CC) and the settings gear, which opens its layers, Frame and Language as a sheet, Size and Full screen left out; then the sections as a list with their start times, a tap moving the playhead; mock 33 fits all of it in Safari's 664px); a page (the piece as a reader's phone shows it); a search result (as the engine draws it on a phone: the first three headlines, as the desk draws them (ADR 0233 §5)); a feed post. The desk's standing "Every time here is an estimate (~)…" goes: the desk's "~" on each time says it ("~01:20"; "≈" stays for lengths, "≈ 1 min"). The same "~01:20" form is used for every position on a phone: a shot's times (7.2), where a Short appears (7.8).

### 6.19 Side by side (F3, a Campaign): mock 72

More ▸ Side by side (mock 72). The desk chooses one whole alternative for the hand-off, never a part, so the screen does too. First the group "IN THE HAND-OFF": a row per alternative, a checkmark trailing on the chosen one; a tap chooses (the desk's "Use this one in the hand-off"). Then a group for each part any alternative has written, headed by the part's name ("PROPOSITION", "PILLAR"): a row per alternative (its name at 17, its first two lines at 15 secondary; 64 or 88) with a chevron; a tap opens it (mock 72b): its text at 17 by part, each part named as on the page, then "Why this one" as a full-width field. A checkmark in every part's group would read as one choice per part, and a row that both chooses and opens would mean two things.

### 6.20 Version history (S5) and a version (S6): mocks 34, 35 (EN, AR)

More ▸ Version history (Notion's and Pages' phone shape).
- **The list**: a top bar "Version history" and More ("Studio help"). "Name this draft" as a full-width field (its Return names it, `enterkeyhint="done"`; a writer's own project only). "Only show named versions" (a switch row). Groups "NAMED VERSIONS", "TODAY", "YESTERDAY", dates; a row: line 1 the name, or the time under a day; line 2 the date and the word count, joined " · ", or in a shared project the editors (a dot of their colour and a name each); line 3 the change note. "Show older versions" (an act row) where there are more. Empty: "No saved versions yet."
- **A version**: the page as it was, read-only at 17, additions underlined and removals struck through inline in each author's colour; a 13px header "Sep 26, 6:47 PM · Compared with the page as it is now."; the bar: the version's name or time, More ("Name this version", or "Rename this version" on a named one; "Say what changed"), then "Restore" last, which asks in an alert ("Restore this version?" and "Your current draft stays one Undo away.", the desk's sentence without its "(⌘Z)"; for a shared version, "The page as it is now stays in the history."); a docked toolbar "Older · Newer". Back is "Back to Version history" (the desk's "Return to manuscript" would break the stack: Back here returns to the list).

### 6.21 A phone on its side: mock 86

A window under 480px tall is a phone (Part 0). On its side (844×390, no status bar) with the keyboard up (about 209px with its predictions, unchecked, K-L1), an iPhone 13 has 41px under the top bar in Safari (one line; Safari's page is 750×342 and its row above the keyboard stays) and 133px in a Home Screen app (four lines), so two bars would leave none: **one bar, at the top**, and on its side the bar also hides as soon as the writer types, as in Focus (6.2), which gives Safari three lines. In Writing the top bar holds ‹ · the title · Aa · B · I · Comment · + · Undo · Redo · ⋯ · Done in the width between the rounded corners, and there is no bar on the keyboard (Pages hides its Quick Format bar in landscape; Docs keeps its editing acts at the top). The column keeps the desk's reading width, centred. The bar hides on scroll. Sheets open at the full height, 16px from each side. The Teleprompter and Preview use the whole width.

### 6.22 Arabic

An Arabic project's page reads right to left whole: each paragraph and each title in its own direction, so an English quote in an Arabic document runs left to right in its own paragraph. On an Arabic heading the small line runs right to left (the role word as typed, the facts in today's English chrome words), the ⋯ at its left end. The Arabic heading is 64px (its title line 33). The writing line is 28.9: with the keyboard up, 324 / 28.9 = **11 lines**. The bars keep today's English chrome; the Arabic keyboard is drawn in its own layout.

### 6.23 What this replaces (today, iPhone 13 in WebKit; A Part 23)

A 56px bar, the desk's 41px formatting bar, the Keywords row, the title line (53px), the first heading 99px with its chips, "+" and "×" beside a title squeezed to 61px (one word a line, "Payoff beat" 330px tall), "Reading ≈ 3 min" floating 44px over the writing, a 161px backup banner above the bar after the first save, a comment card floating over the page, each lens drawn inside the page, and a More of 15 rows with three dimmed rows saying the same thing. 8 lines of writing at the top, 3 with the keyboard up at the top.

---

## Part 7. The instruments (S5) and their records (S6)

Every screen here sits in the map: the 48px top bar with Back, its title, More (its rows, then "Studio help") and at most one primary act last; the window scrolls under the sticky bar. **No screen repeats its title under the bar, and none carries a "How this works" line or a standing paragraph**: the screen's More ▸ "Studio help" opens Help on its topic (principle 12). Files go out from the screen's More, in the desk's words, each ending in the share sheet (Part 2, decision 11).

**Five shapes** (B §2.3), each copied from a phone app built for it:
- **L, a list that opens a record** (Numbers' form on iPhone): plain rows of 64 or 88 (the value the writer finds the record by on line 1), grouped where the desk groups; the record (S6) has its own frame where it has one, then full-width fields, and "Previous [noun] · Next [noun]" in a docked toolbar; "Remove" is the record's More's last row, red, with Undo in the notice.
- **F, a frame over its parts** (YouTube Studio's phone edit screen; Google Ads' phone "Edit ad"): the frame drawn in its card at the top (3.10), scrolling with the screen; under it the parts. While a part is typed, the screen keeps the part of the frame the typing changes (a title's lines) in view above the field (the studio's own mechanism, principle 7).
- **G, grouped rows**: iOS's grouped list; fields with labels above.
- **W, a writing screen** (HIG Text views): one text view under the bar at 17; a 44px bar at its foot riding the keyboard, its acts at the leading end and its count at the trailing end.
- **S, a sheet over the page** (6.12 to 6.15).

### 7.1 Deliverables (L): mock 36 (EN, AR)

**Jobs.** Open the one the day needs; see which are written; send one. **Precedent:** Settings' rows with a value; the Hand off rows' own "Ready".

Top bar "Deliverables", More ("Studio help"). Plain rows of 64, the pack's rows in the pack's order: "Shot list" (line 2 "1 shot") · "On-screen text" ("1 entry") · "Quote cards" ("1 entry") · "Captions" ("68 captions · untimed draft") · "Translations" ("العربية") · "Pronunciation" ("1 term") · "Teaser post" ("Ready") · "Editor handoff" ("Ready"). Line 2 is the desk page's own count while there is something to count, else the Hand off's word for the item ("Ready", "Nothing written yet"): never "0 entries". 48 + 8×64 = 560px: all on one screen. **Shorts export has no row**: it is "Shorts to cut" (7.8). A format that fails a row's gate has no row. The keyboard: none. A Campaign has no Deliverables screen: its "Translations" is a row of the project screen.

*Against today:* a tree branch of nine rows and an overview page of nine blurbs (the blurbs are Help's).

### 7.2 The shot list (L) and a shot (S6): mocks 37 (EN, AR), 38 (EN, AR), 39 (typing)

**Jobs.** On set, step through the shots in script order: read the passage, see what goes over it and where it comes from; correct a note; remove a shot; send the list to the editor. Shots are added on the page (Insert ▸ Add to shot list). **Precedent:** Numbers' form; StudioBinder puts following the list on the phone.

**The list.** "Shot list"; More: "Download CSV" · "Download a readable page" | "Studio help". Grouped by section in script order (a group only for a section with shots), its heading the section's title (Footnote 13; "[title] (removed)" for a section that is gone). Rows of 88, top-aligned: line 1 the passage in quotes (17, one line); line 2 the Visual (15); line 3 (15 secondary) "1 · ~02:33 – ~02:40", then the Footage type and Delivery when set, "Detached" at its end for a shot whose words left the script. A row with no Visual is 64. **What fits:** a heading and six shots in 616px (today: one, in a 704px table scrolled sideways). Empty: "Nothing marked yet."

**A shot.** Title "Shot 1"; More: "Remove this shot" (red) | "Studio help".
| Band | Height | What |
|---|---|---|
| The passage | up to five lines at 17, in quotes, its own direction; then 15 secondary "~02:33 – ~02:40 · How the word traveled" | a tap pushes the document at those words (pulsed); Back returns. A detached passage keeps its words and reads under them "These words are no longer in the script." |
| (16) | | |
| A card of two choices | 48 each | "Delivery" "—" › and "Footage type" "—" › (the pack's answers as option lists; Delivery only where the pack declares it) |
| (16) | | |
| Visual, Source, Notes | label 20 + field 48, growing | full-width fields: "Map of the Red Sea and the eastern Mediterranean, Ottoman trade routes marked. Slow push in as each stop is named." wraps to four lines |
| Docked toolbar | 56 | "Previous shot" · "Next shot" |

**The keyboard (mock 39):** the focused field sits above the keyboard with the row above it in view (417 − 48 = 369px); the docked toolbar stands down; Return moves Visual → Source → Notes → done.

**Arabic** (mocks 37-ar, 38-ar): each field and the passage take their text's direction; an Arabic passage reads right to left in its block. The second line under the passage takes the section title's direction, set from the title: in an Arabic project it reads right to left, times first, the title cut at its end.

### 7.3 On-screen text (L, F): mocks 40, 41 (EN, AR)

**The list.** Rows of 88 (64 while the Role is empty): line 1 the Name (or the passage while the Name is empty), line 2 the Role, line 3 the passage in quotes (secondary). More: "Download CSV" | "Studio help". Empty: "Nothing here yet."
**A lower third** (title "Lower third"): the desk's drawn lower third in its card (3.10) (the Name over the Role; "Role" in its empty slot) · the passage row · "Name" and "Role" (fields) · "Hold on screen" (a stepper row, steps of 0.5; until set it shows "5 seconds" in the secondary ink, the pack's default) · the docked toolbar "Previous lower third · Next lower third". More: "Remove" (red) | "Studio help". Typing in Name redraws the frame above; with the keyboard up the frame's two lines and the field stay in view.

### 7.4 Quote cards (L, F): mocks 42, 43

**The list.** Rows of 88 (64 when there is no Source): the quote (or the passage), the Speaker, the Source. More: "Download the text list" | "Studio help".
**A quote card** (title "Quote card", the pack's word): the desk's drawn card in its card (3.10) (the photo slot "Photo of [speaker]", the quote, the speaker, the source) · the passage row · "The quote" (a growing field) · one act row for the state the desk has: "Link source passage" (opens the Materials list to choose the source, then the material in linking mode), or "Pull the source's exact words" with "from [material]" as line 2, or "Open the source" when the source records no quotation · "Speaker", "Source" (its desk sentence under it only while it has focus) · "Hold on screen" · the docked toolbar "Previous quote card · Next quote card". More: "Remove" | "Studio help".

### 7.5 Captions (a read-only list): mock 44 (EN, AR)

Top bar "Captions"; More: "Download the untimed draft" | "Studio help". A choice row "Language" ("Original (the script)" › or "العربية") when a translation exists. The list's header (Footnote 13): "68 captions · untimed draft". A row per caption: its number in a 32px column (15 secondary), then its one or two lines at 15 (the desk's caption text on a phone; at 17, 8 of the tutorial's 106 lines would break a second time) as they will break; 48 or 64. No tap. A last group of value rows: "Characters a line 42", "Longest line 42", "Lines a caption 2", "Reading speed 20 characters a second", "Speaking clock 4:10". The desk's blurb is Help's. Arabic: a translation's captions read right to left in their rows.

### 7.6 Translations: mocks 45, 46 (EN, AR)

**The languages** (iPhone's "Add Language" row at the list's end): a row per language: "العربية", line 2 "Modern Standard (Fusha) · Western" where set, "[n] to re-check" when the source changed; its menu "Remove العربية" (red). Then "Add a language" (an act row) pushing the languages not yet added, with a search field. More: "Studio help".
**A language's page**: a card of "Register" › and "Numerals" › (Arabic only; the desk's choices and digit samples). Then the piece section by section, each headed by its title; under a changed section, a row with "Source changed. Re-check it." and "Mark reviewed" trailing. **Each paragraph pair**: the source paragraph at 15 in the secondary ink, whole, read-only; under it the translation, a full-width growing field at 17 in the target's direction (Arabic right to left). "1 mark" (the desk's stamp) at the source's trailing end where it carries marks; kept-as-is phrases as chips with their ×. The two notes ("Add a note", "Add a note on the العربية") are act rows at the section's foot. More: "Remove العربية" (red) | "Studio help". The keyboard: the caret's line stays above the keyboard with its source paragraph above it; Return is a new line.

### 7.7 Pronunciation (L): mocks 47, 48

**The list.** Rows of 64: the term ("kahve") and "kah-VEH" (the respelling, or the IPA). The create button "Add a term". More: "Download CSV" | "Studio help". Empty: "No terms yet." **A term** (titled with the term): full-width fields "Term", "Say it like", "Transliteration (optional)", "IPA (optional)", "Variant (optional)"; the docked toolbar "Previous term · Next term"; More "Remove kahve" (red) | "Studio help". A new term opens with "Term" focused; an empty new term is not kept on Back.

### 7.8 Shorts to cut (L, F): mocks 49, 50 (EN, AR)

One screen for the desk's "Shorts to cut" and "Shorts export". **The list:** rows of 88: the Short's own title ("Where the word 'coffee' comes from", or the section's title while it has none), its opening line, "1:02 · Appears at ~01:20" (secondary). More: "Download CSV" | "Studio help". Empty: "Nothing marked yet."
**A Short** (titled with the section's title): the desk's Short frame centred in its card: the 173×308 plate with the cover line ("One word, four languages") and the "1:02" badge, then the Short's title (2 lines), the grey bars and its description (3 lines), 176 wide; it shows where the title and description get cut, so all of it stays. 458px, so the fields start below the first screen; a tap opens it full screen at the phone's size · the section's words (15, three lines) as a row that goes to the page · "Opening line", "Title", "Cover line", "Description" (fields; each field's help only while focused) · the docked toolbar "Previous Short · Next Short". More: "Remove mark" | "Studio help". The keyboard: the plate scrolls away; the focused field and the one above it stay.

### 7.9 Teaser post (F): mock 51 (EN, AR)

The desk's frame in its card (3.10: the grey channel row, the caption, the 1:1 picture plate with the Picture words), then "Picture" (a growing field), "Caption" (several lines), "Premiere time" "Sep 15, 2026, 6:00 PM" › (Packaging's form of the same fact) (pushes Packaging's Premiere time, its one home). More: "Studio help". The keyboard: the caption field and the Picture field's last line stay; the frame scrolls away.

### 7.10 Editor handoff (a page to read): mock 52

The desk's page at the phone's reading measure: section titles at Title 3 20, the script at 17, each shot's facts as value lines at 15, "LOWER THIRD: "Yemen, 15th century."", then Names and terms, How to say it, Shorts to cut, Captions. The "READ ONLY" stamp goes. More: "Studio help". The file goes out from Hand off.

### 7.11 Packaging (F): mocks 53 (EN, AR), 54 (a title, typing, EN, AR), 55 (Description), 56 (Chapters), 57 (Preview)

**Jobs.** Try a title and see it as a viewer's phone shows it, then choose one; the same for the thumbnail's words; finish the description; check the chapters; tags; the pinned comment; the premiere time; read the Arabic rendering check and the story spine.

**The screen.**
| Band | Height | What |
|---|---|---|
| Top bar | 48 | "Packaging"; More: "Preview" | "Studio help" |
| The frame | 271 (295 with a two-line title), 16 above | the desk's "Mobile" surface in its card (3.10): the picture 326×183 (the chosen thumbnail text "Older Than English", the duration badge "4:10", and the two "Cropped on mobile" zones, 27.5% each side) and under it the chosen title cut where the phone feed cuts it, then grey bars for the channel and counts. A tap opens Preview |
| TITLE | 32 + rows | a card: each candidate a row, its text at 17 up to two lines, a checkmark leading on the chosen one and a chevron trailing (iOS's Wi-Fi list); over the cap, line 2 in the desk's words ("27 characters too many"). Swipe: "Choose". "Add another title" ends the card. Footer: "About 60 characters usually show — an estimate." |
| THUMBNAIL TEXT | 32 + rows | the same: "Older Than English" ✓, "Same Word, Four Languages", "It's Not Even English", each with "3 words" / "4 words" as line 2; "Add another thumbnail text"; footer "3–5 words is the convention." |
| The other parts | 48 or 64 | a card: "Description" (line 2 its first line) · "Chapters" "6 · Met" · "Tags" (line 2 the first tags) · "Pinned comment" (line 2 its first line) · "Premiere time" "Sep 15, 2026, 6:00 PM" |
| | 24 | |
| Checks | 48 | a card: "Arabic rendering check" "None found" · "Story spine" |

What fits: the frame, the title card, "Add another title" and its footer on the first screen (633 of 664px).

**A title** (S6, titled "Title 2"; last in the bar "Choose", or "Chosen" dimmed on the chosen one): the frame drawing **this** candidate (picture 183 + title block 56, in its card) · the field (48, growing) · under it the count's line (kept while quiet; over the cap "27 characters too many of 100.") and the cap's source, Footnote 13: "YouTube Help: video titles have a limit of 100 characters." · the docked toolbar "Previous title · Next title". With the keyboard up the plate scrolls away and the title block, the field and the count stay in the 369px: the writer sees the cut move as they type. Return is "done". A thumbnail text's screen is the same with the "Thumbnail only" frame (the picture with the words, the badge and the two cover zones drawn; the cover tint see-through so the badge shows under "Duration badge", each zone's label kept inside the picture) and its word count.

**Description** (W, mock 55): the text view at 17; "Done" last in the top bar while the keyboard is up; the bar at its foot: "Add" at its leading end (a pull-down menu: "Add the chapters", "Add the sources", "Add a sponsorship line", each dimmed with its reason when there is nothing to add) and at its trailing end both running numbers, always, as the desk shows them ("353 characters · 353 UTF-8 bytes"). "Add a sponsorship line" opens a window: "Cancel", "Sponsorship line", "Add"; the fields "Who funded or supplied this" and "What they restricted, if anything"; the footer "This script marks a sponsor read: A word from today's sponsor."
**Chapters** (G): a card of the destination's three rules, each a row with "Met" or "Not yet" trailing; then a field per chapter labelled with its start and length in the desk's form ("02:21 · 55s"), the text its name ("The trade route"); footer "The times are estimates." Return moves to the next chapter.
**Tags** (W, count 500), **Pinned comment** (W, no count), **Premiere time** (the phone's date and time picker), **Arabic rendering check** (the list of what was found), **Story spine** (a read-only grouped list).
**Preview** (pushed from Packaging's More: Back, "Preview", no More; mocks 57, 57b): the desk's surfaces one under another, each in its card and headed by its label ("MOBILE", "THUMBNAIL ONLY", "SEARCH", "SUGGESTED", "HOME FEED"), then the description's "Before "Show more"" frame. Each surface is drawn at the column's width as the desk draws it; the thumbnail's words scale with their picture.
**Arabic:** an Arabic title draws right to left in the frame and is cut at its end; the description's byte count is the one an Arabic writer meets first.

*Against today:* a 4,756px column; candidates as 41px inputs 264px wide beside 12×12 radios and 12px labels; the first title at y 283 after three lines of notes; the preview and its five tabs at the column's foot; with the keyboard up the first 30 characters of a title and no drawing of it.

### 7.12 Hand off (G): mock 58 (EN, AR)

**Jobs.** Send the folder or one pack of it; see what is ready; choose what goes in; the delivery language.

| Band | What |
|---|---|
| Top bar | "Hand off"; More: "Studio help"; last: **"Make the folder"** ("Making it…" while it works; dimmed with its reason when nothing is ticked). When the folder is made, the share sheet opens with it; where the browser cannot share a file it downloads and the notice says so. A refusal is an alert with its reasons |
| A card of two choices | "Delivery language" "English" › (only when there is a choice) · "Package for" › (the recipe's presets; choosing one ticks its items; the row shows "—" when the ticks match no preset, as the studio's default does) |
| Which documents | (a job of several only) a card, a row per document, ticked, line 2 "[Format] · about [size]" ("Video script · about 47 KB", "Short · about 8 KB", "Newsletter · about 10 KB") |
| Before you hand off | only a finding that stops the folder, first, headed "Something here would stop the folder being written." |
| One card per folder | headed by the folder's label: "THE SCRIPT" (Script, Script with its sources), "THE PACKAGING" (Packaging text, Teaser post), "WHAT THE EDIT NEEDS" (Hand to my editor, Shot list, On-screen text, Quote cards, Captions (untimed draft), Pronunciation, Shorts to cut), "THE WRITER'S OWN MATERIAL" (Brief, Research, Comments). The studio's default: the 11 items that go out ticked, the writer's own 3 not. Each row 48: a checkmark leading when ticked (a tap toggles), the label at 17; an item with nothing written is dimmed, 64 tall, with line 2 "Nothing written yet", and cannot be ticked. "Ready" on every row would repeat what the tick says (principle 12). 1194px in all for the tutorial |
| Footer | "3 documents · 35 files · about 65 KB" |

"Never in the folder" and the item notes are Help's; the unsaved-edits note cannot arise on a phone. The keyboard: none. The screen scrolls under the bar with "Make the folder" always in view.

### 7.13 Brief (G): mocks 59 (EN, AR), 60 (typing), 71 (a Campaign's choices)

Fields in the profile's order, labels above: "The one idea" ("The English word "coffee" is a reshaped version of the Arabic word qahwa, carried here through Ottoman Turkish and Dutch trade."), "Who it's for", "What they should do", "The angle". Each field's help line under it only while focused; its example as the placeholder. The video's four fields: about 546px (524 in Arabic), the whole brief on one screen. **A Campaign's brief** (mocks 71a to 71c) is 1,152px, about two screens. Its choices are rows (the answer as line 2 when it does not fit beside the label, Part 0): "What this copy must do", "What the reader already knows", "How worn the claims are", each "Not decided yet" until chosen, pushing an option list with each answer's help. **The read-back**: "The brief in your own words" (a field), then "Mark confirmed" (an act row), then "Confirmed on 26 Sep 2026". More: "Fill from a file…" (the file picker; the outcome opens as a window with "Done": "Filled 3 fields: The one idea, Who it's for, The angle." and the passages no field names under their headings) | "Studio help". Gone: "How this works", the runtime pointer, "It pins to the promise strip while you write." The keyboard (mock 60): the focused field and its help line stay above the keyboard; a block field takes Return as a new line.

### 7.14 Materials: mocks 61, 62 (Add), 63 (a material, EN, AR), 64 (Sources and passages)

**The list** (L): rows of 64: the title, line 2 "Used" when a section cites it, then the host, or a file's kind and size ("Used · merriam-webster.com", "PNG image · 240 KB"; line 2 never says the title again); a pasted material shows "Used" alone. The create button "Add a material": its sheet "From a file…" (the picker, with Photos and the camera), "From a web address…", "Paste text"; each new material opens its page with its field focused. A row's menu: "Read beside the script" | "Remove "[name]"" (red); the swipe "Remove" with Undo. More: "Studio help". Empty: "No materials yet".
**A material** (S6): the bar: its title (renamed in place), the icon "Sources and passages" (▤), More: "Rename…" · "Edit" (text that is the writer's own) · "Open "[name]"" · "Download" · "Replace with a new version" · "Read beside the script" | "Studio help" | "Remove "[name]"" (red). Under the bar: the address as a link (web materials, 15, left to right); the text at 17 in the reading face. **Selecting words** shows the docked toolbar: "Keyword" (a sheet with the selection's keywords as chips, a field with suggestions, "Done") and "Insert into the writing". **Linking** (started from the page): a docked bar of 88: "Linking from the script", the script's words in quotes, "Cancel" leading and "Link selection" trailing (dimmed until words are selected; tapped while dimmed, it says why, as every dimmed act does). A link is underlined at both ends, in the writing and in the source (mock 29); a tap on either end goes to the other. "Insert into the writing" from the material's page, with the writing out of sight, puts the words after a selection in it rather than over it.
**Sources and passages** (a panel sheet at the large height, mock 64): "SOURCES" (a field per source, "Add another source"; "Edit" in the sheet's bar to reorder by drag, only with two or more sources) · "[n] KEYWORDS IN THIS SOURCE" (a row per passage; a tap goes to the words) · "[n] LINKED PASSAGES", the desk's singular for one ("1 LINKED PASSAGE"): a row per link with both quotes and the state; a tap on the row is "Go to the script"; its ⋯ holds "Unlink" and, while the source is detached, "Reattach source" (the desk's words in `MaterialReader.tsx`) · "LINKED TO [n] SECTIONS".
**Arabic** (mock 63-ar): a source in Arabic reads right to left in the Naskh face; the address stays left to right. The mock's material is the verse the tutorial quotes, «ودع هريرة».

### 7.15 Names and terms (L): mock 65

Rows of 64: the word and "What it is". The create button "Add a word", which pushes a new record with "Word or name" focused and its bar reading "New word" until the word is typed (then the word). A record: "Word or name", "What it is", then "Rename in every document" (an act row, dimmed until the word changes); after a rename, the desk's result as a group of rows, each opening its document. The docked toolbar "Previous word · Next word". More: "Remove [word]" (red) | "Studio help". Empty: "Nothing here yet."

### 7.16 Keywords (L): mock 66

Rows of 64: "etymology" "2 places in 2 documents"; "trade routes" "2 places in 2 documents". No create button (keywords are put on sections and passages). A record (mock 66b): the field labelled "Keyword"; "Rename in every document" (dimmed until the name changes); while the typed name is already a keyword, "“[name]” is already a keyword here, so the two become one."; then "PLACES": a row per place ("The word for coffee · How the word traveled", "Section"), a tap opens it; the docked toolbar "Previous keyword · Next keyword". More: "Studio help".

### 7.17 Cuts: mock 67 (EN, AR)

The Trash's shape (Notes' Recently Deleted). "Search cuts" at the top once there is a cut. Rows of 88: the section's title ('Where "café" comes from too'), the start of its text, "Cut 2 days ago"; a "REMOVED TAKES" group in the same form ("from "[section]""). The swipe "Restore" and the row's menu "Restore". A tap pushes the cut, whole and read-only at 17, with "Restore" last in the bar; with Back, More and "Restore" the title keeps about 20 characters ('Where "café" comes fr…', mock 67b). Empty: "No cuts yet."

### 7.18 A Campaign's own instruments: mocks 68, 69, 70, 71, 72

- **The Sequence** (L, mock 69): rows of 88 in the project's order: the email's title, "Day 3" (the running day when a gap is set), "Why this one is here" (secondary). A record (mock 70): "Open "[title]"" (a row that pushes the document) · "Days after the one before" (a stepper row; not on the first email) · "Why this one is here" (a field) · the docked toolbar "Previous email · Next email". No send, no date, no time zone (the desk's rule). Empty: "No emails yet."
- **The ad documents** (Google search ad, Microsoft search ad, Meta ad): the page (6.3); each slot a section headed by its role; the count against the slot's cap on its small line (Part 2, decision 15); "Add section" adds a headline; Preview (More) draws the ad card at the phone's width, a tap on a slot going back to its section.
- **Unbuilt remains** (C2 to C7 on the roadmap): each takes a shape above when its unit builds it: the key-to-string table (L), the naming gallery (L with a "Shortlist" group; how a candidate moves into it needs its own precedent), the line bench (L), the page frames (F2).

---

## Part 8. The studio's windows (full-height sheets)

The rule is 3.2's window. One bar, never two (today's Preferences stacks two bars, 124px, before the first setting). Grouped cards; one field per line, the label above; 48px targets; 17px text. No standing sentence that explains: Help keeps each one.

| Window | Mock | Layout |
|---|---|---|
| **Preferences** | 73, 74 | The bar "Preferences" and the close glyph. A card of categories with chevrons: "General", "Editor", "Appearance", "Backups" ("Shortcuts" is left out on a phone: it lists keys; a tablet keeps it). A last card: "Put everything back to the studio's defaults" (red, two lines, a 64 row; asks in an alert). **General** (mock 74): "Speaking" and "Reading", a field in each row with "words a minute" after it, the number pad (the window is then 450 tall, 398px under its bar; the two rows, their heading and the 5-line help fit in 226px), blank for the studio's default. **Editor**: "Text size" (Standard, Large, Largest, a checked list); "How wide the writing runs" and "Right-click in the writing" are left out. **Appearance**: Paper, Ink, Follow the system, a checked list. **Backups**: two fact rows, "Storage used" "[X] MB of about [Y] GB" and "This browser's storage" "Protected" / "Not protected"; no folder control and no sentences |
| **Studio help** | 75, 76 | The bar "Studio help" and the close glyph; a search field "Search help"; the six sections as headings (START HERE, WRITING, THE PIPELINE, DELIVERABLES, KEEPING YOUR WORK, WORKING WITH OTHERS) over cards of their pages; a row pushes its page inside the sheet, with Back. A page reads at 17 in the 16px column, headings at Title 3 20. "Open the tutorial project" stays on "Getting started". Opened from a screen's More, it opens on that screen's topic. **On a phone, Help's pages name the phone's way**: where a page names a desk menu, a key or "this computer" ("File > New project > YouTube video", "Help > Open the tutorial project", "⌘S, or File > Save. There is no autosave."), a phone reads the phone's path and fact ("the + button in the Library, then New project…", "the Library's ⋯ ▸ Open the tutorial project", "A phone saves as it changes."). One page, two readings chosen by the width, as the desk's own help already varies by platform; each phone reading is written in the desk's voice and checked against `ai-writing-signs.md` |
| **Sign in** | 77, 78 | The bar: "Cancel", "Sign in to Katib Studio". Step 1: "Continue with Google" (48, full width, when offered), the "or" line, "Email address" (label and a 48px field, email keyboard, email autofill), "Continue" (48, full width). Step 2: "Check your email" (20), "We've sent an email with your code to [email]" (15), "Edit email address", "Enter the code" (one-time-code autofill, number keyboard), "Continue", "Didn't receive a code?" "Resend". With the keyboard up, step 1 needs 252px of the 353 under the window's bar (417 − 12 − 52); step 2, with the number pad, 329 of 398 |
| **The account** | 79 | From the account menu's "Manage account", grouped rows that push: "Full name" (value trailing; its page has the field and "Save" last), "Email address", "Notifications" ("All comments", "Comments for you", "None", a checked list, each with its desk sentence as line 2), "Export account data" (an act row), "Delete account" (red; its page has the desk's words and the typed phrase) |
| **Share** | 80 | The bar: "Share "[project]"", "Done" last. "Add people by email" (a 48px field, email keyboard); typing an address turns the bar to "Cancel" … "Send" and shows under the field the role (a pop-up: Editor, Commenter, Viewer), "Notify people" (a switch), "Add a note" (96px). "REQUESTS" (only when there are any): a row per request, pushing its page ("Approve", "Decline"). "PEOPLE WITH ACCESS": a row per person (name; line 2 the address or "Invited"), the role as a trailing pop-up whose menu adds "Transfer ownership" and "Remove access" (red); the writer's own row's menu holds "Leave". "GENERAL ACCESS": "Restricted" or "Anyone with the link" as a pop-up row, line 2 who can open it. "Copy link" (an act row) → the notice "Link copied." Signed out, "Share…" opens Sign in first |
| **You need access** | — | a screen (nothing is under it): the title, "Request access", the note field, "Send request" |
| **Command palette** | 81 | A window whose bar is the field ("Type a command…", 36px in the 48px bar) with "Cancel" last; the keyboard comes up with it. Results: 48px rows under their menu path as a 13px heading, **no keys printed**, unavailable commands left out. With the keyboard up, 353px: one heading and six rows (320px). The commands 1.6 leaves out of every phone More stay out here too (Back up now, Show navigator, the layout rows) |
| **Import older writing** | 82 | 4.4 |
| **About** | 83 | The two wordmarks and the copyright line, centred; the close glyph |
| **Files in and out** | — | "Download a copy (.ktb)…": the share sheet with the file (Save to Files, AirDrop, Mail, WhatsApp), the download where the browser cannot share a file; no notice after it. "Add a Project Copy (.ktb)…": the phone's file picker; the project becomes the Library's first row and the notice says what came in |

---

## Part 9. Notices, alerts and what goes

| Today | On a phone | Why |
|---|---|---|
| The backup-copy banner ("This browser can't keep an automatic backup folder…"), 161px above every screen | **gone**. Persistent storage is asked for silently at each start where the browser decides without a prompt (Dexie's `tryPersistWithoutPromtingUser`); the fact is said once in Help ("Saving, history and backups"); "Download a copy (.ktb)…" is in the project's More; Preferences ▸ Backups shows two fact rows | no phone app warns this way while the person works (Notes, Pages, Docs, Obsidian); Excalidraw says it only on its empty first screen (C §6.2). The cost stated: a project kept only in Safari, left unopened for seven days of Safari use and never granted persistent storage, can be cleared, as it could with the banner |
| "Backups are paused until you reconnect "[folder]"." | never arises | no folder on a phone |
| Storage full, or a save that failed | **an alert once, when it happens**: "This change did not save" / "This browser's storage for Katib Studio is full. Your work is still on screen." / "Download a copy" · "Try again" (a failed save: "Your changes could not be saved." / "Try again"). Then "Unsaved changes" on the bar's second line until a save succeeds; later failures do not raise the alert again (mock 85) | HIG Alerts; Excalidraw's quota error |
| "Could not [action] because your visible changes could not be protected." | the same alert form, the desk's words | a refusal that guards the work |
| The crash-recovery strip ("Unsaved changes from a previous session were found…") | **no strip**: the studio takes the newer backup in on opening, saves it, and keeps the state it replaced as a version | a phone saves as it changes (ADR 0247 point 7); Notes, Pages and Docs never ask |
| The crash page | kept, centred, "Reload" 48px full width; its sentence reads "Your last save is safe on this device." | the phone takes the backup in without asking |
| "A new version of Katib Studio is ready." | **no notice**; the new version takes over at the next open. Only when a shared project refuses the old version does the notice show, until tapped | the service worker's own rule; the exception stops work |
| "Your offline changes were synced" | no notice; "Offline" leaves the bar | Docs changes its status word |
| "…synced, but there may be conflicts" + "Review" | kept, until acted on | the writer must look |
| Offline changes not yet synced (Library) | kept, at the bottom, above the create button | Figma |
| The role pill ("View only", "Ask to edit") | the bar's second line; "Ask to edit" first in the document's More | Docs for Android |
| Sign out with offline changes | an action sheet: "Discard & Sign out", "Show changes", "Cancel" | HIG action sheets |
| "Moved "[title]" to Trash" + Undo | kept, 10 seconds | Gmail |
| "Restored from Trash." | no notice | the row is back in the list |
| "Link copied." · "Imported [n] documents into [n] new project(s)." · "Preparing the Word file…" · an act's failure ("Sorry, that project could not be renamed.", with "Try again" where it can work) | kept | off screen, or an error |
| On the page: "Section and its attached records moved to Cuts." (Undo; the desk's words, two lines, 64px, mock 84) · "Added to the shot list." (Show) · "Added "[term]" to Names and terms." (Show) · an Arabic operation's count (Undo) | kept | — |
| After "Add breath mark" | no notice: the mark is at the caret | the screen is the answer |
| The status pill "Reading ≈ 3 min" | gone; Word count, the Outline's head line, the opt-in counter (6.14) | Pages |

---

## Part 10. Arabic

**Today's law.** The chrome is English and left to right (D11, CHARTER principle 7; ADR 0247 point 11). Every title, name, note and passage a writer types reads in its own direction inside its row, field or frame (`dir="auto"`, `<Bidi>`). The Arabic mocks show an Arabic project under that chrome: «النص» and its parts «المقدمة» … «الخاتمة» (the owner's words, ADR 0243), the tutorial's own Arabic translation as the writing, and the Arabic keyboard.

- Rows keep the English layout; an Arabic title is right-aligned in its line; a mixed title («قهوة. kahve. koffie. coffee.») is one isolate. The rule under both: words the writer typed take their own direction and alignment wherever they stand in a list (rows, a group heading, the page); a title in a bar or a sheet's bar stays at the leading place (3.1).
- On the page every paragraph and title takes its direction; an Arabic heading's small line runs right to left with its ⋯ at the left; the role word shows as typed (no capitals, no spacing); the title line is 33, the writing line 28.9.
- In a frame (Packaging, the Short's plate, a lower third) an Arabic line is drawn right to left and cut at its end, as the destination draws it.
- Digits in the chrome are Western (ADR 0243 point 4).
- Every group heading an Arabic writer types (a section's title as a group heading) shows as typed, without capitals.

**The day the interface is Arabic** (D11), each screen mirrors whole, by the HIG's Right to left rule: Back at the right pointing right; the title from the right; the trailing acts, More and the primary act at the left; the create button at the bottom left; a row's ⋯, counts and chevron at the left, the chevron pointing left; a swipe toward the right; the search glyph at the right; a sheet's close glyph at the left; a pushed screen slides in from the left; the notice's action at the left; Previous and Next trade ends; the bar on the keyboard reads Aa, B, I, Comment, +, Undo, Redo from the right, Undo's arrow pointing right. The phone's own surfaces (the share sheet, the keyboard, the picker) follow the phone's language. The words for that day are the owner's (ADR 0243: the studio writes no Arabic word of its own).

---

## Part 11. Words a phone needs that the desk does not have

Each goes through `vocabulary.test.ts` and `ai-writing-signs.md` before it lands. None collides with a reserved word (reel, thread, youtube, exposure, emphasis, backup, teaser, premiere, campaign, sequence, message, copy deck, beat).

| Word | Where | Source |
|---|---|---|
| Outline | the document bar's icon; the sheet's title | Ulysses; Docs' "Document outline" |
| Word count · Show Word Count | More; View options | Pages; Docs |
| Reading View · Edit | More; the bar in Reading View | Pages |
| View comment | the bar's Comment button in commented words | Docs on iPhone |
| Done | the Writing bar; the Teleprompter; Preview | Notes, Pages |
| Format · Insert | the bar's Aa and +; their sheets | Pages, Docs |
| Find options | the find row | Pass B, ADR 0247 |
| All sections · Marked as a Short · Linked to a source · No source linked | the Outline's filter | the desk's own words |
| Add | the project's create button | Drive: "At the bottom right, tap Add." |
| New · New project… | the Library's create button's menu | Drive's New |
| Drag handle · Close menu | a sheet's grabber; a menu sheet's close | Material; ADR 0247 point 3 |
| Shot 1 · Previous shot · Next shot (and "Previous lower third", "Previous quote card", "Previous term", "Previous Short", "Previous title", "Previous word", "Previous email") · Older · Newer | a record's title and toolbar; a version's toolbar | Numbers' "Previous record" with the desk's noun |
| Sources and passages · Keyword | a material's icon; the selection toolbar | B §3.14 |
| Fill from a file… | the Brief's More | the desk's "Fill this brief from a file" |
| Find sections by role · Sentences | Findings; Rhythm | B |
| Open "[title]" | a Sequence record's row | B, in quotes as the desk's other titles in labels |
| Choose files… · Import | Import older writing's "Files" row; the window's act | the desk's "Files" field is the browser's own file button ("Choose Files"); its act "Import files" is cut to "Import" to fit the window's bar beside its title |
| Comment | the title of a thread's page in the Comments sheet | the desk's noun |
| New word | a new Names and terms record's bar, until the word is typed | Contacts' "New Contact" |
| Show keyboard | the keyboard glyph on the Format and Insert sheets | Pages |
| Back to Version history | a version's Back | the stack's rule, 1.5 |
| Section 3 of 6 · Restart · Previous section · Next section | the paused Teleprompter | the desk's prompter controls' names |
| Your current draft stays one Undo away. | Restore's alert | the desk's sentence without "(⌘Z)" |
| Choose · Chosen | a candidate's bar | the desk's "Choose [n]" and "Chosen" |
| This change did not save · Your work is still on screen. | the alert | the desk's quota sentence, cut |
| Protected · Not protected | Preferences ▸ Backups | the desk's own fact word |
| No projects yet. | the empty Library | the desk's line, cut at its dash |
| Language | the New project window's row; the project's More | File ▸ Language |
| Source changed. Re-check it. | a translation's changed section | the desk's "Source changed — re-check.", its dash removed |

---

## Part 12. Record lines that now disagree (for the main session to rewrite, or to overrule this design)

| Record | Its line | This design |
|---|---|---|
| ADR 0247 point 1 | "Opening a project pushes both levels and shows the document last open" | the project's screen shows, the last document marked (1.4) |
| ADR 0247 point 3 | the Inspector sheet holds "Inspector, Comments, Craft" | Comments is its own sheet; Properties holds Inspector · Craft |
| ADR 0247 point 4 | the Library's bar holds "Sign in or the account's initial" | signed out, "Sign in…" is in the Library's More |
| ADR 0247 point 5 | the outline sheet "opened from a position control at the page's foot"; "The lenses switch from the document's More ▸ View options" | the Outline is a top-bar icon; Teleprompter, Preview and Side by side are More's first rows; Skim, Coverage, Shorts and Keywords are the Outline's list and filter |
| ADR 0247 point 6 | "Hand off is a pushed screen from the project's title menu" | "Hand off" is the project bar's primary act |
| ADR 0247 point 7 | "The status readout shows the save state." | no readout on the page; trouble on the bar's second line; Word count's "Saved" row |
| ADR 0247 point 8 | compact is width under 600 | width under 600 or height under 480 |
| ADR 0247 point 9 | (the top bar's height unnamed; `--w-topbar-height` 56 without a source) | 48 |
| ADR 0247 Consequences | "Send a copy" among the new words | not used: the desk's file rows end in the share sheet |
| `patterns/the-navigation-stack.md` Differences row 3 | the project's list keeps the tree's inline disclosure | flat groups; sections in the Outline; versions in the document's More |
| `patterns/journeys/moving-around-a-project-on-a-phone.md` steps 1, 4 | a project opens on its document; a section's row under the document | the project's screen; the Outline |
| `patterns/jumping-through-a-long-document.md` | the position cue at the foot | the Outline icon in the top bar |
| `patterns/a-status-readout.md` | the counter shows by default | off until Show Word Count |
| `patterns/the-bar-above-the-keyboard.md` | the bar also in landscape | on its side one top bar holds the acts (6.21) |
| `patterns/a-create-button-and-its-menu.md` step 1 | the Library's menu holds the types | its menu is "New project…" and the two imports; the types are in the New project window |
| `patterns/a-sheet-and-its-heights.md` elements 2, 3 | the title "Inspector"; "Done" or a close glyph | Properties with a segmented control; the close glyph at the trailing end |
| `patterns/a-window-on-a-phone.md` step 1 | every Preferences category comes across | Shortcuts, Editor width and Right-click left out |
| `research/local-first-data-safety.md` §1 and §3 verdicts | `persist()` once after the first explicit Save; "a recurring dismissible reminder" | asked silently at each start; no reminder |
| PH-2 brief ruling 14 | the recovery strip kept on the phone | taken in, the replaced state kept as a version |
| ADR 0243 point 1 and `commands.ts`' File ▸ Language comment | "The studio never asks for a language when a project is made" | the owner overruled it on 2026-09-26; the New project window has its Language row |
| `phoneMenus.ts` (code) | LIBRARY lacks "Sign in…" and "Studio help" last; PROJECT holds `file.publish` and lacks Rename and Language; DOCUMENT holds `file.backupNow`, `file.preferences`, `file.lockDraft`, the lens rows under View | 1.6 and 6.9 |
| Preferences ▸ Backups (code) | "The studio saves only when you save." shown on a phone | untrue on a phone |
| `StudioErrorBoundary.tsx` (code) | "the studio will offer to bring it back" | untrue on a phone |
| `EditorPage.tsx`, the readout's lead (`statesAPace`) | the reading clock leads whenever a format states a pace | the format's `lengthUnit` leads, on every surface |
| `pages/help/helpContent.ts` (code) | every page written for the desk ("File > New project", "⌘S", "this computer") | a phone reading of each such line (Part 8, Studio help) |
| `VersionHistoryPanel.tsx` (code) | "Restore this version? Your current draft stays one Undo (⌘Z) away." | no shortcut printed on a phone |

**Found while drawing, outside this design** (for the main session; nothing here was changed):
- `features/session/tutorialSeed.ts` about line 229 hands the quote line to `addScreenNote` as the Speaker, so the desk's quote card reads "Photo of It inherited somebody else's." and the Editor handoff prints `FULLSCREEN: “” — It inherited somebody else's.`. Mocks 42, 43 and 52 draw the card as intended (the line as the quote, no speaker).
- The seed's Arabic translation gives "Where the word starts" 2 paragraphs where the English has 6, so a language page pairs the wrong paragraphs from the second pair of that section on.
- `app/commands.ts` about line 2231: "Mark as the payoff" is dimmed on the tutorial's payoff with "Mark a section as a Setup first.", though the hook is a setup already paid off there.
- `pages/editor/packaging/packaging.css`: the "Thumbnail only" frame's labels clip at the picture's edge, and its solid tint hides the badge it names.

---

## Part 13. The build waves

Before wave 0 the main session revises ADR 0247 from Part 12 (the record's own rule: a change of decision is an ADR, CLAUDE.md), and merges PH-2's branch (the frame that follows the visual viewport and the bar on the keyboard, `phone-keyboard-findings.md` §8), which wave 1D finishes. Each unit below is one builder's whole job, proved on screen by its builder at 375×812 and 430×932 in WebKit's iPhone and Chromium's Pixel profiles, English and Arabic (ADR 0246), against its mocks. Units in one wave touch disjoint files and run at once.

| Wave | Unit | What (this file's parts) | The files it owns |
|---|---|---|---|
| **0** (one builder, first) | The phone's parts | Part 0 and 1.3's height test; 3.1 the top bar; 3.2 the sheet (panel and window, close glyph, pushed pages); 3.3 the menus (pull-down up to eight rows, menu sheet beyond); 3.4 to 3.8 rows, grouped cards, headings, fields, option list, switch, stepper, segmented control, create button, search band, docked toolbar; 3.11 the notice's placement and the alert; 1.6 every More as data | `shared/useCompactShell.ts`, `shared/phone/TopBar.tsx`, `Sheet.tsx`, `sheetDrag.tsx`, `SwipeRow.tsx`, `phone.css`, a new `shared/phone/Alert.tsx`, `pages/editor/ContextMenu.tsx` (phone mode), `pages/phone/CreateButton.tsx`, `MoreButton.tsx`, `phoneMenu.css`, `shared/NoticeToast.tsx`, `noticeToast.css`, `app/phoneMenus.ts` |
| **1** (six at once) | 1A The Library | 4.1, 4.2, the create button's menu, 4.4 | `pages/library/PhoneLibrary.tsx`, `PhoneProjectRow.tsx`, `TrashPage.tsx`, `TrashCard.tsx`, `SearchResults.tsx`, `BackCatalogueImport.tsx`, `phoneLibrary.css` (the New project window is its own builder's; 1A only opens it) |
| | 1B The project screen | Part 5 and its Add menu | `pages/phone/editorScreens.tsx`, `editorScreens.css`, the phone form of `pages/editor/ProjectTree.tsx` (reading `projectTreeModel.ts`) |
| | 1C The document screen | 6.2, 6.3, 6.5, 6.16, 6.21, 6.22: the three states and their bars, the page's heading (small line, ⋯ on the caret's section), marks, window scroll, the bar hiding on drag, a phone on its side | the phone branches of `pages/editor/EditorPage.tsx`, `canvas/canvas.css`, `canvas/headingMarkers.ts`, `canvas/sectionTools.ts`, `canvas/chrome.ts`, `shared/phone/historyStack.ts` |
| | 1D The bar on the keyboard | 6.4, 6.6, 6.7, 6.8: the bar, Format and Insert in the keyboard's place, the section's menu rows, the find row | `canvas/FormattingToolbar.tsx` (phone bar), `canvas/FormatMarkControls.tsx`, `canvas/keymap.ts`, `pages/editor/FindReplaceBar.tsx`, the PH-2 bar files |
| | 1E The windows | Part 8 | `pages/preferences/*`, `pages/help/*`, `pages/account/*`, `pages/share/*`, `pages/about/*`, `shared/StudioWindow.tsx`, `studioWindow.css`, the command palette's component |
| | 1F Saving and notices | Part 9 | `features/session/StudioProvider.tsx` (the banner keys on a phone, the alerts, the recovery intake, the new-version rule), `shared/persistence/*` (`persist()` at each start), the error boundary, `pages/library/OfflineChangesBanner.tsx` |
| **2** (seven at once, after 1C and 1D) | 2A The Outline and Word count | 6.10, 6.14, Part 2 decision 3 (the lead figure by `lengthUnit` on every surface) | a new `pages/editor/OutlineSheet.tsx`, `shared/phone/StatusReadout.tsx` (becomes Word count and the counter), `statusReadout.css`, the readout's lead in `EditorPage.tsx` (one function), `SkimView.tsx`, `CoverageView.tsx`, `ReelsLens.tsx` (their data reused) |
| | 2B Comments | 6.11 | `pages/editor/comments/*` |
| | 2C Properties | 6.12 | `InspectorTab.tsx`, `PropertiesPanel.tsx`, `CraftTab.tsx`, `IdeatePanel.tsx`, `CraftCardBox.tsx`, `properties.css`, `craft.css`, `takes.css`, `promises.css` |
| | 2D Review writing | 6.13 | `FindingsPanel.tsx`, `Shelf.tsx`, `RhythmTab.tsx`, `TimelineLanes.tsx`, `TensionStrip.tsx`, `shelfTabs.ts` |
| | 2E The full screens | 6.17, 6.18, 6.19 | `TeleprompterLens.tsx`, `teleprompter.css`, `teleprompterView.ts`, `PreviewLens.tsx`, `preview.css`, `AdCardLens.tsx`, `adCards.css`, `SideBySideLens.tsx`, `sideBySide.css` |
| | 2F History and cuts | 6.20, 7.17 | `VersionHistoryPanel.tsx`, `VersionLens.tsx`, `CutsTab.tsx` |
| | 2G Materials | 6.15, 7.14 | `pages/editor/materials/*` |
| **3** (six at once; after wave 0, alongside waves 1 and 2) | 3A The deliverables | 7.1, 7.2, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10 | `pages/editor/deliverables/DeliverablesView.tsx`, `ShortFrame.tsx`, `HandoffView.tsx`, `deliverables.css` |
| | 3B On-screen text and quote cards | 7.3, 7.4 | `pages/editor/deliverables/ScreenNotesView.tsx` |
| | 3C Packaging | 7.11 | `pages/editor/packaging/*` |
| | 3D Hand off | 7.12 | `pages/editor/publish/*`, `handoffSurfaces.ts` |
| | 3E The Brief | 7.13 | `pages/editor/brief/*` |
| | 3F Names, keywords, the Sequence | 7.15, 7.16, 7.18 | `pages/editor/keywords/*`, the names-and-terms view, `pages/editor/sequence/*` |

Where a design here changes the desk too (one fact, one home), the unit carries it on every width only where the records already say so (ADR 0247's stated limits: a shot's and a term's record on the desk). "Shorts export" joining "Shorts to cut" on the desk, and the desk's standing sentences moving to Help, are the main session's rulings, not a phone unit's (principle 25).

---

## Part 14. Checks only a real phone can make

| # | Check | What it settles |
|---|---|---|
| K1 | Safari's own pan when the keyboard rises; the frame's top follows `offsetTop` with no jump | the Writing mocks |
| K3 | a tap on the bar on the keyboard keeps the keyboard up and the selection | 6.4 |
| K8 | the document scrolls the window in Reading; Safari's bars shrink; nothing jumps when the keyboard rises | about 100px while reading |
| K10 | whether Safari draws its ∧ ∨ Done row above the keyboard for the page (it does for a form field); if it does, whether the find row's ∧ ∨ over Safari's ∧ ∨ read as one control twice | 44px, 1.6 lines, drawn on every mock; 6.8 |
| K11 | the frame sized to the visual viewport while the keyboard and its predictions row come and go | every keyboard-up screen |
| K-A1 | the keyboard's real height on an iPhone 13 and a Pixel 7, with and without predictions, English and Arabic | every figure uses 336 |
| K-A2 | the top bar hides on the writer's drag and not on the caret's own scroll | 13 lines instead of 11 |
| K-A3 | Format and Insert in the keyboard's place, and the keyboard coming back without the page moving | 6.6 |
| K-A4 | the 13px small line in Arabic read at arm's length | 6.3 |
| K-L1 | the keyboard's height on its side (drawn 209px, a figure not checked) and the room left under the top bar | 6.21: 41px in Safari, 133 from the Home Screen |
| K-P1 | the Teleprompter's phone size (24 pt) read at a metre | 6.17 |
| K-AR2 | (a precedent check, not a device one) where Arabic broadcast puts a lower third; the desk draws it at the left for Arabic too | 7.3, mock 41-ar |
| K-B1 | the share sheet after "Make the folder" (a share needs a fresh tap; if refused, the bar's act becomes "Send" for a second tap) | 7.12 |
| — | a "phone" test in Chromium is desktop Chromium (it has the folder picker a phone lacks): anything the studio detects (the picker, file sharing, storage) is checked in WebKit or on a phone | every unit |

---

## Part 15. Open questions for the owner

Only these could not be settled by the principles or a precedent:
1. On set, should you be able to tick each shot as filmed, the way StudioBinder lets a crew follow its list on a phone? (A new capability; the shot list here has no such mark.)
2. When you add the studio to your iPhone's Home Screen, your Safari projects are not in it; should its empty list say so, and in what words? (A30; the draft is "Projects made in Safari stay there. Download a copy (.ktb) there, then add it here.")
3. Today a script written on your computer reaches your phone only if you share the project, even with no one; should there be a plain way to keep your own projects on your account so they open on every device you sign in on?

The Arabic interface (D11) is already waiting on the owner; the Arabic mocks keep today's English buttons, and Part 10 holds the mirror for that day.

---

## Part 16. The mocks, in map order

`mocks/NN-name-en.png` and `-ar.png`, 390×844, drawn at 2× by `scripts/mock.cjs` with the studio's own fonts and Ink tokens (read from the running studio into `data/ink-tokens.json`), the tutorial project's own words and its Arabic translation. Each mock is the design: where a mock and a line of this file disagree, the file is fixed. 140 mocks: 86 screens in 108 states, 32 of them drawn in Arabic too. The measures are the runner's own (`data/measures/<name>.json`): lines of writing in view between the bars, rows wholly in view, and the room between the top bar and whatever stands over the page's foot (a sheet, the bar on the keyboard, a docked toolbar).

| Mock | Where | Measured |
|---|---|---|
| `01-library-en` | 4.1 | 4 rows in view · 616px of room |
| `01-library-ar` | 4.1 | 4 rows in view · 616px of room |
| `02-library-first-run-en` | 4.1 | 616px of room |
| `03-library-search-en` | 4.1 | 4 rows in view · 369px of room |
| `04-library-more-en` | 4.1 | 4 rows in view · 616px of room |
| `05-library-row-menu-en` | 4.1 | 5 rows in view · 616px of room |
| `05b-library-new-menu-en` | 4.1, 3.6 | 4 rows in view · 384px of room |
| `06-new-project-en` | 4.3 | a window at the large height; 2 type rows of 88 and the Language row |
| `06-new-project-ar` | 4.3 | the same, Language "Arabic" |
| `07-trash-en` | 4.2 | 1 row in view · 616px of room |
| `07-trash-ar` | 4.2 | 1 row in view · 616px of room |
| `08-project-en` | 5 | 11 rows in view · 616px of room |
| `08-project-ar` | 5 | 9 rows in view · 616px of room |
| `09-project-more-en` | 5 | 11 rows in view · 616px of room |
| `10-project-add-menu-en` | 5 | 6 rows in view · 384px of room |
| `11-document-reading-en` | 6.2 | 14 lines of writing · 616px of room |
| `11-document-reading-ar` | 6.2 | 14 lines of writing · 616px of room |
| `12-document-writing-en` | 6.2 | 9 lines of writing · 324px of room |
| `12-document-writing-ar` | 6.2 | 6 lines of writing · 324px of room |
| `12b-document-writing-top-en` | 6.2 | 8 lines of writing · 324px of room |
| `13-section-menu-en` | 6.7 | 13 rows in a 652px menu sheet, 11 in view |
| `13-section-menu-ar` | 6.7 | 13 rows, 11 in view |
| `14-format-en` | 6.6 | 9 lines of writing · 324px of room |
| `14-format-ar` | 6.6 | 6 lines of writing · 324px of room |
| `15-insert-en` | 6.6 | 9 lines of writing · 324px of room |
| `16-find-en` | 6.8 | 11 lines of writing · 321px of room |
| `16-find-ar` | 6.8 | 8 lines of writing · 321px of room |
| `16b-find-replace-en` | 6.8 | 9 lines of writing · 273px of room |
| `17-document-more-en` | 6.9 | 15 rows, 11 in view |
| `18-view-options-en` | 6.9 | 6 lines of writing · 264px of room |
| `19-outline-en` | 6.10 | all 6 sections in view |
| `19-outline-ar` | 6.10 | all 5 sections in view |
| `19b-outline-half-en` | 6.10 | 6 lines of writing · 284px of room |
| `20-comments-en` | 6.11 | 6 lines of writing · 284px of room |
| `21-thread-en` | 6.11 | 5 lines of writing · 284px of room |
| `21-thread-ar` | 6.11 | 6 lines of writing · 284px of room |
| `22-new-comment-en` | 6.11 | 7 lines of writing · 241px of room |
| `23-properties-en` | 6.12 | 7 lines of writing · 284px of room |
| `23-properties-ar` | 6.12 | 5 lines of writing · 284px of room |
| `23b-properties-large-en` | 6.12 | about 9 rows in view |
| `23c-properties-document-en` | 6.12 | the Document group |
| `24-properties-craft-en` | 6.12 | 7 lines of writing · 284px of room |
| `24b-properties-craft-method-en` | 6.12 | 7 lines of writing · 284px of room |
| `25-review-findings-en` | 6.13 | 7 lines of writing · 284px of room |
| `25b-review-findings-filler-en` | 6.13 | 7 lines of writing · 284px of room |
| `26-review-finding-bar-en` | 6.13 | 14 lines of writing · 498px of room |
| `27-review-rhythm-en` | 6.13 | 7 lines of writing · 284px of room |
| `27b-review-rhythm-lanes-en` | 6.13 | 4 lane rows and 2 of 6 likeness rows |
| `28-word-count-en` | 6.14 | 6 lines of writing · 264px of room |
| `28-word-count-ar` | 6.14 | 6 lines of writing · 264px of room |
| `28b-word-count-counter-en` | 6.14 | 19 lines of writing · 616px of room |
| `29-material-beside-en` | 6.15 | 8 lines of writing · 284px of room |
| `29-material-beside-ar` | 6.15 | 8 lines of writing · 284px of room |
| `30-reading-view-en` | 6.16 | 14 lines of writing · 616px of room |
| `31-teleprompter-en` | 6.17 | 15 lines of writing · 844px of room |
| `31-teleprompter-ar` | 6.17 | 13 lines of writing · 844px of room |
| `32-teleprompter-settings-en` | 6.17 | 5 lines of writing · 445px of room |
| `33-preview-en` | 6.18 | 6 rows in view · 616px of room |
| `33-preview-ar` | 6.18 | 5 rows in view · 616px of room |
| `34-version-history-en` | 6.20 | 2 rows in view · 616px of room |
| `35-version-en` | 6.20 | 13 lines of writing · 560px of room |
| `35-version-ar` | 6.20 | 12 lines of writing · 560px of room |
| `36-deliverables-en` | 7.1 | 8 rows in view · 616px of room |
| `36-deliverables-ar` | 7.1 | 8 rows in view · 616px of room |
| `37-shot-list-en` | 7.2 | 1 row in view · 616px of room |
| `37-shot-list-ar` | 7.2 | 1 row in view · 616px of room |
| `38-shot-en` | 7.2 | 3 rows in view · 560px of room |
| `38-shot-ar` | 7.2 | 3 rows in view · 560px of room |
| `39-shot-typing-en` | 7.2 | 2 rows in view · 369px of room |
| `40-on-screen-text-en` | 7.3 | 1 row in view · 616px of room |
| `41-lower-third-en` | 7.3 | 2 rows in view · 560px of room |
| `41-lower-third-ar` | 7.3 | 1 row in view · 369px of room |
| `42-quote-cards-en` | 7.4 | 1 row in view · 616px of room |
| `43-quote-card-en` | 7.4 | 2 rows in view · 560px of room |
| `44-captions-en` | 7.5 | 1 row in view · 616px of room |
| `44-captions-ar` | 7.5 | 1 row in view · 616px of room |
| `44b-captions-end-en` | 7.5 | 5 rows in view · 616px of room |
| `45-translations-en` | 7.6 | 2 rows in view · 616px of room |
| `46-language-page-en` | 7.6 | 2 rows in view · 616px of room |
| `46-language-page-ar` | 7.6 | 369px of room |
| `47-pronunciation-en` | 7.7 | 1 row in view · 616px of room |
| `48-term-en` | 7.7 | 560px of room |
| `49-shorts-to-cut-en` | 7.8 | 1 row in view · 616px of room |
| `50-short-en` | 7.8 | 560px of room |
| `50-short-ar` | 7.8 | 369px of room |
| `51-teaser-post-en` | 7.9 | 616px of room |
| `51-teaser-post-ar` | 7.9 | 616px of room |
| `52-editor-handoff-en` | 7.10 | 13 lines of writing · 616px of room |
| `53-packaging-en` | 7.11 | 4 rows in view · 616px of room |
| `53-packaging-ar` | 7.11 | 4 rows in view · 616px of room |
| `53b-packaging-rest-en` | 7.11 | 9 rows in view · 616px of room |
| `54-title-typing-en` | 7.11 | 369px of room |
| `54-title-typing-ar` | 7.11 | 369px of room |
| `55-description-en` | 7.11 | 369px of room |
| `56-chapters-en` | 7.11 | 3 rows in view · 616px of room |
| `57-preview-en` | 7.11 | 616px of room |
| `57b-preview-scrolled-en` | 7.11 | 616px of room |
| `58-handoff-en` | 7.12 | 9 rows in view · 616px of room |
| `58-handoff-ar` | 7.12 | 9 rows in view · 616px of room |
| `58b-handoff-foot-en` | 7.12 | 10 rows in view · 616px of room |
| `59-brief-en` | 7.13 | 616px of room |
| `59-brief-ar` | 7.13 | 616px of room |
| `60-brief-typing-en` | 7.13 | 369px of room |
| `61-materials-en` | 7.14 | 1 row in view · 616px of room |
| `62-materials-add-en` | 7.14 | 1 row in view · 392px of room |
| `63-material-en` | 7.14 | 616px of room |
| `63-material-ar` | 7.14 | 616px of room |
| `63b-material-selection-en` | 7.14 | 560px of room |
| `64-sources-and-passages-en` | 7.14 | a 652px sheet, its content about 440px |
| `65-names-and-terms-en` | 7.15 | 616px of room |
| `66-keywords-en` | 7.16 | 2 rows in view · 616px of room |
| `66b-keyword-en` | 7.16 | 3 rows in view · 560px of room |
| `67-cuts-en` | 7.17 | 1 row in view · 616px of room |
| `67-cuts-ar` | 7.17 | 1 row in view · 616px of room |
| `67b-cut-en` | 7.17 | 616px of room |
| `68-campaign-en` | 5 | 11 rows in view · 616px of room |
| `68-campaign-ar` | 5 | 11 rows in view · 616px of room |
| `69-sequence-en` | 7.18 | 2 rows in view · 616px of room |
| `70-sequence-record-en` | 7.18 | 2 rows in view · 560px of room |
| `71a-campaign-brief-en` | 7.13 | 1 row in view · 616px of room |
| `71b-campaign-brief-choices-en` | 7.13 | 2 rows in view · 616px of room |
| `71c-campaign-brief-answers-en` | 7.13 | 5 rows in view · 616px of room |
| `72-side-by-side-en` | 6.19 | 6 rows in view · 616px of room |
| `72b-side-by-side-alternative-en` | 6.19 | 616px of room |
| `73-preferences-en` | 8 | 5 rows, the reset row two lines |
| `74-preferences-general-en` | 8 | the number pad: 226px used of 398 under the bar |
| `75-studio-help-en` | 8 | 10 of 30 page rows in view |
| `76-help-page-en` | 8 | 600 of the page's 877px in view |
| `77-sign-in-email-en` | 8 | 252px used of 353 under the bar |
| `78-sign-in-code-en` | 8 | 329px used of 398 over the number pad |
| `79-account-en` | 8 | 5 rows |
| `80-share-en` | 8 | a field and 3 rows |
| `81-command-palette-en` | 8 | one heading and 6 rows, 320px of 353 |
| `82-import-older-writing-en` | 4.4 | 3 rows, Import dimmed |
| `83-about-en` | 8 | the two names and the copyright |
| `84-notice-moved-to-cuts-en` | 9 | 16 lines of writing · 536px of room |
| `85a-storage-alert-en` | 9 | 19 lines of writing · 616px of room |
| `85b-unsaved-changes-en` | 9 | 19 lines of writing · 616px of room |
| `86a-on-its-side-writing-safari-en` | 6.21 | 1 line of writing · 41px of room |
| `86b-on-its-side-writing-home-screen-en` | 6.21 | 4 lines of writing · 133px of room |
