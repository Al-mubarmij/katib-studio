# Phone plan, area B: a project's own screens on a phone (2026-09-26)

**Provenance:** Claude Opus 5.5 · subagent · 2026-09-26. Brief: `phone-plan-brief.md` and its "Correction from the owner"; the owner's principles in `owner-principles.md`. Screenshots of today: `phone-plan-B/today/`. Capability inventories read from the code (what the studio can do, never how it is laid out): `phone-plan-B/inventory-*.md` (three Sonnet 5 agents, 2026-09-26, checked here against the code where a design turns on them).

**This is a design pass, not a fix pass.** Every screen below starts from the writer holding a phone and from the phone app built for the same job. Today's screens appear only in Part 9, "What this replaces". Area C owns the app's map (`phone-plan-C-the-frame.md`, Part 1): the stack of Library, project and document, the top bar, More, the create button, sheets. This file designs the places C's map hands to area B: **S5, an instrument's screen**, **S6, a record**, and the contents of the **properties, comments, shelf and material sheets** over the page.

---

## Part 0. Sizes, and how the space is counted

The same values as area C, so every screen is built from one set (principle 15):

| What | Value | Source |
|---|---|---|
| Type | Body 17, Subheadline 15, Footnote 13, Caption 12, Title 3 20, Title 2 22, Title 1 28 | `packages/ui/src/tokens/warraq.css`, the phone scale; Apple's defaults (HIG Typography) |
| Top bar | 48px plus the top safe area; title 17 semibold; Back the chevron alone, named "Back to [title]" | area C §1.6 |
| Side margin | 16px | Material's compact margin; ADR 0247 point 5 |
| Targets | at least 48×48 | Apple 44pt, Material 48dp; ADR 0247 point 9 |
| List rows | one line 48; two lines 64; three lines 88, top-aligned | area C §1.6; Material 3 Lists: items "56dp, 72dp, or 88dp", "if a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned" |
| Group heading | 32px, Footnote 13, secondary colour | area C §3.3; HIG Lists and tables: "the grouped style uses headers, footers, and additional space to separate groups of data" |
| Group footer | Footnote 13, secondary, under the group, 8px above and 24px below | the same HIG line |
| A text field | the label above it at 15 (Subheadline), the text at 17 (Body), 48px for one line, growing a line (22px) at a time as the text wraps | Material 3 Text fields: "Text fields with adjacent labels", "Label text should always be visible", "multi-line text fields grow to accommodate multiple lines of text" |
| A count against a cap | the studio's own count (`CharacterCount.tsx`, ADR 0024 and 0208), unchanged: under its field at Footnote 13, counting down in the desk's sentence, quiet until the text reaches 75% of the cap, and its words changing when over ("12 characters too many — YouTube's limit is 100."); a field with two caps shows both running numbers | GOV.UK's character count, which the desk copied ("It sits BELOW the field", "It counts DOWN", "Over the limit changes the WORDS"); Material 3 puts its counter in the same place, under the field |
| A field's help | shown under the field only while the field has focus, Footnote 13 | Material 3 Text fields: supporting text "can be either persistently visible or visible only on focus" |
| A frame (a drawn preview) | the full width less the margins, 358px at 390 | Part 2, rule F |

**The space.** iPhone 13 in Safari shows 390×664 of page (Safari's own bars take the rest; area C §1.7). Pixel 7 in Chrome shows 412×839. The keyboard is **336px** in portrait with its predictions row, the figure the PH-2 builder used (`scratchpad/phone-keyboard-findings.md` §1, an observed figure); Apple's developer forum reports 346pt with the suggestion bar and 301pt without on an iPhone 11, which is 24pt wider (developer.apple.com/forums/thread/798087, read 2026-09-26), so 336 on a 390pt phone is the right order. With the keyboard up on an iPhone 13: 664 − 336 = **328px**, less the 48px top bar = **280px** for a screen's content. Safari may also draw its own form row (up, down, Done) above the keyboard for an input: device check K10 (`mobile-page-journey-2026-09-25.md` §10.6); if it does, 236px. Every keyboard-up layout below is checked against 280 and says what still fits at 236.

**Measured the same way as area A:** the keyboard is emulated by shrinking the visual viewport by 336px, as `phone-keyboard-findings.md` §1 does; boxes from `getBoundingClientRect`.

---

## Part 1. Who picks up the phone, to do what with a project's instruments

Area C ranks the phone's jobs across the studio (C §1.1): read back and fix (daily), review with the team (daily in a round), rehearse and record, catch material, hand off, start a project. Inside a project, away from the page, the jobs are these. They decide what each screen puts first.

### 1.1 The YouTube video

| Rank | The writer picks up the phone to… | When | The instrument |
|---|---|---|---|
| 1 | **Title the video**: try a title, see it the way a viewer's phone shows it, choose one; the same for the thumbnail's words | any spare minute, many times per video; the phone is where the viewer will meet the title | Packaging |
| 2 | **Follow the shoot**: step shot by shot on set, read the passage and what goes over it, note the source | at the recording, once or twice per video | Shot list |
| 3 | **Check how a name is said** before reading it, and add one heard on the day | at the recording | Pronunciation |
| 4 | **Catch material**: a link, a photo, a passage; read it later beside the writing; mark a passage and use it | several times a week | Materials |
| 5 | **Hand it off**: send the folder, or one file (the shot list to the editor), from the phone | once per video, and when the editor asks | Hand off; a deliverable's "Send a copy" |
| 6 | **Read the brief** before writing; fill it from what the client or producer sent | at the start, then to check | Brief |
| 7 | **Write the second language**, paragraph by paragraph | now and then, in spare time | Translations |
| 8 | **Cut Shorts**: title and describe the marked moments | once per video | Shorts to cut |
| 9 | **Work a section**: switch its takes, set its role, mark it a Short, link its source | while writing (on the page, from the properties sheet) | Properties |
| 10 | **Answer the team's comments**; **review the writing checks** | in a review round; before hand-off | Comments; Findings |
| 11 | Bring back a cut; go back to an earlier version | rarely | Cuts; Version history |

What a video writer almost never does on a phone: fill a whole table of shots from nothing (shots are marked on the page, as on the desk), read the captions at length, study the rhythm strips, set up the craft methods.

### 1.2 The Campaign

| Rank | The copywriter picks up the phone to… | When | The instrument |
|---|---|---|---|
| 1 | **Write a line against its cap** and see it as the reader will: a headline under 30 characters in the search result, a primary text in the feed | many times per job | the ad set (a Google, Microsoft or Meta ad document) |
| 2 | **Catch a name or a line** the moment it comes | anywhere, any time | the naming sheet, the line sheet |
| 3 | **Read the brief back** to the client on a call and mark it confirmed | once per job, on the phone by nature | Brief |
| 4 | **Check the order and spacing of the emails** | when planning the sequence | Sequence |
| 5 | **Send the deck** to the client, the designer or the developer | once per round | Hand off |
| 6 | Write the Arabic (or the English) of the copy | per round | Translations |
| 7 | Answer comments, review the checks (Superlatives, Must say, Proof…) | in a round | Comments, Findings |

What a copywriter almost never does on a phone: build a page's section structure from nothing, or a strings sheet of a hundred keys. Squarespace's app says the same of its own page builder: "It's not possible to add or rearrange blocks on pages in the app" (Squarespace Help, read 2025-09-25 by Pass C). The studio keeps both reachable on a phone (principle 17); they are simply not what the screens put first.

---

## Part 2. Area B's part of the map

### 2.1 What a project shows, per type, and where each instrument lives on a phone

Area C's project screen (S3) lists the documents, the open document's own tools and the project's rows, and holds Hand off in its top bar. Area B's screens hang from those rows:

| From the project screen (C §3.3) | Video | Campaign | Pushes |
|---|---|---|---|
| The open document's tools | Packaging · Deliverables · Shorts to cut · Cuts | Deliverables (Translations alone) · Cuts | S5 |
| The project's rows | Brief · Materials · Names and terms · Keywords | Brief · Sequence · Materials · Names and terms · Keywords | S5 |
| The top bar | Hand off | Hand off | S5 |
| A document's own instruments | the prompter and Preview (area A) | the ad card, Skim, Preview (the document's More ▸ View options, area A); the count against each slot's cap (§3.20, asked of area A) | lens (F2) |

Over the page (area A's document screen), four sheets whose contents are area B's: **Properties** (Inspector, Comments, Craft), **Shelf** (Findings, Rhythm), **a material beside the writing**, and the **version history** pushed from the document's More.

### 2.2 Merged, split and dropped against the desk

The desk's views are not phone screens one for one (the owner's correction).

| Desk | Phone | Why |
|---|---|---|
| "Shorts to cut" (a tree group of locator rows) and "Shorts export" (a deliverable page of fields beside one frame) | **one screen, "Shorts to cut"**: a list of the marked moments, each opening its record (its words, Opening line, Title, Cover line, Description, its frame) | one job, cutting a Short, split over two places on the desk only because the desk had a tree and a page; one fact, one home (ADR 0221). The deliverables list does not repeat it; the CSV is in the screen's More |
| "Deliverables" (a tree branch with nine rows, and an overview page) | **one list screen**, one row per deliverable with its state | a phone opens a list, then an item (Material list-detail: "Only one view is visible at a time") |
| A Campaign's "Deliverables" branch holding only "Translations" | **one row, "Translations"**, in the open document's tools | a list of one row is a tap that does nothing (principle 11) |
| Hand off's "What's ready" (readiness rows) and "What goes in" (tick rows) | **one list**: each item a row with its tick and, on line 2, "Ready" or "Nothing written yet" | the two lists name the same items; a phone has room for one |
| Packaging: fields in one column, then a preview with five tabs at the page's foot | **a frame at the top, then one row per part**; each part opens its own screen (§3.11) | YouTube Studio's phone edit screen leads with the thumbnail; Google Ads' phone "Edit ad" is a list of groups with a preview a tap away |
| The Inspector's nine cards | **one grouped list**, the section's groups first, takes directly under the section's facts, the document's group last | the most used instrument first (principle 11); Pages' Format sheet shows the selected thing's controls |
| A material's page: the text, then Sources, marked passages, links and linked sections under it | **the text alone**, with the rest in a sheet from the top bar | Kindle on iPhone: "tap on the 'Notes' icon at the top. You'll see all the highlights… Tap on a highlight to go to that page" (secondary: TechWiser, read 2026-09-26) |
| Findings' filter pair (Role, Condition) beside the chips, and rows with Ignore and Ignore all over the words | **a list of findings by kind**, and **one finding at a time at the foot of the page** with its acts | Google Docs for Android: "Spelling suggestions will show at the bottom", "tap Change", "tap Ignore", "More… Change all / Ignore all" (support.google.com/docs/answer/57859, Android, read 2026-09-26) |
| Rhythm's timeline lanes (cards laid along a horizontal time line) | **each lane a list**, one row per card, in section order; the exposure lane stays one bar | no sideways scroll on a phone (HIG Lists has no sideways table; Material 3 has no table) |
| The "Never in the folder" block on Hand off | **Help, "Hand off" topic** | a statement of what the folder never holds is explanation, not an act (principle 12); the Help topic already exists |
| Each page's H1 repeating the top bar's title, and its "How this works" link | **gone**; Help is the screen's More ▸ "Studio help" | the top bar already names the screen (C §1.6); one title per screen |

Nothing is dropped from the studio: every act keeps a place on the phone, named in each screen's section and collected in Part 4.

### 2.3 The five screen shapes, and the rules they share

Every screen in this file is one of five shapes. Each shape is copied from a phone app built for that shape of data; each rule applies to every screen of its shape (principle 15: the class, not the case).

**Shape L, a list that opens a record** (any desk table whose row has more than two fields: the shot list, on-screen text, quote cards, pronunciation, Shorts to cut, names and terms, the sequence, and the strings sheet when its table is built).
- Precedent: **Apple Numbers' form on iPhone**: "each row of your table is shown as a record, and each column corresponds with a field"; previous and next buttons; an add button; a delete button (Numbers User Guide for iPhone, "Enter data using forms", read 2026-09-25 by Pass C). Cross-checks: Airtable's record view on iOS and Android; NN/g, "if users need to see data, but don't need to compare it", detail after narrowing (`patterns/a-table-or-grid-on-a-phone.md`). HIG Lists and tables: "If each item consists of a large amount of text… list item titles only, letting people choose an item to reveal its content in a detail view."
- The list: rows of 64 or 88px (the value a writer finds the record by on line 1 at 17, one or two more values at 15), grouped where the desk groups, a disclosure chevron. The screen's acts (add, files out) in its top bar and More.
- The record (S6): the record's own frame where it has one (shape F), then its fields as full-width labelled fields, one under another; **Previous [noun] · Next [noun]** in a docked toolbar at the screen's foot, 56px, the two words as text buttons at its two ends. Numbers gives the two buttons ("Tap the Previous record button or the Next record button") and its guide does not say where they sit; the foot is Material's place for a detail page's own acts ("Show the navigation bar on primary pages, and toolbars on subsequent pages with actions", Material 3 Toolbars). Remove is the record's More's last row, red, as Numbers keeps its delete button apart from the fields.
- Keyboard up: the record scrolls so the focused field sits above the keyboard; the top bar stays; the docked toolbar stands down (a toolbar and the keyboard are never shown together on a phone, the rule area A's bar follows) and comes back when the keyboard goes. Return on a one-line field moves to the next field ("next" on the keyboard's return key, `enterkeyhint="next"`); on the last field it is "done".

**Shape F, a frame over its parts** (Packaging, an ad document's slot list, the teaser post, a lower third's and a quote card's record, a Short's record).
- Precedents: **YouTube Studio's phone edit screen**, which puts "Thumbnail" first, then "Title" (100 characters), "Description" (5,000), and the rest (support.google.com/youtube/answer/57407, iPhone tab, read 2026-09-25 by Pass C); **Google Ads' phone "Edit ad"**: groups for "Final URL", "Display path", "Headlines", "Descriptions", "+ Add headline", a trash icon, and "a preview icon" that "shows potential ads built using your assets" (support.google.com/google-ads/answer/9438230, read 2026-09-26).
- The frame is drawn at full width (358px at 390) at the top of the screen and scrolls away with it. A tap on the frame opens the full preview (a pushed screen). Under it, the parts the frame is made of, as rows or fields.
- The frame shows the part being worked: on the screen for the second title, the frame draws the second title (the desk's "Show title" flipper, which never changes the chosen one, becomes which candidate the writer opened). With the keyboard up the screen keeps the part of the frame that the typing changes in view above the field (the title's lines under the picture, not the picture), and the rest of the frame scrolls away above it.
- The sources read here show neither precedent drawing the title as a feed cuts it while it is typed: YouTube Studio's help names the thumbnail and the fields with their limits; Google Ads keeps its preview behind an icon. Keeping that drawing in view while typing is the studio's own mechanism (a title is judged where it is cut; principle 7), in the precedents' form: the frame is part of the screen's content, scrolls with it, and never floats.

**Shape G, grouped rows** (the Brief, Hand off, the Inspector, a Settings-like record).
- Precedent: **iOS's grouped list** (HIG Lists and tables: "the grouped style uses headers, footers, and additional space to separate groups of data"; a list of options "highlights a row only briefly before adding an image — such as a checkmark"); **Material 3's mobile form**, fields with their labels on top ("Text fields with adjacent labels"). The owner's rule: grouped rows and full-width fields, one field per line, labels above or leading.
- A choice is a row: the label leading at 17, the chosen answer trailing at 17 secondary, a chevron; a tap pushes the answers as a list with a checkmark on the chosen one and each answer's own help as its second line (iOS option list). A yes-or-no is a switch in its row (HIG Toggles: "Use the switch toggle style only in a list row"). A number that moves by one is a stepper beside its value (HIG Steppers). A line of text is a full-width field, label above.
- A published limit or its source is the group's footer, one sentence. Explanations are not on the screen (principle 12); a field's own help shows under it only while it has focus (Material 3).

**Shape W, a writing screen** (the description, the pinned comment, the tags, a translation, a long brief field when the writer wants the whole screen).
- Precedent: the HIG's text view: "Use a text view when you need to display text that's long, editable" (HIG Text views, read 2026-09-26); a composer that counts against a cap shows the count where the typing is (Material 3's counter).
- One text view fills the screen under the top bar, at 17 on the studio's writing line. The count sits in a 44px bar at the screen's foot, which rides the keyboard when it is up (the page's own bar mechanism, area A; `the-bar-above-the-keyboard.md`), with the screen's acts for inserting text at its leading end.

**Shape S, a sheet over the page** (Properties, Shelf, a material beside the writing).
- Precedent: Apple's nonmodal sheet ("Notes on iPhone and iPad uses a nonmodal sheet", HIG Sheets) and Pages' Format sheet ("select the text, tap the Format button, then tap the Text tab", Pages for iPhone, read 2025-09-25 by Pass A). The sheet and its heights are area C's (`a-sheet-and-its-heights.md`); this file designs what is inside.

**Rules shared by all five** (each replaces a fault found on every one of today's project screens, Part 9):
1. **One title per screen**, in the top bar. No heading inside the screen repeats it.
2. **No standing explanation.** No "How this works" line, no paragraph above a field. Help is the screen's More ▸ "Studio help", opened on that screen's topic.
3. **No label beside an input**, and no radio beside a field: labels above, or a row that opens.
4. **No one-line field for text that runs past the width.** A title, a visual note, a source, a reason: each wraps and grows.
5. **Every count against a cap is the studio's own count, under its field** (Part 0): one component on the desk and the phone, its words saying when it is over, never colour alone. Where the typing happens in a text view with no field under it (shape W), the same count stands in the bar at the screen's foot.
6. **Files out** go through the screen's More, in Google Docs' phone shape: "More ▸ Share & export ▸ Send a copy ▸ Word ▸ OK", then the phone's share sheet (Docs Editors Help 6055139, Android and iPhone tabs, as `mobile-instruments-evidence-2026-09-25/export-and-share.md` quotes it). The row is **"Send a copy…"**; when the desk offers two kinds of file for the screen (the shot list's CSV and readable page), it opens Docs' small choice of kind with OK; with one kind it goes straight to the share sheet. Beside it stays the desk's own download row with the desk's own words ("Download CSV"), which saves the file to the phone as Docs' plain "Download" does. Where the browser cannot share a file (`navigator.canShare` with a file returns false, never the browser's name), "Send a copy…" is left out, as area C leaves out any command that can never run there (C §4.2).
7. **Nothing floats over the work** on these screens: no pill, no badge, no banner (area C §1.2 rule 1).
8. **Arabic is an equal.** Every field and every drawn frame takes its text's own direction (`dir="auto"`); an Arabic title in a frame is drawn right to left as YouTube draws it. With today's English chrome, only the writer's words turn; with an Arabic interface (D11, undecided), the whole screen mirrors: Back and chevrons at the right, pointing right and left, Previous and Next traded (HIG Right to left: "next or previous buttons that let people access items in an ordered list need to flip in the RTL context").

---

## Part 3. The screens

Each screen in the owner's order: the jobs, ranked; the precedent; the phone design (layout, sizes, type, the keyboard, English and Arabic). What each replaces is in Part 9. Sizes are for an iPhone 13 in Safari (390×664) unless a line says otherwise; Pixel 7 in Chrome (412×839) is named where it changes what fits. Every screen sits inside area C's map (C Part 1): a 48px top bar with Back, the title, at most one text button and More; rows of 48, 64 or 88; the window scrolls under a sticky top bar; the create button at the bottom trailing corner; a row's acts on ⋯, touch and hold, and a swipe for its one act; one notice at a time at the bottom, with Undo after a removal (C §1.6).

### 3.1 Deliverables (video): a list of what the edit needs

**Jobs, ranked.** 1. Open the one the day needs (the shot list on set, pronunciation before recording). 2. See which are written and which are empty. 3. Send one to the person who needs it.

**Precedent.** A list of places, each a row with its state on line 2 and a chevron: iOS Settings' rows with a value, and the studio's own Hand off rows, "Ready" or "Nothing written yet" (HIG Lists and tables; `PublishView.tsx`'s readiness rows).

**Phone design.**
```
┌──────────────────────────────────────────┐
│ ‹  Deliverables                        ⋯ │ 48
├──────────────────────────────────────────┤
│ Shot list                              › │ 64  line 2: Ready
│ On-screen text                         › │ 64  line 2: 1 entry
│ Quote cards                            › │ 64  line 2: 1 entry
│ Captions                               › │ 64  line 2: 68 captions · untimed draft
│ Translations                           › │ 64  line 2: العربية
│ Pronunciation                          › │ 64  line 2: 3 terms
│ Teaser post                            › │ 64  line 2: Ready
│ Editor handoff                         › │ 64  line 2: Ready
└──────────────────────────────────────────┘
```
- Eight rows of 64 (line 1 the deliverable's name at 17, line 2 at 15 secondary): 48 + 8×64 = **560px**, all on one screen with 104 to spare. The rows and their order are the pack's (`deliverableSpecs.ts`, ADR 0002); a Format that fails a row's gate has no row, never a dimmed one.
- Line 2 is the desk page's own count where the desk has one ("1 entry", "68 captions", the added languages' names), else the Hand off's words for the same item ("Ready", "Nothing written yet"). "Untimed draft" is the captions' own stamp. Pronunciation's "3 terms" has no desk source (Part 6).
- **Shorts export has no row here**: it is merged into "Shorts to cut" (§3.8), which the project's screen already lists (C §3.3). So the project screen's Deliverables count reads 8, not C's 9.
- **More**: "Studio help" (the Deliverables topic). Files go out from each deliverable's own screen and from Hand off.
- **The keyboard**: nothing here raises it.
- **Arabic**: with an Arabic interface the rows take the pack's Arabic words (`deliverablesVocab.ts`), the chevrons point left, the counts sit at the left before them. With today's English interface, a line 2 holding an Arabic language name reads right to left inside its line.
- **A Campaign has no Deliverables screen**: its only deliverable, Translations, is a row of its own among the open document's tools (§2.2).

### 3.2 Shot list: a list of shots, each opening its record

**Jobs, ranked.** 1. On set, step through the shots in script order: read the passage, see what goes over it (Visual, Footage type, Delivery) and where it comes from. 2. Correct a shot's note, source or footage type. 3. Remove a shot. 4. Send the shot list to the editor. (Adding a shot is done where the words are, on the page, as on the desk: the writer selects the passage and adds a shot from the bar above the keyboard, area A.)

**Precedent.** Shape L (Part 2): Apple Numbers' form on iPhone, a row shown as a record with previous and next. StudioBinder, the one shot-list product with a phone use on record, describes the phone as the place to follow the list on set, not to build it: "Track your day's progress on your phone. See what's done, and what's left to do." (studiobinder.com/shot-list-storyboard/, as `mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md` quotes it). The studio has no "done" state for a shot today (Part 7).

**Phone design: the list.**
```
┌──────────────────────────────────────────┐
│ ‹  Shot list                           ⋯ │ 48
├──────────────────────────────────────────┤
│ HOW THE WORD TRAVELED                    │ 32  the section's title
│ “Ottoman and Venetian merchants carri…” ›│ 88  line 1: the passage, 17, one line
│ A trade map, the route drawn in          │     line 2: Visual, 15
│ 3 · 1:02–1:15 · Archival · Voice-over    │     line 3: 15 secondary
│ “in Yemen's coffee houses”             › │ 88
│ …                                        │
└──────────────────────────────────────────┘
```
- Grouped by section in script order, a group only for a section that has shots, as the desk groups them; the group heading is the section's title (Footnote 13, secondary), "[title] (removed)" for a section that is gone, the desk's words. The heading is text, not a button: the way to the page is on the record.
- A row is 88px, top-aligned (Material 3's rule for three lines): line 1 the marked passage in quotes at 17, cut to one line; line 2 the Visual at 15; line 3 at 15 secondary, the desk's derived and chosen values joined by " · ": the shot's number, its start and end ("1:02–1:15", or nothing when the desk shows "—"), Footage type, Delivery; an empty value is left out, not written as "—". A row with no Visual is 64px (two lines). A shot whose words left the script ends line 3 with "Detached" (the Findings word), in words, never by colour.
- **What fits**: 616px under the bar hold one heading and six shots (32 + 6×88 = 560); on a Pixel 7, eight. The desk's table, shrunk, shows one (Part 9).
- **More**: "Send a copy…" (choosing "CSV" or "Readable page", then the share sheet), "Download CSV", "Download a readable page" (the desk's words), then "Studio help".
- **Empty**: "Nothing marked yet." centred, 17, secondary. The rest of the desk's sentence says where to add a shot, which is Help's (principle 12).

**Phone design: a shot's record (S6).**
```
┌──────────────────────────────────────────┐
│ ‹  Shot 3                              ⋯ │ 48
├──────────────────────────────────────────┤
│ “Ottoman and Venetian merchants carried  │ passage row: 17, all of it, up to
│ the beans to their ports, and the word   │ five lines, then cut; tap: the page
│ went with them.”                       › │ at these words (the desk's locator)
│ 1:02 – 1:15 · How the word traveled      │ 15 secondary
│                                          │ 16
│ Delivery                  Voice-over  ›  │ 48  → option list
│ Footage type                Archival  ›  │ 48  → option list
│                                          │ 16
│ Visual                                   │ 20  label 15
│ ┌──────────────────────────────────────┐ │ 48  grows 22px a line
│ │A trade map, the route drawn in       │ │
│ └──────────────────────────────────────┘ │
│ Source                                   │
│ ┌──────────────────────────────────────┐ │ 48
│ Notes                                    │
│ ┌──────────────────────────────────────┐ │ 48
├──────────────────────────────────────────┤
│ Previous shot                 Next shot  │ 56  docked toolbar
└──────────────────────────────────────────┘
```
- **Title**: "Shot" and the desk's own number (the "#" column), "Shot 3" (Part 6).
- **The passage** at the top, whole, at 17, in quotes, in its own direction; under it, 15 secondary, start and end and the section's title. A tap on it pushes the document screen at those words, pulsed as on the desk; Back returns to the record. A detached passage keeps the words it had and says so under them: "These words are no longer in the script." (the Findings note), 15.
- **The two choices** are rows (shape G): label leading at 17, the chosen answer trailing at 17 secondary, "—" when unset (the desk's own empty option); a tap pushes the pack's answers as an option list with a checkmark ("To camera", "Voice-over"…; "Talking head", "Archival"…). Delivery appears only where the pack declares delivery marks, as on the desk.
- **The three lines of text** (Visual, Source, Notes) are full-width fields, the label above at 15, the text at 17, one line at 48px growing a line at a time. No field is cut: today's Visual input is 33px wide (Part 9).
- **Previous shot · Next shot** in the docked toolbar (shape L); at the first shot "Previous shot" is dimmed, at the last "Next shot". The order is the list's.
- **More**: "Remove this shot" (the desk's "Remove this shot row", red, last). It removes at once and the notice at the bottom offers Undo (C §1.6), as the desk removes with ⌘Z behind it; the record then shows the next shot, or goes back to the list after the last.
- **What fits**: the record with a five-line passage is 48 + 140 + 16 + 96 + 16 + 3×68 + 56 = **576px**, one screen with no scrolling.
- **The keyboard**: in Visual, the fields scroll so the focused one sits above the keyboard (280px: the focused field and the two rows above it); the docked toolbar stands down while the keyboard is up. Return in Visual moves to Source, in Source to Notes (`enterkeyhint="next"`), in Notes it is "done". The choice rows raise no keyboard.
- **Arabic**: every field and the passage take their text's direction (`dir="auto"`); an Arabic passage reads right to left in its block. With an Arabic interface the labels are the pack's (المقطع، الصورة، نوع اللقطة، المصدر، ملاحظات، الإلقاء), the rows mirror (label at the right, value and chevron at the left), and "Previous shot" and "Next shot" trade ends (HIG Right to left).

### 3.3 On-screen text: a list of lower thirds, each a frame over its fields

**Jobs, ranked.** 1. Check a name and its role are spelled as they will appear, and see them drawn. 2. Correct one. 3. Set how long it holds. 4. Send the list.

**Precedent.** Shape L for the list; shape F for the record: the record leads with its drawing, as YouTube Studio's edit screen leads with the thumbnail and Google Ads keeps a preview of the ad with its fields (Part 2).

**Phone design.**
- **The list**: rows of 88: line 1 the Name at 17 (or the passage when the Name is empty); line 2 the Role at 15; line 3 the passage in quotes at 15 secondary. Script order, no groups, as the desk. More: "Send a copy…", "Download CSV", "Studio help". Empty: "Nothing here yet." (the desk's first sentence).
- **The record** ("Lower third", the pack's label):
  1. the desk's drawn lower third (the Name line over the Role line) at the full width, 358px, drawn as the desk draws it, "Name" and "Role" in the empty slots;
  2. the passage row (as in §3.2): the quoted words, a tap goes to them on the page;
  3. **Name** and **Role**, full-width fields, labels above;
  4. **Hold on screen**: a row with a stepper (HIG Steppers: "Make the value that a stepper affects obvious"), the label leading, the value and the stepper trailing, in steps of 0.5 from 0.5, the desk's limits. Until the writer sets it, the value shows the pack's default ("5 seconds") in the secondary colour, as the desk's blank field shows it, and the first tap sets it from there. The desk's hint ("How long it stays up. Blank uses the default…") is Help's.
  5. Docked toolbar: "Previous · Next" with the record's noun ("Previous lower third", Part 6). More: "Remove" (red, last), with Undo in the notice.
- **The frame follows the typing**: typing in Name redraws the lower third above; with the keyboard up the screen keeps the frame's two lines and the field in the 280px (frame about 100 + field 68).
- **The keyboard**: Return moves Name → Role → done.
- **Arabic**: the frame draws an Arabic name right to left, as the desk's frame does with `dir="auto"`; with an Arabic interface the labels are الاسم and الصفة.

### 3.4 Quote cards: the same shape, with the source's words

**Jobs, ranked.** 1. Check the quoted words against the source, and pull the source's exact words. 2. Set who said it and where it came from. 3. See the card drawn. 4. Send the text list.

**Precedent.** As §3.3.

**Phone design.**
- **The list**: rows of 88: line 1 the quote (or the passage while the quote is empty), 17, one line; line 2 the Speaker; line 3 the Source, secondary. More: "Send a copy…", "Download the text list" (the desk's words), "Studio help".
- **The record** ("Quote card"):
  1. the desk's drawn card at 358px: the photo slot ("Photo of [speaker]"), the quote, the speaker, the source;
  2. the passage row;
  3. **The quote**: a full-width field that grows, 17, the desk's placeholder "The words shown on the card";
  4. under it, one act row for the state the desk has (tinted text, 48px, as an iOS act row): "Pull the source's exact words", line 2 "from [material]"; or "Link source passage", which opens the Materials list to choose the source and then the material in linking mode (§3.14); or, when the linked source records no quotation, "Open the source", with the desk's sentence "[material] records no direct quotation to pull yet." as the row's line 2;
  5. **Speaker**, **Source** (its placeholder is the source the script already records, as on the desk; the desk's sentence about leaving it blank shows under the field only while it has focus, Material's supporting text "visible only on focus");
  6. **Hold on screen**, as §3.3; the docked toolbar "Previous quote card · Next quote card"; More: "Remove".
- **The keyboard**: the quote is several lines, so Return is a new line in it; Speaker → Source by Return, Source is "done".
- **Arabic**: as §3.3; an Arabic quote in the card reads right to left; labels بطاقة اقتباس، المتحدث، المصدر.

### 3.5 Captions: the untimed draft, read as a list

**Jobs, ranked.** 1. Send the untimed draft to a captioner or translator. 2. Glance at how the lines break, in the original or a translation. (Rare on a phone; nothing here is typed.)

**Precedent.** A read-only list in the grouped style, the facts about the list as its header, as iOS Settings' "About" gives facts as rows (HIG Lists and tables).

**Phone design.**
- Top bar "Captions". Under it, when a translation exists, a row "Language" with the chosen one trailing ("Original (the script)" or "العربية"), a tap pushes the option list (the desk's choices).
- The list's header, Footnote 13, one line: "68 captions · longest line 42 characters · untimed draft" (the desk's meta line and its stamp).
- One row per caption: the number leading in a 32px column at 15 secondary, then its one or two lines at 17 as they will break, top-aligned; 64px for one line, 88 for two. No tap.
- The four facts ("Characters a line 42", "Lines a caption 2", "Reading speed …", "Speaking clock …") are value rows in a last group, the desk's labels leading and values trailing at 17. They are the norms the draft was cut to, so the captioner needs them; they are not explanations, and they sit after the list, where the writer who needs them looks.
- **More**: "Send a copy…", "Download the untimed draft", "Studio help". The desk's blurb ("Real WebVTT or SRT needs the recorded audio…") is Help's.
- **Arabic**: a translation's captions read right to left in their rows, with its chosen numerals.

### 3.6 Translations: a list of languages, each a page of paragraph pairs

**Jobs, ranked.** 1. Write the second language paragraph by paragraph, in spare minutes. 2. Find what changed in the source since, and mark it reviewed. 3. Add a language. 4. For Arabic, set the register and the numerals. 5. Leave a note for the translator, or on this language.

**Precedent.**
- The list of languages and the way one is added: iPhone's own language list, "Go to Settings > General > Language & Region, then tap Add Language, and select a language." (iPhone User Guide, "Change the language and region on iPhone", support.apple.com/guide/iphone/iphce20717a3/ios, read 2026-09-26 through a search result's summary). A list of the languages in use, and at its end a row that adds one from a list.
- The paragraph pairs: the source above its translation, one under the other, as a phone translation screen puts the original over the result. The desk's two columns are a desk layout; at 358px two columns of prose are about 170px each, eight words a line. Shape L's record rule does not apply: a paragraph pair has one field, and the writer works down the whole piece, as on the page.

**Phone design: the languages (S5).**
```
┌──────────────────────────────────────────┐
│ ‹  Translations                        ⋯ │ 48
├──────────────────────────────────────────┤
│ العربية                                › │ 64  line 2: Modern Standard (Fusha) · Arabic-Indic
│ Français                               › │ 48
│ Add a language                           │ 48  tinted act row
└──────────────────────────────────────────┘
```
- One row per added language, the name as the desk shows it (its own script, "العربية"); line 2, for Arabic only, the register and the numerals when set (the desk's words), and "[n] to re-check" when the source has changed under it (Part 6). A row's menu (⋯, touch and hold): "Remove [language]" (red), the desk's act, with Undo in the notice.
- **"Add a language"** is the list's last row (iPhone's place), tinted as an act. It pushes the languages not yet added, as a list with a search field at its top (C §1.6), each row the language's name as the desk's catalogue holds it; a tap adds it and opens its page.
- Empty: only the "Add a language" row, with "Nothing here yet." above it (the desk's first sentence).
- More: "Studio help". The desk's blurb ("Type or paste each one — the studio never translates…") is Help's.

**Phone design: one language's page.**
```
┌──────────────────────────────────────────┐
│ ‹  العربية                             ⋯ │ 48
├──────────────────────────────────────────┤
│ Register                  Unspecified ›  │ 48  (Arabic only) → option list
│ Numerals                      Western ›  │ 64  line 2: 0123456789 in the family
│                                          │ 24
│ A WORD YOU ALREADY KNOW                  │ 32  the section's title
│ Source changed — re-check.  Mark reviewed│ 48  only when it has
│ Every morning, most of the planet says a │ 15 secondary: the source paragraph
│ word it borrowed…               2 marks  │ its marks, a tinted 48px target
│ ┌──────────────────────────────────────┐ │ 17: the translation, grows, in the
│ │ كل صباح، يقول معظم سكان الكوكب كلمة… │ │ target language's direction
│ └──────────────────────────────────────┘ │
│ Kept as-is: qahwa ✕                      │ chips, 15, each ✕ a 48px target
│ … the next paragraph                     │
│ Add a note                               │ 48  act rows, at the section's foot
│ Add a note on the العربية                │ 48
└──────────────────────────────────────────┘
```
- **The settings of the language** first: Register and Numerals as option-list rows (the desk's choices and its digit samples), for Arabic only, as on the desk. "Remove العربية" is the page's More, red, last.
- **Then the piece, section by section**, headed by each section's title (32px). Under a section whose source changed since it was last confirmed, a row with the desk's sentence at 15 and "Mark reviewed" as its trailing text button.
- **Each paragraph pair**: the source paragraph at 15 in the secondary colour, whole, read-only; then the translation, a full-width field at 17 that grows, its direction the target language's (Arabic right to left). Where the source paragraph carries marks (a comment, a source link, a screen note, a shot), "[n] marks" (the desk's stamp) sits at the trailing end of the source's last line; one mark opens it, several open a short list. The phrases kept as-is follow as chips with their ✕ ("Stop keeping "[phrase]" as-is", the desk's name).
- **The two notes** are act rows at the section's foot, the desk's words; a tap turns the row into its field ("Note for the translator", "Note on the العربية"), label above, as the desk reveals them.
- The desk's two column heads and the standing hint under the language's head ("Local to Arabic — a translation and a keep-as-is mark here never change your script.") go: the source's grey text over the field says which is which, and the hint is Help's.
- **The keyboard**: the page scrolls so the field's caret line sits above the keyboard with as much of its source paragraph above it as fits in 280px (a five-line source, 100px, and a three-line translation, 92px, both fit). Return is a new line inside a translation, as on the desk; the next paragraph is a tap away, or Safari's own up and down arrows where it draws its form row (K10).
- **Arabic**: an Arabic source (a project written in Arabic, translated into English) reads right to left in its grey block and the English field left to right under it; each block takes its own direction. With an Arabic interface the settings rows mirror.
- **A Campaign** opens the same screens from its "Translations" row, section by section of the Message.

### 3.7 Pronunciation: a list of terms, each a record

**Jobs, ranked.** 1. Before and at the recording, check how a name is said. 2. Add a name heard or looked up on the day. 3. Send the list to the voice.

**Precedent.** Shape L (Numbers' form); the create button for a new record (C §1.6).

**Phone design.**
- **The list**: rows of 64: line 1 the term at 17; line 2 "Say it like" (the respelling, "chur-NOH-bil") at 15 secondary, or the IPA when there is no respelling. The desk's order. The create button (56, bottom trailing), named "Add a term" (the desk's words). More: "Send a copy…", "Download CSV", "Studio help". Empty: "No terms yet." (the desk's first sentence).
- **What fits**: nine terms on the first screen (616 ÷ 64); the desk's list, shrunk, shows one term at 276px (Part 9).
- **The record**, titled with the term: five full-width fields, labels above in the desk's words: "Term", "Say it like", "Transliteration (optional)", "IPA (optional)", "Variant (optional)"; the respelling's example stays as its placeholder ("chur-NOH-bil"). The docked toolbar "Previous term · Next term". More: "Remove [term]" (red, last), Undo in the notice.
- **Adding**: the create button pushes a new record with "Term" focused and the keyboard up; 280px hold Term, Say it like and Transliteration (3×68 = 204). Return moves field to field; on "Variant" it is "done". Back keeps the term; an empty new term is not kept (Numbers keeps no empty record either way; Part 7).
- **Arabic**: every field `dir="auto"`; an Arabic term reads right to left while its respelling in Latin letters reads left to right.

### 3.8 Shorts to cut: one list for the marked moments, each a frame over its words

**Jobs, ranked.** 1. Title each Short, write its cover line and description. 2. See it as it will play. 3. Send the list to the editor. (Marking a Short is done on the page: the properties sheet's "Mark as a Short".)

**Precedent.** Shape L and shape F. A Short plays full screen on a phone, so its full preview is the phone's whole screen (F2's full-screen form).

**Phone design.**
- **The list**: rows of 88: line 1 the Short's own title, or the section's title while it has none, 17; line 2 its opening line, 15; line 3 its estimated length and where it falls ("0:42 · Appears at 3:10", the desk's clock and the Inspector's "Appears at"), 15 secondary. More: "Send a copy…", "Download CSV", "Studio help". Empty: "Nothing marked yet."
- **The record**, titled with the section's title:
  1. **The frame, small**: the desk's 9:16 plate with the cover line and the duration badge, drawn 308px high (half of the 616 under the bar) and so 173px wide, centred. A tap opens the whole frame (plate, title, grey bars, description) full screen at the phone's own size, which is the size a Short is watched at; a swipe down or Close returns.
  2. **The Short's words**, the section's text read-only at 15, its first three lines, and the row goes to the page at the section (the desk's locator).
  3. **Opening line**, **Title**, **Cover line**, **Description**: full-width fields, labels above in the desk's words; each field's help (the desk's "Its first seconds.", "The line it is posted with. Hashtags go in here.") shows under it only while it has focus.
  4. Docked toolbar: "Previous Short · Next Short". More: "Remove mark" (the properties sheet's own act, here too because this screen is the Short's; one command in two menus, as the desk puts one command in its menu bar and its palette), "Studio help".
- The desk's pace sentence ("Each duration is counted at 150 words a minute…") is Help's; "Set your own pace" lives in the properties sheet's Document group, where the pace is set.
- **The keyboard**: 280px hold the focused field and the one above it; the frame scrolls away above them. Return moves Opening line → Title → Cover line → Description (several lines, Return is a new line).
- **Arabic**: an Arabic cover line is drawn right to left on the plate; fields `dir="auto"`.

### 3.9 Teaser post: one frame over two fields

**Jobs, ranked.** 1. Write the caption that announces the episode. 2. Say in words what the picture shows. 3. See the post drawn.

**Precedent.** Shape F. YouTube's own post composer on a phone is the destination, and the desk's frame already copies its order (channel row, words, then the square picture).

**Phone design.**
- The desk's frame at 358px: grey channel row, the caption, the 1:1 picture plate (358×358) with the Picture words. About 480px, so on an iPhone 13 the fields begin just under the first screen; the writer scrolls to them, and the frame redraws as they type.
- **Picture**: a full-width field that grows (the desk's one-line input clips a sentence). **Caption**: a field of several lines that grows.
- **Premiere time**: a row with the time trailing ("September 15, 2026 at 6:00 PM", or "Not set"), and a chevron: a tap pushes Packaging's Premiere time, where it is set (one home; the desk reads it back from there too).
- More: "Studio help". No file goes out from here; Hand off carries "Teaser post".
- **The keyboard**: in Caption, 280px hold the caption's field and the Picture field's last line; the frame scrolls away.
- **Arabic**: the caption and picture words take their own direction in the fields and the frame.

### 3.10 Editor handoff: a page to read

**Jobs, ranked.** 1. Read what the editor will read, before sending. (It is the file "Hand to my editor", made by Hand off.)

**Precedent.** A read-only document on a phone: a top bar and the text, nothing else (C §1.2 rule 1).

**Phone design.** The desk's page, whole, at the phone's reading measure: section titles at Title 3 (20), the script at 17, each shot's facts as value lines at 15 (the shot list's column heads as their labels), each lower third and quote card as the desk prints it ("LOWER THIRD: …", "FULLSCREEN: …"), then "Names and terms", "How to say it", "Shorts to cut", "Captions". The desk's stamp "Read only" goes: a page with nothing to type in says so itself (principle 12). More: "Studio help". The file goes out from Hand off ("Editor pack").

### 3.11 Packaging: the video as the feed shows it, over its parts

This is the screen the owner named ("no single common sense with input and readability"). It is the phone's first job for a video writer (Part 1): a phone is where the viewer meets the title.

**Jobs, ranked.** 1. Try a title, see it as a viewer's phone shows it (where it is cut), choose one. 2. The same for the thumbnail's words. 3. Write and finish the description: add the chapters, the sources and the sponsorship line. 4. Check the chapters meet YouTube's rules and rename them. 5. Tags. 6. The pinned comment. 7. The premiere time. 8. Read the Arabic rendering check and the story spine.

**Precedent.**
- **YouTube Studio's phone edit screen**: "Thumbnail" first, then "Title" (100 characters), "Description" (5,000), and the rest (support.google.com/youtube/answer/57407, iPhone tab, read 2025-09-25 by Pass C). The picture leads, the words follow, each part in its own row.
- **Google Ads' phone "Edit ad"**: a group per kind of asset, "+ Add headline" at the end of the headlines, and "a preview icon" that "shows potential ads built using your assets" (support.google.com/google-ads/answer/9438230, read 2026-09-26). Several candidates for one slot, added at the group's end, previewed as they will show.
- **The iOS option list** for choosing one of several: "a checkmark" on the chosen row (HIG Lists and tables).

**Phone design: the Packaging screen (S5, shape F).**
```
┌──────────────────────────────────────────┐
│ ‹  Packaging                           ⋯ │ 48
├──────────────────────────────────────────┤
│ ┌──────────────────────────────────────┐ │ 16 margin
│ │                                      │ │
│ │         OLDER THAN ENGLISH           │ │ 201  the thumbnail plate (16:9 at 358),
│ │                                12:04 │ │      the chosen thumbnail text, the badge
│ └──────────────────────────────────────┘ │
│  ◯  The word on your coffee cup is older │ 44   the chosen title, cut where the
│     than English                         │      phone feed cuts it
│     ▭▭▭▭▭▭▭▭  ▭▭▭▭                      │ 24   grey bars: channel, counts
│                                          │ 16
│ TITLE                                    │ 32
│ The word on your coffee cup is older   ✓ │ 64   the text, up to two lines, cut
│ than English                             │
│ Why "coffee" came from Arabic            │ 48
│ Add another title                        │ 48   tinted
│ About 60 characters usually show — an    │      footer, Footnote 13
│ estimate.                                │
│ THUMBNAIL TEXT                           │ 32
│ OLDER THAN ENGLISH                     ✓ │ 48
│ Add another thumbnail text               │ 48
│ 3–5 words is the convention.             │      footer
│                                          │ 24
│ Description                            › │ 64   line 2: its first line
│ Chapters                     6 · Met   › │ 48
│ Tags                                   › │ 64   line 2: the first tags
│ Pinned comment                         › │ 64   line 2: its first line
│ Premiere time    Sep 15, 2026, 6:00 PM › │ 48
│                                          │ 24
│ Arabic rendering check      None found › │ 48
│ Story spine                            › │ 48
└──────────────────────────────────────────┘
```
- **The frame** is the desk's "Mobile" surface ("A phone feed: a wide thumbnail with the title beneath it, on the narrowest screen"), because on a phone that is the surface the writer holds; it draws the chosen thumbnail text and the chosen title, cut at the real width as the desk's frames are (their rule: truncation shows itself, nothing false is drawn). A tap on it opens **Preview** (below). With 16px above and below it takes about 300px.
- **What fits on the first screen**: 48 + 300 + 32 + 64 + 48 + 48 = **540px**: the video as the feed shows it, both titles and "Add another title". On a Pixel 7 the thumbnail group is in view too.
- **Title and Thumbnail text are option lists of candidates.** Each candidate is a row: its text at 17, up to two lines and then cut, a checkmark trailing on the chosen one; a candidate over the cap adds a second line with the desk's words ("12 characters too many"), a thumbnail text its word count ("3 words"). A tap opens the candidate's screen (below); the row's swipe is its one act, "Choose" (C §1.6), which moves the checkmark. There is no delete, as on the desk ("the line you rejected on Tuesday is still there on Friday", `PackagingView.tsx`). "Add another title" / "Add another thumbnail text" end each group (Google Ads' "+ Add headline", the desk's words), and push a new candidate's screen with the keyboard up.
- **Each group's footer** is the destination's rule, one sentence, the desk's words: "About 60 characters usually show — an estimate." and "3–5 words is the convention." (shape G). The cap's source sentence ("YouTube Help: video titles have a limit of 100 characters.") goes with the count, on the candidate's screen, where the desk puts `CapSource` under the field.
- **The other parts are rows that open their own screens**, in the desk's order, their state trailing or on line 2.
- **More**: "Preview", "Studio help" (the Packaging topic, the desk's "Where these numbers come from").

**A title's screen (S6, shapes F and L).**
```
┌──────────────────────────────────────────┐
│ ‹  Title 2                     Choose  ⋯ │ 48   "Chosen", dimmed, on the chosen one
├──────────────────────────────────────────┤
│ [the frame: plate 201, title block 68]   │ 269  this candidate, drawn
│ ┌──────────────────────────────────────┐ │ 16
│ │Why "coffee" came from Arabic         │ │ 48   grows; 17
│ └──────────────────────────────────────┘ │
│ YouTube Help: video titles have a limit  │      Footnote 13: the count (when not
│ of 100 characters.                       │      quiet) above the cap's source
├──────────────────────────────────────────┤
│ Previous title                Next title │ 56
└──────────────────────────────────────────┘
```
- The frame draws **this** candidate, not the chosen one (the desk's "Show title" flipper, made the screen itself). The primary act in the top bar is **"Choose"** (the desk's "Choose [n]"); on the chosen candidate it reads "Chosen" and is dimmed.
- **The keyboard**: with it up, 280px: the screen keeps the frame's title block (the title's lines as the feed cuts them, 68px), the field (48 to 92) and the count line in view, and the picture scrolls away above. So the writer sees the cut move as they type. The docked toolbar stands down. Return is "done" (a title is one line).
- The thumbnail text's screen is the same, with the **Thumbnail only** frame (the plate with the words over it, the duration badge and the desk's two cover zones drawn over it, "Duration badge" and "Progress bar (once partly watched)") and the word count.

**The Description screen (shape W).**
- One text view under the top bar at 17. The desk's appends are the bar at the screen's foot (44px, riding the keyboard): at its leading end **"Add"**, a menu with the desk's three acts ("Add the chapters", "Add the sources", "Add a sponsorship line"), each dimmed with the desk's reason when it has nothing to add; at its trailing end the count. The description has two caps (5,000 characters and 5,000 UTF-8 bytes, ADR 0208), so the count shows both running numbers, as the desk does, on a second line: the bar is 60px while the text is past the quiet threshold or the two numbers diverge.
- **"Add a sponsorship line"** opens a sheet (C §5.1, medium height) with the desk's two fields, "Who funded or supplied this" and "What they restricted, if anything", labels above, their examples as placeholders; its bar holds "Cancel" and "Add". Its footer is the one derived fact, the desk's words: "This script marks a sponsor read: [section]." or "This script marks no sponsor read." The desk's advice after it (the FTC and the disclosure in the video) is Help's.
- The two cap sources and "Plain text: nothing you type here is styled." are Help's; a text view with no formatting bar shows the second itself.
- **Before "Show more"**: the desk's fold preview becomes a frame in Preview (below), with the rest of the drawings.

**The Chapters screen (shape G).**
- First group: the destination's three rules as value rows, the desk's finding text leading and "Met" or "Not yet" trailing, in words (the desk's rule: the word carries the state).
- Then one full-width field per chapter, its label above being its start and length ("0:00 · 12 s"), the text the chapter's name (the desk's "Chapter at 0:00"). The group's footer: "The times are estimates." (the desk's last sentence; the rest of its note is Help's).
- The Keyboard: Return moves to the next chapter's name.

**Tags** and **Pinned comment** are writing screens (shape W): Tags with its count (500 characters, the desk's cap), "Separated by commas." as the text view's placeholder; Pinned comment with no count (YouTube publishes no limit, as the desk says by showing none).

**Premiere time**: the row opens the phone's own date and time picker (a `datetime-local` input), the platform's control for a date (HIG Pickers). Its footer, the destination's rule, one sentence, the desk's source line.

**Arabic rendering check**: the row's value is "None found" or "[n] found"; it pushes the list of what was found, one row per hazard with the desk's message. **Story spine**: pushes a read-only grouped list, each place the angle shows up as a heading and its text under it, "Nothing written yet." where empty (the desk's words). The desk's two meta sentences are Help's.

**Preview (F2, pushed).** The desk's five surfaces one under another, each headed by its label, then the description's "Before "Show more"" frame: a phone scrolls, so the desk's tab strip over one frame becomes all of them in a column (principle 13: no mode tabs without a purpose). "Mobile" and "Thumbnail only" are phone-sized and are drawn at their real size. "Search", "Suggested" and "Home feed" are desk surfaces, wider than a phone: each is laid out at its real width, so its cut is the real cut, and drawn scaled down to 358px, as a page's thumbnail is (Part 7 lists this as open). The desk's "Show title" and "Show thumbnail text" flippers are not needed here: each candidate's own screen draws that candidate.

**Arabic.** An Arabic title is drawn right to left in the frame and cut at its end, as YouTube cuts it; an Arabic thumbnail text is drawn right to left on the plate. The description's byte count is the one an Arabic writer meets first (two bytes a letter), which is why it shows. With an Arabic interface the rows mirror and the checkmark sits at the left.

### 3.12 Hand off: what goes in, then one act

**Jobs, ranked.** 1. Send the folder, or one pack of it (the editor's), from the phone. 2. See what is ready and what is empty. 3. Choose what goes in. 4. Choose the delivery language. 5. In a job of several documents, choose which.

**Precedent.**
- The choice: a grouped list of items with a tick each (HIG Lists and tables, rows with a checkmark), the pack's presets as a choice row (shape G).
- The act: one primary act in the top bar's trailing end (C §1.6; HIG Toolbars, "Only specify one primary action, and put it on the trailing side of the toolbar"), then the phone's share sheet, as Pages' "Send Copy" ends there (`export-and-share.md`, Pages for iPad, "Send a document").

**Phone design.**
```
┌──────────────────────────────────────────┐
│ ‹  Hand off             Make the folder ⋯│ 48
├──────────────────────────────────────────┤
│ Delivery language            English  ›  │ 48  (only when there is a choice)
│ Package for               Editor pack  ›  │ 48  → option list of the presets
│                                          │ 24
│ THE SCRIPT                               │ 32  the folder's label
│ ✓ Script                                 │ 64  line 2: Ready
│   Script with its sources                │ 64  line 2: Ready
│ THE PACKAGING                            │ 32
│ ✓ Packaging text                         │ 64
│   Teaser post                            │ 64
│ WHAT THE EDIT NEEDS                      │ 32
│ ✓ Hand to my editor                      │ 64
│ ✓ Shot list                              │ 64
│ …                                        │
│ THE WRITER'S OWN MATERIAL                │ 32
│   Brief                                  │ 64  line 2: Ready
│   Research                               │ 64
│   Comments                               │ 64
│ 3 documents · 35 files · about 65 KB     │      footer, Footnote 13
└──────────────────────────────────────────┘
```
- **The act**: "Make the folder" (the desk's words; "Making it…" while it works), dimmed with the desk's reason when nothing is ticked. When the folder is made, the phone's share sheet opens with it (Save to Files, Mail, WhatsApp, AirDrop); where the browser cannot share a file, it downloads, and the notice at the bottom says so with the desk's sentence (C §1.6). A refusal ("Nothing was written. The folder is made in one piece or not at all:") is an alert with its reasons, since work was not done (C §1.6: an alert at the moment).
- **Package for**: the recipe's presets (the video's "Editor pack", "Translator pack", "Captioner pack"; the Campaign's "For the client", "For the designer", "For the developer"), as an option list; choosing one ticks its items, as the desk's buttons do; the row shows the preset whose items are exactly the ticked ones, or "—".
- **What goes in**: one group per folder, headed by the folder's label (the desk's "The script"; its file-system name `01-script/` is in the made folder, not on the screen). Each item a row of 64: a checkmark leading when ticked (the tap toggles it), the item's label at 17, line 2 "Ready" or "Nothing written yet" (the desk's "What's ready", merged here, §2.2); an item with nothing written is dimmed and cannot be ticked, as on the desk. The desk's item notes and file names are the made folder's own start page and Help's; the tag "yours — off unless you say so" is said by the group's heading.
- **Which documents** (only in a job of several): a group before "What goes in", one row per document, ticked, line 2 the desk's "[Format] · about [size]".
- **Before you hand off**: only a finding that would stop the folder shows, as the first group, headed by the desk's lead sentence "Something here would stop the folder being written." The desk's other findings ("… has something written in it and is being held back") restate what the rows already say (an unticked row reading "Ready"), so the phone does not repeat them (one fact, one home).
- **Gone to Help**: "Never in the folder" (§2.2); the desk's note about unsaved edits cannot arise on a phone, which saves as it changes (ADR 0247 point 7).
- **The keyboard**: nothing here raises it.
- **What fits**: the two choice rows and the first folder are on the first screen; the video recipe's fourteen items are 14×64 + 4×32 = 1,024px, so the list scrolls under the sticky bar with "Make the folder" always in view.
- **Arabic**: the screen's words stay in the studio's interface language whatever the delivery language (the desk's rule, `PublishView.tsx`); with an Arabic interface the checkmarks sit at the right.

### 3.13 Brief: the few lines the piece is decided by

**Jobs, ranked.** 1. Read the brief before writing. 2. Fill it from the file the client or producer sent. 3. Write or correct a line. 4. (Campaign) Choose the aim, the reader's awareness and how worn the claims are. 5. (Campaign) Read the brief back to the client on a call and mark it confirmed.

**Precedent.** Shape G: labelled full-width fields one under another (Material 3's "Text fields with adjacent labels"), a choice as a row that opens an option list with each answer's help as its second line (the iOS option list).

**Phone design.**
```
┌──────────────────────────────────────────┐
│ ‹  Brief                               ⋯ │ 48
├──────────────────────────────────────────┤
│ The one idea                             │ 20  label 15
│ ┌──────────────────────────────────────┐ │ grows, 17
│ │The English word "coffee" is a        │ │
│ │reshaped version of an Arabic word.   │ │
│ └──────────────────────────────────────┘ │ 16
│ Who it's for                             │
│ ┌──────────────────────────────────────┐ │
│ What they should do                      │
│ ┌──────────────────────────────────────┐ │
│ The angle                                │
│ ┌──────────────────────────────────────┐ │
└──────────────────────────────────────────┘
```
- **Fields** in the profile's order, labels above at 15, the desk's labels; the text at 17, growing. Each field's help (the desk's one-sentence help line) shows under it only while it has focus; its example is the placeholder. The video's four fields with two lines each are 48 + 4×(20 + 70 + 16) = **472px**, the whole brief on one screen.
- **The Campaign's choices** are rows: "What this copy must do", "What the reader already knows", "How worn the claims are", each with its answer trailing ("Not decided yet" until chosen); a tap pushes the option list, "Not decided yet" first, then each answer with its help as line 2 (the desk's words).
- **The read-back**: "The brief in your own words", a field; once it has text, an act row under it, "Mark confirmed"; after, a value row "Confirmed on 26 Sep 2026" (the desk's words, the date in the reader's locale). Editing the read-back takes the mark down, as on the desk.
- **Fill from a file**: the screen's More ▸ "Fill from a file…" (the desk section's name, "Fill this brief from a file") opens the phone's file picker (.txt, .md, .docx; Files, and on Android Drive). The outcome opens as a sheet (C §5.1) with "Done": "Filled 3 fields: The one idea, Who it's for, The angle." and, when the file held passages no field names, "These have no field here. They are yours to place:" with each passage under its sender's heading, selectable to copy (the desk's words).
- **Gone**: the "How this works" line, the runtime pointer (the runtime is set in the properties sheet), and "It pins to the promise strip while you write." (the promise line's place on a phone is area A's properties sheet, C §3.3).
- **More**: "Fill from a file…", "Studio help".
- **The keyboard**: a block field takes Return as a new line (as the desk's textareas); "What they should do" and "Tone of voice" are one line and move on with Return. With the keyboard up, the focused field and its help line sit above the keyboard; a field of eight lines (176px) still fits in 280 with its label.
- **Arabic**: fields `dir="auto"`; a brief written in Arabic reads right to left in each field. With an Arabic interface the choice rows mirror.

### 3.14 Materials: catch a source, read it, mark it, use it

**Jobs, ranked.** 1. Catch material: a file or photo, a web address, a pasted passage (C's job 4). 2. Read a source, alone or beside the writing. 3. Mark a passage with a keyword, or put it into the writing, cited. 4. Link the writing's words to the source's words, and follow a link either way. 5. Keep the source's citations. 6. Rename or remove a source.

**Precedent.**
- The list and the page: Notes' list of notes opening a note; the material's page as a reading screen, text and a top bar.
- The source's marks, links and citations behind an icon at the top: Kindle on iPhone, "tap on the 'Notes' icon at the top. You'll see all the highlights… Tap on a highlight to go to that page" (TechWiser, read 2026-09-26; a secondary source).
- Acts on selected words: a web page cannot add to the phone's own menu at the words, so the studio's acts go where they are in view at the same time (`reference/patterns/the-edit-menu-on-a-selection.md`, HIG Edit menus; the corpus's Q1). On the page that place is the bar above the keyboard (area A). A source is read, not typed into, so no keyboard is up: the same acts stand in a docked toolbar at the screen's foot (Material 3 Toolbars: a docked toolbar for a screen's acts) for as long as words are selected.
- A source beside the writing: Apple's nonmodal sheet ("Notes on iPhone and iPad uses a nonmodal sheet", HIG Sheets), area C's panel rule (C §1.6).

**Phone design: the list (S5).**
- Rows of 64: line 1 the title at 17; line 2, 15 secondary: "Used" or "Unused" (the desk's words), then " · " and what the material is, in its own terms: the web address's host ("en.wikipedia.org"), the kept file's name ("interview.pdf"), or nothing for pasted text.
- The create button, named "Add a material"; its sheet holds the desk's three ways in: "From a file…" (the phone's file picker, which offers Photos and the camera, C §1.2 rule 3), "From a web address…", "Paste text". Each new material opens its page, the address field or the text focused, as the desk opens it in the pane.
- A row's menu (⋯, touch and hold): "Read beside the script" (it opens the document with the material's sheet over it), "Remove "[name]"" (red), the desk's own tree menu. The swipe is "Remove", with Undo in the notice (the desk restores it and its links with ⌘Z, ADR 0244 §6).
- Empty: "No materials yet" (the desk tree's sentence).

**Phone design: a material's page (S6).**
```
┌──────────────────────────────────────────┐
│ ‹  How the Word "Coffee" Crossed…  ▤   ⋯ │ 48  ▤ "Sources and passages"
├──────────────────────────────────────────┤
│ en.wikipedia.org/wiki/Coffee             │ 48  web materials only: a link, 15
│ How the Word "Coffee" Crossed Three      │ the source's text at 17, the
│ Languages — the dictionary dates the     │ reading measure, 16px margins
│ English word to 1598…                    │
│ …                                        │
├──────────────────────────────────────────┤  while words are selected only:
│ Keyword            Insert into the writing│ 56  docked toolbar
└──────────────────────────────────────────┘
```
- **The title** is the top bar's; "Rename" in More puts it in place in the bar as a field, as area C renames a project (C §3.3). The page's own title field and the desk's H1 go.
- **The text** fills the screen at 17. A kept file with no text (a PDF, a photo) shows its name as a row; "Open "[name]"" opens it in the phone's own viewer.
- **Selecting words** (the platform's own touch selection) shows the docked toolbar at the foot with the desk's acts: **"Keyword"** (the desk's "+ keyword" control, in a sheet at medium height with the keyboard up: the selection's keywords as chips with their ✕, a field with the document's keywords as suggestions, "Done" in the sheet's bar), and **"Insert into the writing"** (dimmed with the desk's reason when there is nowhere to put it). The phone's own menu (Copy, Look Up, Share) stays at the words above. The toolbar goes when the selection does.
- **Linking** (started from the writing's words, area A): the page opens in linking mode, the docked bar at the foot holding the desk's "Linking from the script", the writing's words in quotes on one line, "Cancel" at its leading end and "Link selection" at its trailing end, dimmed until words are selected here (88px). The desk's instruction sentence is Help's.
- **"Sources and passages"** (▤, the one icon before More; C §4.1 allows one): a sheet at the large height, the desk's four lists as groups:
  - "Sources": each a full-width field ("Link or citation", the desk's placeholder), "Add another source" as the group's last row; a source is removed by its swipe and reordered by drag in the list's edit mode ("Edit" at the group header's trailing end, "Done" to leave it), since "People appreciate being able to reorder a list" and "In iOS and iPadOS, people must enter an edit mode before they can select table items" (HIG Lists and tables). The desk's ▲ ▼ ✕ buttons stay as the rows' menu for screen readers.
  - "[n] keywords in this source": grouped by keyword, a row per passage: the quote on line 1 (two lines, then cut), "Attached · Linked to the script" on line 2. A tap is "Go to the words": the sheet closes and the page shows them selected. The row's menu: "Insert into the writing", "Remove keyword".
  - "[n] linked passages": a row per link: "In this source" and its quote, "In the script" and its quote, the state line. A tap is "Go to the script"; the menu: "Reattach source" (with words selected on this page), "Unlink".
  - "Linked to [n] sections": a row per section; a tap goes to it; the swipe is "Unlink".
- **More**: "Rename", "Edit" (a material whose text is the writer's own), "Open "[name]"", "Download", "Replace with a new version" (a kept file), "Read beside the script", then "Remove "[name]"" (red, last): the desk's own menu (`MaterialReader.tsx`). The address opens by tapping it, as a link does, so the desk's "Open in new tab" is that tap.
- **Editing the text** ("Edit"): the keyboard comes up and the page follows the document screen's rule for a page being typed in (area A's bar above the keyboard); editing ends when the keyboard goes, as on the desk it ends with a click away. No "Done" button is added: the owner removed the desk's (principle 11).
- **Arabic**: a source in Arabic reads right to left; the passages and quotes take their own direction; the address stays left to right (`dir="ltr"`, as the desk).

**Phone design: a material beside the writing (shape S).**
- The document screen with a sheet at the medium height over its lower half; the page above stays live, with its caret (Notes' nonmodal sheet). The sheet's bar (48): "Close" at the leading end, the material's title, and at the trailing end "Open in full" (the desk's icon and name; it pushes the material's page) and More.
- The sheet's More lists the project's materials by title with a checkmark on the one shown (the desk's View ▸ "Read beside" rows), so the writer changes source without leaving the page.
- Selecting words in the sheet brings the same docked toolbar, at the sheet's foot. "Insert into the writing" puts the passage at the page's caret above, cited.
- Reached from: the document's View options ▸ "Materials beside the script" (area A; the desk's word); a passage link on the page (the desk's way back, ADR 0244 §5: the sheet opens on the source with the linked words shown); the Materials row menu's "Read beside the script".

### 3.15 The properties sheet: Inspector, Comments, Craft

**Jobs, ranked.** 1. Work the section the caret is in: switch its takes, set its role, mark it a Short, see its length against a cap. 2. Answer the team's comments. 3. Mark and pay off promises; add a held beat; see the section's sources. 4. The document's facts and its runtime target. 5. The craft methods, ideas and memory (rare on a phone).

**Precedent.** Pages' Format sheet on iPhone: the selected thing's controls in a sheet, its kinds of control on tabs at the sheet's top ("select the text, tap the Format button, then tap the Text tab", Pages for iPhone, read 2025-09-25 by Pass A). A segmented control for the tabs: "Consider a segmented control to switch between closely related subviews", "in a toolbar or inspector pane", and "no more than about five segments on iPhone" (HIG Segmented controls, read 2026-09-26). The sheet itself and its heights are area C's and area A's (`a-sheet-and-its-heights.md`).

**Phone design: the sheet.** Grabber; a 48px bar holding the segmented control "Inspector · Comments · Craft" (three segments of equal width, 17) and "Close"; the medium height first, so the section being inspected stays in view above; drag up for the large height.

**Inspector** (a grouped list, the section's groups first, the most used first):
```
│ HOW THE WORD TRAVELED                    │ 32  the section's title
│ Role                          Middle   › │ 48  → option list (the Format's roles, "No role")
│ Awareness                  Not marked  › │ 48  (only where the Format has a ladder)
│ Short                              [●○]  │ 48  switch; "Mark as a Short"
│ Appears at                        3:10   │ 48  (only when marked)
│ Words                              142   │ 48
│ Length          6 characters too many    │ 48  (only with a cap), footer: whose limit
│ Runtime                   about 1 min    │ 48  (spoken Formats)
│ TAKES                                    │ 32
│ Take                           2 of 3  › │ 48  → the takes list
│ Add take                                 │ 48  tinted act row
│ KEYWORDS                                 │ 32
│ [etymology ✕] [trade routes ✕] [+ keyword]│ chips, 48 targets
│ SOURCES                                  │
│ …                                        │
│ DOCUMENT                                 │  last
```
- **The section's group**: headed by its title; Role and Awareness as option-list rows; **Short** as a switch in its row (HIG Toggles: "Use the switch toggle style only in a list row"), the desk's toggle made the platform's; "Appears at" under it when on; Words, Length (the desk's count sentence as the value, its limit's source as the group's footer, one sentence), Runtime.
- **Takes**, directly under the section's facts: a row "Take" with "2 of 3" trailing (the desk's "{position} of {count}") pushes the takes page inside the sheet: an option list, "In the section now · [preview]" with its checkmark, then each kept take (the writer's name for it, else its time and preview); a tap puts that take in the section. A take's menu: "Say why" (pushes the desk's two fields, "Name for this version", "Why you wrote this version"), "Remove". Then the groups "Removed" (each with "Restore" as its swipe, "Say why" in its menu) and "Lost their place" ("Use here", "Remove"). "Add take" is the act row under "Take", dimmed while the section is empty (the desk's rule). The desk's ‹ › buttons beside the count become the list: a phone chooses from a list rather than stepping blind.
- **Keywords**: the desk's chip control as it is (the chips wrap at any width; each chip and "+ keyword" is a 48px target). A chip's name pushes "Sections tagged "[keyword]"", a row per section that jumps to it.
- **Carried in** (Campaign, a pillar's lane section): a row per document carrying the lane's keyword; a tap opens it.
- **Sources**: a row per source link: line 1 the material's name, line 2 the source's quote, line 3 the state ("Source attached · Manuscript attached"). A tap pushes the link's page: both quotes, then act rows "Go to passage", "Go to source", "Reattach manuscript" (with words selected in the section), "Unlink" (red).
- **Notes** (a Campaign's hand-off note, the recipe's own label): a full-width field with the recipe's hint as placeholder; the footer "[n] of [total] sections have one." The desk's blurb is Help's.
- **Promises**: "Mark as setup" as an act row; then the desk's lists as groups ("Open", "Kept elsewhere", "Open elsewhere", "Kept here", "Paid off"), a row each (the setup's words, and "Set up in [section]" or "Paid off in [section]" on line 2), the row's one act as its swipe ("Payoff here" on an open one, "Reopen" on a paid one) and all of its acts in its menu.
- **Held beats**: a row per beat (its seconds, its intention); reordered by drag in edit mode (the desk's "Move earlier", "Move later" stay in the row's menu); "Add Held Beat" as an act row pushing the desk's form (a number field "Duration in seconds" with the numeric keyboard, "Playable intention (optional)"), its bar "Cancel" and "Add Held Beat".
- **Document**, last: value rows "Format", "Length", "Time", "Words", "Plays", "Created", "Updated", "Imported"; "Status" as an option-list row (the desk's chips, as a choice); "Runtime target" and "Pace" as number fields (`inputmode="decimal"`), label leading and the field trailing, as iOS Settings puts a short value field in its row. "Set your own pace" is the Pace field itself. The desk's method notes and the "No runtime target yet…" sentence are Help's.
- **The promise line** the desk pins over the page, which area C moves into this sheet (C §3.3): a read-only row "Promise" at the top of the Document group, its line 2 the joined promise, for the types that have one. Area A owns the placement.
- **No section selected**: the section's groups show one row, "No section selected." (the desk's words), and the Document group stays.

**Comments.**
- In a shared project, a segmented control "All comments · For you" under the sheet's bar (the desk's two tabs), and a button "All types" (a menu of "All types" and "Resolved", the desk's words) at its trailing end.
- Thread cards as the desk draws them, full width: the author and time, the text, the replies, "Resolve" (or "Re-open") at the card's top trailing end, More (Edit, Delete, Link to comment). A tap on a card picks it: the page above scrolls to its words and lights them, as a comment in Docs' list goes to its place. The picked card shows the reply field at its foot; with the keyboard up the sheet takes the large height and the field and "Reply" sit above the keyboard.
- Writing a new comment starts on the page (area A: the words, then the bar above the keyboard).

**Craft**: the sheet's third page is a grouped list of three rows, "Method", "Ideate", "Memory", each pushing its page inside the sheet (iOS Settings' push inside a sheet, C §5.1). The desk's second tab strip inside Craft would be tabs within tabs on a 390px sheet. On each page the desk's cards stack in one column: the method pickers as rows of 88 (name, summary, credit), an open method's checklist as rows with checkmarks, the act ruler's "Acts" as a four-segment control, Ideate's cards one under another, Memory's Spark field, Worries (a field with "Park it", rows with a checkmark and "Let it go" as the swipe) and "Lines you kept".

**Arabic**: the section title, quotes and comments take their own direction; with an Arabic interface the rows mirror, the switch sits at the left, the segmented control's order reverses.

### 3.16 The shelf sheet: Findings and Rhythm

**Jobs, ranked.** 1. Before hand-off, go through the writing checks one by one: fix, ignore, or leave. 2. See what kinds of finding there are and how many. 3. Read the rhythm of the sentences and the lanes (rare on a phone).

**Precedent.**
- Going through findings one at a time: Google Docs for Android's spelling check, "Spelling suggestions will show at the bottom", "tap Change", "tap Ignore", and "More… Change all / Ignore all" (support.google.com/docs/answer/57859, Android tab, read 2026-09-26). The acts at the page's foot, the words in view above them.
- The kinds and their counts: a list of groups with a count, as Mail lists its mailboxes (HIG Lists and tables).

**Phone design: the sheet.** Grabber; a bar with the segmented control "Findings · Rhythm" and "Close"; the medium height.

**Findings.**
```
│ 12 to look at                  Run again │ 48  the desk's readout and its button
│ All                                  12 › │ 48
│ Filler                                4 › │ 48
│ Echoes                                2 › │ 48
│ Superlatives                          3 › │ 48
│ …                                        │
│ Ignored                               5 › │ 48  last
│ Clichés, Filter words and Superlatives   │ footer (Arabic writing only)
│ read English word lists, so they find    │
│ nothing in Arabic. Every other check…    │
│ Find sections by role                  › │ 48
```
- The first row is the desk's readout ("Not run yet", "Nothing flagged", "[n] to look at") with "Run" or "Run again" as its trailing text button.
- One row per kind that has findings, in the desk's order, the count trailing, "All" first and "Ignored" last. A kind pushes its findings inside the sheet: rows of 88, line 1 the flagged words in quotes, line 2 the check's sentence, line 3 the section's title.
- The desk's two conditional notes stay as the list's footer, one sentence each, because each stops a clean list from being read as a clean pass (ADR 0004); they say what was not checked, not how to work.
- The desk's structural search ("Role", "Condition") is the row "Find sections by role", pushing the two choices as option-list rows and the matching sections as rows under them.
- **A tap on a finding** lowers the sheet and shows the finding at the page's foot, the words selected on the page above it (Docs' spelling check):
```
│ Filler · "very"                        ✕ │ 13 secondary
│ "very" adds little here.                 │ 15
│ Remove          Ignore             More  │ 48  the fix (when there is one), Ignore, More
```
  The fix button carries the desk's fix label ("Remove", or the replacement); "Ignore" ignores this one; More holds "Ignore all" and, on a spelling finding, "Add to Names and terms" (the desk's `ADD_TO_TERMS_LABEL`). After an act the next finding of that kind comes; Google's help does not say how Docs moves on, and names no next or previous arrows, so this step is the studio's (Part 7). ✕ ends the round and returns the sheet. About 110px, over the page's foot, where Docs puts its own.
- **Ignored** pushes the ignored findings, each with "Restore" as its swipe and in its menu.

**Rhythm.**
- "Sentences": one row per section, the desk's strip of bars at the full width (358px, 32px tall), the section's title above it at 15 and the desk's stats line under it at 13 ("12 sentences · avg 14 · 4-31 words").
- Then each lane the Format declares, as a group headed by the lane's name ("Sections", "Keywords", "Promises", "Shorts", "Held beats", "Takes", "Awareness"): one row per card in section order, line 1 the section's title, line 2 the card's meta in the desk's words ("Setup · No payoff marked", "3 takes", the awareness rung). A tap lowers the sheet and goes to the section. The desk lays the cards along a time line; a phone lists them (no sideways scroll, §2.2).
- "Exposure" stays one bar across the width, its segments the marked shots, with the desk's caption as the group's footer; "Curves" stays its strip across the width.
- The lanes' empty sentences keep only their first clause ("No promises marked yet.").

### 3.17 Cuts: what was cut, to bring back

**Jobs, ranked.** 1. Find a cut section or take and bring it back. 2. Read a cut before bringing it back.

**Precedent.** Area C's Trash (C §2.4), copied from Notes' Recently Deleted: a pushed list, "Restore" as the row's swipe towards the leading edge and in its menu. Opening an item to read it first, then restoring from there: Pages' versions on iPhone, "pick a version → Preview → … Restore" (`review-history-trash-properties.md`, Pages for iPhone).

**Phone design.**
- Top bar "Cuts". A search field at the top of the list, scrolling with it (C §1.6), "Search cuts" (the desk's), shown once there is a cut.
- Cut sections: rows of 88, line 1 the section's title, line 2 the start of its text (15, one line), line 3 "Cut 3 minutes ago" (15 secondary).
- Group "Removed takes": rows of 88, line 1 the take's start, line 2 "from "[section]"" or "from a removed section", line 3 "Cut 2 days ago".
- Swipe towards the leading edge: "Restore"; the row's menu: "Restore". A cut section goes back into the script; a take goes back as a kept take on its section (the desk's rule).
- A tap pushes the cut, whole and read-only at 17, with "Restore" as the top bar's text button.
- Empty: "No cuts yet." (the desk's first sentence; its second explains). No match: "No cuts match your search."
- The keyboard: only the search field raises it.

### 3.18 Version history, and one version

**Jobs, ranked.** 1. Go back to an earlier version, or read what changed since. 2. Name the draft as it stands. 3. Name or note a version.

**Precedent.** Notion on a phone: "Click the ••• icon at the top of your page. Tap Version history. You'll see a full list of versions organized by time." Pages for iPhone: the Versions button, "pick a version → Preview → Save a Copy / Restore / Close" (both as `review-history-trash-properties.md` quotes them). Google Docs keeps it off the phone ("To see version history, open a document at docs.google.com on a computer."); the studio keeps it (principle 17), in Notion's and Pages' shape. Area C puts it at the document's More (C §3.3).

**Phone design: the list (S5).**
```
┌──────────────────────────────────────────┐
│ ‹  Version history                     ⋯ │ 48
├──────────────────────────────────────────┤
│ ┌ Name this draft ─────────────────────┐ │ 48  a field; Return names it
│ Only show named versions            [○]  │ 48  switch
│ NAMED VERSIONS                           │ 32
│ First full draft                       › │ 64  line 2: Sep 20, 4:12 PM · 1,240 words
│ TODAY                                    │ 32
│ 4:12 PM                                › │ 64/88  line 2: 1,240 words; line 3: its note
└──────────────────────────────────────────┘
```
- "Name this draft": a full-width field (the desk's placeholder) whose keyboard Return is the desk's "Name this draft" button (`enterkeyhint="done"`), as the desk's Enter submits. It is there only in a writer's own project, as on the desk.
- "Only show named versions" is a switch in its row (HIG Toggles).
- The desk's groups: "Named versions", then "Today", "Yesterday", dates. A row: line 1 the name, or the time under a day heading; line 2 the words count, or in a shared project the editors (a colour dot and a name each); line 3 the change note, when there is one.
- "Show older versions" (a shared project with more) is an act row at the list's end.
- Empty: "No saved versions yet." (the desk's first sentence).

**Phone design: a version (S6).**
- The page as it was, read-only at 17, the desk's marks: additions underlined, removals struck through inline, in each author's colour where known. Its header, 13 secondary: "Compared with the page as it is now." (the desk's line).
- Top bar: the version's name or time; trailing **"Restore"** (Pages' word and the desk's). Restore asks first, as the desk does, in an alert: "Restore this version?" with the desk's second sentence for a shared version ("The page as it is now stays in the history."); for a saved version the desk's sentence names "Cmd-Z", which a phone does not have (Part 6).
- More: "Name this version" / "Rename this version", "Say what changed" / "Edit what changed" (a sheet with the one field, "Save" and "Cancel" in its bar).
- Docked toolbar: "Older · Newer" (Part 6), moving through the list without going back.
- Back returns to the list; the desk's "Return to manuscript" is Back.

### 3.19 Names and terms; Keywords

**Names and terms: jobs.** 1. Check how the project spells a name. 2. Add one. 3. Rename one in every document.

**Keywords: jobs.** 1. See where a keyword is used, and go there. 2. Rename a keyword everywhere (typing an existing keyword's name merges the two).

**Precedent.** Shape L for both (Numbers' form, the create button for Names and terms); the rename result as a list of the documents changed, each opening its document, as the desk lists it.

**Phone design: Names and terms.**
- The list: rows of 64, line 1 the word or name at 17, line 2 "What it is" at 15 secondary. The create button, "Add a word" (the desk's). Empty: "Nothing here yet." (the desk's first sentence; the rest is Help's).
- The record: "Word or name" and "What it is" as full-width fields; under them the act row "Rename in every document", dimmed until the word is changed and not empty (the desk's rule). After a rename, a group with the desk's result: "“[from]” is not in any document.", or the summary line and one row per document changed ("[n] places", the document's title), each opening it.
- The docked toolbar: "Previous word · Next word". More: "Remove [word]" (red, last): it removes the row, never the word from the writing, as on the desk.

**Phone design: Keywords.**
- The list: rows of 64, line 1 the keyword, line 2 "[n] places in [m] documents" (the desk's count). No create button: keywords are put on sections (the properties sheet) and on passages (a material's page). Empty: "Nothing marked yet."
- The record, titled with the keyword: the keyword as a full-width field; the act row "Rename in every document"; while the typed name is already a keyword, the desk's sentence under the field, "“[name]” is already a keyword here, so the two become one.", since it says what the act will do. Then the group "Places": a row per place, line 1 "[document] · [section]" or the passage's quote, line 2 "Section" or "Passage" (the desk's stamp); a tap opens it.

**Arabic, both**: fields `dir="auto"`; an Arabic keyword or name reads right to left in its row.

### 3.20 The Campaign's own instruments

The owner's principle 3: each type gets its own instruments, never the video's skeleton. The Campaign's project screen shows Brief, Sequence, Materials, Names and terms and Keywords, and under the open document "Translations" and "Cuts" (C §3.3; §2.2). Its documents are Messages, ads, emails, pages and sheets, each one continuous page (ADR 0014) with its sections in the Format's roles.

**The Sequence (S5, shape L).**
- *Jobs*: 1. Check the order and the spacing of the emails. 2. Say why each is there. 3. Open one to write it.
- *Precedent*: shape L. The desk's own rule stands: no send, no date, no time zone (Kit's convention, as the desk records it, `SequenceView.tsx`).
- *The list*: rows of 88 in the project's order: line 1 the email's title at 17; line 2 "Day 3" (the desk's running day, when a gap is set); line 3 "Why this one is here" at 15 secondary, one line. Empty: "No emails yet." (the desk's sentence up to its dash; the create button makes one).
- *The record*, titled with the email's title: a row "Open [title]" that pushes the document; "Days after the one before" as a stepper row (a whole number that moves by one, HIG Steppers; not on the first email, as on the desk); "Why this one is here" as a full-width field. Docked toolbar: "Previous email · Next email" (the profile's own noun, "email").
- *C3's unbuilt remains*: "the inbox row" is, on a phone, the Newsletter's Preview (F2) drawing the subject and the dek as the phone's own mail list shows a message, at its real width; "the timeline shelf" is this list grouped under day headings ("Day 0", "Day 3"), as a phone lists a schedule. Both wait on C3's own unit.

**The ad documents (C1, landed): Google search ad, Microsoft search ad, Meta ad.**
- *Jobs*: 1. Write a headline or a description against its cap and see it as the reader will. 2. Keep several headlines for Google to choose from.
- *Precedent*: Google Ads' phone "Edit ad": a group per asset kind, a count under each field, "+ Add headline", a preview icon (Part 2).
- *The design*: the ad's page is the page (area A): its sections are its slots, each headed by its role ("Headline", "Description", "Display path"), one under another, which is Google Ads' column of fields already. What a phone adds, asked of area A (Part 5):
  1. **The count where the typing is.** On the desk the count against a slot's cap is the Inspector's Length row beside the page. On a phone the properties sheet is closed while typing, so the same count (Part 0) stands at the trailing end of the bar above the keyboard for a section whose Format declares a cap, in the Inspector's Length words ("6 characters too many of 30", `SectionCapRow`). This is one rule for every capped Format (the ads' slots, a thread's posts), not an ad feature (principle 15).
  2. **Preview behind an icon in the document's top bar**, Google Ads' "preview icon": the ad card (the desk's frame, `AdCardLens.tsx`) drawn full screen (F2) at the phone's width, which is the width a Google result and a Meta feed card are read at; a tap on a slot goes back to the page at that section (the desk's contract). Area A decides the icon's place (C §4.1 allows one icon before More).
  3. Adding a headline is the page's "Add section" with the role (area A), as Google Ads adds one at the group's end.

**The unbuilt instruments of the Campaign (C2 to C7), at the level each needs now.** Each is `deviated` on the roadmap with its remains unbuilt (roadmap rows 12 to 18). A phone plan cannot design an instrument whose desk form is not built without inventing it (principle 19); it can say which phone shape each takes, so the unit that builds it builds the phone too.

| Instrument (roadmap) | Built today, and its phone place | The unbuilt remains, and the phone shape they take |
|---|---|---|
| C2 The web page, the Section-Stack | the five typed sections and the paginated page: the page (area A), the outline sheet | the responsive page frame: Preview (F2), the page drawn at the phone's width, one of the frame's widths |
| C3 The email and its sequence | the sequence and its days: the Sequence screen above | the inbox row and the timeline shelf: as above |
| C4 The product-copy grid, the Microcopy Grid | keyed sections and the keyed export: the page, a section's heading its key | the key-to-string table: shape L, a row per key (the key at 15 in a fixed-width face, the string at 17), a record with Key, String and its count, and Notes |
| C5 The Naming and Tagline Studio | one candidate per line: the page | the gallery with its shortlist tray: shape L with a "Shortlist" group above the rest; how a candidate is moved into it needs its own precedent (Part 7) |
| C6 The Line and Fragment Bench | the lines and their takes: the page, and the takes in the properties sheet (§3.15) | the bench and the canonical-plus-variants link: shape L, a row per line with its versions' count, a record with the line and each version under it with its count |
| C7 The Long Sales-Page Editor | the blocks and the awareness lane: the page, the Awareness row (§3.15), the Awareness lane (§3.16) | the ribbon, the framework rail, the page frame: the ribbon is the Awareness lane's list; the framework rail is Craft ▸ Method's copy scaffold (§3.15); the page frame is Preview (F2) |

**The naming sheet and the line sheet** (built as pages): the page (area A), each candidate or line a section; Skim (area A) reads them as a list.

---

## Part 4. Desk elements with no place of their own on a phone, and where each job is

Nothing is dropped from the studio (principle 17): each element below loses its desk form, and its job has a named place.

| Desk element | Why it has no phone place | Where its job is |
|---|---|---|
| Each view's H1 repeating the top bar's title | one title per screen (rule 1) | the top bar |
| "How this works" under every title; the blurbs and standing notes (the deliverables' blurbs, Packaging's meta lines and FTC notes, the Shorts pace sentence, the Translations column hint, the Brief's standing help, the lanes' second sentences, the Findings row notes) | standing explanation (principle 12) | the screen's More ▸ "Studio help", opened on that screen's topic; a field's own help under it while it has focus |
| The shot list's table, its column heads and per-row inputs | a table wider than the phone (704px in 342, Part 9) | the list and the shot's record (§3.2) |
| The list beside one preview (on-screen text, quote cards, Shorts export) | two panes side by side | the record, its frame at its top (§3.3, §3.4, §3.8) |
| "Shorts export" as a page of its own | one job in two places | "Shorts to cut" (§3.8) |
| Packaging's "Chosen / Choose [n]" radios beside each title input | a 12px radio and label beside a 264px input | the option list's checkmark, the row's swipe "Choose", and "Choose" in the candidate's top bar (§3.11) |
| Packaging's preview tab strip and its two flippers | one frame at a time behind tabs | Preview, all surfaces in one column; each candidate's own screen (§3.11) |
| Packaging's two sponsor fields in the description's section | inputs whose only use is one appended line | the "Add a sponsorship line" sheet (§3.11) |
| Hand off's "What's ready" list | the same items as "What goes in" | line 2 of each item (§3.12) |
| Hand off's non-blocking findings, "Never in the folder", the item notes, the file names, the "yours — off unless you say so" tag | restate the rows, or explain | the rows, the group heading, the made folder's start page, Help (§3.12) |
| Hand off's unsaved-edits note | a phone saves as it changes (ADR 0247 point 7) | cannot arise |
| The Brief's file section at the top of the page | a standing form for a rare act | More ▸ "Fill from a file…" (§3.13) |
| The Brief's runtime pointer, and "It pins to the promise strip while you write." | a pointer and an explanation | the properties sheet's Document group (§3.15) |
| A material's title field under a top bar that already shows the title | two titles | the top bar, renamed in place (§3.14) |
| A material's Sources ▲ ▼ ✕ icon buttons | arrows for order (principle 13: "arrows are stupid") | drag in the list's edit mode; the row's menu for screen readers (§3.14) |
| The desk's selection popup under the words in a source | a web page cannot put acts in the phone's menu at the words, and a second popup there would stand over the system's | the docked toolbar at the foot while words are selected (§3.14) |
| The Properties dock's tab strip; Craft's second tab strip | tabs within tabs on a 390px sheet | a segmented control; Craft's three pages pushed inside the sheet (§3.15) |
| The Inspector's nine cards | cards laid for a 300px column | one grouped list, the section's groups first (§3.15) |
| The takes switcher's ‹ › buttons | stepping blind through versions | the takes list (§3.15) |
| Held beats' "Move earlier" / "Move later" icons | arrows for order | drag in edit mode; the row's menu (§3.15) |
| Findings' filter chips and the Role / Condition selects beside them | a row of chips and two selects over a list | the kinds list, and "Find sections by role" (§3.16) |
| Findings' "Ignore" and "Ignore all" on each row, over the snippet | two buttons per row, overlapping its words at 342px (Part 9) | the finding bar at the page's foot (§3.16) |
| Rhythm's lanes laid along a time line | sideways layout | one list per lane (§3.16) |
| The version lens's "Return to manuscript" | a second way back | Back (§3.18) |
| The "Name this draft" button beside its field | the keyboard's return key does it | the field's Return (§3.18) |
| Each page's row of download buttons at its top | acts for the rare job placed first | the screen's More (rule 6) |
| The "Read only" and "Untimed draft" stamps | a label for what the screen already shows, or a state said twice | gone for Editor handoff; the Captions list's header line |
| Per-row "Remove" buttons in lists (terms, names, shots, notes) | a destructive act on every row | the record's More, and the row's swipe where it is the one act (C §1.6) |

---

## Part 5. What this plan asks of others

### 5.1 Of area A (the page)

1. **The count against a section's cap, on the bar above the keyboard**, trailing, in the Inspector's words, for every Format that declares a cap (the ads' slots, a thread's posts). While the properties sheet is closed it is the only place a phone writer sees it (§3.20).
2. **A Preview icon in the document's top bar** for a Format whose Preview is a frame (the ad card), Google Ads' preview icon; area A decides whether it is the one icon C §4.1 allows before More (§3.20).
3. **The selection's studio acts on the bar above the keyboard** must include the ones that make area B's records: add a shot, add on-screen text, add a quote card, a keyword, link to a source, a comment (`the-edit-menu-on-a-selection.md` step 5). "Link to a source" opens the Materials list to choose the source, then the source in linking mode (§3.14).
4. **The finding bar at the page's foot** (§3.16) takes the place of the bar above the keyboard while a round of findings is on, and the keyboard stays down until the writer taps into the page.
5. **The promise line** as a read-only row in the properties sheet's Document group (C §3.3 moved it into the sheet; §3.15 proposes the row).
6. **Materials beside the script** stays a row of View options; a passage link on the page opens the material's sheet with the words shown (§3.14).

### 5.2 Of area C (the frame), where this plan differs

1. **Deliverables' count on the project screen is 8, not 9**: "Shorts export" merges into "Shorts to cut" (§2.2, §3.1).
2. **"Studio help" in every S5 and S6 screen's More**, opened on that screen's topic. C §4.2 puts Help on the Library's and the document's More only. The desk links Help from every view ("How this works"), and principle 12 moves every screen's explanations into Help, so each screen needs its door to them. It is one row, last.
3. **A Campaign's "Translations" is a row of its own** among the open document's tools, where a video shows "Deliverables" (§2.2): a list of one row is a tap that does nothing.
4. **An S6 record has a docked toolbar at its foot** (Previous · Next), which C's map names ("with Previous and Next") and places nowhere; §2.3 puts it at the foot, Material 3's place for a subsequent page's acts.

### 5.3 Of the desk (found here; a phone plan does not rule the desk)

1. **"Shorts to cut" and "Shorts export" are one job in two places** on the desk too (the tree group and the deliverable page).
2. **One count, two wordings**: `CharacterCount` says "12 characters too many — YouTube's limit is 100."; the Inspector's `SectionCapRow` says "6 characters too many of 280" (principle 15, one pattern).
3. **One state, three sentences**: a detached passage reads "These words are no longer in the script — check the line before this is used." (shot list), "These words are no longer in the script. The quote above is what it said when you marked it. Check it before this is used." (screen notes), and "These words are no longer in the {documentWord}." (Findings).
4. **"Make this a Short document"** is declared in the pack (`deliverableSpecs.ts`, `shortDocument`) and no button for it was found in the files read (the inventory's note). If it is reachable elsewhere, the Short's record (§3.8) should carry it in its More; if not, it is a half-built act (principle 17).
5. The standing explanations the phone moves to Help are the same on the desk (area C §11.4 point 1 says the same of Preferences).

---

## Part 6. Words a phone needs that no studio source holds

Each goes through `vocabulary.test.ts` and `ai-writing-signs.md` before it lands.
- A record's title: "Shot 3" (the desk's number with a noun; the desk says "shot row" only in an accessible name).
- The docked toolbar's words: "Previous shot" / "Next shot", "Previous lower third", "Previous quote card", "Previous term", "Previous Short", "Previous title", "Previous word", "Previous email" (the profile's noun); "Older" / "Newer" for versions.
- "[n] terms" (Pronunciation's line 2 on the Deliverables list); "[n] to re-check" (a language's line 2).
- "Send a copy…" (Google Docs' words) and its two choices on the shot list, "CSV" and "Readable page".
- "Sources and passages" (the material's sheet and its icon's name).
- "Keyword" (the docked toolbar's button; the desk's control reads "+ keyword").
- "Fill from a file…" (the desk's section is named "Fill this brief from a file").
- "Find sections by role" (the Findings row for the desk's structural search).
- "Add" (the description's append menu).
- "Sentences" (the heading over the rhythm strips).
- "Open [title]" (the Sequence record's row).
- The passage row's accessible name, "Show in the script: “[words]”".
- The restore alert's second sentence for a saved version on a phone: the desk's "Your current draft stays one Undo (Cmd-Z) away." names a key a phone does not have.
- The empty choice's word: the desk's "—" for Delivery and Footage type, shown as a row's value; the Brief uses "Not decided yet" for the same state (one thing, two words).

---

## Part 7. Open points

1. **A shot's "done" state.** StudioBinder puts following the shoot on the phone ("See what's done, and what's left to do."); the studio has no done state for a shot. A phone on set is where it would be used. It is a new capability: the owner's ruling, then an ADR (principle 19).
2. **The desk surfaces in Packaging's Preview** (Search, Suggested, Home feed) are wider than a phone. This plan draws each at its real width, scaled to 358px, so the cut is true but the type is small (about 0.6×). The alternative is a pinch to zoom on the frame. Needs a look on a device.
3. **A Short's frame in its record** is drawn 173×308, with the full-screen frame a tap away. The half-height is this plan's; no source sets it.
4. **The naming shortlist** (C5): how a candidate is moved into a shortlist on a phone needs its own precedent before C5 is built.
5. **Sharing after the folder is made.** A page may open the share sheet only straight after a tap: `navigator.share()` needs "transient activation" (MDN, Navigator.share; not re-read in this pass). Making the folder takes time, and the tap may have expired by then. If the share is refused, the top bar's button becomes "Send" for the made folder and a second tap opens the sheet. Device check **K-B1**.
6. **Safari's own form row above the keyboard (K10)** takes 44px more. Every keyboard-up layout here was checked at 236px too: a record's focused field and its label (68) and the row above it still fit; the title screen's title block, field and count (136 to 180) still fit; a translation's five-line source and three-line field (192) still fit.
7. **An empty new term** (Pronunciation, Names and terms): this plan drops a new record left empty on Back. No source was read for Numbers' own behaviour.
8. **Skipping a finding without acting.** Docs' help names Change, Ignore and More only. The studio moves to the next finding after an act; whether the bar needs "Next" is open.
9. **Catching material from another app.** A web app can receive a share from another app only through Web Share Target: Android, an installed app, "Experimental" (`choosing-files.md`); nothing on iPhone. The phone's job 4 (C §1.1) would use it. A new capability, for the owner (belongs to no area).
10. **The frame over the field while typing** (§2.3 shape F) is the studio's own mechanism; the sources read show neither precedent doing it. The owner's look decides.
11. **"Remove mark" in the Short's record** puts the properties sheet's command in a second menu. The desk puts one command in several menus (menu bar, palette, context menu), so it is not a second implementation.
12. **A web material's address as a link** (a tap opens it) where the desk shows an editable field; editing it is More ▸ "Edit".

---

## Part 8. Which owner principles shaped which decisions

| Principle | Decisions |
|---|---|
| 2, a studio is its instruments | every screen is named by and built around the act: "Choose" a title, "Make the folder", "Mark reviewed", "Pull the source's exact words", "Restore"; the Findings round is an act at the page's foot, not a table of rows; the Brief's first act is "Fill from a file" |
| 3, each type its own instruments | the Campaign gets its own screens (Sequence, the ads' count and card, the read-back), not the video's Deliverables list; a Campaign's one deliverable is a row of its own; the unbuilt C2 to C7 each take their own phone shape (§3.20) |
| 6, copy the whole shape, control with its place | each shape copies one product's phone form with its place: Numbers' records with previous and next, YouTube Studio's picture over fields, Google Ads' groups with "+ Add headline", Docs' "Send a copy" and spelling bar, iPhone's "Add Language", Kindle's notes behind a top icon, Pages' Format sheet tabs, Notes' swipe to restore; the count stays the desk's GOV.UK component under its field; the desk's radio does not move into another container: choosing becomes the option list's checkmark, the row's swipe (C's row rule) and "Choose" as a candidate screen's one primary act at the top bar's trailing end (HIG Toolbars) |
| 7, form follows convention, mechanisms may be designed | the frame kept in view over the field while typing a title; the frame drawn per candidate |
| 8, whole journeys | catching a source ends in reading it beside the writing and inserting it; linking goes from the page's words to the Materials list to the source's words and back; hand-off ends in the share sheet |
| 9, the full thing | every desk act has a phone place (Part 4); no "basic" phone version of any instrument |
| 10, the form factor whole | the map first (Part 2), five shapes before screens, desk views merged (Shorts), split (Packaging's parts), dropped as places (the H1s, the stamps) |
| 11, every control earns its place | counted per screen: the shot list 6 shots against 1; Packaging's first screen holds the job; Hand off's findings only when they block; no "Done" on a material |
| 12, no explainers | every "How this works", blurb and standing note to Help; help under a field only while it has focus; a footer only for the destination's rule |
| 13, the studio's feel | drag for order (sources, held beats); progressive disclosure (a part's own screen, Craft's pages); the Inspector acts on the section with the caret; no tabs within tabs |
| 14, readable by everyone | 17px text, 48px targets, the count's words carry the state, today's 12px radios gone |
| 15, the class, not the case | five shapes, eight shared rules; one count component; one files-out rule; one passage row; one record toolbar |
| 17, never half-drop | Part 4's table; "Set your own pace", "Never in the folder", the sponsor fields, the takes' removed and lost lists each keep a place |
| 19, the written plan | no new capability designed (a shot's done state, Web Share Target, a naming shortlist are open points) |
| 5 and 22, Arabic as an equal, plain words | every screen written for right to left; no Arabic word invented; the desk's own words kept and every new word listed (Part 6) |

---

## Part 9. What this replaces

Today's screens, captured 2026-09-26 in headless WebKit as an iPhone 13 (390×664) and Chromium as a Pixel 7 (412×839) from the tutorial project, a new Campaign and an Arabic project; boxes from `getBoundingClientRect`. Files: `phone-plan-B/today/ios-*.png` and `android-*.png`, the measures in `today/ios-measures.txt`, `ios-measures-2.txt` and the Android pair. Today's project screens are window columns that do not follow the keyboard, so with the keyboard up they keep 664 − 336 = 328px of the screen, less their 56px top bar.

| Screen | Today (iPhone 13 unless named) | Files |
|---|---|---|
| Every project view | an H1 (22px) repeats the top bar's title (17px) at y 80; a 12px "How this works" at y 115; the column's own scroller, so Safari's bars never shrink | `ios-*.png` |
| Shot list | a 704px table in a 342px column, scrolled sideways; one shot visible (the table 200 to 437); the Visual input **33px wide**, Source 37, Notes 32; Delivery and Footage type selects 13px | `ios-shot-list.png`, `android-shot-list.png`, `ios-ar-shot-list.png` |
| On-screen text | one entry is 372px tall; the preview's heading at y 612, under the fold | `ios-on-screen-text*.png` |
| Quote cards | one entry is **579px** tall, taller than the 608px column; its preview below it | `ios-quote-cards*.png` |
| Captions | 6,325px column (Android 6,186) | `ios-captions*.png` |
| Translations | 5,126px column (Android 4,928); Register and Numerals as 25px selects; paragraphs in two columns | `ios-translations*.png`, `ios-campaign-translations.png` |
| Pronunciation | one term is **276px** tall, five 41px placeholder-only inputs and a Remove button; all terms open at once | `ios-pronunciation.png` |
| Shorts export | 1,795px; one Short's entry 927px tall; its preview after it | `ios-shorts-export*.png` |
| Teaser post | the preview heading at y 470, its body from y 524 | `ios-teaser-post*.png` |
| Editor handoff | 9,429px with a "READ ONLY" stamp in the H1 | `ios-editor-handoff*.png` |
| Packaging | **4,756px** column (Android 4,689); the title's candidates are 41px inputs 264 to 274px wide at 15px beside a 12px radio (12×12) and a 12px label ("Chosen", "Choose 2"); the first title input at y 283, after three lines of 12px notes; the preview and its five tabs at the column's foot. With the keyboard up the 41px input shows the title's first 30 or so characters (264px at 15px) and no drawing of it | `ios-packaging*.png`, `android-packaging*.png`, `ios-ar-packaging.png` |
| Hand off | 4,918px; the top bar shows the **document's** name ("The word for coffee"), the H1 "Hand off"; five findings of 56 to 80px each before the first choice; a 73px sticky footer with the facts line over the column | `ios-hand-off*.png`, `ios-ar-hand-off.png` |
| Brief | the file field and "Fill the fields it names" before the first field (y 205 to 298); each field's 12px help paragraph standing above it | `ios-brief*.png`, `ios-ar-brief.png` |
| Campaign brief | the objective's choices as 12×12 radios, below every platform's target size | `ios-campaign-brief*.png` |
| Sequence | "No emails yet — File > Add document starts one.", naming a menu a phone does not have | `ios-campaign-sequence.png` |
| Materials | the project list with the branch open; a material's page repeats the title as a 22px field under the top bar's title; the Sources inputs at 12px; ▲ ▼ ✕ at 24×24 | `ios-materials-list.png`, `ios-material.png` |
| Names and terms | the H1, "How this works", "Add a word" and a 72px empty sentence | `ios-names-and-terms.png` |
| Keywords | each keyword's group is 232px: a 41px field, a 31px rename button, a count line and 65px place rows | `ios-keywords.png` |
| Cuts | the navigator's panel, its list starting below the fold at y 562 | `ios-cuts*.png` |
| The properties sheet | an empty 50px band over the tab strip; the Inspector's cards as the desk draws them | `ios-inspector*.png`, `ios-inspector-comments.png`, `ios-inspector-craft.png` |
| The shelf sheet | after "Run", each finding's "Ignore" and "Ignore all" stand over its snippet | `ios-shelf*.png` |
| Version history | reached from the tree's "Versions" row, which opened the properties sheet's history over the page | `ios-versions*.png` |

---

## Sources read for this file

- Apple HIG, read 2026-09-26 (saved in `phone-plan-B/sources/`): Text fields, Text views, Segmented controls, Pickers, Toggles, Steppers, Labels; from Pass A's saved set: Lists and tables, Sheets, Edit menus, Toolbars.
- Material 3, Text fields (saved), Lists, Toolbars (Pass A's saved set).
- Google Ads Help 9438230, the phone app's "Edit ad", read 2026-09-26.
- Google Docs Editors Help 57859, Android tab, spelling check, read 2026-09-26.
- iPhone User Guide, "Change the language and region on iPhone" (iphce20717a3), through a search result's summary, 2026-09-26.
- Apple Developer Forums thread 798087 (keyboard 346pt with suggestions, 301pt without, iPhone 11), read 2026-09-26.
- TechWiser, Kindle highlights on iPhone (secondary), through a search result's summary, 2026-09-26.
- From the record, not refetched: `mobile-instruments-evidence-2026-09-25/` (export-and-share, production-tools-on-phones, review-history-trash-properties, tables-and-boards, choosing-files), `reference/patterns/a-table-or-grid-on-a-phone.md`, `reference/patterns/the-edit-menu-on-a-selection.md`, YouTube Help 57407 (Pass C), Numbers for iPhone "Enter data using forms" (Pass C).
- The studio's code, for what it can do only: `phone-plan-B/inventory-*.md`, and `CharacterCount.tsx`, `formats.ts`, `roadmap.md` rows 7 and 12 to 18, read here.
- New research entries are in `docs/studio/research/phone-instrument-screens.md`.
