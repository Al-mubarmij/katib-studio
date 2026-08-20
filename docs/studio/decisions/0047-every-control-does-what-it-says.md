# ADR 0047 — Every control does what it says

- **Status:** Accepted
- **Date:** 2026-08-20
- **Phase:** **F4** of the owner-adopted production-run fix sequence
  (`reference/production-run-2026-08-18-review/FIX-PHASES.md`). F1 shipped as ADR 0040,
  F2 as ADR 0041, F3 as ADR 0042.
- **Evidence:** the production run of 2026-08-18, cuts C-019, C-020, C-028…C-041, C-073,
  C-074, C-075 — plus a triage of that list run against the live studio on 2026-08-20,
  and a second, deeper live pass run as part of this phase.
- **Scope granted by the owner on 2026-08-20:** build F4 as re-scoped, and give the two
  orphaned rows C-019 and C-020 a home in it.
- **Changes no data model, no persistence shape and no export shape.** It changes one
  TYPE (`Command`), one shared module's surface (`shared/download.ts`), and the wording
  of the Hand off outcome line.

## The rule this phase exists to keep

**A control either does what it says, or says why it cannot.**

That is the whole phase, and it turned out to have a second half nobody expected when
the cut list was written:

**A finding either survives a positive control, or it is not a finding.**

Of the fifteen rows F4 was handed, **six were not product defects at all.** Every one of
the six was an artifact of the surface the run was watched through, and each was closed
only after a positive control was put beside it on the same screen. That is not a
footnote to this phase — it is the largest single thing it found, and §6 is the part of
this ADR most likely to matter later.

---

## 1. The keyboard could not enter a menu it had just opened (C-037)

**Reported as:** "The menus have no keyboard path at all (Down/Right do nothing)."
**The code map for F4 wrote it down as:** "`MenuBar.tsx` has no APG menu key handling at
all."

**Both are false, and the file says so on its face.** `MenuBar.tsx` has complete
WAI-ARIA APG Menubar handling — `onTopKeyDown` and `onItemKeyDown` between them cover
Up, Down, Left, Right, Home, End, Enter, Space and Escape at both levels, and have since
it was written.

**What is real, measured live with real keypresses:** ArrowDown on a focused, closed
`File` title **opened the menu and left focus on the title**. ArrowRight on `New ▸`
**opened the flyout and left focus on `New ▸`** — a menu open on screen that the arrow
keys could never reach into. The positive control that made this a finding rather than a
guess: the SAME ArrowDown, on an already-open drop, moved focus correctly. The key
arrives; the focus call is what fails.

**The root, and it is one line of style:** `MenuDropPortal` renders
`style={placed ?? { visibility: 'hidden' }}` so a freshly-mounted drop is never seen at
the wrong place for a frame. **A `visibility: hidden` subtree cannot take focus**, and
`focus()` on one is a no-op that reports nothing. The bar asked for focus in a passive
effect that runs BEFORE `useFloatStyle`'s layout-effect placement is committed. So every
keyboard entry into a freshly opened menu focused nothing, in silence.

**The part that decides how this is fixed:** `ContextMenu.tsx` had already hit this
exact bug, diagnosed it correctly, gated its own focus on `placed`, and written the
reason out in full — *"`focus()` is a NO-OP on a `visibility: hidden` subtree in every
major browser"*. `MenuBar` then shipped the identical defect one file away. The hazard
was hand-rolled in **four** files (`MenuBar`, `ContextMenu`, `MoveToMenu`,
`ManuscriptMasthead`) and the warning lived in exactly one of them.

**So the hazard and its remedy now sit together, in `shared/floatingMenu.ts`:**
`floatingMenuStyle(placed)` is the style, `isPlacedForFocus(el, floatClass)` is the
question to ask before focusing anything inside such a menu. All four callers go through
it. `MenuBar` keeps its focus REQUEST standing until it can be honoured, and each drop
calls back through `onPlaced` the moment it is measured.

**A second, smaller defect found in the same pass:** walking the parent menu with the
arrow keys left an open flyout hanging beside it — two levels showing at once. The
pointer already closed it (`onMouseEnter` clears `openSub`); the keyboard did not. APG's
Menubar pattern says moving to another item in the parent closes the submenu, and now it
does.

**Guarded so it cannot come back a third time.** `app/patterns.test.ts` gains a row —
its first non-markup one. The table previously matched ARIA roles and class names; it
now also matches an object-literal `prop:value` pair, because this hazard is a STYLE and
had no other shape to be caught by. `visibility:hidden` may only be written in
`shared/floatingMenu.ts`. Proved by breaking it: restoring the inline
`placed ?? { visibility: 'hidden' }` in `MenuBar.tsx` fails the build with the file, the
line, and where to get the pattern from instead.

**And the reachability tests assert the invariant, because the outcome is untestable
here.** jsdom has no focusability rules — measured, not assumed: an element inside a
`visibility: hidden` container **takes focus successfully** in jsdom, so a test asserting
"focus landed" passes against the broken code. What jsdom CAN see is *when* the call was
made. So the guard records every `focus()` call on a menu item with the drop's placement
state at that moment and asserts none was made while hidden. Verified to fail against the
pre-fix code, with the exact defect named. A positive control proves the recorder can see
a hidden-time call at all.

## 2. A greyed control had nowhere to carry its reason (C-041)

**Reported as:** two instances. **Measured as:** the File menu alone greys four rows with
no reason anywhere on them — no `title`, no description, no text.

**The instances were never the problem. The SHAPE was.** `Command.enabled` answered *can
this run?* and there was nowhere at all for *why not*, so every greyed control in the
studio was silent by construction, and each one would have had to be fixed by hand,
forever.

**Fixed at the type, so the compiler is the guard.** `CommandAvailability` makes
`enabled` and `whyDisabled` a discriminated pair: a command either says nothing about
availability, or it says both. **Writing `enabled` on its own does not compile.** That is
one level earlier than a test — nobody has to remember to run it.

**Two holes in that claim were found by a fresh-tab check AFTER the rest of this section
was already committed, and both are closed. They are recorded because the lesson is
bigger than the bug: a guard is only as wide as the shapes it can see.**

- **A contributor's commands were not being checked at all.** Seven registry entries are
  `(ctx) => …map(… => ({ … }))` rather than declared commands, and TypeScript infers
  their return type from the object literal instead of checking it against `Command`,
  so `enabled` with no `whyDisabled` compiled cleanly there. Each contributor now
  declares `(ctx): Command[] =>`, which restores the check — verified by removing a
  `whyDisabled` inside one and watching it fail. One real row had slipped through this
  hole and is fixed: `File ▸ Add document`'s five format rows.
- **A greyed SUBMENU had no reason, because its disabled state is COMPUTED.**
  `buildMenus` greys a submenu when every child is greyed, which no type can reach. Its
  reason is now derived from its children in the same statement that greys it, so the
  two cannot separate: the children's shared sentence when they agree, and a plain
  "Nothing in here applies right now" when they do not. `disabledSaysWhy.test.ts` was
  only walking action rows — a guard that looks exactly where the type already looks —
  and now walks submenus too. Verified by breaking it: it names all three offenders.

Six standing preconditions are declared ONCE with the sentence that says how to meet
them (`NEEDS_PROJECT`, `NEEDS_DOCUMENT`, `NEEDS_EDITOR_VIEW`, `NEEDS_LIBRARY_VIEW`,
`NEEDS_SECTION`, `NEEDS_MATERIAL`) and spread into the ~40 commands that share them, so
forty rows do not carry forty spellings of one sentence. The remaining reasons are
written per command, in the writer's own words and in Apple HIG's shape — say what would
make it available, never what is wrong: *"Tick two saved versions in History first"*,
not *"No comparison selection"*.

**The rows are `aria-disabled`, not `disabled`, and that is load-bearing.** A natively
disabled button takes no pointer events at all, so its `title` never appears and a screen
reader skips past it — the reason would be present and unreadable, which is the defect
over again. WAI-ARIA's Menu pattern asks for exactly this: a disabled item stays
focusable and discoverable and simply cannot be activated. So disabled rows also entered
the arrow-key order for the first time, in both the menu bar and the context menu, and
`activate` plus both open-a-submenu paths refuse them. One stylesheet rule greys both
spellings, so the two surfaces can never grey differently.

`app/disabledSaysWhy.test.ts` guards the two things a type cannot: that the sentence
survives into the rendered row, and that it is written for a writer (a word list of
internal vocabulary fails it), across the three contexts a writer is actually in.

## 3. Nothing could report a download honestly (C-039, C-040)

`shared/download.ts`'s `save()` synthesised an `<a download>` click and returned `void`,
synchronously. No caller anywhere had anything to report even if it wanted to — which is
both halves of the finding at once: a download button that said nothing (C-039), and a
Hand off screen that said **"Saved"** when nothing had been saved (C-040).

**The honest answer is not to try harder at detecting success. A page cannot know.**
`<a download>` fires no completion event and exposes no error; the browser may file it,
ask where to put it, or refuse it, and none of that is visible from here. So `save()`
returns a `Handoff` — the name and the exact `blob.size` that went out, both facts this
code owns — and `handoffMessage()` is the ONE sentence for it, so no surface can invent a
stronger claim on its own. "Saved" is gone.

**The count mismatch was two measurement systems, not a wrong number.** "25 items · about
270 KB" before the run versus "43 files, 298 KB" after it: the first line counted logical
ITEMS and estimated CONTENT bytes, the second counted physical FILES and real archive
bytes. Two different questions shown as if comparable. **Both lines count files now**,
and a test asserts the pre-flight count equals the number of paths the run reports.

**Named as NOT covered (ADR 0008):** the File System Access API
(`showSaveFilePicker`) does give a real completion signal and would let this say "Saved"
truthfully. Adopting it changes how every download in the studio behaves — a save dialog
instead of the download shelf — which is a product decision and needs its own ADR, not a
fix pass.

## 4. Three things that happened silently

**Lock draft said nothing at all (C-033).** `StudioProvider.lockDraft` contained no
`setNotice` call, and the bar it was typed into emptied itself — indistinguishable from
the field having been cleared by mistake. It now names the draft back, and says where it
went, because the version also lands at the BOTTOM of History (that list is the version
tree in parent-before-child order, and a new save is a child of the last one).

**The A/B picks were being wiped by every save, not by Lock draft (C-033's third half).**
The run reported it at Lock draft — "an unrelated control lost its state because a
neighbour was used" — and it was never about Lock draft. The guard was the wrong shape:
it cleared BOTH picks whenever the version identity SET changed, and adding a version
changes the set. **The question is not "did the set change" but "is what I picked still
there".** A pick now survives as long as the version it names does. An existing test was
pinning the old behaviour and has been rewritten to say so.

**A comment draft belonged to the panel, not to the words (C-038).** It was one
`useState` on the card, and the composer only renders while a selection is live — so
anything typed and then interrupted stopped being rendered while still sitting in state,
ready to reappear over a DIFFERENT selection. A note typed about one line could be posted
against another. Keyed by the selection it was typed about, both go: the composer can
only show text meant for the words in hand, and returning to those words brings the
typing back. This is the per-thread draft every messaging and review tool keeps. Explicit
Cancel still discards, and should — that is the writer saying so; only the accidental
routes are protected. NOT COVERED: the map does not survive closing the document, which
would need real storage.

**A tree row moved the page but not the caret (C-030's real half).** ADR 0041 rule 5 says
every reveal shares ONE mechanism and names "a locator row" among them; `locateSection`
was the lone path that scrolled and pulsed without calling the canvas bridge, so the
section looked chosen and was not. Three lines, in the same order the comment jump and
the link jump already use.

## 5. Enter-commits was three copies and one misdiagnosis

The phase set out to remove four hand-rolled "Enter commits this field" handlers. Three
were genuine copies and are gone:

- **the version rename** was a line-for-line copy of `useInlineRename`, down to the
  `settledRef` run-once pair, with a comment saying it mirrored the library's card. It
  uses the hook.
- **the project bar** used the hook for its state and then hand-rolled the keys beside
  it, purely to learn that the writer had answered. The hook reports that itself now
  (`onSettle`), and the field wires straight onto `rename.onKeyDown`.
- **"Lock draft"** is a field plus a button that acts on it, which is what HTML forms
  have done since forms existed. It is a real `<form>` with a real `type="submit"`
  button, and has no key handler.

**The fourth was a misdiagnosis, and it is recorded because the correction is the useful
part.** The Inspector's keyword field was converted to a form too, and that was wrong. A
field with a suggestion list is a COMBOBOX: WAI-ARIA's APG combobox pattern gives Enter
the job of accepting the highlighted suggestion, and every tag/chip input follows the
same rule — Semrush's `InputTags` specification states that typed text becomes a tag on
Enter, Tab, Shift+Tab, blur or a punctuation separator. That field has a `<datalist>` of
the document's existing keywords, so it IS that control, and implicit form submission
would compete with the suggestion popup for the same key. **It keeps its own Enter
handler, and its comment now says why, so the next pass does not "tidy" it into a form
again.** The research was done after the owner asked whether it had been; it had not
been, and it should have been first.

**No `patterns.test.ts` row was added for this shape, and the reason is stated rather
than left out.** After the three fixes there is one home (`useInlineRename`) and at least
four legitimate non-commit Enter handlers (the find bar's next/previous, the binder row's
activation, and the two menus' key handling). A table whose exceptions outnumber its rule
guards nothing and reads as a licence. What remains is the honest form of the rule, in
prose, on each of the surfaces it applies to.

## 6. What the phase actually found: the surface, not the studio

**Six of F4's rows were not product defects.** Each was closed only against a positive
control on the same screen, and each names a specific, reproducible blindness in the
verification surface.

| row | reported as | what it really was |
|---|---|---|
| **C-028** | four controls "ignored ordinary clicks" | **automation coordinate scale error.** All four work on a first ordinary click. |
| **C-034** | "Enter does not commit the Keyword field" | **the tool maps `"Return"` to `key: ""`.** A real `Enter` commits it. |
| **C-035** | "⌘S never fires while focus is in a text field" | **synthetic keys carry `event.code: ""`**, and letters are matched by physical key on purpose. |
| **C-030** | "does not jump to the section at all" | it jumps and pulses (already corrected 2026-08-19); only the caret was missing. |
| **C-032** | "Compare A and B does nothing" | it renders the comparison correctly. |
| **C-020** (S3-47 half) | "Packaging and the whole script are both loaded at once" | `.ed-centre[hidden]` computes `display: none`; `innerText` FALLS BACK to `textContent` on a non-rendered element. |

**The coordinate finding is the one that matters most, because it explains a whole class
of "the control does nothing" reports at once.** Measured directly: after
`resize_window` to an explicit size, the automation's input coordinates and the page's
CSS coordinates diverge by the override factor. A click the tool reported at `(1005, 494)`
arrived at the page as `(1072, 527)` — every coordinate multiplied by 1.0667, which is
exactly 1536/1440 — and landed on the wrong element. At the NATIVE viewport the same
click arrived at exactly the coordinate requested and the project opened. **The element
`ref` route is not immune**: it drifts identically, because the tool converts the ref to
a coordinate before dispatching. This is the same family as the "~270px drift" ADR 0041
recorded, now with a mechanism and a rule: **do not resize the viewport before clicking.**

**This session added a mistake of its own, and it is kept.** C-020's S3-47 half was first
recorded here as CONFIRMED and structural, on two readings that were both wrong in the
same way: `editor.innerText` returned 31 characters (the spec says `innerText` falls back
to `textContent` when an element is not rendered), and `document.body.innerText` contained
"Hook" — which is in the Navigator tree and the Inspector, not only the manuscript. Re-run
with a manuscript-ONLY string as the control, `.ed-centre` carries `hidden`, computes
`display: none`, the editor has zero client rects, and the marker string is absent from
`body.innerText`. `.ed-centre[hidden] { display: none }` has shipped since `0969ee0`
(2026-08-16), two days BEFORE the production run — so the run's own sighting was against
code that already had the guard, and was the same artifact.

**The other half of C-020 (S3-28, "off-screen paragraphs are unmounted") is closed as the
same class.** There is no virtualisation anywhere in the studio: no `content-visibility`,
no windowing library, and the single `IntersectionObserver` drives the scroll-spy only.
ProseMirror renders the whole document. The agent's "probably because it's not currently
mounted" was its own inference from a page-reading tool that truncates.

**C-019 is closed as not a defect.** Clicking a section heading places the caret — which
is what Word, Google Docs and Notion all do — AND selects that section: verified live, the
Inspector switched from "Hook" to "Payoff beat" and its Keywords card followed. "There is
no way to select a section by its heading" is false; clicking the heading IS how.

**C-074 is closed as fixed by F1.** The reported string "Not linked to a section yet"
exists nowhere in the codebase, and the panel that carried it no longer exists.

## 7. Left open on purpose

- **C-029 — no pending affordance on `openDocument`.** The wiring is correct and the path
  is genuinely async over IndexedDB. Whether the delay is perceptible **cannot be sized in
  this environment**, because the preview pane has no animation clock and every duration
  taken through it is invalid. F4's own environment finding says in terms that this phase
  must not build a pending-state feature on an unmeasured lag, and it does not. Sizing it
  needs a real browser with a running clock.
- **C-073's model gap.** A passage link is anchored in the material's own body by
  construction — `MaterialRangeAnchor` carries offsets into `material.body` and has no
  field naming which of a material's strings it means. So the Direct quotation field
  **cannot** arm "Link selection", and wiring an `onSelect` there would produce a link
  pointing into the body at the quotation's offsets: silently wrong. The control is made
  honest instead (the greyed command now names which text to select, and the field says
  so beside itself). Letting a link point at a quotation is a data-model change and needs
  its own ADR.
- **The Enter key on "Lock draft" is unverified in this environment.** Established with a
  positive control: a bare `<form><input></form>` AND a form with a real submit button
  BOTH record zero `submit` events on this tool's synthetic Enter, so the harness cannot
  perform implicit submission at all; jsdom cannot either. The structural conditions the
  HTML spec attaches implicit submission to are pinned by tests instead (inside a form,
  the button really is `type="submit"`, and it belongs to that form). **This is the one
  behaviour in the phase that wants a real keyboard.**

## Consequences

- A greyed control in this studio cannot be silent — not by convention, by type.
- A floating menu's hidden-until-measured frame has one home and a build guard.
- No download in the studio claims more than it knows.
- Six findings that were about the verification surface are recorded as such, with the
  mechanism for each, so the same reports are not chased again.
- `HANDOFF.md` working constraint 7 grows from four recorded blindnesses to seven.

## Not included, deliberately

No pending-state feature (see §7). No change to how letters are matched to shortcuts —
`event.code` is the correct, layout-independent choice and `AppShell.tsx` already
documents the one place it deliberately differs. No wider refactor of the two floating-menu
positioners (`MenuBar`'s own `useFloatStyle` and `shared/floatingMenu.ts`'s
`useFloatingMenuStyle` remain separate implementations of "measure and place"): they align
differently, unifying them risks the ADR 0044 addendum's carefully-measured work, and it
is a refactor an ADR should call for rather than a fix pass taking on.
