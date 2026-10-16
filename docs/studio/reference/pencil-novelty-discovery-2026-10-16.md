# The Pencil beyond the default: a discovery pass, 2026-10-16

_Evidence, never authority (ADR 0221 level 6). A discovery pass under ADR 0222 §6: its method was constrained, its conclusions were not. It feeds ADR 0252 and enters the plan only through an ADR. The sources, with one provenance line each, are in [`../research/pencil-beyond-the-default.md`](../research/pencil-beyond-the-default.md); a section number below written as "R§n" points there._

The owner, 2026-10-16, after a real iPad: what ADR 0252 built (Scribble left alone, the page reaching the bottom, a hovering Pencil showing names) is the iPad's default. "I need novelty, I need this app to do stuff with the pencil other apps don't do by default." Later the same day the owner widened the routes: "not necessarily Safari, even Chrome, whatever enables the pencil to do more things, even if you have to program things or go low level or reverse engineer."

## The short of it

- A web page gets a lot from a Pencil on the glass: pressure, tilt, altitude and azimuth, 240 Hz in-between samples, predicted samples, and the hover position. It never gets the Pencil's double tap, squeeze, barrel roll, haptics, hover height, or a say in Scribble (R§1, R§4).
- Every iPad browser is WebKit, so Chrome or Edge add nothing. No Blink or Gecko build has shipped in the EU (R§3).
- A thin native shell around the same web app gets everything a page lacks: double tap, squeeze with where the pen is, barrel roll, Pencil Pro haptics, hover height, switching Scribble off over the page, and PencilKit. It costs $99 a year (about $8.25 a month), App Review, and a second code path (R§9).
- Private APIs hold more (an analogue squeeze, Apple's own shape and scratch-out recognisers, Arabic handwriting with harakat) and none of it can ship (R§5).
- A page can take a stroke away from Scribble without a shell: make the page not editable for the stroke, or lay a non-editable surface over it. WebKit's hit test then finds no editable element (R§2). That one fact opens most of what follows.
- The strongest instruments treat the Pencil as the tool of the people who mark scripts on paper: the script supervisor who lines a script by camera, the voice artist who woodsheds a read, the prompter operator who follows the talent, the Arabic reader who vocalises the one word that would be misread. Each turns a mark into something the studio already holds: a shot, a breath, a held beat, a take, a promise, the read's timing. No writing app does any of them.

## 1. The ceiling, route by route

| Route | What the Pencil gives | What it never gives | Cost a month | Risk |
|---|---|---|---|---|
| A page in Safari (every iPad browser is the same WebKit) | On the glass: `pointerType` "pen", pressure 0 to 1, `tiltX`/`tiltY`, `altitudeAngle`, `azimuthAngle`, contact size; `getCoalescedEvents()` (Safari 18.2) and `getPredictedEvents()`; a pen and a finger as separate pointers. Hovering (M2 iPad Pro and later): x and y only, as `pen` pointer events with no button down. Touch events carry `touchType` "stylus" (R§1, R§2) | Double tap, squeeze, barrel roll (`twist` is always 0), haptics, hover height, tilt or pressure while hovering, `pointerrawupdate`, any control of Scribble; in-between samples for the pen when a finger went down first (WebKit FIXME 284852) | $0 | Scribble's behaviour changes with iPadOS releases; nothing here is promised by Apple |
| Another browser engine (EU, BrowserEngineKit) | Would add `pointerrawupdate` and per-touch samples | The same UIKit gestures as above | $0 | None has shipped (June 2026); EU only |
| A thin native shell (Swift and a WKWebView, or Capacitor, or Tauri 2) around the same web app | All of the page's, plus: double tap and squeeze (`UIPencilInteraction`, squeeze on Pencil Pro, iPadOS 17.5) with the writer's own Settings choice and the pen's hover pose at that moment (location, altitude, azimuth, roll, height); barrel roll on the glass (`UITouch.rollAngle`); hover height (`zOffset`); Pencil Pro haptics (`UICanvasFeedbackGenerator`: two named events, "alignment" and "path completed"); Scribble switched off over the page for a pen mode; PencilKit ink, and on iPadOS 27 `PKStrokeRecognizer` (handwriting to text from strokes, 29 languages, Arabic unconfirmed); Vision text recognition (R§9) | Raw Pencil sensors, battery, the analogue squeeze force | $99 a year Apple Developer Program, about $8.25 a month; no server cost | App Review guideline 4.2 ("beyond a repackaged website") and 4.7.2 (exposing native APIs to downloaded code); the shell's IndexedDB is separate from Safari's, so a local-first writer's Safari projects are not in the app; the Scribble switch depends on WebKit's private view tree (Froglight, ReconNotes); only a real iPad tests any of it |
| Below the public API (private frameworks) | An analogue squeeze, Apple's scratch-out and shape recognisers, Arabic handwriting recognition with harakat, Smart Script's synthesis (R§5) | Nothing that can ship: guideline 2.5.1, "Apps may only use public APIs" | n/a | Rejection; breaks with every release |

**Verdict.** The page route is enough for nearly every instrument in §3; the shell route adds the Pencil's own gestures, haptics and a clean switch for Scribble, which make those instruments faster and calmer, and makes four more possible. The private route is knowledge only: it shows what Apple's own recognisers can do, which sets the bar for what the studio does mechanically on its own.

### How a page takes a stroke from Scribble, without a shell

The levers, from WebKit's source (R§2). Each is proved only on a real iPad.

1. **The page stops being editable while marking.** ProseMirror's `editable` prop set to false removes `contenteditable`; `Page::editableElementsInRect` then finds nothing, so Scribble has nowhere to write. A non-passive `touchstart`/`touchmove` listener calls `preventDefault()` only for a touch whose `touchType` is "stylus", so the pen marks and does not scroll, while a finger still scrolls natively (tldraw's hook; the 2020 Scribble fix of a `touchmove` `preventDefault`). Cost: small. The caret and keyboard go away while marking, which is the point of a marking mode.
2. **A non-editable surface laid over the page.** Scribble's rect hit test stops at the first element whose box holds the whole stroke rect (`HitTestResult.cpp` line 833), so a transparent, hit-testable layer over the column hides the page beneath. Fingers would need passing through or scrolling by hand. Lever 1 is simpler for a full page; lever 2 suits a small target (a margin strip, a prompter).
3. **Strokes outside the editable box.** A margin beside the writing that is not part of the editor takes pen strokes as plain pointer events, with no mode. UIKit reaches a little past an element's edge (`hitToleranceInsetsForElement:defaultInsets:`, R§5), so a margin instrument keeps clear of the text by more than that inset; how much is real iPad only.
4. **In a shell:** a `UIScribbleInteraction` whose `shouldBeginAt` returns false, or removing WebKit's `UIIndirectScribbleInteraction` from its content view while marking and putting it back after (Froglight, ReconNotes; R§9).

## 2. What the studio already holds for a pen to act on

From the code on `main` (`packages/core/src/document.ts`, `canvasSchema.ts`, `textMarks.ts`, `breathMarks.ts`, `takes.ts`, `pace.ts`, `apps/studio/src/pages/editor/canvas/chrome.ts`):

- sections with a role, each with a heading; the one continuous page;
- marks on words: bold, italic, underline, strikethrough, highlight, colour, and **emphasis** (a delivery mark, ADR 0091);
- **breath marks** (a point between two graphemes) and **held beats** (a timed pause with an intention);
- **takes** of a passage, kept or cut, and the cuts that are restorable (Charter principle 8);
- **promises** set up and paid off;
- **shots** anchored to a span of the body, each with a delivery, the shot list;
- on-screen text, captions, pronunciation guides, comments, marked passages, source links;
- the teleprompter, and timing: a speaking pace per writer and per format, two clocks, section targets.

Every instrument below writes one of these, or reads them. None needs a new kind of record except where it says so.

## 3. The candidate instruments, ranked

Ranked by how much each makes the studio do with a Pencil what no other app does. "Route" says what each needs: **web page**, **native shell**, or **not shippable**. Arabic names are proposals for the Arabic interface when the owner opens it (Charter principle 7), to be checked against `research/arabic-video-production-naming-conventions.md`.

### 1. Time the read with the pen · وقّت القراءة بالقلم

- **The writer:** runs the Pencil under the words of a section at the speed they would say them, as a reader follows a line with a finger.
- **The studio:** times the section from the pen's own clock (coalesced samples give the pen's place every 4 ms), and offers that as the section's measured time beside the estimate from the speaking pace; a pause held with the pen lifted is a held beat's length. The prompter can scroll that section at the traced speed.
- **Grounded in:** reading with a finger under the line; Notability and Livescribe, where ink carries the time it was made (R§10 Part 2); the studio's own two clocks and pace (`pace.ts`). Teleprompter apps time segments only from a clock (R§10 Part 2).
- **Route:** web page. `pointermove` with `getCoalescedEvents()`; the word under the pen from `document.caretPositionFromPoint` or the text's own rects; lever 1 or 3 keeps Scribble out.
- **Cost:** medium: the trace-to-word mapping in both directions of text, a mark that holds a measured time per section, and its place in the timing panel.
- **Clashes:** with Scribble over the text (needs lever 1); an RTL line is traced right to left, so the mapping reads the line's direction, never the screen's.
- **No mainstream app does it.**

### 2. Follow the talent on the prompter · تابِع المتحدّث على شاشة التلقين

- **The writer (or the operator):** during a take, holds the Pencil on the word being spoken on an iPad that mirrors the prompter; the prompter keeps that word at the reading line.
- **The studio:** drives the prompter's scroll from the pen's place in the text, smoothly, in both directions, with the pen lifted meaning "hold".
- **Grounded in:** the prompter operator's job, who sets the pace by hand and the reader follows (R§10 Part 4); Autocue and Elgato's hand controllers (`research/teleprompter-apps-and-view-controls.md`).
- **Route:** web page, if the prompter view is a second window or a second device; the studio's live session (ADR 0235) already carries one project to two screens.
- **Cost:** medium: the pen-to-scroll mapping is small; the two-screen path is the larger part.
- **Clashes:** none with Scribble (the prompter is not editable).
- **No mainstream app does it.**

### 3. Line the script · خُطّ اللقطة في الهامش

- **The writer:** draws a vertical line down the margin beside the lines one shot covers. Straight means the speaker is on camera; wavy means heard but not seen (B-roll over voice). A number or a word written at the top of the line names the shot.
- **The studio:** makes a shot anchored to exactly those words (or extends one), sets on camera or off, and shows the line in the margin as the shot's own handle: tap to open it in the shot list, drag its ends to change what it covers.
- **Grounded in:** the script supervisor's lined script, one vertical line per setup, straight on screen and squiggly off (StudioBinder, Wikipedia), and its digital form in Scriptation's lining tools and Avid ScriptSync (R§10 Part 4, Part 2). The sources disagree on the off-screen mark (wavy or hash marks); both can be read.
- **Route:** web page. Margins outside the editor (lever 3), so no mode at all. The label written at the top goes to Scribble through a small editable field the studio opens there when the pen hovers or touches.
- **Cost:** medium: a margin gutter on the desk and tablet layouts, stroke-to-line mapping (straightness and waviness are plain geometry), and shots drawn as margin lines.
- **Clashes:** needs margin room the narrow portrait page may not have (744 px); in RTL the margin and the lines' side follow the text's start.
- **Scriptation lines PDFs of screenplays; no writing app turns lines drawn on the live page into the shot list.**

### 4. Vocalise a word by hand · شكّل الحرف بالقلم

- **The writer:** writes a short vowel, shadda or sukun over or under one letter of an Arabic word, the way a reader marks the one word they would misread.
- **The studio:** puts that haraka on that letter in the text (partial diacritisation, the professional norm for Arabic read aloud, `research/arabic-read-aloud-and-handoff.md`), so the prompter and the hand-off carry it. A haraka scratched out comes off.
- **Grounded in:** partial diacritisation (Netflix's Arabic spec; Esmail et al., *Computational Linguistics* 48(4)); Apple's own Arabic handwriting model includes all eight harakat (R§5), which shows the shapes are recognisable.
- **Route:** web page, with the studio's own small recogniser: eight shapes told apart by size, angle, loop and doubling, and placed by position against the letter's box (`Range.getClientRects` of the one grapheme). Template matching of the $P kind (Wobbrock; R§10 Part 1), mechanical, no AI. Native shell later could hand the stroke to `PKStrokeRecognizer` once Arabic is confirmed.
- **Cost:** medium: eight templates tuned on real strokes, letter-box hit testing in joined Arabic, and the edit itself.
- **Clashes:** with Scribble (needs lever 1); the strokes are tiny, so they need the pen's in-between samples and a generous zoom.
- **No mainstream app does it.**

### 5. Woodshed the read · علّم الإلقاء بالقلم

- **The writer:** marks the read the way voice artists do on paper: a small slash between words for a breath, two slashes for a held beat, an underline for emphasis, an arrow up or down over a word for the voice rising or falling, a circle round a hard word.
- **The studio:** turns each mark into its own record: a breath mark at that point, a held beat (its length set by the number of slashes until the writer changes it), the emphasis mark on those words, a pronunciation guide opened on the circled word. The arrow has no home yet (a pitch mark is new; it waits on a decision).
- **Grounded in:** woodshedding, `research/broadcast-rundowns-status-and-delivery-marks.md` §3, and Peter Drew's marks (R§10 Part 4); the proofreading tradition of one mark in the text and its meaning in the margin; Nebo and Word's Ink Editor turning marks into edits (R§10 Part 2).
- **Route:** web page, in a marking mode (lever 1). Recognition is the $1 family plus geometry; every mark shows what it became and undoes like any edit.
- **Cost:** medium to large: the recogniser, the mode and its switch, and the mapping from a mark's place to a grapheme offset in both directions.
- **Clashes:** Scribble's own "vertical line between characters" joins or splits words, the same stroke as a breath slash, which is why this needs the mode; Scribble's underline selects.
- **No mainstream app does it.** Scriptation draws such marks as ink; nothing turns them into records the prompter and the timing use.

### 6. Tie a promise · اربط الوعد بما يفي به

- **The writer:** circles a phrase that sets something up, then draws on to the phrase that pays it off, scrolling with a finger of the other hand if it is far down the page; or circles the setup with a small loop and later circles the payoff.
- **The studio:** records the promise set up and paid off between the two places, and draws the thread while the writer is near either end.
- **Grounded in:** LiquidText's ink links between passages; Hinckley's pen and touch together, the pen writing while the other hand moves the page; Scriboli's pigtail that ends a selection (R§10 Part 1, Part 2).
- **Route:** web page for the two-step form. The one-gesture form with a finger scrolling needs a pen and a finger at once; Ink & Switch report the iPad browser does not deliver both together, and WebKit drops the pen's in-between samples when the finger came first (R§1). That form is native shell, or real iPad first.
- **Cost:** medium.
- **Clashes:** Scribble's circle selects (needs lever 1).
- **No mainstream app makes a structural record from a drawn link.**

### 7. Strike to cut, dot to restore · اشطب لتقطع، ونقّط لتُعيد

- **The writer:** draws one straight line through words in marking mode; later, dots under struck words.
- **The studio:** a straight strike is the studio's Cut: the words leave the read and are kept, restorable (Charter principle 8), and the timing drops. Dots under them are the proofreader's "stet": they come back. Scribble's scratch-out still deletes in writing mode.
- **Grounded in:** the proofreading delete line and stet (Wikipedia, ISO 5776; R§10 Part 4); Descript's Ignore, which strikes text but keeps it, and its restore (R§10 Part 2); GEdit's one stroke through an object to delete.
- **Route:** web page, lever 1.
- **Cost:** small: the stroke test is a straight line over a run of words, and Cut already exists.
- **Clashes:** in writing mode a straight line is Scribble's (Pages lists "draw a line through it" as select). The mode keeps them apart.
- **No mainstream app pairs a pen strike with a restorable cut.**

### 8. Write the alternative beside it · اكتب البديل في الهامش

- **The writer:** draws a bracket in the margin beside a passage and writes another version next to it.
- **The studio:** makes a take of that passage from the handwriting, through a small editable field it opens beside the bracket so Scribble writes into it, in English or Arabic.
- **Grounded in:** writers' alternatives in the margin and comedy writers' alts kept off the script (R§10 Part 4); the $1 template set's brackets; the studio's takes.
- **Route:** web page (lever 3; the field gives Scribble a target, which is how HIG's "write in the blank space" works for Reminders).
- **Cost:** small to medium.
- **Clashes:** the field must exist when the stroke starts. With a hovering Pencil the studio opens it on hover; without hover, on the bracket's lift. Real iPad only.
- **No mainstream app turns a margin bracket into an alternative version.**

### 9. Write beside the line · اكتب بجانب السطر

- **The writer:** writes in the margin next to a line: a time ("0:30"), a few words of on-screen text, a note for the editor.
- **The studio:** files it by what it is and where it sits: a time beside a heading becomes the section's target; words beside a line become on-screen text anchored there; anything else becomes a comment on that line. Which margin is which follows the two-column A/V script (picture on the start side, sound on the end side), mirrored in Arabic.
- **Grounded in:** two-column A/V scripts (`research/shot-lists-av-scripts-and-paper-edits.md`); HIG's "blank space" rule; Kindle Scribe's Active Canvas, which opens room in the text for a note (R§10 Part 2).
- **Route:** web page (lever 3 and a field per note).
- **Cost:** medium, mostly the filing rules and their undo.
- **Clashes:** guessing what a note is would be judging; the studio files by shape only (a time pattern, a margin side) and the writer can move it.
- **No mainstream app does it.**

### 10. Tilt to highlight · أمِل القلم لتظلّل

- **The writer:** lays the Pencil low, as one shades with a pencil's side, and sweeps over words.
- **The studio:** highlights those words (or makes a marked passage); held upright, the pen marks as in 5.
- **Grounded in:** Muse's grip by tilt (high grip writes, low grip moves); Tian's Tilt Menu; Notes' and Procreate's shading by tilt (R§10 Part 1, Part 2).
- **Route:** web page (`altitudeAngle`).
- **Cost:** small, given the marking mode.
- **Clashes:** a threshold that needs tuning on a real hand.
- **No text app does it.**

### 11. Hover to see the clock · مرِّر القلم فوق الكلمة لترى وقتها

- **The writer:** holds the Pencil just above a word, without touching.
- **The studio:** shows where that word falls in the read (02:14 into the piece, 0:20 into the section), from the speaking pace, and goes when the pen moves away.
- **Grounded in:** Hover Widgets and Microsoft's pre-touch work, using the time before contact (R§10 Part 1); Final Cut's skimming playhead.
- **Route:** web page (position only, M2 iPad Pro and later). Native shell could scale it with hover height.
- **Cost:** small.
- **Clashes:** none with Scribble (hover writes nothing). Owner rule 11: it must not cover the writing; it sits in the margin or the status line.
- **No mainstream app does it.**

### 12. Move by circle and arrow · انقل بدائرة وسهم

- **The writer:** circles a paragraph or a section heading and draws an arrow to where it goes.
- **The studio:** moves it there, as dragging does, undoable.
- **Grounded in:** the proofreader's move mark; GEdit's circle and extend; PaperProof's bracket and up line (R§10 Part 1).
- **Route:** web page, lever 1.
- **Cost:** small to medium; the move itself exists.
- **Clashes:** Scribble's circle selects.
- **Not done by default anywhere on iPad.**

### 13. Proofread by hand · صحّح بعلامات المدقّق

- **The writer:** an S-curve over two words, a pilcrow or a backwards L, a line joining two paragraphs.
- **The studio:** transposes the two words, starts a new paragraph, runs the two on.
- **Grounded in:** proofreading marks; Word's Ink Editor ("backwards L" for a new line); Nebo (R§10 Part 2, Part 4). Scribble already deletes, inserts, joins and splits characters and selects; transpose and run-on are what it lacks.
- **Route:** web page, lever 1.
- **Cost:** small per mark.
- **Clashes:** overlaps Scribble's set; only the missing marks are worth building.
- **Word on Windows does part of it; nothing on iPad.**

### 14. Sketch the frame · ارسم الكادر

- **The writer:** sketches a small frame in the margin beside a line.
- **The studio:** keeps it as the shot's picture in the shot list and the hand-off.
- **Grounded in:** storyboard thumbnails in script margins; Ulysses inserting sketches as images (`research/apple-pencil-and-hardware-gestures.md` §7).
- **Route:** web page (strokes rendered with perfect-freehand, kept as SVG). Native shell could use PencilKit's canvas and tool picker.
- **Cost:** large: a stroke model, storage per shot, sync in a shared project, export.
- **Clashes:** "visuals are static template frames" (ADR 0222 §3) covers the studio's own cards, not a writer's sketch; a decision would say so.

### 15. Ink that stays ink, on the words (the obvious one, missing)

- **The writer:** marks freely in ink over the page, a reader's or a director's notes.
- **The studio:** keeps each stroke anchored to the words under it, so it moves when the text reflows.
- **Grounded in:** Pages' Smart Annotation; Bargeron and Moscovich's reflowing ink; Kindle Scribe; Ink Away (R§10).
- **Route:** web page.
- **Cost:** large, as ADR 0252 Decision 6 says: a stroke model, anchoring, syncing and export. The studio's quote-and-context anchors already fit the shape.
- **Not novel**: Pages does it. Listed so the gap is on record.

### What the native shell adds to the list above

Each of these makes an instrument above calmer or faster; none is an instrument alone.

- **Double tap switches writing and marking.** The HIG's default for double tap is switching between the current tool and another, so this is the conventional use, honouring the writer's Settings choice when it is "ignore". On a page, a control in the toolbar does the same job.
- **Squeeze opens the marks at the pen's tip** (Pencil Pro), with the hover pose saying where: a small palette of breath, beat, emphasis, cut, shot. Procreate puts its tool menu on squeeze (R§10 Part 2).
- **Barrel roll scrubs.** Rolling the pen over a passage cycles its takes; over the clock (11) it moves through time. The Pen Rolling thresholds tell a deliberate roll from writing (R§10 Part 1). Pencil Pro only.
- **A haptic tick** (`alignmentOccurred`) when a lined shot (3) snaps to a line end or a mark (5) snaps to a word boundary; "path completed" when a trace (1) reaches the section's end. Pencil Pro only, and the system may decline to play it.
- **Scribble off for marking** without the page losing its caret (lever 4).
- **Hover height** scales the hover clock (11).
- **On iPadOS 27,** `PKStrokeRecognizer` could read margin handwriting (8, 9) from strokes directly, if Arabic is in its list.

### Not shippable

- An analogue squeeze ("squeeze harder for a longer beat"), Apple's own scratch-out and shape recognisers, raw Pencil sensors: private (R§5).

## 4. Writing and marking: the one switch

Most instruments above need the pen to stop being Scribble's for a while. The precedents agree on a visible switch: Pages has "Select and Scroll" against drawing; Scriptation has a Pencil on/off; tldraw a pen mode with an exit button; the Obsidian glyphs plugin a glyph mode; and Apple's own doc for `shouldBeginAt` says "consider providing a UI for the user to toggle between drawing and handwriting" (R§9). The margin instruments (3, 8, 9, 14) and hover (11) need no switch at all. The prompter (2) is never editable. So the switch serves 1, 4, 5, 6, 7, 10, 12 and 13.

## 5. What bears on the scratch-out bug

The bug: a scratch-out over a section's body also selects its heading and the section above. What WebKit does, from its source (R§2):

1. **The whole page is one target.** Scribble's hit test keeps each node's root editable element, which on a ProseMirror page is the whole editor. Scribble cannot tell a heading from a body; it sees one element.
2. **The range a stroke acts on runs from its rect's top-left corner to its bottom-right corner, in document order** (`closestEditablePositionInElementForAbsolutePoint` at `rect.minXMinYCorner()` and `maxXMaxYCorner()`). A scratch-out is tall. If its top edge reaches above the body's first line, the top-left corner lands in the heading line; if it lands in the gap between sections (padding, the tool row, a badge, anything not text), the closest editable position can be the end of the section above. Every character between that point and the bottom-right corner is then in the range. This matches the bug exactly: heading, then the section above.
3. **In Arabic the corners flip meaning.** The top-left corner of a right-to-left line is its logical end and the bottom-right is the next line's start, so the same stroke resolves differently in Arabic; WebKit swaps the two ends when they come out reversed, which can widen the range.
4. **The selection is then moved by a character count over the whole editor** (`updateSelectionWithDelta`). If the page changes between UIKit reading the text and the delta arriving (a decoration added when the caret enters a section, text in a widget appearing or going), the count lands in the wrong place. The studio draws widgets with text inside the heading line (the promise badges, the held-beat badge, the tool row's chips; `chrome.ts`), all inside the one editable root; they are counted as text.
5. **What the page can do, without Apple:** the deletion arrives as an ordinary edit (`beforeinput` with a delete `inputType`, then the DOM change ProseMirror reads). The studio can refuse, or trim to the section body, any deletion right after a pen stroke whose range crosses a section boundary or includes a heading, the way it guards structure elsewhere. And it can keep the gap between sections from belonging to any text position: spacing as the body's own padding, so a point in the gap resolves into the body, never into the end of the section above.
6. **What only a real iPad shows:** which corner lands where for a given stroke, and whether the range is trimmed by UIKit to the characters the stroke actually covers (PencilKit's `segmentationRangesForScratchOutPoints:` and `strokesFilteredByBoundingBoxComparisonOfStrokes:withScratchoutStroke:`, R§5, R§6). A logging page on the iPad (selection before and after, each `beforeinput`'s `inputType` and `getTargetRanges()`) answers it in one sitting.

## 6. What only a real iPad proves

- Scribble leaving the page alone when it is made not editable (lever 1) or covered (lever 2), and how far its reach past an edge goes (lever 3).
- A pen and a finger together in Safari, against Ink & Switch's report that the browser does not deliver both.
- That `getCoalescedEvents()` gives the pen at 240 Hz on the current iPadOS.
- Whether Scribble writes harakat into the text in Arabic.
- Every native-shell gesture: the Simulator sends none (R§9).
- `PKStrokeRecognizer.supportedLanguages` containing Arabic, on iPadOS 27.
- Whether the hover pose's location matches the page's `clientX` and `clientY` when the page is scrolled or zoomed.

## 7. What reverse engineering found

All of it is read from this Mac's copies (Mac Catalyst), for interoperability only; no Apple code is copied. The Pencil's own hardware paths (squeeze, hover height, barrel roll, haptics) run only on an iPad, so on a Mac they exist as code that never fires.

- **Strings and exports of the shared cache** (`dyld_info`, `grep -a`): Scribble is PencilKit's `PKTextInput…` family with its own scratch-out controller; the recogniser is the private CoreHandwriting; Apple's Arabic handwriting model outputs all eight harakat; UIKit holds an analogue squeeze force the public API hides (R§5).
- **Ghidra 12.1.4** loaded PencilKit's 1,793 functions, but its analysis ran this 8 GB Mac out of memory before any function was decompiled; it was not run again (R§6).
- **REA 6.5.0** against Photopea, a closed pressure-aware web app, captured only its 1,978-byte loader; nothing about its pen handling was learned (R§7). The open-source pen apps were read at source instead.

## 8. Set aside, and why

- Generating text from handwriting by AI, AI-classified annotations (AnnotateGPT), drawn pitch turned into speech (DrawSpeech): the owner's near-term rule, no AI generation and no judging.
- A laugh check at a table read sized by the laugh (Jane Espenson, R§10 Part 4): a writer's own mark and allowed, but the studio holds no table read; kept as a lead.
- Pressure as a level of emphasis: paper marks show stronger stress by more underlines, never by pressure, and pressure cannot be seen afterwards. Double underline is the mark if levels are ever wanted.
- Private APIs: not shippable (§1).
- A Blink or Gecko browser: not shipped (§1).

## 9. Records that now disagree

Left as they are: a discovery pass changes no decision. An ADR that takes up any instrument rewrites them.

- ADR 0252, "What the platform does not allow": "Pressure and tilt | they shape a drawn stroke; a page of text draws none." Instruments 1, 4, 5 and 10 use them on a page of text.
- ADR 0252, "What the platform does not allow": the double tap and squeeze row is true for a page and false for a native shell.
- ADR 0252 Decision 6: "No ink layer is added … nobody has ordered it." The owner's order of 2026-10-16 asks for what the Pencil can do beyond the default; instrument 15 is that layer, and most others need strokes the studio reads.
- `research/apple-pencil-and-hardware-gestures.md` §4 and §5 on `twist` and barrel roll: corrected in R§8.
- `research/broadcast-rundowns-status-and-delivery-marks.md` §3, "breath" and "pause" one mark: softened by one source (R§8).
