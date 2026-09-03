# Open questions §B — left open on purpose

_Part of [Open questions](../OPEN-QUESTIONS.md), which says what this registry is for and
how to use it. This half holds what a phase **deliberately did not fix**, each with the
reason and what closing it would take. Nothing here is waiting on the owner; nothing here
is scheduled. A row leaves this file in the commit that closes it and lands verbatim in
[`open-questions-archive-2026-09.md`](../reference/open-questions-archive-2026-09.md). The
other half is [§A, waiting on the owner](A-waiting-on-the-owner.md). Split from one file
2026-09-04 (ADR 0168) — the row ids and the `§A`/`§B` names are unchanged, so every citation
elsewhere in the repo still reads true._

## B. Deliberately left open, with the reason

These are **not** forgotten and **not** backlog. Each was refused by a named phase for a
stated reason, and each names what closing it would take.

### B19. Two bounded churn sites the memory phase measured, named, and left (NEW, 2026-08-31)

The memory phase (ADR 0153) fixed the three MEASURED roots and deliberately left two
smaller churn sites the grounding pass found and classified as bounded (garbage every
keystroke, but never RETAINED — nothing round-trips them through state, so they cannot
chain):

- **`buildMenus`/`buildShortcutRows` re-allocate one `run` closure per registry
  command (~100+) on every keystroke** (`AppShell.tsx:350,355` → `commands.ts:2162`),
  because `ctx`'s identity churns with `activeDocument` by design. The fix shape is
  already specced — mirror Unit 2's Edge B exactly: keep each row's labels/disabled
  state recomputed per render, stabilise the `run` closures via the same
  `ctxRef` read-at-call-time pattern (`reference/memory-fix-grounding-2026-08-31.md`
  §2.4). Left because it is churn, not retention, and the phase's acceptance probes
  did not need it.
- **`ProseCanvas.onChange` runs `sameTextMarks` for every section unconditionally**,
  not gated on `old.body !== section.body` first (`ProseCanvas.tsx:376`) — a
  comparison pass already cheapened by Unit 1's cache, not removed
  (grounding spec §3.2 point 3).

Closing either is a small, independent unit; both should re-run the constant-content
probe as their acceptance so the "bounded, not retained" classification is re-proven
rather than trusted.

### B18. Motion polish: two pieces deliberately not built at row 60's close (NEW, 2026-08-29)

Register row 60 closed as substantially shipped (its ► stamp carries the full
per-dimension evidence). Two real conventions were found and deliberately NOT built,
plus one named blind spot:

1. **The enter/exit easing-curve split.** Fluent's decelerate-in `cubic-bezier(0,0,0,1)`
   / accelerate-out `cubic-bezier(1,0,1,1)` and Material's emphasized/standard split
   converge on the same two-curves idea (`research/interaction-craft-and-polish.md`,
   native-desktop extension). The app's only animations today are ENTRANCES (tooltip,
   toast, teleprompter fades), and the shipped single curve is already a decelerate —
   the convention's actionable half. An exit token minted now would have zero
   consumers: exactly the dead-token defect row 60's own close removed
   (`--w-motion-pulse`). **To close:** the first feature that ships a real exit
   animation adds `--w-motion-easing-enter`/`-exit` beside the existing token and
   migrates its consumers, with a stylesheet-as-text guard in the
   `pressStates.test.ts` shape.
2. **View Transitions (B6).** A new mechanism (`document.startViewTransition`), not a
   token-family extension — and the research's own honest negative stands: no
   first-party evidence that professional desktop tools animate workspace switches,
   and Apple HIG's frequency-based restraint argues against animating high-frequency
   switches. **To close:** its own adoption decision (ADR 0006 applies), never a
   ride-along.
3. **The press-states census blind spot, named:** `pressStates.test.ts` catches a
   WRONG `:active` rule, not a MISSING one on a brand-new hover-only control. A
   person's sweep remains the check when new controls ship.

### B17. What the inline layer's unit 1 left for later — ADR 0145 addendum 2 (NEW, 2026-08-28)

Unit 1 of the inline-syntax design shipped (register row 67): the wrap rule, the
double-tap literal, the scoped `/`. Three things it deliberately did not do.

1. **The inline annotation ENTRY flow is unit 2, not built here** — filter to "Comment",
   press Tab, type the comment's words right in the line, Enter lifts them out into the
   record. It is the design's own part 1.2 and its own gated unit. **To close it:** build
   unit 2. **► CLOSED 2026-08-28 — unit 2 BUILT (ADR 0145 addendum 3):** Tab-entry for
   the design's four text-carrying acts, red-first, gate green, three engines green.
   Its own honest limits (screen-reader silence while typing, IME unproven) are recorded
   in the addendum; item 2 below still stands.
2. **A trigger character that arrives over a selection WITHOUT being a keystroke** — an
   IME commit, a paste — still replaces the words rather than holding them. The wrap is
   claimed on `handleKeyDown` because that is the last moment the browser's own
   replacement can be stopped (measured, ADR 0145 addendum 2 §2). The keyboard is the
   route this feature is for, so this is stated rather than pretended covered. **To close
   it:** a mechanism that can hold a range through a composition event, if anyone wants
   one.
3. **The design's small look question is unanswered on purpose** (its part 6: the ghost
   at reduced ink opacity, or the accent?). Unit 1 invented no colour — the held range
   wears the tint `::selection` already paints and the trigger keeps its shipped quiet
   treatment. **To close it:** the owner picks, in a look pass.

### B16. Three icon-control follow-ups named by the Held Beats build, not built there — ADR 0017 addendum (NEW, 2026-08-28)

Row 49's own words state the rule at pattern level: "this is pattern-level: any other
card still wearing worded control buttons follows the same rule." The Held Beats card
converted (ADR 0017 addendum); three related gaps were found in the same pass and are
named here rather than folded in, because none is this row's own scope:

1. **Other Inspector cards still wear worded control buttons.** `SourcesGroup` ("Go to
   passage", "Go to source", "Reattach manuscript", "Unlink"), `CommentCard`
   ("Resolve"/"Reopen", "Remove"), `PromisesGroup` ("Reopen" on a paid-off promise) —
   all plain text, all the SAME fix Held Beats just took. `ThreadsCard` (Keywords) is a
   genuine carve-out (a bare "×" glyph and a "+ keyword" chip already, the Gmail/Notion
   shape), not part of this list.
2. **`ProjectTree.tsx`'s and `Binder.tsx`'s existing Move-up/down icon pair carries no
   Tooltip.** Both are `aria-label`-only today — no VISIBLE hover name, the exact gap
   row 49 was about — even though they are the cited PRECEDENT for Held Beats' own
   Earlier/Later icons. A low-cost, well-scoped follow-up: wrap both in the shared
   `Tooltip` the way Held Beats' own pair now is.
3. **"Go to passage"/"Go to source" has no obvious glyph in `icons.tsx` yet.** A
   jump-to-location action needs its own quick precedent check before it can convert —
   not guessed at build time, per the grounding spec's own honesty about the gap.

**To close each:** pick the card, transcribe its buttons the same way this ADR's
addendum did (`icons.tsx` glyph + `Tooltip`, `aria-label` unchanged), red-first test
(no visible text node, `aria-label`, the shared `.w-tooltip` bubble on focus) exactly
as `InspectorTab.test.tsx`'s new suite already does for Held Beats.

### B1. `openDocument` has no pending affordance (C-029) — ADR 0047 §7

The wiring is correct and code-confirmed; the path is genuinely async over IndexedDB and
shows nothing while it works. **Whether a writer can perceive that cannot be measured in
this project's browser pane**, which has no animation clock (working constraint 7). F4's
own environment finding says in terms that a pending-state feature must not be built on an
unmeasured lag, and F4 did not build one.

**To close it:** size the delay on a real browser with a running clock, on a project big
enough to matter. If it is imperceptible, close the row as not-a-defect. If it is not,
a pending affordance is then a real, measured requirement.

### B3. "Lock draft" commits on Enter — unverified in this environment — ADR 0047 §7

**► CLOSED 2026-08-26 (ADR 0126).** The one real Enter this row asked for was pressed —
by the real-browser suite, in Chromium AND Firefox AND WebKit: Enter in the Lock-draft
field performs HTML implicit submission and the named draft appears, now pinned per-run
by `apps/studio/e2e/keyboard.spec.ts`. Original finding kept below for provenance.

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

**► The a11y-hardening phase (ADRs 0122–0126, 2026-08-26) closed this row's substance;
what stays open is one deliberately-kept design decision, restated below.**

- **No runtime accessibility testing** (`axe-core` / `jest-axe`). **► CLOSED 2026-08-26
  (ADR 0123 + addendum):** direct `axe.run()` calls run inside the per-commit `studio
  test` step across the dialog/menu/page surfaces, and full-page real-browser
  `AxeBuilder` scans (computed contrast included) run in the per-phase suite (ADR 0126);
  every verified-real violation was fixed.
- **No CSS accessibility linting.** **► CLOSED 2026-08-26 (ADR 0125), for the RTL/logical-
  property class specifically:** Stylelint's own built-in `property-layout-mappings` rule
  now enforces flow-relative CSS in the per-commit gate.
- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one. **► PARTLY
  CLOSED 2026-08-26: the focus-trap row shipped (ADR 0124 — `useFocusTrap` is the one
  home, a second hand-rolled Tab-wrap fails the build).** The tree/menu/dialog/
  live-region rows stay open ON PURPOSE, for ADR 0046's own stated reason —
  canonicalizing several correct implementations is a design call, not a guard call.

### B15. Directional glyphs in a future RTL UI — deliberately not built — ADR 0147 (NEW, 2026-08-27)

The convention is decided and recorded; only the code is deliberately absent. Material
and Apple state the same first-party rule — icons that show direction of movement
(back/forward arrows) mirror under an RTL layout direction; clocks, physical objects
and media-transport glyphs do not — and `←`/`→` are NOT Bidi_Mirrored characters, so
nothing happens for free (unlike the path separator's `>`). The studio's UI chrome is
English-only today: no `document.dir` toggle exists anywhere, only CONTENT goes RTL
via `<Bidi>`. So there is no live RTL state to build a mirror rule against, and
building one now would be unverifiable motion. The one place the fix lands is already
prepared: BOTH back arrows now come from one shared control
(`shared/BackControl.tsx`, ADR 0147), whose head comment carries the convention.

**To close it, when an RTL UI chrome ships:** a shared transform rule keyed to the
resolved UI direction (the `scaleX(-1)` mechanism `teleprompter.css`'s
`.tp-scroll--mirrored` already uses), applied in `BackControl` and to whichever
`shared/icons.tsx` glyphs are genuinely directional; a real-browser test forcing the
RTL chrome and asserting the computed transform, with the un-mirrored glyph as the
failing positive control; and a `patterns.test.ts` classes row naming the mirror
rule's one home.

**On the flip list so far (each added when its control shipped):** `BackControl`'s
`←` (ADR 0147), and the Takes switcher's Previous/Next chevron pair
(`InspectorTab.tsx` `TakesGroup`, ADR 0140 addendum 2026-08-28 — its grounding spec
§P2 said "do not ship without the mirror"; shipped on THIS row's wait-for-a-real-RTL-
chrome posture instead, the divergence recorded in the ADR).

### B14. Two members of the inline-affordance family left unbuilt ON PURPOSE — ADR 0145 (NEW, 2026-08-27)

The `@` menu shipped (register issue 18). Two neighbours did not, each for a stated
reason rather than by omission — and one of them is genuinely an OWNER call, not a
closed question.

1. **► CLOSED 2026-08-28: the owner overruled it on the corrected axis (register row
   51), and the build SHIPPED (ADR 0145 addendum)** — the same caret plugin, a second
   trigger character, the command registry as its contents, exactly the scope this row
   predicted. The original reasoning is kept below for provenance.
   **`/` was WEIGHED AND NOT TAKEN, and the owner may still overrule it.** The evidence
   is one-sided for a prose tool: every pure writing tool checked — Scrivener, Ulysses,
   iA Writer, Final Draft — ships neither trigger, and the one comparator that shares
   this studio's document shape, **Google Docs, ships `@` and has never shipped `/`**.
   `/` is a block-editor convention with no prose-tool precedent found anywhere. But the
   owner asked for "inline commands like notion" by name, and Notion is where `/` comes
   from, so this is recorded as a live choice rather than a settled one. **To close it:**
   the owner says yes or no. If yes, it is a small unit — the same plugin, a second
   trigger character, and the command registry rather than the sources as its contents.
2. **The silent input-rule half of the family** (`**bold**` becoming bold as you type,
   `--` becoming an em dash) is a structurally DIFFERENT mechanism —
   `prosemirror-inputrules`, first-party, no popup, nothing to navigate or dismiss — and
   §T6b found it maps
   cleanly onto the studio's existing five inline marks with no new data model at all. It
   is the one family member that adds convenience without adding a concept. Bundling it
   into the `@` unit would have made one unit two. **To close it:** its own unit, if the
   owner wants it. **Still open on 2026-08-28** — it is unit 3 of the inline-layer
   design (`reference/inline-syntax-design-2026-08-28.md`), and unit 1 shipped without
   it (ADR 0145 addendum 2).

**And one honest limit of what DID ship**, so it is not rediscovered as a bug: after
Escape the typed `@name` is ordinary text the writer chose to keep, and it then obeys the
document's ordinary bidi rules — a Latin word at the start of an Arabic paragraph reads
left-to-right there, exactly as any other Latin word typed in that position would. The
`<bdi>` isolate covers text the studio put there transiently while its own menu was open;
it is not a rewrite of how typed text behaves.

### B13. Four things the PDF/Word export left open ON PURPOSE — ADR 0143 (NEW, 2026-08-27)

The export half of register issue 19 shipped; four named things did not, each for a
stated reason rather than by omission.

1. **The two-column AV script** (video/visual beside audio/narration, one row per
   synchronized moment — Celtx's own words, in `research/shot-lists-av-scripts-and-
   paper-edits.md`) is a real, different SHAPE of the same script. The manuscript form
   shipped; the AV form is a later destination OPTION, not a replacement. The build
   spec warned this fork must be decided deliberately — it was.
2. **PDF and Word on the written Formats** (Newsletter, Thread, Article). Withheld not
   because they should never have them but because "add it everywhere since the studio
   only really has one project type today" is the hardcoding ADR 0002 forbids. **To
   close it:** add the two ids to those Formats' `shipPresets`. One data edit, no code.
3. **DOCX IMPORT stays its own roadmap row.** Every source the corpus found addresses
   generating OOXML; none addresses parsing an arbitrary incoming `.docx` back into
   editable structure, and no browser-side library surfaced that claims to. Bundling it
   with a shipped export would hide a materially larger problem inside a finished one.
4. **Two human looks nothing automated can replace.** The print DIALOG belongs to the
   operating system — Playwright cannot open or read it, so everything up to the call is
   proven in three engines and the printed page itself is unproven. And no Arabic
   `.docx` has been opened in real Microsoft Word: the XML is asserted to carry exactly
   what Word writes for an RTL paragraph (`w:bidi` + `w:jc w:val="right"`, against the
   open upstream bug `dolanmiu/docx#3419`), which is a strong check but not the same as
   a person opening the file.

### B12. Firefox scatters per-key Arabic typing in the canvas — found by ADR 0126's real-browser run (NEW, 2026-08-26)

**► 2026-08-31 — the class gained a second member.** The identity phase's full e2e
re-run: `teleprompter.spec.ts` "Play really scrolls the prompter at reading pace" times
out on Firefox at its SETUP `page.keyboard.type` call (60s), twice, while 187/190 pass
and the co-failing test flips between runs — the same synthetic-typing-into-ProseMirror
signature this row records, unrelated to the night's changes (icons/strings). Same
verdict: upstream-suspected, real-device/manual check when B12 itself is taken up.

In Firefox only, typing Arabic WITH SPACES into the ProseMirror canvas scatters the
words: after a space in an RTL run the caret jumps past the next section heading, so
words land in different sections and characters drop. Isolated with positive controls
(ADR 0126): a plain `<input>` types Arabic intact; no-space Arabic intact; English-with-
spaces intact; one-shot `insertText` intact; Chromium and WebKit clean. Only
ProseMirror + Firefox + Arabic-with-spaces fails — the known ProseMirror/Firefox
bidi-caret family (the mobile corpus entry documents the sibling Android/IME family).
`apps/studio/e2e/rtl.spec.ts` carries a `test.fixme(firefox)` so an upstream fix flags
itself. **Honest limits:** whether a physical Arabic keyboard layout reproduces it is
UNVERIFIED (the harness has no real Arabic layout), and no precedented in-app fix
exists — an invented selection-correction is what the no-inventing rule refuses. **To
close it:** reproduce (or fail to) on real Firefox with a real Arabic layout; if real,
chase upstream (prosemirror-view's Firefox bidi issues) or adopt a fix a real editor
ships — never a guess.

### B7. Two `patterns.test.ts` exceptions are live — ADR 0046

Preferences' vertical tab rail (needs an orientation prop on `TabStrip` before it can
reuse it) and CraftTab's hand-written panel div (already half-reusing `TabStrip`). Both
are checked to STILL carry the pattern, so neither excuse can outlive the code it
excuses.

### B7c. The session-recovery banner overlays the formatting toolbar — pre-existing banner, new occupant beneath it

`.ed-banner` (z-index 20) draws over the top of the manuscript pane; since F5 the first
thing under it is the formatting toolbar, fully covered while the banner shows. The banner
is dismissible, so nothing is unreachable for long, but a notice that hides a control
surface it is not about needs its own small design decision (push-down versus overlay).
Not decided in passing during F5.

**Owner-confirmed 2026-08-27:** the owner flagged this bar directly — it covers the
toolbar and does not look like anything a real app ships. The direction is now set:
ground the real form (push-down, not overlay — verify against the actual recovery-bar
precedents before building) and fix. Queued as follow-up issue 40 in
[`reference/owner-feedback-2026-08-27.md`](reference/owner-feedback-2026-08-27.md).

**► CLOSED, 2026-08-27 (G20,
[`reference/build-wave-grounding-2026-08-27.md`](reference/build-wave-grounding-2026-08-27.md)
§G20).** Built per the survey against Word/Excel's AutoRecover yellow bar and Chrome's
restore infobar — both reserve the notice its own slot BELOW the toolbar in normal flow,
never an overlay on top of it. `.ed-banner` is now that reserved slot: `ProseCanvas.tsx`
renders it as a normal-flow row directly below `FormattingToolbar` and above the find bar
and manuscript body, so the toolbar (and the project bar, Navigator, Properties above it)
never moves and is never covered — only the find bar and the writing shift when the banner
mounts or unmounts. This does not reopen C-021 (ADR 0041 rule 7's original push-down bug,
where the WHOLE body shifted): the toolbar's own position is unaffected either way. Pinned
by `editorBanner.test.ts` (CSS mechanism) and `e2e/recoveryBanner.spec.ts` (real-Chromium
proof, verified to fail against the pre-fix overlay as a positive control). Dated addendum
in ADR 0041. Owner register row 40 stamped FIXED.

### B7e. The `▸` path separator has no published backing — found by F6 step 8's research

**CLOSED for the label-only pass, 2026-08-23 (ADR 0108).** Every RENDERED writer-facing
`▸` path separator across the studio (62 occurrences, 11 files — the command palette's
computed path, Preferences prose and Shortcuts rows, Help content, greyed "why this is
disabled" reasons, Deliverables notices, the runtime-target pointer, and two surfaces
found beyond this row's own named list: the tutorial project's own seeded script text
and one Hand-off screen reason) now reads `>` spaced and unbolded, the form Microsoft,
Google and Apple all independently specify. Code comments and test labels using `▸` as
internal shorthand were left untouched on purpose, and so was `MenuBar.tsx`'s submenu
disclosure chevron (confirmed a chevron, not a path separator).

**Still open — the one thing this pass deliberately did not build:** Google's
accessible form, `<span aria-label="and then">></span>`, so a screen reader does not
read "Menu > Go To > Folders" as "Menu Go To Folders" (Microsoft's own named risk). That
is a rendering refactor, not a label change, and needs its own unit.
**► CLOSED 2026-08-27 (ADR 0147).** The accessible form is built:
`shared/PathSeparator.tsx` renders Google's exact span, six render sites adopt it
(49 of ADR 0108's 62 occurrences — Help, Preferences prose and Shortcuts headings,
notices, the runtime-target pointer, the tree's empty rows, the Hand-off reasons),
and a new `patterns.test.ts` row fails a twelfth hand-rolled copy. Proven in all
three real engines with the raw-`>` positive control kept in
`e2e/pathSeparator.spec.ts`. The named exclusions (the palette's `role="listbox"`
composite — a named span there is an axe-critical invalid child, measured; the
landmark `aria-label`; the tutorial's own document text) are in the ADR with their
reasons.

**A related finding, flagged not fixed:** an Arabic string
(`packages/packs/src/publishRecipeVocab.ts:176`) uses a different, RTL-mirrored glyph
(`◀`) for the identical job. No source read for ADR 0108 addresses RTL/Arabic breadcrumb
convention, so it was left alone rather than guessed at, and spawned as its own research
task. **The research is DONE (2026-08-24,
[`research/rtl-path-separator-conventions.md`](research/rtl-path-separator-conventions.md)):
the plain `>` is a registered Unicode Bidi_Mirrored character (UAX #9 L4) and flips
itself automatically inside RTL-resolved text — confirmed from the primary source, an
original screenshotted browser test, and Microsoft's own Arabic support prose, which
writes paths as literal `>`. The hand-mirrored `◀` solves by hand what `>` already does
alone. The one-line string fix is a separate small unit, still not made here.**
**► The string fix landed 2026-08-27 (ADR 0147):** the Arabic reason now uses the
plain spaced `>`, matching its English sibling exactly, pinned by a
`PublishView.test.tsx` assertion. Its stale WORDING stays with the §A12 Arabic
sitting (register found-item F8).

_(B7f — the three reveal copies — closed 2026-08-21 by ADR 0054: the fourth caller
arrived exactly as the row predicted, and `revealInProperties` now carries all four.
See §C.)_

### B7g. Should the runtime target get a third pointer? — F6 step 8, deliberately not decided

The status bar still reads `Target 8 min · …` (its slot measured 303px in F5 — "Runtime
target" costs 8 more characters), and Preferences' Speaking-pace note names the runtime
target without saying where it lives. Both are candidate pointer sites; a third pointer
is a product decision, not a tidy-up, so step 8 shipped two and stopped.

### B7h. Two small "which surface is showing" disagreements — found by F6's acceptance walkthrough, deliberately not fixed in F6

Both are stated in ADR 0050's Consequences as known limits. **(1)** A deliverable's own
page exposes the landmark name of its PARENT ("Deliverables") while its heading says
"On-screen text" — `projectViewTitle()` has one entry per `ProjectViewId` and the child
page is not a `ProjectViewId`; the back control already tells the two levels apart, the
landmark does not. **To close it:** append the child's own name at the landmark seam.
**(2)** With the Hand off surface up, the Navigator still shows the PREVIOUS row (e.g.
Packaging) as selected, because Hand off has no tree row to take the selection — two
homes for "where am I" that can now disagree routinely, since step 4's button made Hand
off a standing route (ADR 0013 tension). **To close it:** clear the tree selection when
the shown surface has no row, or give Hand off a row — a small design decision, not a
patch.

### B8. Whether an Arabic UI localizes the B/I/U letterforms — ADR 0048

Microsoft localizes the three letterform icons per UI language (German F/K/U, French
G/I/S, Spanish N/K/S); Google ships one glyph set worldwide. **What an Arabic-locale
editor shows on those buttons could not be verified from any authoritative source** —
Arabic help pages name the commands (غامق / مائل / تسطير) but never show the glyph
(`research/icon-systems.md`). The studio's UI is English today, so F5 ships B/I/U and
nothing is wrong yet.

**To close it:** check a real Arabic build of Word or Docs before the studio ever ships
an Arabic UI locale, and record the answer in the corpus entry.
