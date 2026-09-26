# Area C: the phone app's map, and everything around the writing (2026-09-26)

Opus 5.5 · subagent · 2026-09-26. A design pass, not a fix pass (the owner's correction in the brief). The studio's code was read only for what the studio can do; every layout below starts from the writer on a phone and from the phone apps that do the same jobs. Today's screens are only in Part 10, "What this replaces".

**Status:** complete. Part 1 (the map) comes first, so areas A and B design their screens inside it; Parts 2 to 9 design each screen; Part 10 is what this replaces; Part 11 lists what the builder and the main session need.

**Sizes used throughout** (every value traces to a source; nothing is set "a little under"):
- Type: the phone type scale in `packages/ui/src/tokens/warraq.css`, which is Apple's default sizes (HIG Typography): Body 17, Subheadline 15, Footnote 13, Caption 12, Title 3 20, Title 2 22, Title 1 28. A bar's title and a row's first line are 17px; semibold for a bar's title (HIG's Headline style is 17pt semibold).
- Targets: every control at least 48×48px, which meets Apple's 44pt and Material's 48dp (ADR 0247 point 9).
- Side margin: 16px (Material's compact margin, 16dp; ADR 0247 point 5).
- Safe areas: bars pad by `env(safe-area-inset-*)`.
- Colours: every text colour, the secondary one included, meets WCAG AA's 4.5:1 for normal text on Ink and on Paper (principle 14).

---

## Part 1. The phone app's map

### 1.1 Who picks up the phone, to do what

Two facts about this studio decide what a phone is for.
- **A writer's own project lives in the browser it was made in** (ADR 0011; the Charter's "the work stays on the writer's own machine"). A **shared project** lives on the studio's server and opens on every device where its people sign in (ADR 0236). So the same project on the desk and on the phone is a shared project, or a copy carried across with "Download a copy (.ktb)…" and "Add a Project Copy (.ktb)…". Scrivener, Ulysses and iA Writer all reach the phone through sync; Apple Notes keeps "On My iPhone" notes apart from its synced ones. The studio's sync is the shared project.
- **The phone is often the camera and the prompter.** Teleprompter apps are phone apps first (`research/teleprompter-apps-and-view-controls.md`), and a creator records with the phone on a stand.

The writer's jobs on a phone, most frequent first. The order is this pass's reading of the studio's jobs against what each precedent's phone app is built for; the studio collects no usage data to rank them by.

| Rank | The job | How often | The phone app that is built for it |
|---|---|---|---|
| 1 | Read back a piece under way, fix a line, write a passage | daily while a project is live | Scrivener for iPhone: "you still have access to all the key features of the app" (Literature & Latte, 2022-08-10); Ulysses keeps its three panes on the iPhone, one at a time (The Sweet Setup) |
| 2 | Review with the team: open an invitation or a comment email, read, comment, reply | daily during a review round | Google Docs' comments on a phone; Figma's phone app is "view-only" and keeps comments (Figma Help) |
| 3 | Rehearse and record: read the script in the prompter | at each recording (video and podcast types) | teleprompter apps (BIGVU, PromptSmart; `teleprompter-apps-and-view-controls.md`) |
| 4 | Catch material for a project: a link, a photo, a passage | several times a week | Notes and Scrivener's Research folder (`research-materials-and-reference-readers.md`) |
| 5 | Hand off: send the script or a deliverable to someone | once per project | the phone's share sheet (Pass C, `previewing-and-exporting-on-a-phone.md`) |
| 6 | Start a project from an idea | now and then | Pages ("Start Writing"), Docs ("In the bottom corner, tap New") |
| 7 | Settings, account, help, the Trash | rarely | iOS Settings; Docs' Menu |

What a phone is rarely used for: long structural work across many documents at once. Scrivener keeps its corkboard off the iPhone; Descript ships no phone editor at all (`research/mobile-app-shell-and-navigation.md` Q5). The studio keeps every capability reachable on a phone (principle 17), but a phone screen is laid out for jobs 1 to 6, in that order.

### 1.2 Five rules that follow from the jobs

1. **Nothing stands between the writer and the work.** No standing banner, readout, pill or bar that the precedent for that screen does not have (principles 11 and 12). Notes, Pages, Docs and Scrivener show a document with a top bar and nothing else.
2. **The phone opens where the writer left off.** Apple: "Restore the previous state when your app restarts so people can continue where they left off" (HIG Launching). The stack is in the address, so a reload, a return to the tab, and the Home Screen icon all land on the last screen.
3. **Every act that sends something out uses the phone's own share sheet** (Pass C). Every file coming in uses the phone's own file picker, which offers Photos and the camera (ADR 0247 point 6).
4. **An email link lands on its thing.** An invitation lands in its project; a comment email lands on the comment, open, with the stack built under it (Library, project, document), so Back works. The studio's invitation already lands in its project on a phone (PH-0); a comment email's link does the same for its comment (`comment-notification-emails.md`).
5. **An instrument lives where its object is.** An act on one document (the prompter, preview, find, version history, word count, view options) is reached from that document's screen. An act on the whole project (its instruments, its hand-off, its people, its copy) is reached from the project's screen. An act on the studio (preferences, help, account, projects coming in) is reached from the Library. This is the HIG's rule for settings ("task-specific options belong in the screens they affect", HIG Settings, as `a-window-on-a-phone.md` quotes it), applied to every act, and the desk's own scopes (`NEEDS_DOCUMENT`, `NEEDS_PROJECT`, the Library view) in `commands.ts`.

### 1.3 What decides "a phone"

- **A phone layout applies when the window is narrow or short: width under 600px, or height under 480px.** Material's width classes put a phone in portrait under 600 (ADR 0247 point 8). Android's own guide adds height classes: "Compact height: height < 480dp", which covers "99.78% of phones in landscape", and says of a phone on its side "the window width is typically medium, but window height is compact, in which case two pane layouts are not practical" (Android Developers, "Use window size classes", read 2026-09-26). Apple treats an iPhone on its side as compact height too.
- **A phone on its side** therefore keeps the phone's map: the stack, the sheets, the bar above the keyboard. The page's column widens to the window less 16px each side, up to the desk's reading width. Sheets open at full height (a short window has no room for a medium height). Today's rule (width alone) gives a phone on its side the tablet's sidebar or the desk, which is what `phone-keyboard-findings.md` §5 measured failing.
- **Pointer is not the test.** A coarse pointer sizes every target to 48px at every width (ADR 0247 point 9), but it does not choose the layout: an iPad is coarse and is not a phone.
- One width-and-height source answers "phone" (`windowClass`, ADR 0247 point 8, gains the height test).
- **A tablet** (600px wide or more and 480px tall or more) keeps ADR 0247 point 8: from 600 to 839 the project's list is a sidebar beside the page; from 840 the desk. This plan does not redesign it.

### 1.4 The screens

A phone has five kinds of place. The desk's screens do not map one to one onto them: the desk's docked panels become sheets, the desk's windows become sheets, and the desk's Navigator becomes the project's screen.

| # | Place | What it is for | Reached from | Precedent |
|---|---|---|---|---|
| S1 | **Library** | open a project, start one, find one | the app's start; Back from a project | Apple Notes' list of notes; Google Docs' home list |
| S2 | **Trash** | bring a project back, or delete it for good | the Library's last row | Notes' "Recently Deleted", last in its folder list |
| S3 | **Project** | the project's home: its writing, its instruments, its hand-off, its people | a Library row; Back from any of its screens | Scrivener's binder; Ulysses' sheet list; Notes' folder |
| S4 | **Document** (area A) | read and write | a project row; an email link | Pages, Docs, Notes |
| S5 | **An instrument's screen** (area B): the Brief, Materials, the shot list, the pronunciation list, Packaging, Deliverables, Hand off, the Cuts tray, and each type's own | work that instrument | a project row; Hand off from the project's top bar | area B's precedents |
| S6 | **A record** (area B): a material, a shot, a term, a version | read or edit one item, with Previous and Next | a row on S5 | Settings' detail page; `a-table-or-grid-on-a-phone.md` |
| F1 | **The prompter**, full screen (area A/B) | rehearse and record | the document's screen | teleprompter apps; HIG Modality: "full-screen modal style for in-depth content" |
| F2 | **Preview**, full screen (area A) | see the piece as its reader will | the document's screen | Pages' Reading view |

Over these places, three kinds of layer:
- **Sheets for a task** (HIG: "A sheet helps people perform a scoped task that's closely related to their current context"): New project, the account and Sign in, Preferences, Help, About, Share (people), the Format and Insert sheets, the outline, comments, properties, a material beside the writing, the word count.
- **Menus**: each screen's More, a row's menu, the create button's menu. A menu opens below its button when it fits and as a sheet from the bottom when it is long (ADR 0247 point 2).
- **The phone's own surfaces**: the share sheet, the file picker, the photo picker, the download.

### 1.5 How the writer moves

- **A stack with Back.** A row pushes its screen; Back, at the top leading corner, returns to the list where it was left, the row still marked (HIG Lists and tables; Material list-detail, "Compact (0-599) | 1 pane"). Every push is one browser history entry, so Safari's Back, Android's back gesture and predictive back each go back one screen. No studio gesture starts at a screen's edge. Back's accessible name is "Back to [previous title]"; at phone widths it shows the chevron alone, which leaves the screen's own title the room (HIG Toolbars: "Use the standard Back and Close buttons… don't use a text label that says Back").
- **Opening a project shows the project's screen.** This changes ADR 0247 point 1, which opens the last document with the project pushed under it. Reasons:
  - Four of the six phone jobs start at the project (review, rehearse, catch material, hand off), not at the page.
  - Every container app on a phone opens the container onto its list: Notes (a folder opens its notes), Ulysses (a group opens its sheets), Scrivener (a project opens its binder), Files and Drive (a folder opens its contents). Pages opens straight into a document because a Pages document is not a container.
  - Job 1 (keep writing) loses nothing: the phone reopens where the writer left off (rule 2), and the project's screen puts the document last open at the top (Part 3).
  - Principle 1: the project's screen is where the studio's instruments are; opening straight onto the text makes the phone a text editor.
- **Deep links build the stack.** A link to a document or a comment opens that screen with the Library and the project under it, so Back walks up.
- **No tab bar, no drawer.** The studio has one hierarchy (Library, project, document), not three to five top-level places (Material Navigation bar: "three to five destinations"; HIG Tab bars: "Use a tab bar to support navigation, not to provide actions"). The Library's other places (the Trash, the projects shared with the writer) are rows and sections of its list, as Notes keeps "Recently Deleted" in its list (`the-tab-bar.md`).

### 1.6 Where things live on every screen

One rule for each kind of control, the same on every screen (principle 15: the class, not the case).

| What | Where | Size | Precedent |
|---|---|---|---|
| Back | the top bar's leading corner, the chevron alone at phone widths (the previous title is its accessible name, "Back to [title]"); absent on the Library | 48×48 | HIG Toolbars; Material list-detail |
| The screen's title | the top bar, after Back; one line, cut with an ellipsis | 17px semibold | HIG Toolbars ("keep the title under 15 characters") |
| The screen's one or two most used acts | the top bar's trailing side, as icons named on hover and for screen readers | 48×48 each | HIG Toolbars: "The trailing edge contains important items that need to remain available" |
| Everything else the screen can do | the screen's **More** (⋯), last in the top bar, grouped by task | rows 48px, 17px | HIG Toolbars: "Add a More menu to contain additional actions"; Pages' More |
| Making something new on a list screen | one **create button** at the bottom trailing corner, over the list; its menu is a sheet | 56×56, 16px from the edges | Docs: "In the bottom corner, tap New."; Notes' compose button; Material FAB |
| Searching a list | a search field at the top of the list, scrolling with it | 36px field in a 52px band | HIG Search fields: "position an inline search field above the list it searches" |
| A row's acts | ⋯ at the row's trailing end, and touch and hold; a swipe for its one act | row 48px (one line) or 64px (two lines) | Drive ("Next to the file's name, tap More"); Notes (touch and hold; swipe) |
| Editing the text | the bar above the keyboard (area A) | 45px | `the-bar-above-the-keyboard.md` |
| A panel beside the writing | a sheet, medium height first, with a grabber | — | `a-sheet-and-its-heights.md` |
| A studio window | a full-height sheet; a category list pushes its page inside it | — | `a-window-on-a-phone.md`; iOS Settings |
| What just happened | one notice at the bottom, one line, at most one action, gone by itself | — | Material snackbar (`notices-that-pass.md`) |
| A failure that loses work | an alert at the moment it happens, with the way out | — | HIG Alerts; Excalidraw's quota error (Part 6) |

**The top bar**: 48px plus the top safe area, one bar on every screen, never two. On the document screen with the keyboard up it is still the only bar at the top (area A decides whether it hides while typing).

**Each screen's More**, by rule 5 (Part 4 lists every row):
- the Library's More: the studio's acts (Sign in, Preferences, Help, the tutorial, the palette, About);
- the project's More: the project's acts (rename, language, share, copy out, version history of the project if any, move to trash);
- the document's More: the document's acts (area A).

### 1.7 The frame: what scrolls, and the browser's own bars

- **In Safari the browser's bars take 180px of an iPhone 13's 844** (the PH-2 builder's measure: Safari's visible area is 390×664, `phone-keyboard-findings.md` §1). Safari and Chrome shrink their bars as the page scrolls: "As you scroll down, the elements shrink to a smaller minimized size, and bounce back when you scroll up" (9to5Mac on Safari in iOS 26, 2025-09-15, secondary); Chrome for Android shows or hides its URL bar on scroll (Chrome for Developers, "URL bar resizing"). They do that only when the window itself scrolls.
- **So every list screen scrolls the window** (S1, S2, S3, S5 and S6): the top bar is `position: sticky`, the create button follows the visual viewport's foot. The browser then gives the list its bars' room back as the writer scrolls, and a tap on the iPhone's status bar goes to the top (Pages).
- **The document screen keeps PH-2's frame**: it follows the visual viewport, so the bar above the keyboard stands on the keyboard (measured in both engines, `phone-keyboard-findings.md` §4). Whether the page may also scroll the window while the keyboard is down, to get Safari's bars back while reading, is device check K8; area A owns it.
- **In a Home Screen app** there are no browser bars; nothing changes in the layout.
- **The keyboard** is 336px on an iPhone 13 in portrait with its predictions row, an observed figure (no first-party source gives a keyboard's height; `phone-keyboard-findings.md` §1). The frame measures the keyboard's top edge, not the figure.

### 1.8 The map in one picture

```
                    ┌────────────── S1 Library ───────────────┐
 start / Home icon ─▶ top bar: Library · [account] · ⋯          │
 (restores the last │ search                                   │
  screen, rule 2)   │ rows: projects, newest first; shared ones│
                    │ marked with the people glyph             │
                    │ last row: Trash ─────────────▶ S2 Trash  │
                    │ (+) ─▶ sheet: project types · Add a      │
                    │        Project Copy · Import older writing│
                    │ ⋯ ─▶ Sign in · Preferences · Help ·       │
                    │      tutorial · palette · About           │
                    └───────────────┬──────────────────────────┘
                                    │ tap a project
                    ┌───────────────▼──────── S3 Project ──────┐
                    │ ‹ · [project name] · Hand off · ⋯         │──▶ Hand off (S5)
                    │ Documents (the last open marked)          │──▶ S4 Document (area A)
                    │ [open document]: Packaging · Deliverables │
                    │   · Shorts to cut · Cuts                  │──▶ S5 (area B) ──▶ S6 record
                    │ (gap) Brief · Materials · Names and       │
                    │   terms · Keywords (per type)             │──▶ S5 (area B) ──▶ S6 record
                    │ (+) ─▶ sheet: add a document · add a material
                    │ ⋯ ─▶ Share · Rename · Language · Download │
                    │      a copy · deleted documents · Trash   │
                    └───────────────────────────────────────────┘
 S4 Document: ‹ Project · title · ⋯ ; the page ; bar above the keyboard
      ├─ sheets: Format · Insert · outline · comments · properties · a material · word count
      ├─ F1 Prompter (full screen) · F2 Preview (full screen)
      └─ pushed: version history ─▶ a version
 Email links ─▶ S3 or S4 with the stack under them.   Share / export ─▶ the phone's share sheet.
```

### 1.9 What survives from ADR 0247, and what changes

| ADR 0247 | This map | Why |
|---|---|---|
| Point 1: a stack of Library, project, document | **kept** | the one hierarchy; every precedent |
| Point 1: opening a project shows the last document | **changed**: it shows the project's screen; the phone reopens where the writer left off | 1.5 |
| Point 1: no tab bar; `MobileTabBar` and `MobileMenu` go | **kept** | 1.5 |
| Point 2: each screen's top bar and its own More | **kept**, with one rule for what goes in which More (1.2 rule 5), and no title menu on the project's screen: its acts are in its More, and Hand off is the top bar's one text button, where the desk's project bar holds it (ADR 0247 point 6 put it in the title menu) | one place per act; HIG: one primary action, trailing |
| Point 3: panels as sheets; windows as full-height sheets | **kept** | 1.4 |
| Point 4: the Library | **kept in shape; the Library's layout is redrawn** in Part 2 (the account button, sections by where a project is kept, sizes) | Part 2 |
| Point 7: saving as it changes on a phone | **kept**; the phone shows no save state unless something is wrong (Part 7) | Pages: "Pages automatically saves your document as you work"; no readout |
| Point 8: compact is width under 600 | **changed**: width under 600 **or height under 480** | 1.3 |
| Point 9: sizes | **kept**; the top bar becomes 48px (was 56px, no source; `phone-keyboard-findings.md` §2) | 1.6 |
| The status readout at the page's foot (PH-1) | **replaced** by the word count sheet from the document's More, and the count on the page only when the writer turns it on (Part 7) | Pages: off until "Show Word Count" |
| The backup banner on every screen | **removed** from the phone (Part 6) | no phone app warns this way |

---

## Part 2. The Library (S1), the Trash (S2), New project, search

### 2.1 The jobs, ranked

1. Open the project I am working on. It should be the first row, in reach at once.
2. Open a project someone shared with me.
3. Start a new project.
4. Find a project, or a passage in any project (the studio's search looks inside the writing).
5. Tidy: rename, duplicate, move to the Trash, bring back.
6. Reach the studio's settings, help and account.
7. Bring work in: a `.ktb` copy, or older writing.

Almost never on a phone: comparing many projects at once, or reading anything about storage.

### 2.2 The precedent

**Google Docs' home on Android and Apple Notes' list on iPhone**, which agree on the shape:
- a search field at the top of the list ("At the top, tap Search in Drive", Drive for Android; HIG Search fields: "position an inline search field above the list it searches");
- one full-width list, the most recent first (Docs' home lists recent files first; Notes sorts by date edited);
- the create button at the bottom trailing corner ("In the bottom corner, tap New", Docs for Android; Notes' New Note button at the bottom toolbar's trailing end);
- a row's acts on ⋯ and on touch and hold ("Next to the file's name, tap More", Drive; "touch and hold the note", Notes), and a swipe for delete (Notes);
- the deleted items as the list's last place ("Recently Deleted" in Notes' folder list).

Where they differ: Docs has a drawer for settings and help; Notes keeps them in the phone's Settings. The studio has no drawer (1.5), so settings and help go in the Library's More (HIG Toolbars: "Add a More menu to contain additional actions").

### 2.3 The phone layout (portrait, 390 wide; the same at every phone width)

```
┌──────────────────────────────────────────┐ ← top safe area (Home Screen app) / Safari's bar
│ Library                          (M)  ⋯  │ 48   top bar, sticky
├──────────────────────────────────────────┤
│ ┌──────────────────────────────────────┐ │ 52   search band (scrolls with the list)
│ │ [search] Search all your writing     │ │      36px field
│ └──────────────────────────────────────┘ │
│ Projects 4                 [Shared with me]│ 40   list header (signed in only)
│ The coffee episode                   ⋯   │ 64   a row: two lines
│ YouTube video · 3 documents · 2 h ago    │
│──────────────────────────────────────────│      separator, inset 16
│ حملة القهوة                [people]  ⋯   │ 64   a shared row: people glyph
│ Campaign · Sara Ali · 3 days ago         │
│ …                                         │
│ [trash] Trash                2 items  ›  │ 48   the last row
│                                           │ 88   room under the last row
│                                   (＋)    │ 56   create button, 16 from the edges
└──────────────────────────────────────────┘ ← bottom safe area / Safari's bar
```

Top to bottom:

| Element | What | Height | Text |
|---|---|---|---|
| Top bar | "Library" at the leading edge (no Back on the root); trailing: the account button when signed in, then More | 48 | 17 semibold |
| The account button | signed in: the account's initial in a 32px circle, inside a 48×48 target; opens the account menu (the name and address, "Manage account", "Sign out"). Signed out: **no button**; "Sign in…" is the first row of the Library's More | 48×48 | 15 |
| Search band | the search field, 36px tall, 16px margins, placeholder "Search all your writing…" (the desk's); it scrolls away with the list (Notes). Shown once the Library holds writing (today's rule) | 52 | 17 |
| List header | "Projects" and the count, and at the trailing end the "Shared with me" toggle, pressed or not. The header shows only when the writer is signed in and the shared list has loaded; a writer who is not signed in has one kind of project and needs no header. Docs' home on the web puts its owner filter in the same place, above the list ("Owned by anyone", "Not owned by me") | 40 | 15 semibold; the toggle 15 |
| A project row | line 1: the title, one line, cut with an ellipsis, each title in its own direction (`dir="auto"`); line 2: the desk card's facts joined with " · " (the type, the document count, the last-worked time; for someone else's shared project, the owner's name and when it was shared). Trailing: a people glyph on a shared project (Docs marks shared files with the same glyph beside the name), then ⋯. The whole row opens the project | 64 | 17 / 15 secondary |
| Trash | the last row, a trash glyph, "Trash", the count ("Empty", "2 items") and a chevron; it pushes S2. Hidden on the very first run, as today | 48 | 17 / 15 |
| Room under the list | so the create button never covers the Trash row | 88 | — |
| Create button | a round button, 56px, a "+" glyph, the accent colour, 16px from the trailing edge and 16px above the bottom safe area; named "New project" on hover and for screen readers (Material FAB: "FABs should display a tooltip") | 56 | — |

**Acts on a row** (the desk's menus, as `ProjectRow.tsx` and `SharedProjectCard.tsx` hold them):
- Tap: opens the project's screen (S3).
- ⋯ or touch and hold: the row's menu beside the row. Own project: "Rename…", "Duplicate", "Download a copy (.ktb)…", then "Move to trash". Shared project: "Copy link", "Share", "Duplicate", "Rename", then "Move to trash" (owner) or "Leave".
- Swipe towards the leading edge on an own project: "Move to trash" shows at the trailing end; a full swipe runs it. The one notice at the bottom says "Moved "[title]" to Trash" with "Undo" (Part 6). A shared project takes no swipe (its trash and leave confirm in place, as on the desk).
- "Rename…" edits the title in the row, in place, with the keyboard up, as the desk does and as Files renames on an iPhone. Return or a tap away keeps it; Escape (a hardware key) cancels.

**New project** is a sheet from the bottom at its large height, as Pages opens its template chooser from its create button on an iPhone (the choice of what to make, with the choice of language on the same surface):
- Its bar, 56px: "Cancel" at the leading end, the title "New project" (17 semibold), More (⋯) at the trailing end.
- The rows: each project type the pack offers, 64px (line 1 its name, 17; line 2 its one-line description from the pack, 15, e.g. "A video script, its packaging, and what the edit needs."), then a rule, then "Add a Project Copy (.ktb)…" and "Import older writing (.txt, .md, .docx)…" at 48px.
- **The language** is behind the sheet's More, where Pages keeps it: "Tap [More] in the template chooser's top-right corner, then choose another language (you may need to tap the current language to see other languages)" (Pages for iPhone, "Format a document for another language"). The More's one row shows the language in force; tapping it pushes the list, File ▸ Language's own choices in its words (ADR 0243), the one in force ticked. Choosing one comes back to the rows. The language is the one the desk's New project window starts with (the desk's language unit, being built today, sets that rule; the phone follows it).
- Picking a type makes the project in that language and opens its screen (S3), named after its type as on the desk; the writer renames it from the project's More when they choose (Docs names a new file "Untitled document" and renames it from its menu). No name step is added.
- The two imports take no language: what comes in keeps its own.

**The keyboard.** Only the search field raises it.
- Tapping search: the band pins under the top bar (HIG: "consider pinning it to the top toolbar when scrolling"), and a "Cancel" text button at the field's trailing end ends the search, as Notes' search does on an iPhone. The keyboard is the search keyboard. Results replace the project list as today (a result row: the document's title, line 2 its project and the matching words); a tap opens that document with the stack under it (1.5).
- With the keyboard up on an iPhone 13 in Safari (664px visible, a 336px keyboard): top bar 48 + search 52 leave 228px, which is 3 result rows of 64px, plus part of a fourth.
- The create button hides while the keyboard is up (it would sit on the keyboard).
- Renaming a row keeps that row above the keyboard (the window scrolls it into view).

**What it shows in the space.** Keyboard down, iPhone 13 in Safari (664px): 48 + 52 + 40 leaves 524px, which is **8 project rows** (the same 8 signed out, with no header); in the Home Screen app (844 less the 47px status bar and the 34px home indicator, 763px), **9 rows** (10 signed out). After the first scroll the search band and the header are gone and Safari shrinks its bars (1.7).

### 2.4 The Trash (S2)

- **Jobs:** bring a project back (first); delete one for good; empty the Trash. Rare on a phone.
- **Precedent:** Notes' Recently Deleted: a pushed list, "Swipe left on the note, then tap Move" to recover; Drive's Trash: "Delete forever" on a row, "Empty trash" in its More.
- **Layout:** top bar 48: "‹ Library", title "Trash", More (one row: "Empty trash", red, which confirms in a small alert: "Delete forever" / "Cancel"). Rows 64px: line 1 the name; line 2 "Project" or "Document" and when it was trashed. A row's menu (⋯ or touch and hold): "Restore", then "Delete forever" (red), which confirms in an alert with the desk's words ("Permanently delete project", "You're about to delete the project "[title]" forever. You won't be able to restore it.", "Cancel", "Permanently delete"). A swipe towards the leading edge shows "Restore" (Notes' recover swipe); nothing deletes on a swipe.
- The line "Shared projects remain in Trash for 30 days, then they're deleted forever." shows only while the Trash holds a shared project, as the list's footer (Footnote 13), where Drive states its own 30 days. It is a rule the writer is bound by, not a disclaimer.
- Empty: "Nothing in Trash." centred in the space, 17px, secondary colour.
- The desk's inline confirm in the row's corner becomes the phone's alert, because a phone row has no room for a confirm and HIG Alerts is the form for a destructive confirmation.

### 2.5 In Arabic (right to left)

When the interface is Arabic (D11 is still open; today the chrome is English and a title in Arabic reads right to left inside its row):
- every bar mirrors: the title at the right, the account and More at the left; Back at the right, pointing right;
- the create button sits at the bottom **left**; the swipe that reveals "Move to trash" goes towards the right;
- the row's ⋯ is at the left; line 2's " · " order follows the language;
- the Trash row's chevron points left;
- the search field's glyph is at the right.
This is the HIG's Right to left rule for a whole interface, the one `rtl-and-localization.md` holds: the chrome mirrors with the interface language, never with the content's direction. So today, with English chrome, an Arabic project's row keeps the English layout and only its title runs right to left.

---

## Part 3. A project's own screen (S3)

### 3.1 The jobs, ranked

1. Open the writing: the document last open, or another document of the project.
2. Go to the instrument for today's job: the hand-off (send what is ready), the materials (catch or read a source), the Brief, the document's packaging or deliverables (area B designs each).
3. Add to the project: a new document (a Short, or a Newsletter, Thread or Article made from the Script), or a material.
4. Share it with people, or see who is in it.
5. The project's own acts: rename, language, a copy out, the deleted documents, the Trash.

Almost never on a phone: going to a section from here (the document's outline does that, area A), reordering documents.

### 3.2 The precedent

**Scrivener's binder on iPhone, read with Apple's grouped lists.** Scrivener shows a project on a phone as one list of its parts (Draft, Research, the documents in them), and a tap opens a part full screen; the Inspector is summoned, not docked (`research/mobile-app-shell-and-navigation.md` Q5, from Literature & Latte). Apple's grouped list (HIG Lists and tables, "iOS Settings uses a hierarchy of lists") gives the form: rows in groups, each group with a short heading, a chevron on a row that opens a screen. Material's list-detail gives the same at compact width ("Selecting a list item should open a page with the details").

The studio's desk tree already has this content: the type's root nodes (Brief, Documents, Sequence, Materials, Names and terms, Keywords) and, under the open document, its own nodes (Packaging, Deliverables, Shorts to cut, Cuts). The desk expands only the open document; the phone does the same, as one group.

### 3.3 The phone layout

```
┌──────────────────────────────────────────┐
│ ‹  The coffee episode        Hand off  ⋯ │ 48   top bar (a 13px second line only while there is a state to say)
├──────────────────────────────────────────┤
│ Documents                                │ 32   group heading
│ ▌Script                               ›  │ 48   the document last open, marked
│  Short: the first sip                 ›  │ 48
│ Script                                   │ 32   the open document's own tools, headed by its title
│  Packaging                            ›  │ 48
│  Deliverables                     9   ›  │ 48
│  Shorts to cut                    2   ›  │ 48
│  Cuts                             4   ›  │ 48
│                                          │ 24   a gap, no heading (Settings' groups)
│  Brief                                ›  │ 48
│  Materials                        5   ›  │ 48
│  Names and terms                     ›  │ 48
│  Keywords                             ›  │ 48
│                                          │ 88
│                                   (＋)    │ 56   create button
└──────────────────────────────────────────┘
```

| Element | What | Height | Text |
|---|---|---|---|
| Top bar | Back (the chevron alone at phone widths; its accessible name "Back to Library"); the project's name, one line, cut; trailing: **"Hand off"** (a text button, the project's one primary act, as the desk's project bar holds it at its trailing end, and HIG: "Only specify one primary action, and put it on the trailing side of the toolbar"), then More. For a type with no hand-off recipe, "Hand off" is dimmed with its reason as the desk dims it | 48 | 17 semibold; "Hand off" 17 |
| The bar's second line (only while there is something to say) | under the name: "Unsaved changes" when a save failed (any project, Part 6); in a shared project, the writer's role when it limits them ("View only", "Commenting") and "Offline" when the connection is gone; joined " · ". Docs for Android puts the role in the same place: "Under the title of the file, look for "View only" or "Comment only."" (Docs Editors Help, "Can't edit a file", Android). The bar stays 48px: 17px over 13px | 0 extra | 13 |
| Group headings | "Documents" (the desk tree's word); the open document's title (e.g. "Script", «النص»). The project's own rows form a third group with no heading, set off by a 24px gap, as Settings sets off its groups; a heading would need a word the studio does not have. Only rows the type declares appear (ADR 0002): a Campaign shows "Sequence" and no "Packaging" | 32 (the gap 24) | 13, secondary |
| Document rows | the project's documents in the project's order; the last open is marked (HIG Lists: the selected row "persistently" highlighted to "clarify the path"); a tap opens it (S4) | 48 each | 17 |
| The open document's tools | the document's own nodes, as the desk's tree shows them under the open document: Packaging, Deliverables (with its count), Shorts to cut (count), Cuts (count). A tap pushes that screen (area B). They follow the last open document; opening another document moves the group to it | 48 each | 17; counts 15 secondary |
| The project's rows | the type's root nodes other than Documents, in the type's order: Brief, Sequence (Campaign), Materials (count), Names and terms, Keywords. A tap pushes that screen (area B) | 48 each | 17 |
| Create button | as the Library's; named "Add"; its sheet: the formats the type lets a writer start ("Add a Short"; a Campaign's "Message", "Naming sheet", "Strings sheet"), then "Add document from [Script]" which opens the formats that can be made from the open document (Newsletter, Thread, Article…), then a rule, then "Add a material" (from a file, a web address or a paste, ADR 0244) | 56 | 17 |

**What is not on this screen, and where its job is on a phone:**
- A document's **sections**: the document's outline sheet (area A; `jumping-through-a-long-document.md`), where the desk tree's section rows and their reordering live on a phone. A long list of sections here would push the instruments off the screen.
- **Version history**: the document's More ▸ "Version history" (as Docs keeps it under the document's own menu).
- **The desk's pinned promise strip**: the document's properties sheet (area A), since it belongs to the writing.
- **The type label beside the name**: the Library row's line 2 already says it.

**The keyboard.** Nothing on this screen raises it, except Rename (the name becomes a field in the top bar, in place, as the desk renames in place; Return or a tap away keeps it).

**What it shows.** iPhone 13 in Safari (664px): the video type's two headings, one gap and eleven rows take 48 + 2×32 + 24 + 11×48 = 664px, exactly one screen; in the Home Screen app, all of it with room to spare. Every instrument is one tap from here.

### 3.4 The project's More

Grouped by task (Part 4 lists the rule):
1. "Share…" (signed out, it starts Sign in first, as the desk's Share does), "Rename…", "Language" ▸ the project's language choices (File ▸ Language on the desk). Pages keeps an open document's language in its More the same way: "Tap [More] in the toolbar, tap Document Options, then tap Language & Region" (Pages for iPhone, "Format a document for another language"); the studio's language belongs to the project, so the row is in the project's More, one level, with the choices pushed inside the menu as Pages pushes its own
2. "Download a copy (.ktb)…" (it opens the phone's share sheet with the file: Save to Files, AirDrop, Mail, WhatsApp; the download where the browser cannot share a file). "Duplicate" stays on the Library row's menu, its one place
3. "Show deleted documents" (pushes the project's own Trash list, S2's form)
4. "Move to trash" (red, last)

### 3.5 In Arabic

With an Arabic interface: Back at the right pointing right; "Hand off" and More at the left; chevrons point left; counts sit at the left end before the chevron; the create button at the bottom left. With today's English chrome, an Arabic project's document titles («النص») and headings read right to left inside their rows, and the open document's heading is its Arabic title.

---

## Part 4. The top bars and every More menu

### 4.1 One bar, every screen

- **48px** plus the top safe area. One bar; never a second bar under it (the desk's formatting bar does not come to a phone; area A's bar above the keyboard replaces it).
- **Leading**: Back (the chevron, 48×48), or nothing on the Library; in a sheet, "Cancel" or "Close" as text.
- **Title**: after Back, leading-aligned, 17px semibold, one line, cut with an ellipsis; a second line at 13px only while there is a state to say: "Unsaved changes", a shared project's role, "Offline" (3.3, Part 6). The same line on the project's and the document's bar.
- **Trailing**: at most one text button for the screen's primary act ("Hand off" on the project; "Send", "Done", "Import" in a sheet) and at most one icon before More (the account's initial on the Library; area A decides the document's). Then More (⋯), always last.
- **Sticky** on list screens (the window scrolls under it, 1.7). It takes the page's background colour and a hairline under it once the list has scrolled (HIG Toolbars: "Reduce the use of toolbar backgrounds").
- **Desk shortcuts** are never printed in a phone menu (ADR 0247 point 2).

### 4.2 What goes in which More (rule 5 of 1.2)

Each More holds only commands whose object is on that screen. A command that can never run there, on this phone or in this project's type, is left out; one that cannot run now is dimmed with its reason as the row's second line (ADR 0247 point 2). Today's document More on a phone breaks this twice: "Back up now" shows enabled though no phone browser can back up to a folder, and "Use this one in the hand-off", "Set aside" and "Bring back" show dimmed, each with the same line, "This kind of project hands off every document in it.", in a type where they can never run (`C-ios-document-more-menu.png`): four rows of fifteen; the three dimmed ones take about 190px at the menu's top, above "Find and replace". Help and the command palette are reachable from both the Library and the document, because a writer needs them where the work is.

**The Library's More**
1. "Sign in…" (signed out only)
2. "Preferences…"
3. "Studio help", "Open the tutorial project", "Command palette"
4. "About Katib Studio"

"Add a Project Copy (.ktb)…" and "Import older writing (.txt, .md, .docx)…" are in the create button's menu only: bringing work in is making something, and one act has one place.

**The project's More** (3.4)
1. "Share…", "Rename…", "Language" ▸
2. "Download a copy (.ktb)…"
3. "Show deleted documents"
4. "Move to trash" (red, last)

**The document's More** (area A owns the document's top bar; this is the grouping that follows the rule, for area A to take or change with a reason)
1. The writing: "Find and replace", "Review writing", the word count sheet (Part 7)
2. "View options" ▸ the lenses, Marks, Text size, Materials beside, Show shelf (ADR 0247 point 5); on a phone the Teleprompter lens and Preview open full screen (F1, F2)
3. The document: "Rename…", "Use this one in the hand-off" / "Set aside" / "Bring back", "Version history", "Name this draft…", "Export" ▸
4. "Command palette", "Studio help"
5. "Delete "[document]"" (red, last)

**Left out of every phone More, and where the job is:**
| Command | Why not on a phone | Where its job is |
|---|---|---|
| "Back up now" | it writes to a backup folder, which no phone browser can give (File System Access is not in Safari or Chrome for Android; `local-first-data-safety.md` §3) | "Download a copy (.ktb)…" in the project's More |
| "Preferences…" on the document | its one setting a writer reaches for while writing, Text size, is in View options | the Library's More |
| "Add a Project Copy", "Import older writing" in the Library's More | one place, the create button | the Library's create button |
| Show navigator, Editor width, Default layout, Hide panels, Save current layout, Restore saved layout, Close, Back | ADR 0247 point 2's desk-only list, kept | the project's screen is the navigator; the top bar's Back |
| "Open" on a shared project's row menu | the row itself opens the project | a tap on the row |

---

## Part 5. The studio's windows, as sheets on a phone

### 5.1 The rule for all of them

- **Precedent:** Apple's sheet for a scoped task ("A sheet helps people perform a scoped task that's closely related to their current context", HIG Modality) at its large height, and iOS Settings' list of categories that pushes a page inside it (`a-window-on-a-phone.md`). Material's full-screen dialog is the same shape on Android.
- **Height:** the large height, under the top safe area, the screen behind dimmed (`a-window-on-a-phone.md`). Swipe down closes it when nothing typed would be lost; with typed words, swipe down asks first (HIG Modality: "if closing the view could result in the loss of user-generated content, be sure to explain the situation and give people ways to resolve it").
- **Bar:** the 48px bar of 4.1, **one bar per sheet, never two**. On the sheet's first page: leading "Close", or "Cancel" when the sheet holds a form not yet sent; the title; trailing the primary act ("Done", "Send", "Continue", "Import"). On a page pushed inside the sheet: Back takes the leading end, the page's title takes the title's place, and the sheet's close moves to the trailing end, as a settings page inside a sheet does on an iPhone. Today's windows stack the sheet's bar over the page's bar (`C-ios-window-preferences-general.png`: 124px of bars before the first setting).
- **Rows and fields:** the platform's grouped rows, full width, one field per line, the label above the field (GOV.UK, Material text fields), 48px targets, 17px text, 16px margins. Never the desk's side-by-side columns.
- **The keyboard:** the sheet's content scrolls so the focused field and the button that sends it stay above the keyboard; the field's type sets the keyboard (email, numbers, the one-time code).
- **No explainer rows** (principle 12). Where the desk window has a standing sentence that explains, the phone leaves it out and Help keeps it; each is named below.

### 5.2 Preferences

- **Jobs, ranked:** change the look (Paper, Ink, Follow the system); change the text size; set the writer's own pace; see how much storage the studio uses; put everything back.
- **First page:** the categories as rows with chevrons: "General", "Editor", "Appearance", "Backups". "Shortcuts" is left out on a phone: it lists keys, and a phone has none (a tablet, where a keyboard is common, keeps it from 600px). The last row: "Put everything back to the studio's defaults" (red text, confirms in an alert).
- **Every category page is rows and values, nothing else.** Today each option carries a sentence or a paragraph under it, and General carries two paragraphs of published speech-rate studies with their journals (`C-ios-window-preferences-general.png`, `-editor.png`). On a phone none of it shows: the option's name is its row, as Settings names its options; the sources behind the studio's numbers belong in Help's page on timing. (The desk has the same class; 11.4.)
- **General:** "Speaking" and "Reading", one field per row with "words a minute" as the unit after the value, numeric keyboard, blank for the studio's default (the desk's words).
- **Editor:** "Text size" only (Standard, Large, Largest, a checked list). "How wide the writing runs" and "Right-click in the writing" are left out: a phone has one width (ADR 0247 point 2) and no right-click.
- **Appearance:** Paper, Ink, Follow the system, a checked list.
- **Backups**, on a phone, holds facts only, each a row with its value at the trailing end, as Settings shows iPhone Storage: "Storage used" and its value ("[X] MB of about [Y] GB"), and "This browser's storage" with "Protected" or "Not protected" (the desk's own fact row and its own word, without the desk's sentence; 6.2). No "Choose a backup folder…" (no phone browser can give one), and none of the desk's standing sentences ("The studio saves only when you save." is untrue on a phone, which saves as it changes, ADR 0247 point 7).

### 5.3 Studio help

- **Jobs:** find how to do something; open the tutorial.
- **Layout:** the bar ("Close", "Studio help"); a search field at the top of the list (the desk's "Search help"); the six sections as group headings (Start here, Writing, The pipeline, Deliverables, Keeping your work, Working with others) with their pages as rows; a row pushes its page inside the sheet, with Back. The article reads at Body 17 in the 16px column, headings at Title 3 20. "Open the tutorial project" stays on Getting started.

### 5.4 Sign in, and the account

- **Sign in** (the desk's two steps, `SignInWindow.tsx`): the bar ("Cancel", "Sign in to Katib Studio"). Step 1: "Continue with Google" (48, full width, when the server offers it), the "or" line, "Email address" label and field (48, email keyboard, email autofill), "Continue" (48, full width). Step 2: "Check your email" (20), "We've sent an email with your code to [email]" (15), "Edit email address", "Enter the code" label and field (one-time-code autofill, number keyboard), "Continue", "Didn't receive a code?" "Resend". With the keyboard up on an iPhone 13 in Safari, step 1 needs 276px of the 328px left: every control stays in view.
- **The account menu** (the Library's initial): the name and address, "Manage account", then "Sign out" (Docs and Drive open the same from the avatar at the top trailing corner).
- **Account** ("Manage account"), as iOS's own account page, grouped rows that push: "Full name" (value trailing) → a page with the field and "Save" in the bar; "Email address" → the change flow's pages; "Notifications" → "Comments" with "All comments", "Comments for you", "None" as a checked list (each with its desk sentence as the row's second line, since the three names alone do not say who is emailed); "Export account data" (an action row); "Delete account" (red) → a page with the desk's confirmation words and the typed phrase.

### 5.5 Share, people and invitations

- **Jobs, ranked:** add someone by email with a role; copy the link; see who is in and change a role; answer a request; leave, or give the project to someone else.
- **Precedent:** Google Docs' Share on a phone: the address field at the top, the people with access below, general access, the link (`team-sharing-in-docs-figma-notion.md`).
- **Layout:** the bar ("Share "[project]"", trailing "Done"). Then:
  1. "Add people by email" field (48, email keyboard). Typing an address turns the sheet to the invite form: the bar becomes "Cancel" … "Send"; below the field, the role as a pop-up button ("Editor", "Commenter", "Viewer", checked), "Notify people" as a switch row, and "Add a note" (a 96px field). Each on its own line.
  2. "Requests" (only when there are any): a row per request (name, and the address as line 2); a tap pushes the request: the note, the role pop-up, "Approve" and "Decline". Drive answers a request on its own page too.
  3. "People with access": a row per person (name; line 2 the address, or "Invited"); trailing, the role as a pop-up button whose menu holds the roles, then "Transfer ownership", then "Remove access" (red). The writer's own row's menu holds "Leave", which confirms in an alert ("Remove my access").
  4. "General access": "Restricted" or "Anyone with the link" as a pop-up row, and the role when it is the link; line 2 says who can open it, as Docs says it under the same control ("Only people with access can open it.").
  5. "Copy link" (an action row) → the notice "Link copied."
- **Keyboard:** with the field focused, the field and the role button stay above the keyboard; "Send" is in the bar.
- **"You need access"** (a link the writer has no role on): a screen, not a sheet, since there is nothing under it: the title, "Request access", the note field, "Send request" (Docs' request page on a phone).

### 5.6 Files in and out

- **Download a copy (.ktb)…**: the phone's share sheet with the file (Save to Files, AirDrop, Mail, WhatsApp), the download where the browser cannot share a file (Pass C, `the-share-sheet.md`). No notice after it: the share sheet is its own answer.
- **Add a Project Copy (.ktb)…**: the phone's file picker (Files on an iPhone, the Files app or Drive on Android). The project appears as the Library's first row, and the one notice says what came in ("Imported 3 documents into 1 new project.").
- **Import older writing**: a sheet with a form. The bar: "Cancel", "Import older writing", "Import" (dimmed until files are chosen). Rows: "Project" (a pop-up), "Format" (a pop-up), "Files" ("Choose files…" opens the picker; the chosen names list under it). The results replace the form: "[n] imported; [n] not imported." and a row per file with its outcome. The desk's line "Imported work is marked as having no known source trail." is left out (Help keeps it).
- **Adding a file as a material**: the phone's file picker, offering Photos and the camera (ADR 0247 point 6).

### 5.7 The command palette

- **Job:** find any command by its name when the writer does not know which More holds it.
- **Precedent:** Notion's search on a phone: a full screen with the search field at the top and the keyboard up (`workspaces-on-mobile`, Notion Help); HIG Search fields: "Place search at the top when … there's no bottom toolbar."
- **Layout:** a full-height sheet. Its bar is the field ("Type a command…", 36px in the 48px bar) with "Cancel" at the trailing end; the keyboard comes up with it, since the tap that opened it is the gesture iOS needs (`phone-keyboard-findings.md` §4 point 7). The results are 48px rows under their menu path as a 13px heading, as today, with **no keys printed** (ADR 0247 point 2) and unavailable commands left out, as today. With the keyboard up on an iPhone 13 in Safari, 328 − 48 leaves 280px: five rows and their heading.
- **Replaces** the floating 465px panel that prints desk keys.

---

## Part 6. Every banner, warning and notice, on a phone

### 6.1 The rule, from the precedents

The studio has two notice forms today (`shared/NoticeToast.tsx`): a passing notice at the bottom, and a banner at the top that stays until its problem is gone. A phone keeps the difference between "what just happened" and "the work is at risk", but it gives each risk the form the phone's own apps give it:

| Kind | The phone's form | Precedent |
|---|---|---|
| What the writer just did, with a way back | the one notice at the bottom: one line, at most one action, gone by itself after 10 seconds (errors stay until dismissed) | Material snackbar; Gmail's "Undo"; `notices-that-pass.md` |
| Something that happened off screen (a copied link, a project imported into the list, a file being made) | the same notice, no action | Material: a snackbar informs of "a process that an app has performed" |
| Something the screen already shows (a restored row that moved back to the Library, a sync that finished) | **no notice**: the screen is the answer | Notes shows nothing after a recovery; Docs changes its status word and shows nothing |
| A state of a shared project (the role, being offline, unsaved changes) | a word on the top bar's second line, for as long as it is true | Docs for Android: "Under the title of the file, look for "View only" or "Comment only.""; Docs' status "Saved to this device"; Figma: "an icon will appear in the toolbar" |
| A failure that loses work if ignored (a change that did not save) | an alert at the moment it happens, with the way out; then "Unsaved changes" on the bar's second line until a save succeeds | HIG Alerts; WCAG 2.2.4 counts data loss as an emergency; Excalidraw's own "Browser storage quota exceeded. Changes will not be saved." |
| A risk the writer can do nothing about now, that the precedents do not warn about | **nothing on screen**; the fact is in Help | Apple Notes, Pages, Docs, Obsidian (6.2) |

So the top banner does not come to a phone. Its one safety job, a problem that stays on screen until it is solved, moves to the bar's second line, which is on every screen, costs no height, and clears itself when the problem does.

### 6.2 Work kept in the browser: the owner's "just ai anxiety"

**The risk.** A writer's own project lives in the browser's storage on that phone. A browser can clear it: under storage pressure, or in Safari after seven days of Safari use without a visit to the site ("deleting all of a website's script-writable storage after seven days of Safari use without user interaction on the site", WebKit, 2020-03-24). A home-screen app has "their own counter of days of use", reset by using it (same post). WebKit's 2023 policy says an origin "might be excluded from eviction if it has active page at the time of eviction, or its storage is in persistent mode", and grants persistent mode "based on heuristics like whether the website is opened as a Home Screen Web App" (WebKit, "Updates to Storage Policy", 2023-08-10). Chrome grants it silently, by engagement, installation or a bookmark (web.dev, `local-first-data-safety.md` §1).

**What the phone's own apps and local-first apps do about data kept on the device:**

| Product | What it shows the person | Where |
|---|---|---|
| Apple Notes, "On My iPhone" account | nothing in the list or the note; the account's name is the heading of its folders. Apple's guide says it once: "Notes in this account appear only on your iPhone, and they're included in your iPhone backups to iCloud." | the user guide (Apple Support, "Add or remove accounts in Notes on iPhone", iOS 27) |
| Pages and Files, "On My iPhone" | nothing; the place's name in the list of locations | the Files browser |
| Google Docs, files kept offline | nothing while working; the status word beside the name when offline ("Saved to this device") | the title |
| Obsidian on a phone, a vault kept on the device | nothing | — |
| Excalidraw (a web app that keeps drawings in the browser, the closest kind to the studio) | "Your drawings are saved in your browser's storage." / "Browser storage can be cleared unexpectedly." / "Save your work to a file regularly to avoid losing it." (`welcomeScreen.app`, en.json; revised in PR #10721, merged 2026-01-31) | **the welcome screen only**: "When the canvas is empty… Once the user picks a tool, or has created an element on the canvas, the welcome screen will disappear" (Excalidraw docs, WelcomeScreen) |
| The studio today | "This browser can't keep an automatic backup folder. Use File > "Download a copy (.ktb)…" now and then to keep a safety copy outside the browser." with "Download a copy", a top banner, raised once per session after 7 days with no copy, **on every phone** (no phone browser has a backup folder), above every screen | `StudioProvider.tsx:3533-3543` |

No phone app warns about this risk while the person works. The one web app that says it at all says it on its empty first screen and takes it away at the first stroke. The studio's banner has no precedent in form, place or timing, and on a phone it fires for a cause ("can't keep an automatic backup folder") that no phone browser can ever change.

**The phone's answer.**
1. **The banner goes, on a phone.** The `backup-copy` key is never raised under the phone's layout. ("Backups are paused…", the `backup-folder` key, never arises on a phone.)
2. **Persistent storage is asked for silently, at each start**, in the browsers that decide without asking (Safari and Chrome for Android decide by their own heuristics; neither shows a prompt, `local-first-data-safety.md` §1), and never where it would raise a prompt. This is Dexie's `tryPersistWithoutPromtingUser` pattern (dexie.org, "StorageManager"). Asking at each start lets a later Home Screen install count. Today the studio reads the state silently at start and asks once in the app's lifetime, after a save succeeds (`storagePersistence.ts`, a `localStorage` flag), so a phone that was refused once never asks again after it is installed.
3. **The fact is said once, in Help**, on "Saving, history and backups", in the plain form Apple uses: where a project is kept, that a shared project is kept on the studio's server, and how to keep a copy ("Download a copy (.ktb)…" in the project's More, which goes to the phone's share sheet: Save to Files, AirDrop, Mail).
4. **Preferences ▸ Backups on a phone** shows facts as rows, no sentences: "Storage used" ("[X] MB of about [Y] GB") and "This browser's storage" ("Protected" / "Not protected").
5. **The empty Library in a Home Screen app** is the one place a writer meets the split with no way to understand it (they made projects in Safari, and the icon opens an empty list). That is A30, for the owner's words; the form is Excalidraw's: one line in the empty state, gone once there is a project. In Safari, the empty Library says nothing about storage.

**What this costs, stated plainly (principle 18).** With no banner, a writer who keeps their only copy of a project in Safari, and does not open the studio during seven days of using Safari, can lose it, if the browser has not granted persistent mode. The protections are the ones the precedents rely on: the account (a shared project lives on the server and on every device), the Home Screen app (its own day counter, and WebKit's heuristic for persistent mode), and the copy out through the share sheet. The banner did not remove the risk either; it only named it every session.

**The same class on the desk.** The desk shows the same banner in Safari and Firefox, and the Preferences ▸ Backups pane holds standing sentences that explain. That is outside a phone plan; it is listed in Part 11 for the main session.

### 6.3 Every notice, one by one

| Today (file) | Today's words | On a phone | Why |
|---|---|---|---|
| Backup copy banner (`StudioProvider.tsx:3533`) | "This browser can't keep an automatic backup folder…" + "Download a copy" | **gone** | 6.2 |
| Backups paused banner (`:2626`) | "Backups are paused until you reconnect "[folder]"." | never arises (no folder on a phone) | — |
| Storage full (`:387`, banner `save` / `project-save`) | "Sorry, this browser's storage for Katib Studio is full, so this change did not save. Your work is still here. Use File > "Download a copy (.ktb)…" to protect it, then free up space or try a different browser." + "Try again" | **an alert, once, when it happens**: title "This change did not save", message "This browser's storage for Katib Studio is full. Your work is still on screen.", buttons "Download a copy" and "Try again". Then "Unsaved changes" on the bar's second line until a save succeeds; each later autosave that fails does not raise the alert again | HIG Alerts; Excalidraw's quota error; the desk's own words, cut to the phone's menu path (no "File >" on a phone) |
| Save failed (same keys) | "Sorry, your changes could not be saved." + "Try again" | the same alert, message "Your changes could not be saved.", "Try again"; then "Unsaved changes" on the bar | as above |
| Could not protect visible work (`:1981`, banner `protect`) | "Could not [action] because your visible changes could not be protected. Your work is still here." | the same alert form, the desk's words | a refusal that guards the work |
| Crash recovery strip in the page (`EditorPage.tsx:5738`) | "Unsaved changes from a previous session were found (backed up [time])." + "Restore" / "Dismiss" | **no strip**. A phone saves as it changes (ADR 0247 point 7); a backup newer than the saved document holds the last seconds typed before the tab closed. On opening, the studio takes it in and saves it, and keeps the saved state it replaced as a version (so nothing is lost, principle 8) | Notes, Pages and Docs keep the last words typed and never ask; the version keeps the Charter's "Nothing is lost" |
| Crash page (`StudioErrorBoundary.tsx`) | "Something went wrong" … "Reload" | kept, centred, 17px, "Reload" 48px full width. Its sentence "if you had typed anything since, the studio will offer to bring it back" is untrue on a phone after the row above; the phone's reads only "Your last save is safe on this device." | the phone takes the backup in without asking |
| New version ready (`:2564`, toast) | "A new version of Katib Studio is ready." + "Reload to update" | **no notice**: the new version takes over the next time the studio opens, the service worker's own rule ("the updated worker will wait until the existing worker is controlling zero clients", web.dev, "The service worker lifecycle"). A phone closes and reopens tabs and Home Screen apps far more often than a desk. **One exception**: when a shared project refuses the old version (the 426 path), the notice shows and stays until tapped, since the project cannot sync | a phone app updates without a message (the App Store and Play update apps in the background); the exception stops work |
| Offline changes synced (`offlineNotice.ts`) | "Your offline changes were synced" | **no notice**: "Offline" leaves the bar's second line | Docs changes its status word; nothing more |
| Synced with conflicts (same) | "Your offline changes were synced, but there may be conflicts" + "Review" | kept, stays until acted on or dismissed | the writer must look; Figma's "Tap to review" |
| Offline changes not yet synced, in the Library (`OfflineChangesBanner.tsx`) | "Changes you made to [projects] while offline haven't synced yet." + "Open to sync" / "Tap to review" + "Later" | kept, at the bottom, above the create button (a snackbar rises above a FAB) | Figma: "a notification at the bottom of your screen that your file has unsaved changes" |
| Role pill (`RolePill.tsx`) | "View only" / "Commenting" + "Ask to edit" | the role is the bar's second line; "Ask to edit" is the first row of the document's More for a viewer or commenter; its answer, "Your request to edit was sent.", is a notice | Docs for Android puts "View only" under the title; its request is in a menu |
| "You need access" (`NoAccessWindow.tsx`) | title, "Request access", note, "Send request" | a screen (5.5) | Docs' request page |
| Sign out with offline changes (`OfflineChangesWindow.tsx`) | "Signing out will discard your offline changes…" + "Discard & Sign out" / "Cancel" / "Show changes" | an action sheet from the bottom with the same three | HIG action sheet: "choices related to an action people initiate" |
| Moved to Trash (`:3216`, `:4020`) | "Moved "[title]" to Trash" + "Undo" | kept: the notice at the bottom, 10 seconds | Gmail; Notes' swipe |
| Restored (`StudioProvider.tsx`, both restore paths) | "Restored from Trash." | **no notice**: the row leaves the Trash and is back in the list | the screen shows it |
| Link copied | "Link copied." | kept | the clipboard is off screen |
| .ktb imported (`:3652`) | "Imported [n] documents into [n] new project(s)." | kept; the new project is the Library's first row | off screen until the writer looks |
| A failure of an act (rename, create, move to trash, erase, export, open, search, load, import) | "Sorry, that project could not be renamed." and the rest | kept as error notices, which stay until dismissed; "Try again" where running it again can work | Atlassian: "never auto-dismiss" an error; Android: an action can retry what failed |
| Word file being made (`progressNotice`) | "Preparing the Word file…" | kept until the share sheet opens | a process off screen |
| Editor-page notices (Cuts, Takes, links, comments) | many | area A | — |

**Words that change** (new strings from the desk's own, for `vocabulary.test.ts` and the ai-writing-signs check): "This change did not save" (the desk's "this change did not save", as a title); "Your work is still on screen." (the desk's "Your work is still here." made exact for a phone, where "here" could read as "on this phone"). No other new words: every other string on a phone is the desk's.

---

## Part 7. The status readout

### 7.1 The jobs

- How long is it (words, or reading time for a spoken piece), and how long is the part I selected?
- Is it saved? On a phone this is only a question when something went wrong, since the phone saves as it changes.
- Rarely: the runtime target, the format, the project's language.

The owner's question stands for the answer: "is the floating reading time button the most important thing here to be viewed?" It is not. None of these is a job the writer does while writing a line.

### 7.2 The precedent

- **Pages for iPhone:** the count is **off until the writer turns it on**: "Tap [the More button] at the top of the screen, tap View Options, then tap Show Word Count." Then "The word count appears near the bottom of the screen"; "To see other statistics, tap the word counter"; with text selected, the count "updates to reflect only the selected text" (Pages User Guide for iPhone, "Show word count and other statistics").
- **Google Docs for Android:** no counter on the page; the document's More holds "Word count", which opens the figures.

They agree: nothing floats over the writing by default; the figures are one menu away.

### 7.3 The phone design

1. **Nothing on the page by default.** The pill PH-1 put at the page's foot goes. It cost 56px (2.1 lines) with the keyboard down (`phone-keyboard-findings.md` §2) and floated over the writing, as the owner's screenshot shows.
2. **The figures sheet** opens from the document's More, row "Word count" (Docs' and Pages' word). It keeps PH-1's sheet: titled by the document's format (e.g. "Video script"), rows in the desk's order: the format and the project's language; the save state; "Reading ≈ [N] min" where the format states a pace; the length in the format's unit; "Runtime target" on a spoken format with a target. A medium-height sheet, rows 48px, label leading and value trailing (Settings' form). With text selected, the sheet counts the selection, as Pages' does.
3. **The counter on the page, when the writer asks for it:** View options ▸ "Show Word Count" (Pages' words) puts the lead figure (the reading time where the format states a pace, else the length) as a small counter at the page's foot, above the bottom safe area, off the text column's lines, 13px, 32px tall in a 44px target; tapping it opens the sheet; it hides while the keyboard is up. The setting is remembered per writer. Area A places it on the page.
4. **The save state** is never shown on the page. Only its trouble shows, on the top bar's second line ("Unsaved changes", "Offline"; Part 6).

### 7.4 What it replaces

`StatusReadout.tsx`'s pill at the page's foot, shown on every document, and its 56px band. Its sheet stays, reached from More.

---

## Part 8. First run, the tutorial, and the Home Screen app

### 8.1 The jobs

A writer opening the studio on a phone for the first time wants to start writing at once, or to see what the studio does. Nothing else: no tour, no account, no settings.

### 8.2 The precedent

- Pages for iPhone: the first screen offers "Start Writing and Choose a Template at the top" (Pages User Guide, "Get started").
- Apple HIG, Onboarding: "Postpone nonessential setup flows or customization steps"; a tutorial should be optional and easy to find later. HIG, Managing accounts: "Delay sign-in for as long as possible."
- Excalidraw: its welcome screen shows only while the canvas is empty and "will disappear" at the first stroke.

### 8.3 The phone design

**First open in the browser** (the empty Library):
```
┌──────────────────────────────────────────┐
│ Library                               ⋯  │ 48
│                                          │
│                                          │
│             No projects yet.             │ 22   17px, secondary colour, centred
│                                          │ 16
│        [ Open the tutorial project ]     │ 48   a plain button, its own width
│                                          │
│                                   (＋)    │ 56   New project
└──────────────────────────────────────────┘
```
- The line and the button sit together at the optical centre of the space under the bar, not under it: the owner's screenshot showed "Projects" pressed against the bar and a dashed box. No box, no border, no brand block (the Home Screen icon carries the name, ADR 0247 point 4).
- No search field (nothing to search), no "Projects" header, no Trash row (hidden on the true first run, as today).
- The create button is the one "New project"; the empty state does not repeat it.
- The line is "No projects yet.", the studio's own words cut at the dash: the rest ("make your first one") points at a button the screen already shows (principle 12), and the dash is the tic `ai-writing-signs.md` names.

**The tutorial** is an ordinary project, made by "Open the tutorial project" (here, in the Library's More, and on Help's Getting started page). On a phone it opens on its project screen (S3), where every instrument is a row; its documents and views read in the phone layouts of areas A and B. Nothing tutorial-only is drawn.

**The Home Screen app** (A30):
- Adding it is the phone's own act (Safari's Share ▸ Add to Home Screen; Chrome's More ▸ Install); the studio draws no install prompt (HIG; `a-phones-first-run.md`).
- It opens on the Ink launch colour, then the last screen the writer was on in the app (rule 2).
- On an iPhone its storage is its own: the projects made in Safari are not in it, and the writer must sign in again inside it (its cookies are its own too; `firt.dev`, "Storage shared with Browser ❌"). A writer who signs in sees every shared project at once. A writer whose projects are only in Safari sees an empty Library.
- **The design:** when the Home Screen app's Library is empty, the empty state's line is A30's, in the owner's words (the draft in `open-questions/A-waiting-on-the-owner.md`: "Projects made in Safari stay there. Download a copy (.ktb) there, then add it here."), with the same button. Once there is one project, the line is gone for good. This is the empty state doing its job, saying why the list is empty and how to fill it, in Excalidraw's form. It never shows in Safari, on Android (where an installed app shares Chrome's storage), or in a Library that holds anything.
- An email link (an invitation, a comment) opens in Safari, not in the Home Screen app (ADR 0247 stated limits). Nothing on screen can change that; Help says it once.

---

## Part 9. The Arabic interface of all of the above

**Today** (`index.html`: `lang="en" dir="ltr"`, "only CONTENT goes RTL"; the Charter's principle 7 and D11): the chrome is English and left to right on every screen; every title, name, note and passage a writer typed reads in its own direction inside its row (`dir="auto"`, `<Bidi>`). Every layout in Parts 2 to 8 holds for an Arabic project under English chrome as written: an Arabic title right-aligned in its row, the row's ⋯ still at the right end, the " · " facts in English.

**The day the interface is Arabic** (D11), each screen mirrors whole, by the HIG's Right to left rule and `research/rtl-and-localization.md` ("UI mirrors with the display language, never with the content's direction"):

| Element | English (LTR) | Arabic interface (RTL) |
|---|---|---|
| Back | leading = left, chevron points left | leading = right, chevron points right |
| A bar's title | after Back, from the left | after Back, from the right |
| The bar's trailing acts and More | right | left |
| The create button | bottom right | bottom left |
| A row's ⋯, counts and chevron | right; the chevron points right | left; the chevron points left |
| A row's swipe to reveal its act | towards the left | towards the right |
| Search field's glyph | left of the field | right of the field |
| A sheet's "Close" / "Cancel" and its primary act | Close left, primary right | Close right, primary left |
| A pushed screen | slides in from the right | slides in from the left |
| Figures (counts, sizes, times) | Western digits | Western digits in the chrome (AR-1's rule) |
| The notice at the bottom | text left, action right | text right, action left |

What does not mirror: a phone's own surfaces (the share sheet, the keyboard, the file picker) follow the phone's own language setting, not the studio's.

---

## Part 10. What this replaces (today's screens, for the builder)

Captured on 2026-09-26 against the dev server at HEAD `f65175f5`, in WebKit with Playwright's iPhone 13 (390×664, Safari's visible area) and Chromium's Pixel 7 (412×839). Files are in `scratchpad/phone-plan-C/`; every height is from `getBoundingClientRect` (`manifest.md` beside them). The owner's own screenshot is `images/8.webp`.

### 10.1 The Library

- **Today** (`C-ios-library-populated.png`): top bar 56; search band to 120 (field 48); "PROJECTS 3" head, 18px tall, in spaced capitals; rows 69px (a serif title, line 2 the facts); the Trash row 61px, serif; the create button 56 at 592. Rows in view: 6 before the create button's band.
- **Empty** (`C-ios-library-empty.png`, `C-ios-library-create-menu.png` behind its sheet): "PROJECTS" 8px under the bar, a dashed box 90px tall holding "No projects yet — make your first one.", then "Open the tutorial project" as a boxed button; the rest of the screen empty.
- **New project** (`C-ios-library-create-menu.png`): a 209px sheet of four 48px rows with no bar: "YouTube video", "Campaign", then the two imports; a type's row has no description. No language anywhere on a phone: File ▸ Language's rows are in no phone menu (`phoneMenus.ts`) and are reached only through the command palette. **Replaced by** the New project sheet with its bar and More (2.3), and "Language" in the project's More (3.4).
- **Menus** (`C-ios-library-more-menu.png`, `-row-menu.png`, `-row-longpress-menu.png`): the Library's More, 5 rows under its button; a row's menu, 4 rows, under ⋯ or beside the row on a hold. Kept as they are, with "Sign in…" added (4.2).
- **The notice** (`C-ios-library-undo-notice.png`): "Moved "The Andalus episode" and its document to Trash" with Undo and Dismiss, 64px, **drawn over the create button**. In the plan it rises above the button (Part 6).
- **The Trash** (`C-ios-library-trash.png`, `-trash-acts.png`): a row is 129px tall, with "Restore" and "Delete forever" as a pair of text buttons always showing under the name, and the same pair again on a swipe. In the plan a row is 64px; its acts are in its menu and on a swipe (2.4).
- **The gain.** Rows in view in Safari: 6 → 8 before the first scroll, and more once Safari shrinks its bars. A trashed row: 129 → 64px. Taps: open a project 1 → 1; new project 2 → 2; a setting 2 → 2; sign in 1 → 2 (a rare job moves into More, HIG "Delay sign-in").

### 10.2 A project's own screen

- **Today** (`C-ios-project-tutorial-top.png`, `-tutorial-groups-open.png`, `C-ios-project-arabic-top.png`): the desk's tree, 29 rows of 48px for the tutorial (31 with every group open), nested four levels deep with disclosure triangles: Brief; Documents ▸ the open document ▸ Sections ▸ six sections, each with its role word; Shorts to cut; Packaging; Deliverables ▸ nine deliverables; then Materials, Names and terms and Keywords below the fold. 12 rows fit on the first screen, and they are the sections. The project's More holds "Download a copy (.ktb)…", "Hand off…", "Show deleted documents".
- **What this replaces:** the tree with the project's flat groups (Part 3); the sections move to the document's outline sheet; the nine deliverables to the Deliverables screen (area B); Hand off to the bar.
- **The gain.** Every row of the project on the first screen (the tutorial's 11 in Safari's 664px), against 4 of those 11 today. Taps: Materials, a scroll and 1 → 1; Hand off 2 → 1; a document from the Library 1 → 2 on the first open, 1 on a return (1.5); a deliverable 1 after a scroll → 2 (the Deliverables screen lists them, area B).

### 10.3 The document's top bar, More and readout

- **Today** (`C-ios-document-topbar.png`, `-more-menu.png`, `-status-readout.png`, `-status-sheet.png`): a 56px bar with Back (149px wide, carrying the project's name), Undo, Show properties and More; under it the desk's formatting bar (41px). More is a full-height sheet of 15 rows: three dimmed rows with the same reason and "Back up now" enabled though it cannot run on a phone. "Reading ≈ 0 min" floats at the page's foot, 44px tall, 120px wide; its sheet is 308px.
- **Seen in the same walk:** "Unsaved changes from a previous session were found (backed up 9/26/2026, 5:53:42 PM)." with Restore and Dismiss, a 136px strip under the formatting bar, on a new project reopened within seconds (11.4 point 3).
- **The owner's screenshot** (`images/8.webp`): the backup banner, six lines, about 155px of a 390px-wide phone; the top bar; the formatting bar; the section heading; the reading pill over the writing; Safari's bars.
- **What this replaces:** the banner, the strip and the pill are gone (Parts 6 and 7); the bar is 48px; the More follows 4.2.

### 10.4 The windows

- **Preferences** (`C-ios-window-preferences-list.png`, `-general.png`, `-editor.png`, `-appearance.png`, `-shortcuts.png`, `-backups.png`, each with `-scrolled`): a full-height sheet whose bar ("Preferences", a boxed "Close", a 44px drag handle above it) sits over a second bar ("‹ Preferences" and the category) on every category: 124px of bars. The categories are 48px rows (General, Editor, Appearance, Shortcuts, Backups). Every page is prose: a sentence under each option, two paragraphs of speech-rate studies under Speaking, a list of desk keys under Shortcuts, and on Backups "The studio saves only when you save." and "⌘S, or File > Save", both untrue on a phone.
  **Replaced by:** one bar; rows and values only; Shortcuts, Editor width and Right-click left out; Backups as two fact rows (5.1, 5.2).
- **Studio help** (`C-ios-window-help.png`, `-help-page.png`): search at 111px, 48px rows under section headings, a page pushed with "‹ Studio help". Close to the plan; the bar becomes one (5.3).
- **Sign in** (`C-ios-window-signin-step1.png`, `-signin-email-focused.png`): "Sign in to Katib Studio" and a boxed "Close", the field (41px, under the 48 the plan asks) and "Continue". Signed out, "Share…" opens this same sheet (`C-ios-window-share-signed-out.png`). The plan keeps both and sets the field at 48px (5.4).
- **About** (`C-ios-window-about.png`): the two wordmarks and the copyright line. Kept.
- **Download a copy** (`C-ios-window-download-a-copy.png`): a plain browser download ("YouTube video.ktb"), no share sheet, no word. **Replaced by** the phone's share sheet (5.6).
- **Add a Project Copy** (`C-ios-window-add-project-copy.png`): straight to the file picker. Kept.
- **Import older writing** (`C-ios-window-import-older-writing.png`): not a sheet but a panel pushed into the Library above the list, with its explainer sentence, "Project" and "Format" side by side as two 27px pop-ups, the browser's raw "Choose Files no files selected", and "Import files" as plain text; the create button covers the Trash row's count. **Replaced by** the form sheet of 5.6.
- **Command palette** (`C-ios-window-command-palette-empty.png`, `-filtered.png`): a floating panel, 465px, whose rows print desk keys ("Preferences… ⌘,"), which ADR 0247 point 2 rules out at phone width. **Replaced by:** the same palette as a full-height sheet with the search field in its bar and no keys.
- **Adding a material** (`C-ios-window-add-material-menu.png`, `-add-material-paste-text.png`): a "+" on the Materials row with a **16×16px** target, under the row's own tap area, so a finger opens the row instead; its menu "From a file…", "From a web address…", "Paste text". **Replaced by:** the project's create button ▸ "Add a material" (Part 3), and area B's Materials screen.

### 10.5 The banners and notices

- **The backup banner** (`C-ios-banner-backup-warning-library.png`, `-project.png`, `-document.png`): 161px at the very top of every screen, above the top bar, the same six lines on the Library, the project and the document, with "Download a copy" beside it. With the top bar under it, the Library's first project row starts at 316px of 664. **Replaced by** nothing on screen (6.2).
- **Offline** (`C-ios-banner-offline.png`): with the network off, a writer's own project shows nothing, which is right and stays so.
- **Move to trash** (`C-ios-library-undo-notice.png`): 64px, over the create button. Kept, above it.
- **Recovery** (`C-ios-document-status-readout.png`): 136px in the page (10.3). Gone on a phone (6.3).

### 10.6 The keyboard, and a phone on Android

- **Library search, keyboard up** (`C-ios-keyboard-library-search.png`, 390×328; `C-android-keyboard-library-search.png`, 412×539): the field stays at 64px; **the create button stays up and sits over the Trash row** at 256px. The plan hides it while the keyboard is up (2.3).
- **Sign in, keyboard up** (`C-ios-keyboard-signin-email.png`, `C-android-keyboard-signin-email.png`): the field (41px) and "Continue" (36px) both fit above the keyboard; both are under the 48px target the plan sets (5.4).
- **Renaming a project** (`C-ios-keyboard-new-project-name.png`): the name field, 44px, at 164px, above the keyboard.
- **Pixel 7** (`C-android-library-empty.png`, `-library-populated.png`, `-project-tutorial-top.png`, `-window-preferences.png`): the same layouts at 412 wide: a 56px bar, 69px rows under "PROJECTS 2", the Trash row 61px, the create button at 767px; the project's tree, 28 rows of 48px, sections from the third row; Preferences' five category rows. The layouts differ from WebKit only in width.
- **The backup banner on Android** (`C-android-banner-backup-check.png`): it did not show. That is the test, not the phone. The banner shows when the browser has no folder picker (`showDirectoryPicker`, checked in `backupFolderStore.ts`); Playwright's Pixel 7 is desktop Chromium with a phone's size and name, and desktop Chromium has the picker. Chrome on a real Android phone has none (`research/local-first-data-safety.md`, from caniuse), so the banner shows there as it does on the iPhone. Every phone the studio runs on gets it. The same screenshot shows the document as area A found it: the 56px bar, the formatting bar under it, and "Reading ≈ 0 min" over the page's foot.

---

## Part 11. For the builder and the main session

### 11.1 Every desk element with no place on a phone, and where its job goes

| Desk element | Why it has no place on a phone | Where its job is on a phone |
|---|---|---|
| The top banner (`NoticeBanner`) | no phone app puts a standing strip over its screens; it pushed every screen down (the owner's screenshot: 370px) | a failure: an alert at the moment, then the bar's second line until solved (6.1) |
| The backup-copy banner | no precedent in form, place or timing; on a phone its cause can never change | silent persistent storage, Help, "Download a copy (.ktb)…" in the project's More (6.2) |
| The crash-recovery strip in the page | a phone saves as it changes; no phone app asks | taken in on opening, the replaced state kept as a version (6.3) |
| The "new version" notice | phone apps update without a message | the next open; the notice only when a shared project cannot sync (6.3) |
| The status pill at the page's foot | Pages keeps the count off until asked; Docs keeps it in a menu | More ▸ "Word count"; View options ▸ "Show Word Count" (Part 7) |
| The role pill ("View only", "Ask to edit") | a pill over the page | the bar's second line; "Ask to edit" in the document's More (6.3) |
| The desk tree's nesting (sections under documents, disclosure triangles) | a phone list is one level of rows; the indents cost width | the project's flat groups (Part 3); sections in the document's outline sheet (area A) |
| "Versions" as a tree row | it is not a place, it reveals the history | the document's More ▸ "Version history" |
| The brand block on the Library | the Home Screen icon carries the name | — (ADR 0247 point 4) |
| The Library's "PROJECTS" heading in capitals for a writer with one kind of project | a heading over the only list says nothing | shown only when the "Shared with me" filter is there to sit beside it (2.3) |
| The empty state's dashed box | no precedent draws a box around an empty list | the line and the tutorial button alone (8.3) |
| Preferences ▸ Shortcuts; Editor width; Right-click | a phone has no keys, one width, no right-click | the desk and the tablet (5.2) |
| Preferences ▸ Backups' folder controls and its standing sentences | no phone browser has a backup folder; the sentences explain, and one is untrue on a phone | two fact rows (5.2) and Help |
| "Back up now" | it needs a backup folder | "Download a copy (.ktb)…" (4.2) |
| The Import panel's sentence "Imported work is marked as having no known source trail." | an explainer | Help (5.6) |
| The desk's Share footer "Done" beside "Cancel"/"Send" | a sheet's bar holds its close and its primary act | the sheet's bar (5.5) |

### 11.2 Words a phone needs that no studio source holds

Each goes through `vocabulary.test.ts` and `ai-writing-signs.md` before it lands.
- "Word count" (the document's More row that opens the figures sheet): Google Docs' and Pages' word.
- "Show Word Count" (View options): Pages' words.
- "This change did not save" (an alert's title) and "Your work is still on screen." (its message): cut from the desk's quota sentence.
- "Protected", "Not protected" (the values of "This browser's storage"): the desk's own word, as a value.
- "Add" (the project's create button, for screen readers and on hover): Drive's ("At the bottom right, tap Add.").
- "No projects yet." (the empty Library): the studio's own line, cut at its dash (8.3).
- A30's line for an empty Home Screen library: the owner's.

### 11.3 Record lines that now disagree (for the main session to rewrite, or to overrule this plan)

| Record | Its line | This plan |
|---|---|---|
| ADR 0247 point 1 | "Opening a project pushes both levels and shows the document last open" | the project's screen shows; the phone reopens where the writer left off (1.5) |
| ADR 0247 point 4 | the top bar holds "Sign in or the account's initial" | signed out, "Sign in…" is in the Library's More; signed in, the initial (2.3) |
| ADR 0247 point 6 | "Hand off is a pushed screen from the project's title menu" | "Hand off" is the project's top bar text button (3.3) |
| ADR 0247 point 7 | "The status readout shows the save state." | no readout on the page; trouble shows on the bar's second line (Part 7) |
| ADR 0247 point 8 | compact is width under 600 | width under 600 **or height under 480** (1.3) |
| ADR 0247 point 9 | (the top bar's height is not named; PH-1 built 56px from a token with no source) | 48px (1.6) |
| `the-navigation-stack.md` Differences, row 3 | the project's list keeps "the desktop tree's inline disclosure for groups (Sections, Packaging, Deliverables, Cuts, Versions)" | flat groups, no disclosure; sections in the outline sheet; versions in the document's More (Part 3) |
| `journeys/moving-around-a-project-on-a-phone.md` steps 1 and 4 | a project opens on its document; a section's row under the document | the project's screen; the outline sheet |
| ADR 0243 point 1, and `commands.ts`'s File ▸ Language comment | "The studio never asks for a language when a project is made" | the owner overruled it on 2026-09-26; on a phone the language sits behind the New project sheet's More, as Pages' template chooser keeps it (2.3) |
| `a-create-button-and-its-menu.md` step 1 | "A menu opens above it (a sheet from the bottom on a phone)" | a sheet with its own bar (Cancel, "New project", More), because the language control needs the chooser's More, as in Pages (2.3) |
| `a-status-readout.md` | the counter shows by default near the page's foot | off until View options ▸ "Show Word Count", as Pages (Part 7) |
| `a-window-on-a-phone.md` step 1 | Preferences opens from the Library's More (kept); every category comes across | Shortcuts, Editor width and Right-click are left out on a phone (5.2) |
| `local-first-data-safety.md` §1 verdict | "make the (possibly-prompting) `persist()` call once, right after the first explicit Save" | a phone has no explicit Save: ask silently at each start, never with a prompt (6.2) |
| `phoneMenus.ts` (code, for the builder) | LIBRARY lacks "Sign in"; PROJECT holds Hand off and lacks Rename and Language; DOCUMENT holds "Back up now" and "Preferences…" | 4.2 |
| Preferences ▸ Backups (code) | "The studio saves only when you save." and "No autosave." shown on a phone | untrue on a phone since ADR 0247 point 7 (5.2) |
| `StudioErrorBoundary.tsx` (code) | "if you had typed anything since, the studio will offer to bring it back" | untrue on a phone after 6.3 |

### 11.4 Found here, belonging to no area

1. **The same classes on the desk.** Safari and Firefox on the desk get the backup-copy banner too. Every Preferences page explains itself: a sentence under each option ("The studied default — about 70 characters to the line, over a 64-character measure.", "The same setting as View > Editor width."), two paragraphs of speech-rate studies with their journals under "Speaking", and "The studio's own reading size, 18px — unchanged.", which is untrue on a phone (17px, ADR 0247 point 9). Principle 12 applies there as much as here; a phone plan does not rule the desk.
2. **The path "my desk project, on my phone" has no name.** A writer's own project reaches the server, and so every device they sign in on, only through Share: the first act that needs the server ("Send", a change to general access, or "Copy link") moves it (`ShareWindow.tsx`'s header). So a writer who wants their script on their phone and invites nobody must press "Copy link". Scrivener, Ulysses and iA Writer make this a place ("iCloud", "Dropbox") chosen once. Phone job 1 depends on it. It needs a ruling, not a phone layout.
3. **The recovery strip shows on a phone today after a quick reopen.** The capture walk met "Unsaved changes from a previous session were found" on a new project (`C-ios-document-status-readout.png`): the crash copy is written about half a second after typing stops, the phone's save two seconds after, so a document left and reopened inside that gap offers a "restore" of words that are about to save anyway. 6.3 removes the strip on a phone; the gap itself is a desk and phone timing fault.
4. **A Home Screen app on an iPhone signs in separately** (its storage and cookies are its own) and email links open in Safari, not in it. Job 2 (review from an email) lands in Safari even for a writer who installed the app. Nothing on screen can change that; Help says it once (8.3).
5. **The desk's New project has no place for the language.** Pages keeps the language in its New Document window on the Mac and behind the template chooser's More on an iPhone; the desk's New project is a menu, and the owner rejected a language row inside it (principle 6). The phone's sheet has a bar with a More, so it can copy Pages whole (2.3). The desk needs Pages' window, or the language stays at File ▸ Language after the project is made; that is the main session's call, with the language unit now being built.
6. **A "phone" test in Chromium is desktop Chromium.** Playwright's Pixel 7 gives a phone's size, touch and name to desktop Chromium, which has features Chrome on an Android phone lacks. The capture walk found no backup banner there because desktop Chromium has the folder picker the banner tests for; a real Android phone has none and gets the banner. Any check of a feature the studio detects (the folder picker, file sharing, storage) needs a real phone or WebKit, never the mobile-chromium project alone.

### 11.5 Which owner principles shaped which decisions

| Principle | Decision |
|---|---|
| 1, a studio, not a text editor | a project opens on its own screen, where the instruments are one tap away (1.5); Hand off is the project's primary act (3.3) |
| 5, a broad audience, Arabic as an equal | every layout written for right to left (Part 9); no Arabic word invented |
| 6 and 9, copy the whole shape | the map from Notes, Docs, Scrivener and Settings; the notices from Material, Docs and Figma; the storage answer from Notes and Excalidraw |
| 6, the control with its container | the language behind the New project sheet's own More, where Pages' template chooser keeps it, not a row in a menu (2.3); an open project's language in its More, as Pages keeps it (3.4); the account as a bar button and Sign in in More, not a new place (2.3) |
| 14, standards in full | every target 48px, text at the phone scale, the sign-in field raised to 48 (5.4) |
| 21 and 22, plain words | every new string listed with its source (11.2); the empty Library's line cut at its dash (8.3) |
| 23, look at the screen | 64 captures of today in WebKit and Chromium, measured, in Part 10; the Chromium result on the banner checked against the code and shown to be the test, not the phone (10.6) |
| 10, design the form factor whole | the map before the screens; "phone" decided by width and height (1.3); desk screens merged and split (1.4) |
| 11, every control earns its place | the pill, the banner and the top banner removed; the bar at 48px; one bar at the top; counts of rows and lines for each screen |
| 12, no explainers, no anxiety | the backup banner gone; facts as rows; explainer sentences to Help; a warning only where a precedent warns, in its form (6.1) |
| 13, progressive disclosure | one More per screen, grouped by task; sheets for panels and windows |
| 15, classes, not cases | one rule for bars (4.1), one for Mores (4.2), one for notices (6.1), one table for where things live (1.6) |
| 17, never half-drop | every removed element's job named (11.1) |
| 18, no false minimalism | the cost of removing the banner stated (6.2) |
