# The page on a phone with the keyboard up: what it costs, measured

PH-2 builder (Opus 5.5), 2026-09-26. Stopped for the phone design pass. Branch
`worktree-agent-a78ccc10780efd378`, based on `b788912b` (the page fills the width).

## 1. How the keyboard was put on screen, and why the numbers can be trusted

Playwright's phones have no on-screen keyboard. On a phone the keyboard shrinks only the
**visual viewport**. Safari has always done this, and Chrome on Android has done it by default
since version 108 (`reference/mobile-page-journey-2026-09-25.md` Part 10.1). The window,
`innerHeight` and every `100dvh` box keep their full height, and the keyboard simply covers the
window's foot.

So the measure does exactly that and nothing else. It makes `visualViewport.height` read 336px
less (`offsetTop` stays 0) and fires the visual viewport's `resize` and `scroll` events, as a real
keyboard does. The layout is left alone, so anything the studio does not move stays where it
would sit under a real keyboard.

- **336px** is the iPhone's portrait keyboard with its predictions row, a figure developers have
  observed. No source on file gives a keyboard's height (journey Part 0.2). Every check measures
  against the keyboard's top edge, not against the figure.
- **Not shown by this method:** Safari's own pan of the page when the keyboard rises
  (`offsetTop` > 0), the keyboard's opening animation, the predictions row coming and going, a
  hardware keyboard, the iPad's floating keyboard, and Android's own resize under
  `interactive-widget`. These are device checks (K1 and others, section 7).
- **Line height:** the page's writing is 17px on a 27.2px line in both engines, so **one line of
  writing = 27.2px**.
- **Devices:** Pixel 7 in Chromium (412×839), iPhone 13 in WebKit (390×664, which is Safari's
  visible area with its own bars), and the two phone sizes ADR 0247 names, 375×812 and 430×932,
  in both engines. The two engines gave the same numbers to the pixel at 375 and 430.
- **Tool:** `apps/studio/e2e/phone-keyboard-measure.spec.ts` on the branch. Run it against any
  build with `E2E_BASE_URL`; it prints one `COST` line per device. "Before" is `b788912b` built and
  served on its own port. "After" is this branch. Raw output: `scratchpad/ph2kb/cost-before.log`
  and `cost-after.log`.

## 2. What each band costs, top to foot (a new document of the first type)

Every band is the same height on every phone; only the page between them changes.

| Band | Height | Lines of writing it costs | Shown when |
|---|---|---|---|
| The phone's top bar (Back, title, More) | 56px | 2.1 | always |
| The desk's formatting bar, above the page (before only) | 41px | 1.5 | always |
| Page padding above the title line | 16px | 0.6 | at the document's top |
| The title line ("Script") and the space under it | 90.5px | 3.3 | at the document's top |
| The section's heading line ("Hook") | 42.3px | 1.6 | at the top of each section |
| **Everything above the first line of writing, inside the page** | **148.7px** | **5.5** | at the document's top |
| The status readout at the foot, and the space under it | 56px (44 + 12) | 2.1 | keyboard down |
| The bar above the keyboard (after only) | 45px | 1.7 | keyboard up |
| **The keyboard** | **336px** | **12.4** | keyboard up |

The top bar's 56px comes from the token `--w-topbar-height`. No record gives a source for that
height.

## 3. Lines of writing left with the keyboard up

"In the page" is the room between the bars, which is what the writer sees once the title has
scrolled away. "At the top" is the first screen of a new document, below the title and heading.

| Device | Whole window | Before: in the page | Before: at the top | After: in the page | After: at the top |
|---|---|---|---|---|---|
| iPhone 13, 390×664 (WebKit) | 24 | 231px, **8** | **3** | 227px, **8** | **2** |
| Pixel 7, 412×839 (Chromium) | 30 | 406px, **14** | **9** | 402px, **14** | **9** |
| 375×812 (both engines) | 29 | 379px, **13** | **8** | 375px, **13** | **8** |
| 430×932 (both engines) | 34 | 499px, **18** | **12** | 495px, **18** | **12** |

With the keyboard down: before, 24 lines in the page at 375×812 (18 at the top); after, 25 (20 at
the top). At 430×932: before 28 (23), after 30 (24).

**What this says (principle 11).**

- **The keyboard takes 12.4 lines, and on the iPhone 13 that is half the window.** What is left
  there is 8 lines in the page. On a new document it is 3 lines before and 2 lines after, because
  the title and the section heading take 5.5 lines of the 8.
- **Moving the formatting bar from the top of the page onto the keyboard wins nothing.** The
  desk bar's 41px left the top, and the 45px bar on the keyboard took its place at the foot. The
  page came out 4px shorter and held the same number of lines. On the iPhone 13 it lost one line
  at the document's top. The gain from the change was elsewhere: the page's foot and the line
  being written no longer sit behind the keyboard (section 4, point 6).
- **What is left to win lies in three places:**
  - the phone's top bar, 2.1 lines, on screen the whole time the keyboard is up;
  - the title line and its space, 3.3 lines at the top of every document;
  - the section heading line, 1.6 lines at the top of every section.

  Arithmetic only, no precedent checked: with nothing on screen but the keyboard and a 45px bar,
  375×812 would hold 431px, which is 15 lines.
- **The status readout** costs 2.1 lines whenever the keyboard is down. After this change it
  hides while the bar is on the keyboard (`a-status-readout.md`).

## 4. What was learned about the visual viewport, in WebKit and Chromium

1. **The keyboard covers the page; it does not shrink it.** On the base build, with the keyboard
   up at 375×812, the status readout still sat at 756 to 800px while the keyboard's top was at
   476px. Anything sized to `100dvh` or placed at the window's foot is behind the keyboard.
2. **Following the visual viewport works the same in both engines.** Listen for the
   `visualViewport`'s `resize` and `scroll` events. Write its `height` and `offsetTop` onto the
   root as custom properties. Size the app's frame to that height and move it down by the offset.
   The frame then ends at the keyboard's top, and its last row stands on the keyboard with no
   `position: fixed`. A fixed layer, such as a sheet's layer, must take the same two values, or it
   still reaches under the keyboard (`src/shared/phone/visualViewportFrame.ts`, `app/styles.css`,
   `phone.css`).
3. **A pinch zoom also shrinks the visual viewport.** If the frame follows it at any zoom, it
   squeezes the whole app into the zoomed area. So the frame follows only when
   `visualViewport.scale` is 1.
4. **Is the keyboard up?** On the web, the only sign is `innerHeight − visualViewport.height > 1`,
   together with focus in the page. Both engines leave `innerHeight` whole while the keyboard is
   up.
5. **`interactive-widget=resizes-content`** in the viewport meta makes Chrome 108+, Firefox 133
   and Samsung Internet 21 on Android shrink the layout viewport too, so the page resizes with no
   script. Safari ignores it; there the script is the mechanism. The two agree
   (`the-bar-above-the-keyboard.md`, Placement).
6. **The caret goes behind the keyboard unless the page brings it back.**
   - On the base build, after ten typed lines the caret was behind the keyboard at every size
     except WebKit at 430×932.
   - ProseMirror measures with `visualViewport` (prosemirror-view 1.42.3, `domcoords.ts`), so
     `tr.scrollIntoView()` on each visual-viewport `resize` brings the caret above the new foot.
   - With the default 5px `scrollMargin`, the caret's line ends 5px above the bar. In both
     engines, the line being written stayed above the bar after ten lines.
7. **iOS raises the keyboard only for a focus made inside a tap.**
   - A document that puts the caret in the page when it opens (`autoFocus`) gets a caret with no
     keyboard. A bar that shows on focus would then stand alone.
   - A sheet that closes must put the focus back during the closing tap itself, not a frame
     later, or the keyboard does not come back.
   - On the branch, a phone opens a document to be read, and a tap brings the keyboard. Notes,
     Pages and Docs open a document the same way.
8. **A press on a bar button must not move the focus** (`preventDefault` on `mousedown`), or the
   keyboard drops and the selection goes. This held in both engines. Device check K3.
9. **WebKit leaves the selection's focus on the paragraph, not in its text, after typing and
   Enter.** A caret measure has to take a range from the paragraph's start to the caret, not the
   character before the caret.
10. **The phone's safe-area padding at the foot must go while the keyboard is up.** With the
    keyboard up, the home indicator is covered, so `env(safe-area-inset-bottom)` padding under the
    last row is dead space.

## 5. On a tablet, and a phone on its side

The desk's formatting bar at the touch size (44px per control, `pointer: coarse`) needs about
496px, counting the marks and the "More actions" button. After the other items fold into "More
actions", this is the bar's minimum. The page gets less than that at several sizes:

| Window | Class | The page's width for the bar | Fits? |
|---|---|---|---|
| 744×1133 (iPad mini, portrait) | medium, sidebar shown | 512px | yes, just |
| 1024×1366 (iPad Pro, portrait) | expanded, desk panels | 470px | no, 26px over |
| 667×375 (a phone on its side) | medium, sidebar shown | 435px | no, 61px over |
| 932×430 (a large phone on its side) | expanded | 378px | no, 118px over |

At the base build's 28px controls the bar fitted everywhere; the 44px touch size is what makes it
overrun. It runs into the next pane, since the bar does not clip, because clipping would cut off
its colour grids.

- **On the branch (unfinished):** under a finger, once everything else is in "More actions", the
  marks past Bold and Italic fold behind "Aa". "Aa" opens the same Format sheet the phone uses.
  Pages and Scrivener on iPad put formatting behind a paintbrush in the toolbar above the page,
  and Notes puts it behind "Aa" (journey §1.4).
- **Seen while checking it:**
  - At 667×375 the Format sheet puts the focus on Bold as it opens. Bold's tooltip then covers the
    sheet's Close button: the window is only 375px tall.
  - At 932×430 the desk's status bar clips five of its items. That fault was there before this
    branch.
- **A phone on its side is never under 600px wide.** It is the medium class (667) or the
  expanded class (844 and up). So it gets the desk's bar and never the bar above the keyboard.
  The brief's ruling "the bar stays in landscape" (journey Part 12, 10b) cannot happen under the
  width classes as they stand. It could only happen if a phone on its side were told apart by its
  height (a height under 480px). The records do not have that rule yet.

## 6. Where the branch disagrees with a record

- **Landscape:** see the last point of section 5.
- **The bar's order:**
  - The record's Part 1.3 order is kept: Aa, B, I, Add comment, +, Undo, Redo.
  - The brief's own list in brackets orders them differently.
- **The space between the bar's buttons:**
  - The record asks for 8px, and says the row scrolls sideways below 388px.
  - The branch closes the space down to 0 so that all seven fit from 340px. At 375 it is about
    6px.
- **Opening a document:** on a phone the caret no longer lands in the page when a document opens
  (section 4, point 7).
- **The frame follows the visual viewport under 840px, not only under 600px.** ADR 0247 point 5
  sets no width limit, and a tablet in portrait has the same fault.
- **"View comment"** is not built. The record makes Add comment become "View comment" when the
  caret is inside commented words. That was left to the comments builder.

## 7. Checks only a real phone can make (for the design pass to keep)

- **K1:** Safari's own pan when the keyboard rises. The frame's top should follow `offsetTop` with
  no jump.
- **K3:** a tap on the bar keeps the keyboard up and the selection.
- **K8:** the inner scroller: the page scrolls inside the frame, and the window never scrolls.
- **K11:** the frame sized to the visual viewport, while the keyboard opens and closes and while
  the predictions row comes and goes.
- **Also check on a device:** the iPad floating keyboard, a hardware keyboard, a pinch zoom while
  writing, and Arabic keyboards, whose predictions row differs in height.

## 8. The branch as it stands

- **Built:**
  - the frame follows the visual viewport;
  - the desk bar does not draw under 600px;
  - the bar above the keyboard, with the Format sheet ("Aa") and "+" (Insert) as sheets;
  - one bar at the top;
  - the tablet fold into "Aa" under a finger.
- **Checks, run last on this build:**
  - `phone-page-keyboard.spec.ts` passes in both phone engines (both languages, both sizes).
  - `phone-project`, `phone-library`, `phone-windows` and `mobile.spec` pass.
  - The "page starts under the bar (PH-2)" check in `phone-project.spec.ts` passes and is turned
    on.
  - `tablet-keyboard` and `tablet-shape` pass in both tablet engines.
  - `phone-frames.spec.ts` fails 4 checks, all "a phone on its side" (section 5).
  - The desk's `toolbar.spec.ts` was moved from 500px to 700px but not run since.
- **Not run:** the gate. The studio's typecheck is clean on the final code. The studio suite,
  lint, build and size were not run.
- **Words on screen and where they come from:**
  - "Format" and "Insert" are the record's own.
  - "Aa" is the face of Notes' button.
  - "Close" is the sheet's own label.
  - The branch adds no word without a source.
