# Phone plan, area A: the writing side (2026-09-26)

**Provenance:** Claude Opus 5.5 · subagent · 2026-09-26. Brief: `phone-plan-brief.md` and its "Correction from the owner"; the owner's principles in `owner-principles.md`; the keyboard builder's measures in `phone-keyboard-findings.md`. Area C's map (`phone-plan-C-the-frame.md`) and area B's screens (`phone-plan-B-the-project-views.md`) were read and are reconciled in Part 21. Screenshots: `phone-plan-A/` (today) and `phone-plan-A/mock/` (this design, drawn with the studio's own fonts and measured in WebKit at iPhone 13 size). Web sources: `docs/studio/research/phone-writing-screen-precedents.md`.

**This is a design pass.** Every screen below starts from a writer holding a phone and from the phone apps built for the same job. The code was read only for what the studio can do (its commands, formats, lenses and marks). Today's screens appear once, at the end (Part 22).

---

## Part 0. The design on one page

**The writing side of the phone is one screen, the document, in three states, plus three full screens and a small set of sheets.** Everything the desk shows around the page moves into the document's More, the bar on the keyboard, the Outline sheet, or a sheet over the page. Nothing floats over the writing.

| # | Decision | Precedent | Gain |
|---|---|---|---|
| 1 | The page starts at its first section. No title line on the page; the title is in the top bar. | Pages, Notes, Docs on iPhone | The first line of writing moves from y358 to y123 |
| 2 | A section heading is two lines: a small line of words (role · tag · facts), then the title at full width. No chips, no buttons beside the title. | the desk's own role word, set as a small line above; Notes' heading control | A heading costs 59px, never more than 59 + 28 per extra title line; the title never breaks one word per line |
| 3 | Each heading has one "⋯" at the end of its first line; it opens the section's acts. | Notion's block menu; `a-section-heading-on-a-phone.md` | The section's 14 acts in one place, at no cost in lines |
| 4 | No reading-time pill. The figures are in the Outline sheet's head line and in More ▸ Word count; a counter on the page only if the writer turns it on. | Pages: "Show Word Count" is off until turned on; Ulysses: statistics in the dashboard | 44px of page back, nothing over the writing |
| 5 | One Outline sheet replaces the desk's navigator, Skim, Coverage, the Shorts lens and the Keywords filter: one list of sections with one filter. | Ulysses' dashboard on iPhone; Pages' table of contents | Four desk views become one tap from the top bar |
| 6 | The bar on the keyboard holds Aa, B, I, Comment, +, Undo, Redo. Aa and + open sheets in the keyboard's place. | Notes, Pages, iA Writer, Ulysses: a bar above the keyboard | The studio's acts are where the thumb is; the page does not move when a sheet opens |
| 7 | The top bar hides when the writer scrolls down and comes back when they scroll up. | iA Writer's default; HIG Toolbars | +48px, two lines, in every state |
| 8 | Reading View, as Pages has it: taps open things instead of placing the caret. Shared documents open in it for a reviewer. | Pages "Reading view" | Reading without the keyboard jumping up |
| 9 | Teleprompter and Preview are full screens from More; Side by side is a pushed screen in a Campaign. | Pages' Presenter Mode is in More | No lens is drawn inside the page |
| 10 | No backup banner, no recovery banner. One notice at the bottom after an act, with Undo where there is one. | Pages, Docs, Notes do not warn; Material snackbar | 161px of warning gone |
| 11 | A phone on its side keeps the phone layout, with one top bar that holds the bar's acts. | Material's compact height; Docs' single top bar | Landscape stops being a desk shrunk |

**Lines of writing, iPhone 13 in Safari (390×664 visible), 17px on a 27.2px line:**

| State | Today | This design | Mock |
|---|---|---|---|
| Keyboard down, top of the document (text lines seen) | 8 | 13 | `mock/M1-read-top-en.png` |
| Keyboard down, mid-document (text lines seen) | 12 | 17, or 18 with the top bar hidden | `mock/M2-read-mid-en.png` |
| Keyboard up, room for lines (the builder's measure) | 8 (231px) | **8 (235px); 10 (283px) once the writer scrolls and the top bar hides** | `mock/M4-write-mid-en.png`, `mock/M5-write-focus-en.png` |
| Keyboard up, top of the document | 3 | 5 | `mock/M3-write-top-en.png` |
| Keyboard up, Home Screen app (no Safari bars) | not measured | 13; 15 with the top bar hidden | `mock/M9-home-app-write-en.png` |
| Keyboard up, Pixel 7 in Chrome (412×839) | 14 | 15; 16 with the top bar hidden | `mock/M13-pixel7-write-mid-en.png` |

Part 4.8 says why each band that is left could not go.

---

## Part 1. Who writes on a phone, and for what

Area C ranks the phone's jobs across the studio (C §1.1): read back and fix (daily), review with the team (daily in a round), rehearse and record, catch material, hand off, start a project. On the writing side those become, most frequent first:

| Rank | The writer picks up the phone to… | How often | What they need on screen |
|---|---|---|---|
| 1 | **Read the draft back** and see how it flows, on the bus, in bed | daily | the most lines of writing; a heading that reads as a heading; where they are |
| 2 | **Fix a word or a sentence** they noticed while reading | daily, many times | a tap puts the caret there; the keyboard; Undo; nothing moves while they type |
| 3 | **Answer the team's comments** in a review round | daily in a round | the commented passages marked; one thread at a time; reply, resolve, next |
| 4 | **Write a new passage** when a line comes to them | a few times a week | as many lines as the keyboard leaves; the bar's acts at the thumb |
| 5 | **Jump to a section** and see the piece's shape and length | several times a session | the list of sections with their roles and lengths; a tap to go |
| 6 | **Rehearse or record** from the script (video and Short) | once or twice per piece | the Teleprompter, full screen |
| 7 | **See it as the reader will** (the video mock, the email, the ad card) | once per piece | Preview, full screen |
| 8 | **Work a section**: mark it a Short, add a take, link a source, move it | weekly | the section's menu; the Properties sheet |
| 9 | **Find a word** and change it everywhere | weekly | Find and replace at the thumb |

**Almost never on a phone:** restructuring a whole piece section by section (the desk), setting the page's width (the phone's column is the screen), reading two materials beside the page at once, building the shot list row by row (area B's list screens do it one record at a time).

---

## Part 2. The writing side's map

### 2.1 The screens

```
S3 Project (area C)
 └─ a document row ──▶ S4 DOCUMENT ─────────────────────────────────────────────┐
                        three states of one screen:                             │
                        · Reading   keyboard down, taps place the caret         │
                        · Writing   keyboard up, the bar on the keyboard        │
                        · Reading View   taps open marks; "Edit" to write       │
                                                                                │
      sheets over S4 (they never replace the page):                             │
        Outline ········ top bar icon          (this file, Part 6)              │
        Comments ······· top bar count, More   (thread: this file; list: B)     │
        Format (Aa) ···· the bar, keyboard's place (Part 5)                     │
        Insert (+) ····· the bar, keyboard's place (Part 5)                     │
        Properties ····· section ⋯, More       (contents: area B)               │
        Shelf ·········· More ▸ Review writing / Rhythm (contents: area B)      │
        a material ····· More ▸ View options ▸ Read beside (contents: area B)   │
        Word count ····· More, the Outline's head line (Part 10)                │
                                                                                │
      menus: the document's More (Part 9) · the section's ⋯ (Part 7)            │
                                                                                │
      full screens and pushed screens from More:                                │
        F1 Teleprompter  (formats read off a prompter)   Part 12                │
        F2 Preview       (formats that declare a frame)   Part 13               │
        F3 Side by side  (a Campaign)                      Part 14               │
        Version history  (area B, pushed)                                       │
        Find and replace (a row in the bar's place)        Part 8   ◀───────────┘
```

**How the writer moves:** a document row on the project screen opens S4 at the place they last left it (area C §2). Back returns to the project with the row still marked. Every sheet closes back to the page at the same scroll place. Every full screen ends with Done and returns to the section that was on screen. The bar's two sheets swap with the keyboard; the keyboard comes back with one tap.

### 2.2 What the desk had, and where it went

| Desk | Phone | Why |
|---|---|---|
| The page's title line (H1) | the top bar's title; More ▸ Rename… | one title per screen (C §1.6; B rule 1) |
| The formatting toolbar under the top bar | the bar on the keyboard, and the Format sheet from its Aa | a phone shows its writing acts above the keyboard (Notes, Pages, iA, Ulysses) |
| The navigator's section rows, Skim, Coverage, the Shorts lens, the Keywords filter | **one Outline sheet with one filter** | the same list of sections, read five ways; Ulysses holds outline, statistics and annotations in one dashboard |
| The status readout and its pill | the Outline's head line; More ▸ Word count; View options ▸ Show Word Count | Pages keeps the count off until asked |
| Comment cards in the margin | the highlight on the page; the thread in a sheet | a phone has no margin (Docs on iPhone: "tap the text and then View comment") |
| The heading's "+", "×" and chips | the heading's small line of words and its "⋯" | Part 3 |
| The lenses as a switch on the page (Focus, Skim, Shorts, Coverage, Teleprompter, Preview, Side by side) | Focus in View options; Skim, Coverage, Shorts in the Outline; Teleprompter, Preview, Side by side as screens from More | a lens that replaces the page is a screen on a phone (Pages' Presenter Mode is a full screen from More) |
| The Inspector, the Shelf, materials beside | sheets (area B's contents) | C §1.5 |

### 2.3 ADR 0247's frame, checked

- **Kept:** the stack (Library → project → document), one top bar per screen, panels as sheets, the bar above the keyboard (point 5), a phone saves as it changes (point 7), the sizes (point 9).
- **Changed:** point 5's "position control at the page's foot" (it is the Outline icon in the top bar, Part 6.2); point 5's "section control revealed by the caret" (the "⋯" shows always, Part 3.4); point 8's width classes (a phone is also any window under 480px tall, with area C).
- **Added:** Reading View; the top bar hiding on scroll; Teleprompter, Preview and Side by side as screens.

---

## Part 3. The page

### 3.1 The writer's jobs on the page, ranked

1. Read the words (rank 1): as many lines as possible, at a size that reads without zoom.
2. Know which section they are in and what it is for (the role, the tag).
3. Put the caret on a word and fix it (rank 2).
4. See which passages carry a comment or a mark.
5. Reach a section's acts (rank 8).

Almost never on the page itself: reading a section's length (the Outline does it), changing its role (the Properties sheet).

### 3.2 The precedent

- **Pages for iPhone:** the document fills the screen under one top bar; nothing on the page but the document; the count is off until "View Options ▸ Show Word Count"; the page number button leads to the table of contents.
- **Notes for iPhone:** a heading is text in a heading style; its only control appears on the heading itself. Paragraph text at the phone's Body size.
- Where they differ: Pages draws page edges (a paginated document), Notes draws none. The studio is one continuous page (ADR 0014), so it follows Notes: no page edge, the column is the screen less the margins.

### 3.3 The page, top to bottom (portrait, 390 wide)

```
┌──────────────────────────────────────┐ 0
│ ‹  The word for coffee      ≡    ⋯   │ top bar 48 (Part 4.2)
├──────────────────────────────────────┤ 48
│                                      │ 16 space
│ HOOK · SETUP · 2 takes           ⋯   │ small line 18 (Footnote 13)      64
│ A word you already know              │ title 28 (Title 2 22)            86
│                                      │ 9
│ Every morning, most of the planet    │ writing, Body 17 on 27.2        123
│ says a word it borrowed. Coffee…     │
│                                      │ one blank line between paragraphs
│ I'll show you where it started…      │
│                                      │ 37 between sections
│ CONTEXT                          ⋯   │
│ Where the word starts                │
│ …                                    │
│  +  Add section                      │ 48 row at the end
└──────────────────────────────────────┘ 664
```

| Element | Size | Type | Notes |
|---|---|---|---|
| Side margins | 16px each; the column is 358 at 390, 380 at 412 | — | the studio's phone gutter (`--w-gutter-phone`); Material's compact margin (C §1.6) |
| Space under the top bar | 16px | — | the column's own top margin |
| Writing | 17px on a 27.2px line (English, Newsreader); 17px on 28.9 (Arabic, Noto Naskh Arabic) | Body 17 | the phone type scale in `warraq.css`; today's Arabic line measured 28.9 |
| Between paragraphs | one blank line, 27.2px | — | the desk's page, unchanged: one document, one look on both. Cost: one line per paragraph break; the tutorial's short paragraphs lose about a line in five to it. A change here is the desk's typography, not a phone decision |
| A section heading | 59px: 18 + 4 + 28 + 9 | Part 3.4 | measured, `mock/mock-measures.json` |
| Between sections | 37px above the heading | — | the desk's section spacing, kept |
| "Add section" | a 48px row, full column width, 24px above it: "+" (24 glyph) and "Add section" at 17, accent colour | Body 17 | the desk's end-of-page row, kept where it is; a list's last row adds to it, as Reminders' "New Reminder" does |
| Space after the last row | 48px, plus the bottom safe area when the keyboard is down | — | the last line can be read clear of the screen's edge |
| Marks and highlights | Part 3.6 | — | — |

**The empty section:** its heading, then one empty line with the caret when it is there. No placeholder words (principle 12). A new document opens on its first section's empty line with the keyboard up: the tap on "New document" is the tap that focuses the page, so iOS raises the keyboard (the builder's finding: iOS raises it only for a focus made inside a tap).

**Arabic:** the whole column runs right to left. Each paragraph and each title takes its own direction (`dir="auto"`), so an English quote inside an Arabic document runs left to right in its own paragraph. The small line of words, the "⋯" and "Add section" mirror: the "⋯" sits at the left end. `mock/M6-read-top-ar.png`.

### 3.4 The section heading

**Jobs, ranked:** read the title (1); know the section's role and its promise tag (2); see its facts at a glance: a Short, sources, takes (3); reach its acts (4).

**The precedent:** the studio's role word is already a small word above or before the title on the desk; on a phone it takes its own line, the way a phone sets a small label over a title (HIG's large title over content; Material's list item "overline" text above the headline, which B also uses for rows). Its control follows Notion's block menu and the pattern record `a-section-heading-on-a-phone.md`: one "⋯" that opens the section's acts.

**The design:**

```
HOOK · SETUP · 2 takes                           ⋯     ← line 1: 18px
A word you already know                                ← line 2: the title, full width
```

- **Line 1, the small line**, Footnote 13 on an 18px line, the UI font (IBM Plex Sans, IBM Plex Sans Arabic):
  - the role word, in the accent colour; in English in capitals with 0.06em spacing (the desk's small-capital look); in Arabic as written, with no spacing and no case change (ADR 0243);
  - then " · " and the promise tag ("Setup", "Payoff"), in the tag colour;
  - then " · " and the facts as words, in the secondary colour: "Short", "1 source", "2 takes", "Held Beat". They are words, not boxes: no border, no fill.
  - It is one line. If it runs past the column, it ends in "…" at the end in its own direction; the full list is in the Properties sheet.
  - The role word is left out when it is the same as the title ("المقدمة" titled "المقدمة"), as the desk already does.
- **Line 2, the title**: Title 2 22 on a 28px line (English, Newsreader, weight 600); 22 on a 33px line (Arabic, Noto Naskh Arabic, weight 700; today's Arabic heading line measured 33). Full column width, 358px. It wraps between words only (`overflow-wrap: normal`), never inside a word.
- **The "⋯"**, "More actions for "[title]"": a 44×44 target with a 24px glyph in the secondary colour, at the trailing end of the heading's first line. When line 1 has words, it sits at line 1's end and costs no space. When a section has no role, tag or fact, it floats at the end of the title's first line, and only that first line is 44px shorter.
- **Spacing:** 4px between the two lines, 9px under the title, 37px above the small line (the desk's).
- **Taps:** a tap on the title places the caret in it, like any text. A tap on the "⋯" opens the section's menu (Part 7). The small line is text.
- **With the keyboard up** nothing changes: the heading is the same two lines.

**What this answers:** the owner's "the section titles get stacked in the fucking worst way possible". Today the role word, the tag, two chips, "+" and "×" sit in the title's line and leave the title a 61px column, one word per line (330px for a four-word title, `iphone13-en-02-heading.png`). Here the title always has the full 358px: "The sound change that got you here" is one line at 22px (`mock/M10-outline-sheet-en.png` shows the page behind the sheet). A title that needs two lines costs 28px more, never a word per line.

**Why "⋯" shows always instead of when the caret is in the heading** (the record's and ADR 0247's rule): on a phone the writer's caret is rarely in a heading, a control that appears only after a tap is a path nobody finds, and here it costs nothing, because it sits on a line that is there anyway. A control that comes and goes also moves the title while the writer types.

### 3.5 Selection

- **The system's edit menu stays** (Cut, Copy, Paste, Look Up, Translate, Share). A web page cannot add its own rows to the iPhone's edit menu, and a menu drawn over the selection by the page would sit on top of the system's own. So the studio does not draw one.
- **The studio's acts for a selection are on the bar on the keyboard**, which is always there while text is selected: Aa (Format), B, I, Add comment, + (Insert: the acts on the selection, Part 5.4). This answers the owner's first question, "when I highlight text I get the browser's options, not the studio options": the browser's options stay where every phone puts them, and the studio's are one row below the text, at the thumb, on every selection.
- **The selection's count:** when words are selected, the Word count sheet and the opt-in counter count the selection (Pages: "the count updates to reflect only the selected text"; iA: "When text is selected, the stats specifically for that selection will be shown").

### 3.6 Marks and highlights on the page

- **Comments:** the commented words carry the comment highlight (the desk's colour: a tint and a 2px underline). No card, no icon in a margin (a phone has none). Part 11.
- **The studio's marks** (source links, on-screen text anchors, shot list passages, kept as-is, pronunciation, breath marks): drawn as on the desk, inline. View options ▸ Marks chooses which show (the desk's list). Nothing is drawn in a margin.
- **A tap on a mark:** in Reading View it opens that mark's own place (the thread, the source passage, the shot's record in area B's list). While editing, a tap places the caret, as it does in any text; the mark's own place is then the first row of the Insert sheet ("View comment", `Open "[material]"`), as Docs does it: "tap the cell or text and then View comment".
- **Colour alone never carries a mark:** each kind has its underline style as on the desk (WCAG 1.4.1).

---

## Part 4. The document screen, S4

### 4.1 The three states

| State | When | Top bar | Bottom |
|---|---|---|---|
| **Reading** | the page is open and the keyboard is down | ‹ · title · [Comments n] · Outline · ⋯ | nothing |
| **Writing** | the caret is in the page and the keyboard is up | ‹ · title · ⋯ · Done | the bar on the keyboard |
| **Reading View** | the writer chose More ▸ Reading View, or opened a shared document as a reviewer | ‹ · title · [Comments n] · Outline · Edit | nothing |

Pages switches between the same states: "Tap the Edit button at the top of the screen", and "Tap the More button, then tap Reading View". Its documents open in editing view unless they came from someone else: "When you send a Pages document to someone else or someone sends a document to you, it opens … in reading view." The studio follows that: a writer's own document opens in Reading, where a tap places the caret; a shared document whose role is "Commenting" or "View only" opens in Reading View.

### 4.2 The top bar

48px plus the top safe area, one bar (C §1.6).

**Reading:**

```
│ ‹  The word for coffee        💬2   ≡    ⋯  │
```

- **Back** "Back to [project title]": the chevron alone, 48×48 (C).
- **The title**: the document's title, 17 semibold, one line, truncated at the end in its own direction. The role or the offline state, when there is one, is a second line in Footnote 13 under it (C Part 6: "View only", "Offline").
- **Comments**, only when the document has open comments: a comment glyph with the number of open threads, 48px tall, as wide as its number needs. It opens the Comments list. Docs on iPhone: "In the top right corner of a document, tap the number". Ulysses on iPhone: "Once your sheet contains a note attachment or an annotation, the annotations icon will be displayed next to the dashboard icon." When there are none, it is not there.
- **Outline** "Outline": a list glyph, 48×48. It opens the Outline sheet (Part 6). While a filter is on, the glyph is filled.
- **More** "More": ⋯, 48×48, always last (C). Part 9.

**Writing (keyboard up):**

```
│ ‹  The word for coffee              ⋯   Done │
```

- Comments and Outline leave; "Done" comes at the trailing end, 17 semibold, accent. It ends typing: the keyboard goes down and the screen is back in Reading. On an iPhone there is no key on the keyboard that does this in a web page, so a control the page gives is the only way (Notes and Pages put Done at the top right). HIG Toolbars: "Only specify one primary action, and put it on the trailing side of the toolbar."
- This is the one place this file departs from area C's order ("More, always last"): Done is the primary act and goes last, as in Notes. Part 21.

**Reading View:** as Reading, with "Edit" (17 semibold, accent) in More's place before ⋯. "Edit" takes the screen to Reading and does not place a caret; the next tap does.

**Arabic:** the whole bar mirrors. Back is at the right, its chevron pointing right; Done or Edit is at the far left (`mock/M7-write-top-ar.png`). The document's title keeps its own direction.

**The bar hides on scroll.** When the writer drags the page up (reading on), the top bar slides away; when they drag it down, or tap the status bar, it comes back. iA Writer: "By default, iA Writer hides the toolbars above and below the Editor and Preview when scrolling." HIG Toolbars: "Consider temporarily hiding toolbars for a distraction-free experience … offer ways to reliably restore hidden interface elements." Only the writer's own drag hides it: the page's own scroll that keeps the caret in view while they type does not. In Focus (Part 10.2) it also hides as soon as the writer types.

### 4.3 The page in Reading

Part 3. With the top bar showing, the page is 616px tall on an iPhone 13 in Safari, 22 lines of room; 664px, 24 lines, when the bar has slid away.

**Safari's own bars.** Safari shrinks its address bar and hides its toolbar only when the window itself scrolls. Today the page scrolls inside a box, so Safari's bars never shrink (the builder's finding, `phone-keyboard-findings.md`). In Reading and Reading View, the document scrolls the window, so Safari's bars shrink as on any web page, and the top bar sticks to the top of what is left. That gives the page about 100px more on an iPhone 13 (device check K8). When the keyboard is up, the frame follows the visual viewport as the builder built it (C §1.7).

### 4.4 What the keyboard does

1. The writer taps a word. The caret goes there; the keyboard rises (336px on an iPhone 13 in portrait, the builder's observed height with the predictions row; Apple's forum reports 346pt with the suggestion bar on a wider phone, B Part 0).
2. The top bar becomes the Writing bar (Done at the end).
3. The bar on the keyboard stands on the keyboard's top edge (Part 5). The bottom safe area's padding goes while the keyboard is up (the builder).
4. The page scrolls so the caret's line sits at least one line above the bar. It never scrolls to put the caret under the top bar.
5. The writer types. Nothing on the page moves but the words. No count changes on screen.
6. The writer taps Done. The keyboard goes, the bar goes, the page stays where it was.

A pinch zoom also shrinks the visual viewport. The frame follows the visual viewport only at scale 1 (the builder), so a zoomed page is left alone.

### 4.5 The design in the mock

`mock/M3-write-top-en.png` (top of the document, keyboard up), `mock/M4-write-mid-en.png` (mid-document), `mock/M5-write-focus-en.png` (top bar hidden), `mock/M7-write-top-ar.png` (Arabic), `mock/M9-home-app-write-en.png` (Home Screen app). Measured with `getBoundingClientRect` in WebKit: `mock/mock-measures.json`. The mock is static HTML drawn with the studio's own fonts from the dev server's origin, the 336px keyboard a grey block.

### 4.6 The gain for the ranked jobs

| Job | Today (taps) | This design (taps) |
|---|---|---|
| Read the draft back | 8 lines at the top, 12 mid | 13 at the top, 17 to 18 mid, about 21 once Safari's bars shrink |
| Fix a word | 1 tap, then 3 to 8 lines of room | 1 tap, then 8 lines (10 once scrolled) |
| Answer a comment | tap the highlight, a card floats over the page | tap Comments (1) or the highlight and "View comment" (2); the thread in a sheet; Next goes to the next thread |
| Jump to a section | the pill (1), a sheet with figures, no list | Outline (1), the section (2) |
| Rehearse | More (1), View options (2), the lens draws inside the page under the Keywords row | More (1), Teleprompter (2), full screen |
| Work a section | the heading's "+" or "×", 24px targets, no other act on the phone | "⋯" (1), the act (2) |

### 4.7 Every band, and what it costs

iPhone 13 in Safari, portrait, keyboard up, mid-document:

| Band | Height | Lines | Whose |
|---|---|---|---|
| Status bar and Safari's own bars | 180 (844 − 664) | 6.6 | the system's |
| The keyboard | 336 | 12.4 | the system's |
| The top bar | 48 | 1.8 | the studio's; hidden once the writer scrolls |
| The page | **235** | **8.6: 8 full lines** | the writing |
| The bar on the keyboard | 45 | 1.7 | the studio's |

### 4.8 Why nothing that takes a line could be left out

- **The keyboard and Safari's bars** belong to the phone. The one way the studio can take Safari's bars away is the Home Screen app (area C's "Add to Home Screen"): 13 lines instead of 8.
- **The top bar (1.8 lines)** holds Done. On an iPhone, a web page's keyboard has no key that puts it away, so without Done the writer cannot stop typing except by tapping outside the text, and there is no outside on a page that fills the screen. It also holds Back and More. It does not stay for nothing: it hides as soon as the writer scrolls, and comes back on a scroll up (iA Writer's default), which is where the 10 lines come from. A writer who wants it gone while typing turns on Focus.
- **The bar on the keyboard (1.7 lines)** is the only home the studio's own acts have while the keyboard is up. The iPhone's edit menu cannot take a web page's rows, so without the bar, bold, a comment, an insert and undo are each two taps away in More, with the keyboard going down and coming back each time. Moving the bar into the top bar was measured by the builder and won no lines in portrait, and it moves the acts away from the thumb; Notes, Pages, iA Writer and Ulysses all keep the bar on the keyboard.
- **A heading (2.2 lines when it is on screen)** is the writer's own words: the role and the title are the piece's structure, which the writer reads while writing. It is already the smallest it can be without dropping the role word, which is the studio's main instrument on the page (principle 2).
- **Nothing else takes a line:** no title line, no toolbar, no status pill, no banner, no filter row unless a filter is on.

### 4.9 Arabic

Every figure above holds in Arabic, with a 28.9px writing line: 8 full lines keyboard up (235/28.9 = 8.1), 5 at the top of a document (`mock/M7-write-top-ar.png`). The Arabic heading's title line is 33px, so its heading is 64px. The top bar, the bar on the keyboard and every sheet mirror. The bar's order reads from the right: Aa, B, I, Comment, +, Undo, Redo, with Undo's arrow pointing right (HIG Right to left: flip controls that show direction).

---

## Part 5. The bar on the keyboard, and its two sheets

### 5.1 Jobs, ranked

1. Undo a mistake (the most frequent act while typing on a phone).
2. Add a comment on a passage (the review round).
3. Bold or italic a word.
4. Insert a studio thing at the caret or on a selection: a take, a breath mark, a source link, on-screen text.
5. Other formatting: highlight, colour, direction, clearing.

### 5.2 The precedent

Notes, Pages, iA Writer and Ulysses put a row of acts on top of the keyboard. Pages: "The Quick Format bar puts frequently used settings within easy reach, directly above the iPhone keyboard" (Pass B's [PG-QF]). iA Writer: "The Keyboard Bar appears above the software keyboard and provides shortcuts to common functions." Pages: a Format button opens the text formatting ("select the text, tap the Format button, then tap the Text tab"). Docs on iPhone: "Tap Format", then "Text" or "Paragraph". HIG Toolbars: "aim for a maximum of three" groups.

### 5.3 The bar

```
│  Aa    B    I   │   💬    +   │   ↶    ↷  │     45px, on the keyboard
```

- 45px tall (the builder's bar), the full width, the page's bar colour, a 1px line on top.
- Seven 44×44 targets in three groups, spread across the 358px column: **Aa** "Format", **B** "Bold", **I** "Italic" · **Comment** "Add comment" (or "View comment" when the caret is in a commented passage) · **+** "Insert" · **Undo**, **Redo**. The order is the builder's. B and I show pressed when the selection carries them.
- It shows whenever the page has the caret or a selection. With a hardware keyboard it stands at the bottom edge of the screen.
- With no keyboard and no caret, it is not there.

### 5.4 The Format and Insert sheets

Both open **in the keyboard's place**: the keyboard goes down and the sheet takes its height (336px), with the bar still on top of it and its button pressed. The page does not move and the selection stays in view. A tap on the pressed button, or on the keyboard glyph at the sheet's trailing top, brings the keyboard back. This keeps the writer's 8 lines where they were; a sheet that rose over the page would cover them. The form (a sheet of formatting options for the selection) is Pages' and Docs'; opening it in the keyboard's place is the studio's own mechanism, chosen because it keeps the lines (principle 7).

**Format (Aa)**, one list, no tabs:

| Row | Control |
|---|---|
| Bold · Italic · Underline · Strikethrough | a row of four 44px toggles |
| Emphasis mark | a switch row (only in formats spoken aloud, as on the desk) |
| Highlight | a row of the desk's swatches, and "None" |
| Text colour | a row of the desk's swatches, and "Automatic" |
| Right-to-left text direction · Left-to-right text direction | a pair of 44px toggles |
| Clear text formatting | an action row |
| Arabic › | pushes the Arabic operations inside the sheet: Remove diacritics, Remove tatweel, Restore ordinary letters, Use Arabic punctuation, Arabic-Indic digits, Western digits |

**Insert (+)**, grouped as the desk's Insert and Edit menus group them:

| Group | Rows (the desk's own words) |
|---|---|
| Where the caret is | View comment · Open "[material]" (only when the caret is in such a mark) |
| On the selection | Add comment · Link source passage · Add to Names and terms · Add on-screen text · Add quote card · Add to shot list · Keep as-is (do not translate) · Add pronunciation guide · Save this line · Park a worry |
| At the caret | Add breath mark · Insert a section here · Split "[title]" here |
| The section | Add take to "[title]" · Add Held Beat to "[title]" |

- A row the project's type never has is not in the list (per type, as data; C: "a command that can never run on that screen is left out"). A row that could run but cannot now (no selection) is greyed, with the desk's reason as its second line in Footnote 13.
- The sheet scrolls inside its 336px. Rows are 48px (one line) or 64px (with a reason).

### 5.5 Selection and Undo

- Undo and Redo on the bar are the desk's Undo and Redo, with the same history.
- With the keyboard down in Reading, Undo and Redo are the first rows of More.

---

## Part 6. The Outline sheet

### 6.1 Jobs, ranked

1. Jump to a section (rank 5).
2. See the piece's shape: each section's role, title and length, and the whole length against the target.
3. See which sections rest on a source, which are marked Shorts, which carry a keyword (the desk's Coverage, Shorts and Keywords).
4. Reorder sections.
5. Reach a section's acts without scrolling to it.

### 6.2 The precedent

- **Ulysses on iPhone:** "you can access the dashboard via the gauge icon at the bottom of the editor"; "the dashboard on the iPhone is not a sidebar but an overlay"; it holds "your text's number of characters, words, and average reading time", an outline that "displays all headings in a hierarchical order" where a tap on a heading goes there, "all annotations, comments, marked text passages", and Keywords.
- **Pages on iPhone:** the page number button opens the Table of Contents; a tap on an entry jumps there and closes it.
- Where they differ: Ulysses opens it from the editor, Pages from a page number at the foot. The studio puts it in the top bar, because the page's foot is where the bar on the keyboard and the notices live, and a control at the foot sits over the last lines of writing. Docs opens its outline from More, Bear from the top: the top is a phone's usual place.

### 6.3 The design

```
┌──────────────────────────────────────┐
│ Close          Outline          Edit │  bar 48
│ 583 words · ≈ 4 min run · target 5 min│  head line, Subheadline 15
│ All sections ⌄                        │  filter, 44
├──────────────────────────────────────┤
│▌HOOK · SETUP · 2 takes                │  88px row, top-aligned
│ A word you already know               │
│ Every morning, most of the…   0:24    │
├──────────────────────────────────────┤
│ CONTEXT                               │
│ Where the word starts                 │
│ …                                     │
```

- **A sheet** at the medium height, with a grabber, over the page (area C's `a-sheet-and-its-heights.md`); dragged up, it takes the large height.
- **The bar**: "Close" leading, "Outline" as the title, "Edit" trailing (C's sheet bar: close leading, the act trailing).
- **The head line**, Subheadline 15: the piece's length in the format's own unit, in the ink colour, then the second figure and the target in the secondary colour. Per format, from the format's `lengthUnit`:

| Format | Head line |
|---|---|
| Video script (run-min) | "583 words · ≈ 4 min run · target 5 min" |
| Short (sec) | "112 words · ≈ 45 s · limit 60 s" |
| Newsletter (read-min) | "≈ 6 min read · 1,240 words" |
| Article, Message, Landing page, Web page, Sales page (words) | "1,240 words · ≈ 6 min read" |
| Thread (posts) | "7 posts" |
| Search and feed ads (chars) | the slot counts, as the ad's own screen shows them (area B) |
| Naming sheet, Line sheet, Strings sheet (lines) | "24 lines" |

  A tap on the head line opens Word count (Part 10).
- **The filter**, a pop-up button, Subheadline 15 in the accent colour, 44px: "All sections" · "Marked as a Short" (formats that can mark one) · "Linked to a source" · "No source linked" · each keyword. A choice filters both this list and the page, as the desk's Keywords filter does; the head line becomes "1 of 6 sections". This one control does the job of the desk's Coverage lens ("which parts rest on a source, and which don't"), its Shorts lens (only the marked sections, in order) and its Keywords filter.
- **Each row**, 88px, three lines, top-aligned (Material 3 Lists: "if a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned"):
  1. the small line, as on the page (role · tag · facts), Footnote 13, one line, "…" at its end;
  2. the title, Body 17 semibold, up to two lines;
  3. its opening words, Subheadline 15 secondary, one line with "…", and at the trailing end the section's length in the format's unit ("0:24", "240 words").
  This is the desk's Skim row (role, title, opening line, count) as a list row.
- **The section on screen** is marked with a 3px accent bar at the row's leading edge, and read as "current" by a screen reader.
- **A tap on a row** closes the sheet and puts that section's heading at the top of the page (Pages: tap an entry "to jump there and close the navigator").
- **Edit** shows the reorder handle at each row's trailing end (HIG Lists and tables' reorder control); a drag moves a section, and the page follows; "Done" ends it.
- **A long press on a row** opens the section's menu (Part 7), the same rows as the heading's "⋯" (HIG Context menus). Its Move up and Move down are the single-tap way to reorder (WCAG 2.5.7).
- **With the keyboard up**, the Outline is not in the top bar; Done first.

`mock/M10-outline-sheet-en.png`. Arabic: the whole sheet mirrors; the current-section bar is at the right; the length sits at the left end of line 3.

**The gain:** jumping to a section is 2 taps (today there is no list of sections on the phone's page; the pill opens figures only). Four desk views are one list.

---

## Part 7. The section's menu

Opened by a heading's "⋯" or a long press on an Outline row. A menu (HIG pull-down menu), the rows the desk's own commands, in groups:

1. **Properties**: opens the Properties sheet at this section (area B's contents: role, promise, Short, sources, takes, keywords, its length and place).
2. **Add section after "[title]"** · **Join with the next section** · **Move "[title]" up** · **Move "[title]" down**
3. **Mark "[title]" as a Short** (or "Remove Short mark from "[title]"") · **Make this a Short document** · **Mark "[title]" as a setup** · **Mark as the payoff for "[setup]"**. Per type: only formats that can mark Shorts or promises have them.
4. **Add take to "[title]"** · **Add Held Beat to "[title]"**. Per type.
5. **Remove "[title]"**, in red, last. It moves the section to Cuts; the notice says so, with Undo (Part 16). No confirm: Cuts and Undo are the way back, as Mail's Undo is.

A title in a row is shortened to 24 characters with "…", as the desk's labels do. The rows a type never has are not in the menu.

`Split "[title]" here` and `Insert a section here` need the caret's place, so they are in the Insert sheet, not here.

---

## Part 8. Find and replace

Pass B already designed it from Pages, Notes, Docs and UIKit's find panel (`mobile-page-journey-2026-09-25.md` Part 5.3, `patterns/find-on-a-phone.md`). This plan takes it whole:

- **Open:** More ▸ Find and replace (2 taps). The keyboard rises with the field focused (the focus is made inside the tap).
- **The find row docks in the bar's place, on the keyboard**, 48px: the field "Find in document" with "N of M" inside its trailing end (Search key: `enterkeyhint="search"`), Previous match ∧, Next match ∨, Find options ⋯ (Match case; Show replace), and "Close".
- **Replace** adds a second 48px row above it: "Replace with", "Replace", "Replace all".
- **Matches** are highlighted on the page; the current one in the accent colour.
- **With the keyboard down** (the Search key, or a scroll) the row stays at the bottom so the writer steps through matches while reading (Pages).
- **Room:** keyboard up, 664 − 336 − 48 − 48 = 232px, 8 lines; with Replace, 184px, 6 lines. The top bar hides on scroll as always.
- Arabic: the row mirrors; the arrows keep their up and down meaning.

---

## Part 9. The document's More, and View options

### 9.1 The precedent

HIG Toolbars: "Prioritize only the most important items for inclusion in the main toolbar area … Create a More menu to include additional items." Pages puts Presenter Mode, Find, View Options and Reading View in its More.

### 9.2 The menu, in Reading

Area C's grouping (C Part 4.2) with the changes marked:

0. **Ask to edit**, first, for a viewer or a commenter only (area C Part 6).
1. **The type's instruments** (changed: first, as Pages lists Presenter Mode near the top): Teleprompter (formats read off a prompter) · Preview (formats that declare a frame) · Side by side (a Campaign). Per type, as data; a document whose type has none shows no group.
2. **Undo [act]** · **Redo** (added: the keyboard-down home of Undo).
3. **Find and replace** · **Comments** (added: its count as the row's value) · **Review writing** · **Rhythm** (added: opens the Shelf at Rhythm, where the type has it) · **Word count**
4. **Properties** (added) · **Reading View** (added; "Edit" when in it) · **View options ›**
5. **Rename…** · the hand-off rows only where the type hands off (Use this one… / Set aside / Bring back) · **Version history** · **Name this draft…** · **Export ›**
6. **Command palette** · **Studio help**
7. **Delete "[title]"**, in red.

"Back up now" is not on a phone (C). A row that can never run in this project type is not there; a row that cannot run now is greyed with its reason (C). The dimmed rows that say "This kind of project hands off every document in it." three times today (`d3-more.png`) are the class this rule removes.

### 9.3 View options ›

A page pushed inside the menu, as Pages' View Options is:

| Row | Control | Desk |
|---|---|---|
| Focus | switch | View ▸ Focus lens |
| Text size | Standard · Large · Largest | View ▸ Text size |
| Marks › | All · None · Source links · Screen-note anchors · Shot list · Kept as-is | View ▸ Marks |
| Show comments | switch (off hides the highlights) | View ▸ Comments ▸ Hide comments |
| Show Word Count | switch | the status readout, now opt-in |
| Read beside › | the project's materials; a choice opens the material's sheet over the page | View ▸ Read beside |

Not on a phone: Editor width (the column is the screen); Expand and Minimize comments (they size the margin's cards, and a phone has no margin); Show navigator, Show properties, Show shelf, the layout rows (C's desk-only list).

---

## Part 10. Figures, Focus, Reading View

### 10.1 The figures (the owner's second point)

**The question the owner asked:** is the reading time the thing the writer needs most while writing? No. While writing, the writer needs the words. The length matters when the writer checks the piece's shape against its target, which is a separate moment, and every mature writing app treats it that way: Pages shows no count until "View Options, then tap Show Word Count"; iA Writer shows stats only after "AA → Show Stats"; Ulysses keeps them in the dashboard.

- **Gone:** the floating "Reading ≈ n min" pill, from every phone screen.
- **Where the figures are:** the Outline's head line (Part 6.3), one tap from the top bar; More ▸ Word count, a sheet with every figure the desk's readout has (area C Part 7): the format, the save state, the length in the format's unit, the second figure, the target, the selection's count when there is one.
- **The counter, when the writer turns it on** (View options ▸ Show Word Count): a small counter near the bottom of the page, 13px in a 32px shape inside a 44px target, which the writer can drag to a corner (Pages: "The word count appears near the bottom of the screen—you can drag it to a corner to reposition it."). A tap opens Word count. It is not there while the keyboard is up (C). The setting is the writer's, remembered.
- **The lead figure follows the format's length unit.** Today the studio shows a reading clock on every format that states a pace, so a video script, whose length is its spoken run, shows "Reading ≈ 3 min" while its run is "4 min" (`iphone13-en-05-status-sheet.png`: "Reading ≈ 3 min" and "583 words · 4 min run" on the same sheet). The fix is the class, not the pill: the head line, the Word count sheet, the counter and the desk's readout lead with the unit the format's target is written in (`lengthUnit`): run time for a script, seconds for a Short, read time for a newsletter, words for an article, posts for a thread, characters for an ad, lines for the sheets. See Part 21 for area C's wording.

### 10.2 Focus

- **Where:** View options ▸ Focus.
- **What:** the desk's Focus lens (it dims the page around where the writer is; iA Writer's Focus Mode: "blur out everything but the current Sentence or Paragraph"). On a phone, in Focus, the top bar also slides away as soon as the writer types (iA Writer: Focus Mode can "eliminate the toolbar when you begin typing"; a secondary source) and comes back on a scroll up. The bar on the keyboard stays.
- **Room:** keyboard up, 283px, 10 lines (`mock/M5-write-focus-en.png`).

### 10.3 Reading View

Part 4.1. More ▸ Reading View; the top bar's "Edit" leaves it. In Reading View a tap on a comment's highlight opens its thread, a tap on a mark opens its place, a tap on text does nothing; the keyboard never rises. A shared document opens in it when the writer's role is Commenting or View only (Pages' rule for documents from someone else); a writer who can edit opens their own document in Reading.

---

## Part 11. Comments

The Comments list and the thread's contents are area B's (B §2.1 puts them in its Properties sheet; this plan keeps them a sheet of their own, Part 21). This part designs how they meet the page.

- **On the page:** the highlight only (Part 3.6).
- **Add:** select the words (or put the caret in a word), tap the bar's Comment button. A sheet rises with the field focused and the keyboard up: its bar "Cancel" · "Comment" · "Comment" (Docs' word for posting), the field under it growing a line at a time (Body 17). The commented words stay highlighted above it. Area C's sheet rule: "Cancel" when the sheet holds a form not yet sent.
- **Read one:** in Reading View, a tap on the highlight. While editing, the caret in the highlight turns the bar's Comment button into "View comment" (Docs on iPhone: "tap the cell or text and then View comment"). Either way the thread opens in a sheet at the medium height, the page's highlight still in view above it, with "Previous" and "Next" to walk the threads in page order (Word's Review ▸ Previous and Next).
- **All of them:** the top bar's Comments count (when there are open threads), or More ▸ Comments.
- **Nothing floats** over the page: no card beside the text, no bubble in the margin.

---

## Part 12. F1 Teleprompter

The design is the record `patterns/the-prompter-on-a-phone-and-a-tablet.md` (Pass C, 2026-09-25), built on Pages' Presenter Mode and Teleprompter Pro; its 18 elements and 6 steps stand. What this plan adds is the phone's layout:

- **Open:** More ▸ Teleprompter (Pages: "tap the More button at the top of the screen, then tap Presenter Mode"). Only formats that are read off a prompter (Video script, Short).
- **The screen:** the whole screen, the studio's dark reading theme by default, no Safari page chrome of the studio's own. The script only, in prompter type, one sentence to a line (the desk lens's rule), 16px margins, starting at the section that was on screen.
- **Paused:** a 48px bar at the top: "Teleprompter settings" (a gear) leading, "3 of 6 · Payoff beat" (Footnote 13) in the middle, "Done" trailing (Pages: "To return to your document, tap Done").
- **Playing:** the bar is gone (Teleprompter Pro: "Hide Controls While Scrolling"). A tap pauses; a drag moves the text and pauses (Pages; Teleprompter Pro: "Dragging Stops Scrolling").
- **Settings:** a sheet at the medium height, the text still visible above it: Auto Scroll, the speed slider, Size − +, Line Spacing − +, Margins, Background, Cue Indicator, Countdown, Mirroring (vertical, horizontal).
- **Keeps the screen on** while it is open (Screen Wake Lock, where the phone has it; the record lists where it does not).
- **Arabic:** lines run right to left; the reading line and the controls mirror.
- **Size:** the record's default type size is a device check (K-P1).
- **On its side:** the same screen, wider lines.

---

## Part 13. F2 Preview

**Jobs:** see the piece as its reader or viewer will meet it, once it is written.

**The precedent:** Pages' reading view ("minimizes the controls to just what you need to view the content") for a text; a phone shows a video, an email, a search result and a feed post in those apps' own frames.

**The screen:** a full screen from More ▸ Preview. A 48px bar: "Done" trailing, the frame's name as the title ("Video", "Email", "Search result", "Feed"). Under it, the frame the format declares (`previewLenses`), drawn at the phone's full width:

| Frame | On a phone |
|---|---|
| A video (Video script, Short) | the player at the top (16:9 at the full width; a Short's 9:16 at the full height), play and pause, a scrubber with a mark at each section; under it, the sections as a list with their start times, a tap moving the playhead there |
| A page (Newsletter, Article, Web page) | the piece set as a reader's phone shows it, the full width, only the bar above it |
| A search result (Google, Microsoft) | the result as that engine draws it on a phone, 358px wide, with "Previous" and "Next" at the foot to step through the headline combinations |
| A feed post (Meta) | the post as the feed draws it on a phone, 358px wide |

- **Removed:** the standing line "Every time here is an estimate (~)…" (principle 12). The "≈" on each time is the only mark, as on the head line.
- **Arabic:** each frame draws Arabic right to left as the destination does; the list and bar mirror.

---

## Part 14. F3 Side by side (a Campaign)

**Jobs:** choose which alternative of each part the client sees, and write why.

**The design:** a pushed screen from More ▸ Side by side (only a Campaign, as data). A phone has no room to put alternatives side by side, so it lists them one under another (B's shape L, a list that opens a record):

- **Groups**, one per section role, its heading the role word (Footnote 13).
- **Rows**, one per alternative, 88px: its document's name at 17, its first two lines at 15 secondary, a checkmark at the trailing end on the chosen one.
- **A tap** pushes the alternative: its full text at Body 17, then "Use this one" (the desk's word) and the one-line why as a full-width field, label above.

---

## Part 15. A phone on its side

A phone on its side is 600px or wider, so today's width classes give it the desk or tablet layout (the builder's finding). It is compact in height: Android's "Compact height: height < 480dp" covers "99.78% of phones in landscape" (C §1.4). With area C, a phone is any window under 600px wide **or** under 480px tall.

On its side, with the keyboard up, an iPhone 13 has about 130px between the top bar and the keyboard (a device check, K-L1): two bars would leave one line. So:

- **One bar, at the top.** In Writing, the top bar carries the bar's acts: ‹ · title · Aa · B · I · Comment · + · Undo · Redo · ⋯ · Done, in the 750px between the rounded corners. There is no bar on the keyboard. Pages hides its Quick Format bar when "Your iPhone is in landscape mode" ([PG-QF]), and Docs keeps its editing acts in a bar at the top; the studio takes both halves, because its acts have no other home while typing.
- **The column** keeps the desk's standard reading width, centred, so a line stays a readable length, with the page's colour to either side.
- **The top bar hides on scroll** as in portrait.
- **Sheets** open at the full height, 16px from each side (HIG sheets on a compact height).
- **Teleprompter and Preview** use the whole width.

---

## Part 16. Banners, notices and toasts

### 16.1 The backup warning (the owner's "just AI anxiety")

- **Today:** after the first save on any browser that cannot keep a backup folder (every phone browser, and Safari and Firefox on a desk), a 161px banner fills the top of the screen: "This browser can't keep an automatic backup folder. Use File > "Download a copy (.ktb)…" now and then…" with "Download a copy" (`iphone13-en-04-after-autosave.png`; `StudioProvider.tsx`, `runBackupAfterSave`, once a session when the last copy is older than 7 days).
- **The precedent:** Pages, Notes and Docs on iPhone show no warning about where the work is kept. Local-first web apps that keep work in the browser mention it at most once, where the writer opens the app (area C's evidence, `docs/studio/research/phone-app-map-and-notices.md`). No mature product warns for this risk in this form.
- **The design:** gone, on the phone and, as a class, on every browser that cannot keep a folder. The studio asks the browser to keep its storage (`persist()`) silently at each start; the backup and export live in the project's More ("Download a copy (.ktb)…", which on a phone opens the share sheet) and Preferences ▸ Backups; the fact goes in Help's "Keeping your work". This is area C's Part 6, agreed.

### 16.2 The recovery banner

"Unsaved changes from a previous session were found (backed up …)" with Restore and Dismiss: **gone**. The studio takes the unsaved changes in and keeps what they replaced as a version in Version history (area C Part 6). Notes shows nothing after a recovery.

### 16.3 A notice after an act

- **One form** (area C): one line at the bottom, at most one action, gone after 10 seconds; an error stays until dismissed.
- **Where on the document screen:** above the bar on the keyboard when it is up; above the bottom safe area when it is down; never over the bar, never over the top bar. It covers the page's lowest line for its 10 seconds, as Gmail's "Undo" does.
- **Which notices the page keeps:**

| After | Notice | Action |
|---|---|---|
| Remove "[title]" (to Cuts) | "Moved "[title]" to Cuts." | Undo |
| Add to shot list / on-screen text / quote card | "Added to the shot list." | Show (pushes the list, area B) |
| Add to Names and terms | "Added "[term]" to Names and terms." | Show |
| An Arabic operation | "Removed diacritics in 12 places." / "Found nothing to change." | Undo |
| A finding moved on | the desk's words | — |
| Add breath mark | **none**: the mark appears at the caret; the screen is the answer (C's rule, "something the screen already shows") | — |

---

## Part 17. The desk's elements with no place on the phone page

| Desk element | Why it has no place | Where its job is on the phone |
|---|---|---|
| The page's title line and its rule | one title per screen | the top bar's title; More ▸ Rename… |
| The Keywords filter row above the title | a row that costs a line for a job done now and then | the Outline's filter |
| The formatting toolbar | two bars at the top cost 3.6 lines | the bar on the keyboard; Format sheet |
| The heading's "+" and "×" | 24px targets beside the title; "×" removes a section in one tap | the section's menu: Add section after; Remove, with Undo |
| The chips "Short", "1 source", "2 takes" | boxes in the title's line | the heading's small line, as words |
| The status pill and its sheet | Part 10.1 | the Outline's head line; Word count; the opt-in counter |
| The lens switch and each lens drawn inside the page | a lens that replaces the page is a screen on a phone | Part 2.2 |
| Coverage's standing sentence "Which parts rest on a source, and which don't — presence, not a verdict." | explanation (principle 12) | none; the filter's words say it |
| Preview's "Every time here is an estimate (~)…" | explanation | none; "≈" on each time |
| Comment cards beside the text | a phone has no margin | the thread sheet |
| The promise strip | desk chrome | the Properties sheet (area C) |
| Editor width | the column is the screen | none needed |
| Expand / Minimize comments | they size the margin's cards | none needed; Show comments stays |

Nothing is dropped from the studio: every command in the desk's Insert, Edit, View and Markers menus has a row above.

---

## Part 18. Device checks

Emulation cannot settle these; each needs a real phone.

| # | Check | Why it matters |
|---|---|---|
| K8 | The document scrolling the window in Reading: Safari's bars shrink, the top bar sticks, nothing jumps when the keyboard rises | about 100px, 3.7 lines, while reading |
| K10 | Whether Safari draws its own row (up, down, Done) above the keyboard for the page's text | if it does, 44px less, and the bar sits above it |
| K-A1 | The keyboard's real height on an iPhone 13 and a Pixel 7, with and without the predictions row, in English and Arabic | every line count here uses 336 |
| K-A2 | The top bar hiding on the writer's drag and not on the caret's own scroll, while typing | the 10-line figure |
| K-A3 | The Format and Insert sheets opening in the keyboard's place and giving the keyboard back without the page moving | the 8 lines stay put |
| K-A4 | Footnote 13 Arabic role words, read at arm's length in Noto Naskh or Plex Sans Arabic | the small line in Arabic |
| K-L1 | The room between the top bar and the keyboard on its side, iPhone 13 and Pixel 7 | Part 15 |
| K-P1 | The Teleprompter's default size read at a metre | Part 12 |

---

## Part 19. Record lines this plan disagrees with

| Record | Its line | This plan |
|---|---|---|
| ADR 0247 point 5 | the outline sheet opens from "a position control at the page's foot"; the section's control is revealed by the caret | the Outline icon in the top bar; the "⋯" always shown on the heading's first line |
| `patterns/jumping-through-a-long-document.md` | the position cue at the foot, centred, labelled with the section in view | the top bar's Outline; the section in view is marked in the list |
| `patterns/a-section-heading-on-a-phone.md` | the "•••" shows when the caret is in the heading | always shown; it costs no line |
| `patterns/a-status-readout.md` | the readout always on | off until View options ▸ Show Word Count (Pages) |
| `patterns/the-bar-above-the-keyboard.md` | the bar also in landscape | on its side, one top bar holds the acts |
| PH-2 brief ruling 14 | the recovery strip kept on the phone | gone; taken in, a version kept (with area C) |
| `research/local-first-data-safety.md` §3 | verdict (a), "a recurring dismissible reminder (Excalidraw's and TiddlyWiki's actual shape)" | no reminder; area C's evidence shows Excalidraw says it only on its welcome screen |
| `EditorPage.tsx`, the readout's lead figure (`statesAPace`) | the reading clock leads whenever a format states a pace | the lead is the format's `lengthUnit` (Part 10.1) |
| The document's More today | three dimmed rows, each "This kind of project hands off every document in it." | rows a type never has are not there |

---

## Part 20. New words for the vocabulary check

| Word | Where | Source |
|---|---|---|
| Outline | the top bar icon's name; the sheet's title | Ulysses' "Outline"; Docs' "Document outline"; `jumping-through-a-long-document.md` left it open |
| Show Word Count | View options | Pages |
| Word count | More; the sheet's title | Pages; area C |
| Reading View | More | Pages |
| Edit | the top bar in Reading View | Pages |
| View comment | the bar's comment button while the caret is in a comment | Docs on iPhone |
| Find options | the find row | Pass B |
| Format, Insert | the bar's Aa and + (their names and their sheets' titles) | Pages, Docs |
| Done | the top bar while writing; Teleprompter; Preview | Notes, Pages |
| All sections, Marked as a Short, Linked to a source, No source linked | the Outline's filter | the desk's own words ("No source linked", "linked to a source", "Mark as a Short") |
| Filtered by | none: the filled Outline glyph and the head line "1 of 6 sections" carry it | — |

---

## Part 21. Reconciliation with areas B and C

| Point | Area C / B | This plan | Proposal |
|---|---|---|---|
| The top bar's icons | C: at most one icon before More; area A decides | Comments (only when threads are open) and Outline | two, the first only when needed (Docs' number, Ulysses' annotations icon beside the dashboard icon) |
| Done and More | C: More always last | Done last, More before it, while writing | Notes' order; HIG: the primary act on the trailing side |
| The lead figure | C Part 7: "the reading time where the format states a pace, else the length" | the format's `lengthUnit` | C's rule is today's fault restated: a video script's pace is spoken, so its lead is run time |
| The document's More | C Part 4.2 | Part 9.2 adds the type's instruments first, Undo and Redo, Comments, Rhythm, Properties, Reading View; keeps C's "Ask to edit" first for a viewer | C to take or answer |
| Where the lenses are | C Part 4.2: "View options ▸ the lenses", with Teleprompter and Preview opening full screen | Teleprompter, Preview and Side by side are More's first rows; Skim, Coverage and Shorts are the Outline; Focus is View options | a lens that replaces the page is a screen, and a screen is not a view option (Pages lists Presenter Mode in More, not in View Options) |
| The counter's place | C 7.3: "at the page's foot … off the text column's lines" | near the bottom, draggable to a corner | Pages' own words; the same thing, with Pages' drag kept |
| The Word count sheet's rows | C 7.3 keeps "Reading ≈ [N] min where the format states a pace" as a row | kept as a row; only the lead figure changes | agreed |
| The frame | C: the document keeps PH-2's frame; K8 is area A's | the window scrolls in Reading, the frame follows the visual viewport while the keyboard is up | as C, with K8 decided for window scroll pending the device check |
| Comments | B: inside its Properties sheet (Inspector, Comments, Craft) | a sheet of its own, from the top bar's count and More | Docs, Word and Ulysses keep comments apart from properties; the desk's panel tabs are not phone structure |
| The Properties sheet | B designs its contents | opened from the section's "⋯" ▸ Properties and More ▸ Properties, at the section the caret is in | agreed |
| Skim | B §2.1 lists Skim under "More ▸ View options" (area A) | Skim is the Outline sheet | one list, not a view option |
| The bar on the keyboard | B uses it for its writing screens (shape W) | Part 5 | agreed: one bar, one mechanism |
| A phone on its side | C: width < 600 or height < 480 | Part 15 | agreed |
| Backup and recovery banners | C Part 6 | Part 16 | agreed |

---

## Part 22. Which principles shaped which decisions

| Principle | Decision |
|---|---|
| 1, 2 (a studio; name by operation) | the heading keeps the role word and the tag, the studio's instruments on the page; Teleprompter, Preview and Side by side are first in More; the section's menu names acts ("Add take", "Mark as a Short") |
| 3 (each type its own instruments) | More's instruments, the Insert rows, the section's menu rows, the Outline's filter and the head line's unit are per type, as data |
| 4 (augmentation, no scores) | the Outline's figures are counts in the format's unit; "No source linked" is presence, with no verdict |
| 5 (broad audience, Arabic equal) | every screen mirrored and measured in Arabic; the Arabic title line 33px; no case change in Arabic |
| 6, 8 (copy whole; journeys end to end) | Pages' reading and editing views, its Show Word Count, its Presenter Mode in More; Pass B's find, taken whole; each journey (fix a word, answer a comment, rehearse) walked from first tap to Done |
| 7 (form by convention, mechanisms designed) | the Format and Insert sheets in the keyboard's place; one Outline filter for four desk views |
| 9, 25 (the full thing; no gates) | nothing added behind a flag; every desk command has a row |
| 10 (design the form factor) | the map before the screens; the page's title line, toolbar and pill gone rather than shrunk |
| 11 (every control earns its place; nothing floats) | the line budget in Part 4.7 and 4.8; the pill gone; the counter only on request, where Pages puts it |
| 12 (no explainers, no anxiety) | the backup and recovery banners gone; Coverage's and Preview's standing sentences gone; no placeholder in an empty section |
| 13 (studio feel: menus, drag, inspectors) | the section's menu; drag to reorder in the Outline; Properties acts on the section the caret is in |
| 14 (standards in full) | 44px targets everywhere, Move up and down as the single-tap reorder (WCAG 2.5.7), marks not by colour alone |
| 15 (classes) | the lead figure fixed for every format and surface; notices for visible acts removed as a class; the backup warning removed on every browser without a folder; rows a type never has removed from every menu |
| 17 (never half-drop) | Part 17's last column; Coverage, Skim, Shorts and Keywords all reachable in the Outline |
| 18 (no false minimalism) | the cost of each band stated; the paragraph gap's cost stated and left to the desk |
| 21, 22 (plain words) | the desk's own labels kept; new words only from Pages, Docs and Ulysses |

---

## Part 23. What this replaces

Today's screens, iPhone 13 in WebKit (390×664), from the live dev server with the tutorial project, for the builder. Measures in `iphone13-en-measures.json`, `pixel7-en-measures.json`, `iphone13-ar-measures.json`.

| Screen | Today (file) | What it shows |
|---|---|---|
| The page, top | `iphone13-en-01-top.png` | top bar 56; the desk toolbar 41; the Keywords row; the title line (53px at y159); the first heading at y249, 99px; the pill 44px at y608 over the writing; 8 lines of writing |
| A long heading | `iphone13-en-02-heading.png` | "Payoff beat" 330px tall, the title in a 61px column, one word per line |
| Caret and keyboard | `iphone13-en-03-caret.png` | 8 lines of room, 3 at the top of the document |
| After the first save | `iphone13-en-04-after-autosave.png` | the backup banner, 161px, above the top bar |
| The pill's sheet | `iphone13-en-05-status-sheet.png` | "Reading ≈ 3 min" beside "583 words · 4 min run" |
| Find | `iphone13-en-06-find.png` | the find bar, 57px, under the top bar and toolbar |
| Each lens | `iphone13-en-07-lens-*.png` | every lens drawn inside the page under the Keywords row and the title; the Teleprompter's controls wrapping and its box cut; Preview's and Coverage's standing sentences |
| A comment | `iphone13-en-08-comment-compose.png`, `-08-comment-open.png` | a card floating over the page, the pill over the card |
| After Remove | `iphone13-en-09-notice-after-remove.png` | the notice over the pill |
| The Keywords menu | `iphone13-en-10-keywords-row-open.png` | a desk dropdown over the title |
| The document's More | `d3-more.png`, `d3-viewoptions.png` | three dimmed rows with the same reason |
| Arabic | `iphone13-ar-01-top.png`, `-02-caret.png`, `-03-after-autosave.png` | "Reading ≈ 0 min"; "×" and "+" at the left edge; the title 294 of 358 |
| Pixel 7 | `pixel7-en-*.png` | the same, 13 lines at the top; no backup banner in desktop Chromium only because it has a folder picker (a real Android phone has none, so the banner shows there too) |

The mock of this design: `mock/M1` to `mock/M13`, measured in `mock/mock-measures.json`, drawn by `scripts/mock.cjs`.
