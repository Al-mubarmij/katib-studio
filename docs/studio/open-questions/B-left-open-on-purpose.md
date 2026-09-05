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

### B25. What ADR 0188 left when it moved the startup chunk — ADR 0188 (NEW, 2026-09-04)

### B24. Three facts a cap should carry and does not yet — ADR 0176 (NEW, 2026-09-04)

ADR 0176 gave the studio one cited cap shape and one counter. Three things it declares
the room for and deliberately does not fill, each because the source does not exist yet
rather than because nobody got to it. All three are recorded in
[`research/destination-caps-and-counting.md`](../research/destination-caps-and-counting.md)
§4, which names the exact pages that would close them.

- **YouTube declares no `posture`** — what it actually does past a limit, refuse or fold.
  `LengthCap` carries the field and its own `postureSource`, and X's per-post limit fills
  both from a checked corpus entry. Google's own pages (`support.google.com`,
  `developers.google.com`) returned `EGRESS_BLOCKED` from every session tool on
  2026-09-04, and the search tool's paraphrase of an API errors page was refused as a
  source. An unstated posture is not "refuses". **Closing it takes:** one session with
  working egress fetching `developers.google.com/youtube/v3/docs/errors`, and the
  `posture`/`postureSource` pair on the three YouTube fields.
- **The pinned comment has no counter**, because no publishable maximum for a YouTube
  comment was found — secondary sources circulate ~10,000 characters and a
  `commentTextTooLong` error, traced only to a community forum thread. The shipped code
  has said so in a comment since ADR 0024. **Closing it takes:** a Help Center or API
  page stating it, then one `PackagingFieldRule` on the profile.
- **`Format.hardCap` still shows on no surface.** It is now the shared cited shape, but
  the only one declared is the Short's 45 seconds, which is this studio's own working
  target rather than a published limit and now says so in the pack data. Showing an
  invented wall to make the seam look wired is what ADR 0176 §4 refuses. **Closing it
  takes:** either a Format declaring a hard cap with a real published source (a single
  post at 280 characters is the obvious first), or a decision that a studio-set target is
  worth showing under its own honest label — which is a different fact from a cap and
  would need its own shape.

Also left, and not a gap: **X's own weighted counting method is approximated by grapheme
clusters**, with the cap's own source sentence saying so. The method is not published in
enough detail to implement, and an honest labelled proxy is the studio's standing answer
to that (ADR 0042 §1). It closes only if X publishes the algorithm.

### B21. One thing the per-format scope pass left open, and its exact dependency — ADR 0169 (NEW, 2026-09-04)

ADR 0188 moved four surfaces out of what the studio downloads before a writer chooses
anything, and measured everything it did not move. Three things were left, each
deliberately. The first and the third are now closed; the second is still open.

**(1) The `.ktb` archive — ANSWERED by ADR 0190.** It was the largest occupant of the entry
chunk after that unit. Closed exactly as this row said to: `hasPendingKtbImport()` reads one
localStorage key before the `import()`, `backupFolderStore.ts` fetches the writer inside
`writeAndRotateBackup`, and the chunk has its own budget row and its line in the guard's
table. One thing this row did not see: `KtbFormatError` sharing a module with the reader
meant naming a bad file downloaded the whole format, which is where most of the 12.10 kB
was.

**(2) The tutorial project's seed — ANSWERED by ADR 0196.** Closed as this row said to,
in two chunks rather than one: the script became `packs/tutorialContent.ts` reached by a
new `loadContent()` on the seed, and `tutorialSeed.ts` is fetched inside the tutorial
branch. Two budget rows, two lines in the guard's table, 6.39 kB off the entry.

**(3) A window that loads on first open gives the keyboard back to the body** — CLOSED
2026-09-04 by ADR 0189. ADR 0188 measured it in Chromium: on a window's FIRST open, where
the chunk is fetched on the press, Escape left the keyboard on `BODY`, because the shell
goes `inert` for the modal in the render that opens it, which blurs the trigger to the body
before the window mounts and reads `document.activeElement`. ADR 0189 took the fix this row
named — the element to return to is captured when the window is REQUESTED, not when it
mounts — so Help and Preferences both return the keyboard on a first open, and Preferences
can go back to being a chunk. What that row left is now ADR 0189's own.

### B23. Four areas Ideate's named methods left open ON PURPOSE — ADR 0165, narrowed and extended by ADR 0180 (NEW, 2026-09-04)

ADR 0165 recorded three areas its own research named and it deliberately did not build,
and owed this row to this file "in the first commit after that split lands". PR #15 landed
the split; ADR 0180 is that commit, and it narrowed two of the three.

**The writer's own axes.** `research/ideation-and-thinking-tools.md` §D found that the
useful half of the morphological box is the writer naming their own parameters, and that
the pruning step (cross-consistency assessment, which removes 90–99% of the space) is part
of the method rather than an optimisation. **Narrowed by ADR 0180:** attribute listing
(Crawford, 1954) now ships as a named four-step procedure, which is the method stated. What
is still missing is the built grid — writer-authored parameters held in the document — and
that is a document schema change and an archive migration. **To close it:** a unit that
adds the persisted state, not a card.

**Two methods that need a surface, not a list — added by ADR 0180.** Kawakita's KJ method
(write each observation on its own card, spread them all out, cluster by feel, let the group
labels come from the cards) and Matsumura's Lotus Blossom (a 3x3 grid whose eight satellites
each become the centre of a new 3x3) are real, sourced and solo-performable, and both were
deliberately NOT shipped as Ideate sets. The mechanism in each is spatial: written out as a
numbered list, what survives is the name and not the method.
**To close it:** a canvas control the writer arranges things on, which is the same missing
capability as the writer's own axes above, and one unit could answer all three.

**Timed generation with a count target, then a separate screening pass.** §D's transferable
half of 6-3-5 brainwriting, minus the group: a timed phase with a target count, then a
separate pass that removes duplicates before anything is chosen. Unchanged by ADR 0180.
**To close it:** a unit with a clock and two phases; the content already exists.

**The Arabic apparatus.** §F is that pass's strongest finding: *balāgha* has no invention
branch at all, but the *maʿānī* anthology tradition is a subject-indexed motif corpus a
writer consults before writing, structurally the same object as the classical topics and as
a copywriter's swipe file. **Narrowed by ADR 0180:** `research/idea-generation-methods.md`
adds Ibn Rashīq's *al-ʿUmda*, whose chapter list partly confirms four of the seven *aghrāḍ*
the prior entry could only half-source, and Qudāma ibn Jaʿfar's four-part scheme, which is
criticism rather than invention. Both are search-snippet evidence from books nobody fetched,
so nothing Arabic shipped. **To close it:** one research pass that can actually read the
sources, then a unit with the Arabic tools rather than bolted onto Ideate.
### B22. What the 360 reconciliation deliberately did not touch — ADR 0181 (NEW, 2026-09-04)

ADR 0181, ADR 0183 and ADR 0184 moved the owner's launch rulings out of the 360 folder and
into the records. Four things were left where they were, each for a stated reason.

- **The TikTok link is missing from the site.** `14-GAPS-AND-POTENTIAL.md` §5 item 8 names
  a real repository task: the footer and the `Organization` schema's `sameAs` list on
  `katibstudio.com` carry X, Instagram, LinkedIn and Facebook but not `katib.studio`. The
  reconciliation changed no application code, one change per unit, so this was not done in
  it. **Closing it:** a one-line addition in `apps/web` plus the site deploy, in whatever
  unit next touches the site.
- **The launch-runbook tasks stay in the 360 folder.** The handles and the Facebook
  username's suspected typo, founder amplification, the `/links` page and platform
  verification spend are tasks rather than decisions about the studio, and that folder is
  reachable from `CLAUDE.md` through its own `INDEX.md`. **Closing it:** nothing. This is
  the line ADR 0181 draws, not an omission.
- **Two brand deliverables stay deferred.** The Arabic display face is D6, deferred by the
  owner to the Arabic build; the bilingual wordmark set is delivered as far as ADR 0152
  took it. **Closing them:** an owner decision in each case, then its own unit.
- **The legal name beside the brand-first posture is recorded, not resolved.** ADR 0117's
  copyright line names the owner by legal name while D12 keeps the owner off every public
  brand surface. ADR 0181 reads them as different channels and says so; if the owner reads
  them as one posture, §A15 is where that is settled.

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
   unit 2. **► CLOSED 2026-08-28 — unit 2 BUILT (ADR 0145 addendum 3)**, with
   its own honest limits recorded there; item 2 below still stands.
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

- **Two of the three CLOSED 2026-08-26** (ADR 0123 + addendum, ADR 0125) — runtime
  accessibility testing and CSS accessibility linting. Both bullets are in
  `../reference/open-questions-archive-2026-09.md`.
- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one. **► PARTLY
  CLOSED 2026-08-26: the focus-trap row shipped (ADR 0124 — `useFocusTrap` is the one
  home, a second hand-rolled Tab-wrap fails the build).** The tree/menu/dialog/
  live-region rows stay open ON PURPOSE, for ADR 0046's own stated reason —
  canonicalizing several correct implementations is a design call, not a guard call.

### B24. Three dependency majors held, and the two units that would close two of them — ADR 0178 (NEW, 2026-09-04)

Dependabot offered TypeScript 7, `@types/node` 26 and `eslint-plugin-react-hooks` 7 on
2026-09-04. All three are held, with the evidence and the revisit condition for each in
[`../reference/dependency-majors-2026-09-04.md`](../reference/dependency-majors-2026-09-04.md).
Two of the three point at work this repository could choose to do; neither is scheduled,
and both are named here so they are not lost to omission (ADR 0008).

1. **Move the runtime to a newer Node LTS, deliberately.** `@types/node` 26 passes the
   whole gate with no code change and is held anyway, because the types would describe
   Node 26 while `gate.yml` pins `setup-node` at 22 and no `engines` field exists to say
   otherwise. The unit is the runtime first and the types after it: `setup-node`, an
   `engines` field, the Cloudflare runtime, then the matching `@types/node` major.
   Nothing forces it — Node 22 is supported to 2027-04-30.
2. **Triage the React hooks findings.** Version 7 moved the React Compiler validation
   family into the plain `recommended` preset the studio spreads by name, and lint then
   fails with **156 errors across 31 files** — 110 `refs`, 36 `set-state-in-effect`, 8
   `immutability`, plus two now-stale disable directives. This studio does not run React
   Compiler, so some of those are false alarms and some are real; a second render pass and
   a ref torn during render are things a writer feels. **The unit is reading them**, fixing
   what is real, and recording any deliberate exception at its site with its reason — never
   as a rule switched off in the config (ADR 0046). The bump lands at the END of that unit.

The third hold, TypeScript 7, is not ours to close: typescript-eslint's peer range excludes
it, and the compiler API four of this studio's guard tests import has moved to `unstable/`.
That one waits on the ecosystem.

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

1. **The `/` trigger — CLOSED 2026-08-28**: the owner overruled the recommendation on the
   corrected axis (register row 51) and the build SHIPPED (ADR 0145 addendum). The row's
   original reasoning is in `../reference/open-questions-archive-2026-09.md`.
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
3. **DOCX import stayed its own roadmap row, and ANSWERED 2026-09-04 by ADR 0179** —
   the row's text is in `../reference/open-questions-archive-2026-09.md`.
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

### B9. Three things the Word import left open ON PURPOSE — ADR 0179

**(1) The export writes a soft line break as a character, not as `w:br`.** A single
newline inside a paragraph goes into `w:t`, so it survives the studio's own round trip
(pinned by `docxRoundTrip.test.ts`) while Word itself renders it as a space. It is an
EXPORT defect found by building the import, and it was not fixed inside an import unit —
one change per unit, and a change to what the encoder writes needs its own gate run and
its own look at a real Word. **To close it:** emit `w:br` for a lone newline in
`exportDocx.ts` and re-pin the round-trip test, which will then prove the pair on Word's
own mechanism rather than on a preserved character.

**(2) No `.docx` from a real Microsoft Word, Google Docs or Pages has been opened.** The
fixtures are OOXML this repository writes and reads, and every mapping is tested — but a
specification and a research pass are not a foreign file. This is the same limit ADR 0143
recorded on the export side, still open, and the two should be closed in one sitting.
**To close it:** export a script, open it in real Word, edit it there, bring it back, and
record what happened in `research/docx-import-what-comes-across.md`.

**(3) A file with no `Title` style takes its title from the filename**, even when it
opens with a Heading 1 that is plainly the title. The rule was chosen because it never
breaks the round trip, and the writer renames in one click. **To close it:** decide
whether a leading Heading 1 in a title-less file should be promoted — which is a product
decision about whose guess wins, not a parsing gap.

### B10. Three things the brief import left open ON PURPOSE — ADR 0182

**(1) An inline label the fields do not know stays where the sender wrote it.** A line
becomes its own passage only when what stands before the colon is a name some field
answers to, so `Deliverables: three films` written under `Objective:` is carried into the
objective rather than shown separately. Recognising labels in general needs a heuristic,
and every one of them reads "The rule is this: say it once" as a label — splitting a
writer's prose is the worse failure, so the narrow rule ships and the limit is pinned by
test. **To close it:** find a discriminator that is a fact rather than a guess, or accept
the rule permanently and say so.

**(2) No Arabic term ships for the mandatories or for the single-minded proposition.**
The research pass found real Arabic sources for the objective, the target audience, the
call to action, the tone of voice and the key message, and none for those two; nothing
was invented to fill the gap. The terms that did ship rest on search results rather than
full first-party page reads, because the pass's own fetches were blocked. **To close it:**
one Arabic-speaking practitioner reading the alias lists, and a re-check of the five
shipped terms against the sources' own pages.

**(3) Tatweel is folded by one line inside `briefImport.ts`.** The general Arabic hygiene
module (`arabicText.ts`, ADR 0163) is on a sibling branch and not yet on main; the search
normaliser this reuses folds diacritics but leaves tatweel, which Unicode classifies as a
letter. **To close it:** when ADR 0163 merges, point that line at the shared module rather
than leaving two places that strip U+0640.
