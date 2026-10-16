# ADR 0252 — Apple Pencil and hardware gestures: the iPad's own handwriting, kept clear

- **Status:** Accepted (2026-10-09).
- **Date:** 2026-10-09
- **Numbering:** 0252, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Authority:** the owner's order of 2026-10-09, "work on Apple Pencil", for roadmap row 46 (`pencil`), adopted 2026-08-30: Apple Pencil in English and Arabic, and hardware gestures in the browser.
- **Evidence:** `research/apple-pencil-and-hardware-gestures.md` (Apple's guides, the HIG, WWDC 2020 session 10106, WebKit's source and blog, the apps' own help pages); the measurement in Context below.

## Context

- The iPad turns handwriting into typed text by itself. The feature is Scribble. It writes into any editable text, a web page's included, and it has its own gestures: scratch out to delete, circle or underline to select, hold to open a space and insert, a vertical line to join or split (research §1, §3).
- Arabic is one of Scribble's languages on the current iPadOS (research §2). The writer picks the language in Scribble's own toolbar, from the keyboards added on the iPad. A page cannot pick it.
- A page has no switch for any of this. There is no web API for Scribble. A page can only keep out of its way (research §3).
- Pages, Notes, Word, Goodnotes and Ulysses all take handwriting-to-text from Scribble. None recognises handwriting itself (research §7).
- Scribble writes where an editable element's box is (WebKit, `editableElementsInRect`; research §3). Apple asks apps to take writing "in the blank space below the last item" (HIG). **Measured in WebKit on 2026-10-09, a new project:** at 744×1133 the page shows 1044 px, the editable box ends 516 px down it, and the 528 px below (51% of the page) belongs to no editable element. At 1024×1366 it is 667 of 1183 px (56%). A pen put down there has nowhere to write.
- A Pencil held over the glass of an M-series iPad hovers: Safari sends pointer events of type `pen` with no button down and shows hover states (WebKit, Safari 16.1; research §4). The studio's tooltip, which names an icon on hover, answers a mouse only. So does the hold that keeps a notice up while it is being read.
- The Pencil's double tap and squeeze are given to native apps by UIKit. WebKit passes neither to a page (research §5).

## Decision

1. **Handwriting to text is the iPad's Scribble, in English and in Arabic, with Scribble's own gestures.** The studio adds no recogniser, no writing tool, no toolbar and no setting of its own, as Pages, Word and Ulysses add none. The studio's part is to keep the page clear for it.
2. **The page takes writing anywhere on it (PEN-1).** Where a pen exists, the editable box of the page reaches the bottom of the visible page and of the column, so a stroke that starts in the blank space under the last line is written at the end of the writing. Nothing on screen moves: the box grows by padding that a negative margin takes back, and what follows the writing ("Add section") stays where it is and stays on top. Rule: HIG, "Make Scribble available everywhere people might want to enter text", and Reminders' blank space below the last item.
3. **A pen exists** when the window has a coarse first pointer and a fine one beside it (`(pointer: coarse) and (any-pointer: fine)`, which WebKit answers yes to once a stylus is connected), or at the first pointer event of type `pen`. The code for point 2 is a chunk of its own, fetched then and never on a desk.
4. **A Pencil held over a control is a hover (PEN-2).** The tooltip shows an icon's name under a hovering pen as under a mouse, and a notice stays up while the pen is held over it. A pen touching the glass is a touch, as before. Rule: WebKit's "users see hover states" for a hovering Pencil; HIG, "Use hover to help people predict what will happen when Apple Pencil touches the screen", and a name is not an action.
5. **A pen does what a finger does everywhere else.** A held press opens a row's menu, a swipe slides a row, a tap presses a control. This is how the phone and tablet studio already reads a pen (`useLongPress`, `SwipeRow`). Rule: HIG, "ensure that your app's controls respond to Apple Pencil".
6. **Marking up with a pen is selecting with it, then the studio's own acts on a selection** (Comment, Highlight). Scribble's circle and underline make an ordinary selection. No ink layer is added: ink that stays ink, anchored to the words (Pages' Smart Annotation), is a different instrument with a stroke model, anchoring, syncing in a shared project and export of its own, and nobody has ordered it.
7. **Hardware gestures, as read here:** the gestures made on the hardware beside the glass, the Pencil's first and the Magic Keyboard's second (research §8, with the evidence for the reading).
   - Trackpad: two fingers scroll the page; a pinch zooms it, and that is Safari's own zoom, left alone; a two-finger click opens the studio's own menu on the page, as a right click does. None needed building.
   - Keyboard: the studio's shortcuts work with Command, and are shown with ⌘, on an iPad as on a Mac (`shortcutLabel.ts` reads iPad and Mac alike). Nothing to build.
8. **Each line keeps its half of the space it shares (PEN-3).** A scratch-out acts on the text between the two corners of its stroke's box, and WebKit gives each corner to the block whose box holds the point; a margin belongs to the block below it (research §10). So every gap between two blocks of writing (a heading and its first line, two paragraphs, two sections) is split in two: the upper half is the block above's own padding, the lower half the margin over the block below. The page looks the same. A stroke nearer its own line stays in its own block, so a scratch-out over a section's words no longer reaches its heading or the section above. Rule: WebKit's own hit rule (`RenderBlock::positionForPoint`), and the owner's report on a real iPad, 2026-10-16.

### What the platform does not allow, and is left out

| Left out | Why | Source |
|---|---|---|
| Acting on the Pencil's double tap or squeeze | UIKit gives them to native apps; WebKit sends a page nothing | research §5 |
| Choosing Scribble's language for the writer, or following the project's language | set in Scribble's toolbar from the iPad's keyboards; no web API | research §2 |
| Switching Scribble on or off, or changing its gestures | the writer's switch in Settings > Apple Pencil; no web API | research §1, §3 |
| Scribble in the password field at sign-in | "password fields are not supported by Scribble" | research §3 |
| Rows of the studio's shortcuts in the list the iPad shows when Command is held | the list holds a native app's commands | research §8 |
| Three-finger and four-finger trackpad swipes | the system's own, never sent to a page | research §8 |
| Pressure and tilt | they shape a drawn stroke; a page of text draws none | research §4 |

### In English and in Arabic

Everything above is the same in both. The reach of point 2 runs down the page, so the direction of the lines does not change it. Scribble's Arabic is the iPad's; whether it joins and orders the letters well inside this page is seen on a real iPad only.

## Units

| Unit | What | State |
|---|---|---|
| PEN-0 | The research and this ADR | landed 2026-10-09 |
| PEN-1 | The page takes writing anywhere on it | landed 2026-10-09: `canvas/penReach.ts`, `shared/pen/onPen.ts`; proved in WebKit and Chromium at both tablet windows, English and Arabic (`e2e/tablet-pen.spec.ts`) |
| PEN-2 | A Pencil held over a control is a hover | landed 2026-10-09: `shared/pen/hovers.ts`, read by `Tooltip.tsx` and `NoticeToast.tsx`; proved in WebKit and Chromium at 1024×1366, English and Arabic (`e2e/tablet-pen.spec.ts`) |
| PEN-3 | Each line keeps its half of the space it shares | landed 2026-10-16: `canvas.css` (`.pc-section`, `.pc-heading`, `.pc-para`); guarded by `canvas/gapSplit.test.ts`; proved in WebKit and Chromium at both tablet windows and Slide Over's 320, English and Arabic (`e2e/tablet-pen-strike.spec.ts`) |

## The owner's walk on a real iPad

Automation cannot make a Scribble stroke: Playwright's WebKit has no UIKit. The checks send pointer events of type `pen` and measure boxes. These seven lines are seen only with a real Pencil, about two minutes in a project with a few lines of English and a few of Arabic.

1. Write a word in the middle of an English line. It becomes typed text there, and the page does not jump.
2. In Scribble's toolbar change to Arabic, and write a word in an Arabic line. It lands in the line, right to left, its letters joined.
3. On a short page, write in the empty space well under the last line. The words land at the end of the writing. (PEN-1)
4. Scratch out a word: it goes. Scratch out the first words under a heading, and the last words before the next heading: only those words go, and the heading stays. Circle a word: it is selected, and Comment can be reached. (PEN-3)
5. Hold the Pencil between two words until a space opens, write a word, and look for a line break that was not there before.
6. Tap "Add section" with the Pencil: it adds a section. (PEN-1 left it on top.)
7. On an iPad whose Pencil hovers, hold it over a toolbar icon without touching: its name shows, and goes when the Pencil moves away. (PEN-2)

## Consequences

- A writer with a Pencil writes by hand into the page in both languages with nothing to learn that the iPad did not already teach.
- The studio owns no handwriting code. What Scribble gets wrong in a web page (research §6, Obsidian's stray line break) is Apple's to fix, and the walk above is how the studio learns of it.
- Shared code grows by the test for a pen and by the hover rule; the measure is in ADR 0129's addendum of this date.
- Not researched: handwriting on Android tablets and Windows pens. The reach of point 2 is in place for any pen, and nothing else is claimed for them.
