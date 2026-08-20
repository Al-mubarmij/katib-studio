# Open questions — what is waiting, and what is deliberately left open

_Last reconciled: **2026-08-20**, after the project-first shell (ADR 0049), F5 (ADR 0048) and F4 (ADR 0047)._

**What this file is for.** ADR 0008's rule is that nothing is dropped by omission: a thing
is either built, or refused on purpose with the reason written down. Two kinds of thing
kept falling between those — a decision only the owner can make, and a defect a phase
deliberately did not fix — and they had no home, so they lived in the tail of whichever
ADR happened to mention them and were found again by accident. **This file is that home.**

It **schedules nothing and authorizes nothing.** `roadmap.md` owns sequence and `NOW.md`
owns the live stop boundary; a row here moves only when the owner says so, and it is
deleted only when it is genuinely answered — with the answer recorded in its owning ADR,
not here.

**How to use it:** read it at the start of a session, raise anything under §A early rather
than at the end, and add a row whenever you leave something unfixed on purpose.

---

## A. Waiting on the owner — raise these early

### A1. The Properties dock does not wear its panel material

**Deferred by the owner to after F4, on 2026-08-20. F4 has shipped, so this is due.**

`.ed-tabpanel` paints canvas tone over roughly 85% of the Properties dock while the
Navigator beside it wears panel tone, so two docks made of the same thing read as two
different materials. Named in **ADR 0045** and deliberately not fixed there.

**It is COUPLED, and the order matters.** ADR 0045 recorded that at its shipped step the
Inspector's cards sit only 1.7 L\* below the panel on paper and read mushy against it.
Fixing the dock's tone FIRST is what would create that mushiness. IBM Carbon's own
layering rule (a card steps back toward the content tone, not further from it) is the
cited answer for the card half. **So this is one pass over both, not two changes.**

Everything needed to do it is already sourced: ADR 0045 measured ten published systems
(VS Code, IntelliJ, GitHub Primer, Zed, Fluent 2, Material 3, Adobe Spectrum, IBM Carbon,
Atlassian) and `reference/panel-depth-mockup-2026-08-19.html` draws both treatments in the
studio's own tokens, in both themes.

### A2. Should Skim and Coverage become one columned overview?

Proposed in `roadmap.md`'s later bucket with its **Scrivener Outliner** precedent. Not
sequenced, and it is a product question rather than a fix: two lenses that answer related
questions might read better as one table with columns, or might be two things a writer
genuinely wants separately. **Nobody has asked a writer.** No work should start on it
without the owner adopting it.

### A2b. Should strikethrough become a sixth formatting mark?

Raised by F5's research (`research/toolbars-and-formatting-controls.md`): strikethrough
ships in Word, Docs, Notion, Craft **and** Pages — more universal than either colour
control the studio does have. F5 deliberately did not add it, because the five marks are
**ADR 0035's declared set** and a sixth kind is a data-model decision that ADR owns (a new
span kind, a new schema mark, a voice in the marks ladder, export handling), not a toolbar
decision. It needs the owner to want it; if adopted, it is one phase's small, well-mapped
work.

### A2d. File ▸ Close prints ⌘W, and ⌘W can never fire

Found by F5's shortcut work (`research/keyboard-and-popover-contracts.md`): browsers
reserve accel+W for closing the tab and never dispatch it to page content — `preventDefault`
cannot rescue it — so the File menu advertises a key that is structurally dead in this
runtime. `Mod+,` (Preferences) is contested the same way in some browsers. The duplicate-
shortcut guard F5 added cannot catch this class; it needs a small forbidden-key table
beside it, and a NEW key for Close is a File-menu decision the owner should make (the
research entry holds the candidates). Until then the menu row overstates what the key
can do.

### A3. The dock-clearing mode still has no name

Four candidates with their sources are in
`reference/production-run-2026-08-18-review/FIX-PHASES.md`, in the **F6** section. The
owner deferred the choice.

**Whatever is chosen must clear `apps/studio/src/app/vocabulary.test.ts` first** — ADR
0039's rule is one word, one meaning, and that table has already caught a collision
nobody knew about. A rename is label-only: ids, fields and classes never move, and per
D8 a rename needs broader-than-one-user evidence.

---

## B. Deliberately left open, with the reason

These are **not** forgotten and **not** backlog. Each was refused by a named phase for a
stated reason, and each names what closing it would take.

### B1. `openDocument` has no pending affordance (C-029) — ADR 0047 §7

The wiring is correct and code-confirmed; the path is genuinely async over IndexedDB and
shows nothing while it works. **Whether a writer can perceive that cannot be measured in
this project's browser pane**, which has no animation clock (working constraint 7). F4's
own environment finding says in terms that a pending-state feature must not be built on an
unmeasured lag, and F4 did not build one.

**To close it:** size the delay on a real browser with a running clock, on a project big
enough to matter. If it is imperceptible, close the row as not-a-defect. If it is not,
a pending affordance is then a real, measured requirement.

### B2. A passage link cannot point at a Direct quotation (C-073) — ADR 0047 §7

`MaterialRangeAnchor` carries offsets into `material.body` and **has no field naming which
of a material's strings it means**. So the Direct quotation field is structurally
incapable of arming "Link selection", and wiring an `onSelect` there would produce a link
pointing into the body at the quotation's offsets — silently wrong. F4 made the control
honest instead: the greyed command names which text to select, and the field says so
beside itself.

**To close it:** a data-model change (a field on the anchor saying which string it means,
and migration for existing links), which needs its own ADR.

### B3. "Lock draft" commits on Enter — unverified in this environment — ADR 0047 §7

"Lock draft" is a real `<form>` with a real `type="submit"` button, which is HTML's own
implicit submission. **This project's browser harness cannot perform implicit submission
at all** — established with a positive control: a bare `<form><input></form>` AND a form
with a real submit button both record ZERO `submit` events on a synthetic Enter. jsdom
cannot either. The structural conditions the spec attaches implicit submission to are
pinned by tests instead.

**To close it:** press Enter in that field on a real keyboard, once. This is the single
smallest open item in the studio and it wants a human.

### B4. No download can honestly say "Saved" — ADR 0047 §3

A page cannot know what a browser did with a file: `<a download>` fires no completion
event and exposes no error. The studio says what is true instead.

**To close it:** the File System Access API (`showSaveFilePicker`) gives a real completion
signal and would allow a truthful "Saved" — but it changes how every download in the
studio behaves (a save dialog instead of the download shelf), so it is a product decision
needing its own ADR.

### B5. The two floating-menu positioners are still separate — ADR 0047

`MenuBar`'s own `useFloatStyle` and `shared/floatingMenu.ts`'s `useFloatingMenuStyle` are
two implementations of "measure and place a floating menu". They align differently
(below/beside versus below/end-aligned), and unifying them risks the carefully-measured
work in the ADR 0044 addendum.

**To close it:** a refactor an ADR should call for, not a fix pass taking it on. Note that
the *hazard* they share — the hidden-until-measured frame — IS already unified and guarded
by `patterns.test.ts`.

### B6. Accessibility guarding stops short in three named places — ADR 0046

- **No runtime accessibility testing** (`axe-core` / `jest-axe`). `jsx-a11y` reads source
  and cannot see a computed contrast, a focus order, or a live region firing.
- **No CSS accessibility linting.**
- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one.

### B7. Two `patterns.test.ts` exceptions are live — ADR 0046

Preferences' vertical tab rail (needs an orientation prop on `TabStrip` before it can
reuse it) and CraftTab's hand-written panel div (already half-reusing `TabStrip`). Both
are checked to STILL carry the pattern, so neither excuse can outlive the code it
excuses.

### B7b. The Materials pane can wrap below the fold at 1280px with both docks open — found by F5's walkthrough, pre-existing

`.ed-stage` is `flex-wrap: wrap`; the manuscript's 544px floor plus the pane's 288px floor
exceed the 726px stage that remains at a 1280px window with both docks open, so the pane
wraps under the manuscript and its top lands below a 720px-tall viewport. Closing one dock
puts it beside the script again. Not F5's defect — the floors and the wrap shipped with F1
— but F5 added a live route into it (the status-bar Materials toggle works under a read
lens, where the old masthead chip vanished with the masthead). **To close it:** a layout
decision for the narrow stage — stack with the pane's own reveal scrolled into view, or
refuse the pane below a stated width with the registry's own sentence. Needs its own pass;
not patched in F5.

### B7c. The session-recovery banner overlays the formatting toolbar — pre-existing banner, new occupant beneath it

`.ed-banner` (z-index 20) draws over the top of the manuscript pane; since F5 the first
thing under it is the formatting toolbar, fully covered while the banner shows. The banner
is dismissible, so nothing is unreachable for long, but a notice that hides a control
surface it is not about needs its own small design decision (push-down versus overlay).
Not decided in passing during F5.

### B7d. The File menu is taller than a 720px viewport, and cannot scroll — pre-existing, found by ADR 0049's walkthrough

At 1280×720 the File dropdown measures 773px: clamped to the top it covers the menu bar
including its own trigger, `Preferences… ⌘,` renders entirely below the fold and
`Close ⌘W` is clipped — and the drop has no `max-block-size` and no scroll, so nothing
below the fold is reachable by mouse at that height. Pre-existing (19 rows at the prior
HEAD, 18 now — ADR 0049 made it slightly better, not worse). Every OS menu scrolls when
it exceeds the screen; this one needs that behaviour, which is a `MenuBar`/portal change
with its own keyboard implications (scroll-into-view for the roving focus), so it is not
patched in passing. **To close it:** give the portalled drop a viewport-bounded
`max-block-size` and overflow scrolling with focused-row reveal, in its own pass.

### B8. Whether an Arabic UI localizes the B/I/U letterforms — ADR 0048

Microsoft localizes the three letterform icons per UI language (German F/K/U, French
G/I/S, Spanish N/K/S); Google ships one glyph set worldwide. **What an Arabic-locale
editor shows on those buttons could not be verified from any authoritative source** —
Arabic help pages name the commands (غامق / مائل / تسطير) but never show the glyph
(`research/icon-systems.md`). The studio's UI is English today, so F5 ships B/I/U and
nothing is wrong yet.

**To close it:** check a real Arabic build of Word or Docs before the studio ever ships
an Arabic UI locale, and record the answer in the corpus entry.

---

## C. Answered — kept briefly so a closed question is not reopened

- **C-019 and C-020 needed a home.** The owner gave them one in F4 on 2026-08-20; both
  closed as not-a-defect (ADR 0047 §6).
- **Should F4 be built as re-scoped, or re-cut?** Built as re-scoped, on the owner's word,
  2026-08-20.
- **The project type's label — "YouTube" or "YouTube video"?** Settled by the studio's own
  law, not by taste (2026-08-20): bare "YouTube" already means the Packaging DESTINATION,
  ADR 0039 refuses a second meaning, no surveyed tool ships a bare-platform project type,
  and Google's rule wants the adjective. Shipped as **"YouTube video"** (ADR 0049 §4), with
  the `youtube` vocabulary row enforcing the split. If the owner still wants the bare word,
  the collision has to be resolved first — that is the table doing its job.
- **The Phase 5 questions** — the action is named **Hand off**; no-break spaces in pasted
  writing are deferred without their own ADR; one project = one video's job with exactly
  one Script (D1, ADR 0029). All three settled; see `NOW.md`.
