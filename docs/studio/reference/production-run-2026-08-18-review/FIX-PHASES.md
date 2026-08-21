# The fix phases — production run 2026-08-18

**Authorization.** On 2026-08-19 the owner commissioned this fix run in the main conversation:
fix everything the production run found, phases ordered by importance and precedence, patterns
fixed at the root — never the instance — nothing hardcoded that belongs in pack data, and four
named directives folded in:

1. **The materials must sit properly beside the script** — easily accessible, able to hold
   really long text, and with several materials stacked in ONE pane as an accordion: each
   material collapses to a title-only row and expands to its full text. Follow the industry
   pattern, not an invention. **This is the most important item and is Phase F1.**
2. **A proper, standard, familiar text-editor toolbar** — not the current letter-glyph bar.
3. **Icon-only where an icon is enough** — no unnecessary labels on toolbar-class controls.
4. **The non-script surfaces (Packaging, Deliverables, Hand off) need an obvious, standard way
   in** — the prompter is easy to reach; these are not.

The evidence is [`CONSOLIDATED-FINDINGS.md`](CONSOLIDATED-FINDINGS.md) (C-numbers below refer to
it). One phase = one commit on `main`, gate fully green first, records in the same commit, per
CLAUDE.md. Every finding ends fixed / not-a-defect (with reason) / deliberately-not-fixed (owner
decision recorded) — the disposition column in the consolidated file is the ledger.

**Session note (2026-08-19):** the owner asked for F1 to be finished and committed in the
current session, and for work to STOP after it. F2+ are planned here so nothing is lost, and
each needs no new authorization — this document records the owner's adoption of the sequence —
but each later phase still ships one at a time, gate-green, in order, unless the owner reorders.

> **Reconciled 2026-08-21 (phased-plan Phase 2).** F1–F6 shipped; **F7–F11 were never formally
> run, and a great deal shipped since** (the owner feedback pass, ADRs 0050–0059, the
> de-personalization pass, the four guard tables). Every F7–F11 cut was verified against HEAD.
> **See the [Reconciliation section at the end of this file](#reconciliation-of-f7f11-against-head--2026-08-21-phased-plan-phase-2).** The F7–F11 planning text below is
> kept as the record of what was planned; the reconciliation is the authority on what genuinely
> remains and where it now belongs.

---

## F1 — The research pane: materials beside the script  *(owner priority #1)*

**Cuts:** C-001 … C-011, C-075 (reachability half).

**The root.** The studio holds research perfectly but has no reading surface: three part-built
views (a fixed edit box, a summary pane whose body renders at 0px, a full page that replaces
the script) and a one-material budget. The fix is ONE reading surface built on the industry
pattern, not three patches.

**Research base (cited, per the hard gate):** Scrivener's Copyholder (a pinned reference pane
beside the editor, opened from the source item, closed on its own header); stacked
independently-collapsible titled sections for multiple items (VS Code's view stacks, DEVONthink's
inspectors, Apple Notes' collapsible sections, Scrivener's merged Quick Reference panels) — the
same WAI-ARIA APG Accordion pattern this app already ships in the left dock (N2's `DockSection`),
so F1 reuses the in-house proven pattern rather than inventing a second one.

**What ships:**
- The read-beside pane becomes the **Research pane**: still ADR 0031's companion pane in the
  Centre (one pane, never a second), but it holds **all the project's materials as a stack of
  independently collapsible sections** — each material a header row (its title, bidi-safe) with
  chevron; expanded, it shows the material's full reading view: the complete body text at full
  length (the pane scrolls; nothing is clamped or truncated), the direct quotation, and its
  linked passages. Read-only as today (selection still completes source links). Multiple
  materials may be expanded at once; collapsed ones are title-only rows. **ADR 0040** records
  this and supersedes ADR 0031's one-material budget (only that; reading-is-not-editing and the
  one-pane budget stand).
- **The 0px body is fixed at the rule**: whatever sizing rule zeroes `.mr-body` is diagnosed and
  the fix carries a test that mounts the pane and asserts the body is actually visible — plus a
  guard that fails on any future zero-height reading surface, not just this one.
- **The pane and the script share the Centre properly**: a draggable divider (the same resizer
  seam the docks already use, width persisted in the saved layout), a floor on the manuscript's
  measure and a floor on the pane, replacing the hard-coded `flex: 0 0 40%`. The manuscript
  keeps priority; an Arabic three-word heading must never wrap to three lines at default widths.
- **Obvious access**: a Research toggle in the masthead's chip row (the same icon+label chip
  grammar as Focus/Skim/Teleprompter — the prompter is reachable there, which is exactly why the
  owner finds it easy); the per-material "Read beside the script" action opens the pane WITH
  that material expanded; View ▸ menu and palette rows stay in parity through the registry.
  "Open" (full page) and "Read beside" are given clearly distinct labels/affordances.
- **An empty state**: a pane with no materials says so in one sentence (no blank cream void).
- **The dock's Materials section scrolls its own content** (C-008), and a newly added material's
  form starts at its Title in view (C-011), with the immediate-dirty-on-empty-add corrected.
- RTL: every field renders `dir` per its own content; verified in Arabic in the walkthrough.

**Out of scope for F1** (recorded so they are not lost): file attachments on a material (C-010,
new scope, owner decision), the link-from-Direct-quotation defect (C-073, F4), the USED/Not-
linked stale status (C-074, F4).

**Acceptance:** Studio tests (pane accordion, body visibility guard, divider persistence,
registry parity, empty state) + fresh-browser walkthrough EN+AR with a 28k-character material.

---

## F2 — Text lands where the writer put it, and nothing dies silently

**Cuts:** C-012 … C-027 (caret placement, selection scope, chrome stability, destructive-action
confirmation, the immortal toast).

**The roots (three, not sixteen):**
1. **Caret resolution at boundaries** — clicks and arrow/Tab keys resolve into headings or the
   previous section; empty sections show no caret; new sections reveal at the fold; a ghost
   placeholder can wedge between paragraphs. One pass over the canvas's click/keyboard boundary
   rules (N1's smooth-page contract, finished properly), with DOM-level tests in both languages.
   Select-all scopes to the field the caret is in (heading → heading) before ever widening.
2. **Chrome never shifts under an open pointer** — banners reserve their space (no layout shift
   that moves menus mid-click: the Save→Duplicate incident), tree rows keep stable geometry
   while counts change, the writing area's hit boundary matches its visible extent.
3. **Destroying takes a confirmation or an undo, always** — one rule across project delete,
   version restore, paragraph-deletes-quote-card (C-018: the anchored family warns), and the
   toast system gets one working dismiss/timeout contract (C-027).
C-025 (the save that "did not hold") is re-tested first — it is likely the duplicate-document
incident wearing a second mask, and must be reproduced or closed with evidence.

## F3 — The honest clock  *(the QA's single most consequential finding)*

**Cuts:** C-056, C-057; unblocks the package's times (F9).

**The root:** one English constant (150 wpm) applied to Arabic everywhere, three surfaces
stating three rates, and no language-labelled, writer-visible pace. The pace ladder already
resolves in ONE place (N6): the fix makes the rate **labelled, language-aware pack DATA** — the
Format's clock declares what language band its number is for and cites it; Arabic gets the QA's
honest range treatment (a labelled estimate band, not a fake single number — QA88's caveat is
binding); the writer's own pace override (already shipped) is surfaced next to every figure that
uses it; every surface states the same resolved number ONCE (C-057's duplicate goes). No
hardcoding: nothing writer-facing invents a new constant in code.

**Shipped (2026-08-19; ADR 0042).** All four parts, one commit. `tempoWpm` gained a
cited `tempoSource` in pack data and every writer-facing surface now renders ONE shared
sentence (`paceBasis` / `speakingClockBasis`) instead of its own prose about the same
number. A predominantly-Arabic manuscript counted at the English clock says so — a
mechanical `arabicScriptShare` codepoint fact gating one sentence and one "set your own
pace" control that really reaches the Preferences field, never a number and never a
stored language. The writer's pace and the script's own target reach the packet, so the
handed-off chapters and shorts files count at — and state — the same pace as the screen.
And the status strip prints the speaking figure once: the run-minutes ticker keeps it,
carrying the basis in its own tooltip. C-056 and C-057 are closed.

---

## F4 — Every control does what it says  *(SHIPPED 2026-08-20 — ADR 0047)*

> **SHIPPED.** Built as re-scoped on the owner's word, with C-019 and C-020 folded in.
> **Read ADR 0047 before trusting anything below it:** the triage and code map on this
> page were written before the phase ran, and the phase overturned several of them.
> **Six of F4's fifteen rows were not product defects at all** — they were the
> verification surface, and each was closed only against a positive control. The largest:
> **automation coordinates are scaled wrong after a viewport resize** (a click reported at
> `(1005, 494)` arrived at `(1072, 527)`, ×1.0667 = 1536/1440, and missed; at the native
> viewport it landed exactly and worked), which closes C-028's whole cluster. Also: the
> tool maps `"Return"` to `key: ""` (C-034 is not a defect) and every synthetic key carries
> `event.code: ""` while letters are matched by physical key on purpose (C-035 is not a
> defect). **The code map below is wrong about C-037** — `MenuBar.tsx` has had complete APG
> handling all along; the defect was that a hidden-until-measured drop cannot take focus.
> **And about C-073** — a passage link is anchored in the material's BODY by construction,
> so wiring the quotation field would produce silently wrong offsets. **And the "four
> hand-rolled Enter copies" was three plus one misdiagnosis**: the keyword field has a
> suggestion list, which makes it a combobox, and APG gives Enter to the popup.
> **Left open on purpose:** C-029 (no pending-state feature on an unmeasured lag — this
> page's own rule), C-073's model gap, and the Enter key on "Lock draft", which this
> harness cannot verify because it cannot perform implicit form submission at all.


**Cuts:** C-028 … C-041, C-073, C-074.

**The roots:** advertised shortcuts that do not fire (⌘S in fields — the global handler yields
to focused inputs; wire save-class commands to fire regardless), Enter-commits-nowhere (one
commit-on-Enter rule for single-line fields), inert/half-wired controls (Add document's dead
submenu, menu keyboard navigation, menus that stay open and swallow keys, Compare A/B, tree
rows that only highlight, section rows that do not jump despite the tutorial's promise), silent
outcomes (Lock draft, comment discard, downloads: the app says "offered to the browser" — never
"Saved" — and says what it does know: C-040's counts must agree with the output), link-selection
reading only one field (C-073) and the stale link status (C-074). C-028's dead-button cluster is
triaged with real clicks first; whatever reproduces gets fixed, whatever does not is closed as
artifact with the repro evidence written down.

### Triage done first, with real clicks — 2026-08-20 (the phase itself is NOT yet built)

This phase's own method says C-028's dead-button cluster "is triaged with real clicks first;
whatever reproduces gets fixed, whatever does not is closed as artifact with the repro evidence
written down." That triage has now run against the live studio, and it changes the phase's shape
before a line of it is written. **Every verdict below used a REAL pointer click or keypress, never a
scripted `.click()`** — the ADR 0044 addendum is on record that a scripted click cannot tell a
reachable control from an unreachable one.

| finding | verdict | evidence |
|---|---|---|
| **C-028** | **partly cleared, NOT closed** | Library open and "← Library" each worked on the FIRST ordinary click on a fresh tab, matching sitting 3 rather than sitting 2. But only 2 of its 4 named controls were exercised — per-document "Open Script" and the crash-banner "Restore" remain untested, so the row stays in triage. |
| **C-030** | ~~reproduces~~ → **not a defect** (corrected, see below) | Re-tested with a settle wait: clicking the last section scrolled the manuscript from `scrollTop` 0 to **208** of 487 available, and the pulse rendered visibly. It jumps and it pulses. |
| **C-034** | **reproduces** (one confirming re-run still owed) | Typing into the section Keyword field and pressing Return left the text sitting in the input and committed nothing; clicking away committed it instantly as a chip. So Enter alone appears unwired while the key path is live. Flagged rather than trusted — see the correction below. |
| **C-036** | **fixed, close it** | `File ▸ Add document` opens its submenu on a real click, showing all five formats. The **ADR 0044 addendum** (`44aabec`) re-rendered both menu drop sites through `createPortal` and closed this as a side effect: the defect was a CLIPPED menu, not an unwired one, which is also why its "visual twin opens fine" symptom made no sense at the time. |
| **C-037** | **splits in two** | The keyboard half reproduces: ArrowDown on a focused menu title does nothing at all. The "menu stays open and swallows the next keypress" half does NOT — Escape closes both levels and returns focus to the menu button, also from the ADR 0044 addendum. |
| **C-041** | **reproduces, and is broader than written** | The File menu alone carries FOUR disabled items with no reason on any of them (no `title`, no description): Save, "Hand off…", "Import older writing (.txt, .md)…" and "Compare selected versions". The row names two instances; the rule is that a disabled command says why. |

**CORRECTION, same day: this triage got C-030 wrong, and the mistake is the useful part.**

The first pass recorded C-030 as reproducing, on two measurements that were both wrong in the same
way — measuring the right thing at the wrong moment, and looking for the wrong evidence.

1. **The scroll was measured mid-animation.** `scrollToSection` scrolls with `behavior: 'smooth'`.
   The check ran in the tool call straight after the click and read `scrollTop` 0, which was true at
   that instant and false a moment later. Re-run with a two-second settle, the same click moved the
   manuscript from 0 to **208** of 487 available.
2. **The pulse was looked for as a CSS class.** The check counted elements matching `.pulse`/`.lit`
   and found none — but `pulseSection` uses the **Web Animations API on purpose**, and its own
   comment says why: "A section's element belongs to ProseMirror, which rewrites `class` on its nodes
   whenever it re-renders — a `.pc-pulse` class is silently stripped before it is ever seen." The
   code had already written down exactly why that check could not work.

**So C-030 is closed as not-a-defect, and the tree row is not the phase's spine after all.** The
route was verified in code as well as on screen: the tree's `locate-section` action calls
`locateSection`, which calls `scrollToSection` (element `scrollIntoView`) and `pulseSection` — and
every section really is registered, four of four carrying `data-section-id`.

**Two method rules this earns, for the rest of F4 and for anything after it.** (1) **Never measure a
scroll, a focus move or an animation in the same breath as the click that caused it** — settle
first. This is the timing cousin of the coordinate drift ADR 0041 already recorded, and of the stale
attribute read ADR 0044 recorded; that makes three separate synthetic-observation traps in this
project's history, all of the same family. (2) **Read the implementation before choosing what counts
as evidence of it.** The pulse check failed against a comment that predicted the failure.

**C-034 is therefore flagged rather than trusted.** Its A/B was clean — focus confirmed in the
field, Return leaving the value in place with no chip, a click away committing instantly — but a
confirming re-run is owed before the phase builds on it, and the attempt at one could not be
completed: the preview pane resized between measuring a control's coordinate and clicking it, so the
click landed on a different section.

**What this does to the phase, after the correction.** Of the six rows triaged, **two are closed
outright** — C-036 by the ADR 0044 addendum, C-030 as never having been a defect — **one is half
closed** (C-037's swallowed-keypress half), **one shrinks** to two untested controls (C-028), **one
grows** from two instances to a rule (C-041), and **one is reproduced but still owes a confirming
re-run** (C-034). So the phase is meaningfully smaller than its cut list suggested, and the two
findings that survive are of different kinds: C-037's missing keyboard path is a real absence, and
C-041's silent greying is a rule the studio has never stated. Neither was found by the triage's
first pass — they were found by checking a positive control beside every negative one, which is the
only reason the C-030 error was caught rather than shipped as a fix for something that already
worked.

**A control on the control.** Each negative verdict was checked against a positive one on the same
surface, so "nothing happened" cannot be confused with "the harness did not reach it": Escape works
on the very menu title where ArrowDown does nothing, and blur commits the very field where Enter does
not. **One harness limitation is recorded rather than worked around:** the preview pane's `scroll`
action times out here, so scroll positions were read from computed values instead of by scrolling;
clicks and keypresses were unaffected.

### The environment finding, which outranks everything else here

**The preview pane this project verifies in is a hidden tab with no animation clock, and that
invalidates every duration ever measured through it — including two measurements made earlier in
this same triage.** Established directly, not inferred:

```
document.visibilityState → "hidden"      document.hidden → true
requestAnimationFrame    → 0 frames in 500ms
setTimeout(600ms)        → returned after 1028ms
```

It stays hidden even after the tab is explicitly fronted. Painting still works — a screenshot taken
during the pulse showed it rendering — but **rAF callbacks never run and timers run long**.

Three consequences, and they are not small:

1. **`scrollIntoView({ behavior: 'smooth' })` cannot animate here.** That is what produced the
   triage's first, wrong reading of C-030, and it is why the end state (the correct scroll position)
   was right while every intermediate reading was meaningless.
2. **The "~1.5–2s silent delay" behind the proposed C-029 + C-030 shared root is most likely an
   artifact of this pane, not a product defect.** It was measured in exactly this throttled
   environment. That proposed root is therefore NOT adopted, and F4 must not build a pending-state
   feature on it. What survives is the code fact underneath it: `openDocument` is genuinely async
   over IndexedDB with no pending affordance anywhere on the path. Whether a writer can perceive
   that needs a real browser to answer.
3. **Any finding whose evidence is "it took too long" or "nothing happened yet" is unsafe to judge
   here.** Evidence that survives is of a different kind: a value still sitting in an input, an
   attribute that is absent, a handler that reports `defaultPrevented === false`, a string that does
   not exist in the source.

**This joins the project's other recorded observation traps and is the widest of them.** ADR 0041
recorded automation coordinate drift; ADR 0044's addendum recorded that jsdom has no layout engine,
so no DOM test can prove where a menu lands; and the walkthroughs record that synthetic keydowns do
not reach ProseMirror. To those add: **the browser pane has no animation clock.** Together they say
the same thing — this project's verification surfaces are each blind in a specific, knowable way,
and a claim is only as good as the surface that was asked.

### The code map for F4, with seams

Timing-free findings, safe to act on. Every one of these is a code fact or a state check.

| finding | verdict | seam |
|---|---|---|
| C-029 | wiring correct, not a dead control; async with no pending affordance | `StudioProvider.openDocument` |
| C-030 | scrolls and pulses, but **never calls the shared bridge** — caret and focus do not move, unlike the other three reveal paths | `locateSection` in `EditorPage.tsx` should call `rangeActions.current?.focusSection(id)` |
| C-032 | **not reproduced** — the diff renders correctly; path whole and untouched by F1–F3 | none; confirm in a real browser and close |
| C-033 | real, and three defects not one | `StudioProvider.lockDraft` has no `setNotice` at all |
| C-034 | **splits** — Keyword field real (handler never runs; `defaultPrevented === false`), new-project rename NOT a defect (uses the shared hook) | `InspectorTab`'s `onDraftKeyDown` → adopt `useInlineRename` |
| C-035 | real, isolated to the shortcut path (menu Save worked seconds later) | `AppShell`'s window keydown listener / `commandForEvent` |
| C-036 | **fixed** by the ADR 0044 addendum | — |
| C-037 | **splits** — arrow-key traversal genuinely absent; swallowed-keypress half fixed | `MenuBar.tsx` has no APG menu key handling at all |
| C-038 | real | compose draft is local `useState` with no guard, in `InspectorTab` |
| C-039 / C-040 | real, one shared root | `shared/download.ts`'s `save()` returns `void` synchronously — no caller can know |
| C-041 | real, and **structural** | `Command`/`MenuBarAction` have nowhere for a reason to live |
| C-073 | real, and structural in the small | the Direct quotation textarea has **no `onSelect`**, so it can never arm "Link selection" |
| C-074 | **likely fixed by F1** — the reported string exists nowhere in the source | confirm live, then close |

**Four shared roots worth fixing once.**

1. **Enter-commits is hand-rolled four times.** `useInlineRename` exists, is correct, and is used by
   project/document rename — while the Keyword field, the version rename and `LockDraftBar` each
   carry their own local copy. This is precisely the "one pattern, one implementation" shape ADR
   0046's `patterns.test.ts` exists to catch, **and that table does not cover this shape yet.** The
   honest fix is the shared hook plus a new row in the patterns table, so the fifth copy fails the
   build.
2. **Nothing can report a download honestly** while `save()` returns `void` (C-039, C-040's "Saved").
3. **A disabled control has nowhere to carry its reason** (C-041) — a data-shape fix, not per-item.
4. **C-040's count mismatch is two measurement systems, not one wrong number**: the pre-flight line
   counts logical ITEMS and estimates CONTENT bytes (its own comment says it ignores zip overhead),
   while the post-run line counts physical FILES and real bytes. "25 items · about 270 KB" versus
   "43 files, 298 KB" is not an error to correct but two different questions being shown as if
   comparable.

**Not yet triaged at all:** C-028's two remaining controls ("Open Script", the crash-banner
"Restore"). Everything else in the cut list now has a verdict or a named seam.

## F5 — The standard toolbar, and one icon language  *(owner directives #2 and #3)*

**Cuts:** C-053, C-054, C-055, C-076.

**Research base (cited):** the common core across Docs/Word/Pages/Scrivener/Notion/Craft —
**B I U │ Highlight▾ Colour▾ │ Link · Comment** in that order; B/I/U as letterform icons;
highlight = pen icon as split button with named swatches; colour = "A"-with-bar split button;
comment = speech bubble, set apart from the style cluster; floating bar is always a strict
subset of the fixed bar in the same order (Word/Docs); icon-only with tooltip carrying name +
shortcut (HIG's more-than-three rule; FCP/Premiere practice); menus stay text; toolbar mirrors
with UI language, not content direction (Word/Docs RTL behaviour).

**What ships:** a persistent formatting toolbar above the manuscript (Scrivener's Format Bar
position) built from the command registry (no second wiring seam), the selection bar rebuilt as
its strict subset with real icons replacing the letter-glyph faces, right-click parity for
formatting, a single shared icon component set replacing the per-file one-off SVGs, the
icon-only-with-tooltip rule applied across the chrome (owner directive #3 — labels drop where
the icon suffices; every icon control carries `aria-label` = tooltip name), and the accessible-
name rule with a guard test that walks menus/tree/toolbars and fails on any nameless control
(C-076 fixed at the rule). ADR records the toolbar decision and the icon system.

### The lens chip row belongs in this phase — measured 2026-08-20, not yet built

Not a C-number: found by an owner-led look at the running studio, and handed to F5 because it cannot
be done correctly before this phase's icon language exists.

**The defect.** `.ed-ms-lenses` (Focus · Skim · Shorts · Coverage · Teleprompter · Materials) is
right-aligned *inside the writing column*. Measured live at a 1280px window: the manuscript text
spans **x=286 → 894**; the chip row spans **x=328 → 894**. It ends flush with the text's right edge
and starts **42px inside** its left one — so it does not read as aligned to anything. It nearly lines
up, and misses. The rule that produces it (`margin-inline-start: auto`, `editor.css`) carries a
comment describing "the two lens toggles (Focus + Skim)", written when there were two; there are now
six.

**Where it should go, with citations.** Every comparable tool puts a view switcher at WINDOW level,
never aligned to a text measure: Scrivener's Group View Mode in the toolbar, Google Docs' switcher
top-right of the toolbar, Obsidian's in the tab title bar, and **Word's view buttons in the STATUS
BAR — where Word also puts its Focus toggle**. Apple HIG describes toolbar alignment as
leading/center/trailing relative to the *toolbar*. No surveyed tool aligns a control row to a text
column's margins, so "just left-align it instead" would be a tidier invention, not a fix. The
studio's own in-house answer agrees: the Shelf and Findings toggles already live in the status bar.

**Why it is F5's and not a standalone change.** Two hard reasons, both measured rather than assumed.

1. **It does not fit with labels.** At a 1280px window the status bar's free gap between its last
   left-hand item (ends x=819) and the toggle cluster (starts x=1123) is **303px**. The lens row
   with its text labels is **566px** — a **263px shortfall**, before the conditional runtime-target
   slot appears and worse at any narrower window. It fits only as icon-only controls, which is
   exactly **this phase's owner directive #3** ("icon-only where an icon is enough") and this phase's
   "single shared icon component set". Building an icon language ahead of F5 would invent the thing
   F5 exists to decide.
2. **F5 rebuilds this exact region anyway.** A persistent formatting toolbar above the manuscript
   (Scrivener's Format Bar position) lands in the masthead area the chips currently sit in. Moving
   the chips first means designing that region twice.

**The budget question, answered in advance.** ADR 0013 caps the status bar at six slots. It holds
five today — format · saved · clocks · length · the toggle cluster — so the lens chips must join
**the existing cluster** as view controls rather than arrive as a seventh slot, which is exactly the
move ADR 0033 already made when it counted Shelf + Findings as one. On that route no budget is
broken and **no ADR against ADR 0013 is needed**; if instead a separate slot is ever wanted, the
budget has to be re-argued in the open the way ADR 0033 re-argued the "No buttons" rule.

## F6 — One obvious way to every surface, and one way back  *(owner directive #4)*

**Cuts:** C-031, C-042 … C-052.

**Research base (cited):** writers look for deliverables/export as a **named destination in a
persistent rail** (YouTube Studio's left sections, Resolve's Deliver page, Premiere's
workspaces) and for the final send as a **single fixed primary action** (Descript's Export,
Docs' Share, top-right). The tree stays the home (ADR 0023) — the fix makes its rows real,
reachable and truthful: every row a one-click destination that actually opens its surface
(decorative rows either gain their surface or move where they belong, C-031), a persistent
**Hand off** primary action in the project bar (top-right convention), a way BACK to the script
from every project view (and marking On-screen text/Quote card no longer navigates away —
C-046), the below-fold Inspector panels fixed at the rule (panels scroll within the viewport,
nothing renders unreachable, C-047), hidden panels leave a visible way back (C-048), the File
menu restructured under its conventions (submenus that open on hover+click alike, Save nowhere
near Duplicate, related items grouped, C-049/C-036 UI half), the home screen's New project
offers the typed choice (C-042) and an empty project offers its first document (C-043), the
Brief renders as a real surface not an overlay ghost (C-050), and the runtime target becomes
findable from where writers hunted for it (C-051: Packaging and Brief point to it; it stays
Inspector-owned per ADR 0013).

### C-048 is TWO controls, not one — decided 2026-08-20, before F6 is built

C-048 has two halves ("no 'just the page'", and "once hidden there is no visible way back but the
View menu"), and the owner asked whether the existing **Focus** lens should simply also close the
panels. **It should not.** Researched before deciding, and the split is clean:

- **Tools that dim prose keep it text-only.** iA Writer's Focus Mode dims everything but the active
  sentence or paragraph and touches no chrome. Ulysses ships a *separate* control ("Editor Focus")
  purely to fade the toolbar — the same conclusion reached independently by another product.
- **Tools that hide panels do it as a broader mode, and none of them dims paragraphs.** Scrivener's
  Composition Mode ("no visible menus, status bars, Binder, Inspector, docks, or taskbars"), Word's
  Focus (hides the ribbon and status bar), VS Code's Zen Mode (hides activity bar, status bar,
  sidebar and panel, configurable per element via `zenMode.hideStatusBar`, `hideActivityBar`, …).
- **Nothing surveyed combines both under one control.**

**So F6 builds a SECOND control and leaves Focus alone.** Focus keeps meaning exactly what it means
today — the paragraph dimmer at `focusLens` / `canvas/focus.ts` / `canvas.css`, which touches no
docks — and its name already matches that usage. The dock-clearing mode is its own thing.

**The name is deliberately still open.** The owner deferred it (2026-08-20) with the reason: harden
what is already there first. Candidates carried forward with their sources so the choice is not
made from scratch — *Just the page* (the studio's own plain-English voice, and the words C-048
itself used), *Composition* (Scrivener's term, the closest tool to this product and the one
writer-facing precedent), *Full screen* (collides with the OS meaning and would need its own
reserved-word row to keep the two apart), *Zen* (VS Code's term, well known to developers, less so
to writers). **Whatever is chosen must be checked against `apps/studio/src/app/vocabulary.test.ts`
first (ADR 0039)** — the table holds only `reel` and `thread` today, so all four are free, but the
check is the rule, not a formality.

**The second half — a visible way back — has a recommended shape, also researched.** Tools with a
rail keep it visible when the panel goes (VS Code's Activity Bar survives hiding the side bar;
Final Cut's toolbar buttons; Scrivener's View button; Obsidian's edge expand icon; Notion's
hover-the-edge reveal), while Premiere/After Effects, Word and Figma are menu-only. Nielsen Norman
(n=179) measured hidden navigation as roughly halving discoverability and costing 39% more time on
desktop. The studio already has the answer in-house: the status bar's Shelf and Findings toggles
(`EditorPage.tsx`, ADR 0033's one-slot cluster). **Recommended: give Navigator and Properties
status-bar toggles in that same cluster, not a new edge rail** — and note ADR 0013 caps the status
bar at six slots, which is exactly why ADR 0033 made the existing pair ONE slot; the same trick
applies here or the budget has to be re-argued in the open.

## F7 — Honest words, honest readouts

**Cuts:** C-058 … C-072, C-079, C-088's missing sentence, C-094.

One pass under ADR 0039's law (one word, one thing) and ADR 0004 (honest values): the
Chosen/Choose labels become one grammar; "Shelf" is renamed to what it holds (evidence-based,
label-only, reserved-word table updated); Rename says what it renames and project rename gets a
signposted path; type badges separate from names; "Untitled section" stops shipping anywhere a
recipient sees; timestamps get one format; placeholder text gets placeholder styling; the craft
ticks stop claiming the document changed (their record parks outside the content dirty flag —
or the ticks go, owner's call); checks state their staleness and the date false-positive dies;
the library card counts read live; role tags get their gap and lose the error colour; derived
documents state ADR 0038's verbatim promise in one sentence on arrival (C-088); unexplained
instruments each get their one Help line (C-070); search that excludes names says so (C-094).
Pack-data decisions surfaced to the owner: a neutral "Chapter" role (C-072).

## F8 — Bidi-safe strings everywhere

**Cuts:** C-078 (and the toast face of C-040).

One rule at the root: every composed string that mixes directions — toasts, generated filenames
in messages, every plain-text/CSV line the studio writes — goes through one bidi-isolation
seam (the isolates the QA names, U+2066–U+2069/U+200E/U+200F), with the existing `Bidi`
component's discipline extended to non-DOM output. Tested with the QA's own failing examples
("zip.حتمية الحرب", `00:00 دم، ودم، ودم`, `CHOSEN: لماذا…`).

## F9 — A package a recipient can use

**Cuts:** C-080 … C-087, C-069's filename half; C-085's splitter; C-086 decision.

The Hand off content fixes, in the QA's own severity order: the editor-handoff template renders
its on-screen texts (and drops interview-only fields the project does not use); derived text
documents stop receiving video paperwork (deliverable sets become format-true — pack data, not
a filter hack); the index page speaks the package's own language, states runtime/subject/
contact, and describes each file distinctly; filenames name the project, not "project-"; the
mislabelled column, the doubled quote marks, the shipped local path, the captions' English
header trap and the 42-char/dangling-word splitter rules are corrected; chapters and
description are cross-referenced; pre-flight warnings name their document (C-087). Owner
decisions put plainly, each with the QA's evidence: the opt-in defaults for brief/research/
rights (C-080), Shorts in/out+aspect+safe-area scope (C-084), digit-to-words in derived
documents against ADR 0038's no-rewrite promise (C-086), roles/keywords/runtime lines in the
export (C-083's decisions). Everything else in C-083 is defect, not decision, and ships.

## F10 — Scroll and responsiveness triage

**Cuts:** C-077 (and closes C-092's remaining overlaps).

Real-browser reproduction pass over every scroll/freeze sighting: what reproduces with human
input gets fixed (the Packaging page's dead scroll and the Quote-cards' broken Page Up look
real; the unresponsive-renderer freezes may not be); what does not reproduce is closed as
harness artifact with the repro protocol and evidence recorded. Nothing in C-077 closes without
one or the other.

## F11 — The re-run

**Cuts:** closes the ledger; covers C-095/C-097.

The production job repeated end to end in a fresh browser, EN and AR: a real Arabic script,
materials read beside it, packaging, shorts, deliverables, derived documents, Hand off to a real
zip on disk, the package compared against `package/` in this folder. Every C-number's
disposition column filled with one of the three states; the never-tested surfaces the fixes
touched get their first exercise; browser-testing agents' thinking mined afterwards (the 1/7
lesson). HANDOFF/NOW/roadmap reconciled.

---

## Order rationale

F1 is the owner's named priority. F2 is the highest-severity family (silent text loss). F3 is
the QA's most consequential single wrong fact and everything downstream reads it. F4 restores
trust that controls mean what they say — it also unblocks honest verification of later phases.
F5 and F6 are the owner's remaining named directives, in the order he gave them. F7–F9 are
correctness of words, strings and the delivered package. F10 is triage that needs the earlier
fixes landed to avoid chasing ghosts. F11 closes the ledger and nothing ships "assumed gone".

---

## Reconciliation of F7–F11 against HEAD — 2026-08-21 (phased-plan Phase 2)

**Why.** F1–F6 shipped; F7–F11 were planned 2026-08-18 and never formally closed, and a great
deal shipped since (the owner feedback pass, ADRs 0050–0059, the de-personalization pass, the
four guard tables). This pass verified **every F7–F11 cut against HEAD** so later phases do not
rebuild done work. Five subagents each verified a contiguous C-range with positive controls
(the OLD symptom is gone AND the new behaviour exists), applying the **owner-decisions-outrank-the-record**
rule: a shipped behaviour a later ADR deliberately chose is **DECISION** or **ABSORBED**, never a
defect. Read-only — nothing was built.

**Legend.** `DONE`/`ABSORBED` = closed (cite the work that closed it). `DECISION` = the owner's
call, not a defect — decide, don't build. `OPEN` = a genuine remaining defect, with its
destination phase (8 = Hand off completeness · 10 = chrome & string honesty · 13 = acceptance
re-run). `ARTIFACT` = a verification-harness artifact, not a studio defect.

### F7 — honest words, honest readouts

| C | What it was | Verdict | Evidence / where it goes |
| --- | --- | --- | --- |
| C-058 | Library card counts go stale | **ABSORBED** | ADR 0049 rebuilt the front door; live count via core's one `groupDocumentsByProject`; no word-count card; last-worked honest |
| C-059 | Craft beat-ticks flip the doc to "Unsaved changes" | **DECISION** | `toggleBeat`→`applyEdit` by design since 2026-08-12 (a beat mark IS document state); F7 named it an owner fork (park the record, or drop the ticks) — coherent as shipped, owner rules |
| C-060 | Checks panel: stale count · day-vs-year false positive · generic numeral sentence | **OPEN** → 10 | `checks` invalidated only on manual run; `findNumbers` still flags nearby day/year with one generic template (`checks.ts`) |
| C-061 | Word count didn't reconcile after a large delete | **OPEN** → 13 | `wordCount` is a pure `useMemo` recomputed every edit — derivation sound, so likely a harness artifact; confirm at the re-run |
| C-062 | Packaging "Chosen / Choose N" mixes a state label with position labels | **OPEN** → 10 | `PackagingView` still renders `'Chosen'` vs "Choose "+n; the radio refactor changed the mechanism, not the words |
| C-063 | "Shelf" names storage but holds checks (Findings/Rhythm) | **OPEN** → 10 | `Shelf.tsx` aria-label/label still "Shelf"; no ADR renames it, vocabulary table doesn't reserve it (label-only rename + a reserved-word row) |
| C-064 | File▸Rename = document only; project rename is an unsignposted top-bar double-click | **OPEN (partial)** → 10 | ADR 0049 §4 gave the Library row a visible "Rename"; the in-editor path is unchanged (File▸Rename document-only, `ProjectBar` `onDoubleClick`) |
| C-065 | "Long video" one string = type + default name + heading; badge unseparated | **ABSORBED** | ADR 0049 renamed → "YouTube video", removed the project-name row, made the type a separate stamp gapped from a bidi-isolated name |
| C-066 | New sections "Untitled section" (leaks to files); heading==role; red role tag; jammed vs RTL | **OPEN (partial)** → 8 | Canvas visuals fixed (N10/ADR 0039: accent not red, gapped, marker suppressed when title==role). **Residual:** literal "Untitled section" still ships into `shot-list.html` and chapter labels |
| C-067 | Same version shows raw ISO in the A/B picker but localized two lines down | **OPEN** → 10 | A/B strip prints `v.label` raw; an auto-save's label defaults to the raw ISO `createdAt`, while the row below uses `toLocaleString()` |
| C-068 | Quote-card Source field pre-fills an instructional paragraph | **ABSORBED** | ADR 0052 rebuilt the card; `makeScreenNote` defaults empty; Source now uses a derived placeholder, not a prefill |
| C-069 (in-app) | Derived docs relabel roles with no explanation; all four titled "Script —" | **DECISION** | By design ADR 0038 (N9): distinct `{title} — {format}` suffixes, skeleton titled from the target format's own slots, `LineageLine` states provenance + Help. Reopen only if the owner wants it changed |
| C-070 | Unexplained instruments (Take, Held Beats, Rhythm, prompt-deck counter, pronunciation rows, Memory stale-selection) | **OPEN (partial)** → 10 | Pattern absorbed (ADR 0034/0056 Help doors; Memory selection kept; Rhythm aria-labels). **Residual:** inline Help doors for the craft-drawer instruments, a prompt-deck counter, pronunciation-row distinguishability — needs a browser pass |
| C-071 | "Direct quotation" purpose had to be reasoned out; no field help | **ABSORBED** | Field placeholder states purpose; ADR 0056 moved the explanation to the Help "research" page (asserted in `helpContent.test.ts`) |
| C-072 | Role list has no neutral mid-content role (no "Chapter"/"Section") | **DECISION** | Video-script `structureTemplate` is hook/context/payoff/sponsor/cta only, so a long script's middle sections sit at "No role"; a pack-data change awaiting the owner (relates to Phase 9 seed-structure) |
| C-079 | Delivery badge appears in the manuscript unannounced | **ABSORBED** | ADR 0058 reworked delivery into a followable per-passage gutter marker at the exact row the writer edits; the surprise section badge is gone |
| C-088 | Derived docs should state ADR 0038's verbatim promise on arrival | **ABSORBED** | Arrival notice "The words are copied — this document is yours now, and the script is untouched" (ADR 0038). It is a transient toast; a *persistent* verbatim line is a small optional Phase-10 add if the owner wants it |
| C-094 | Search that excludes names should say so | **OPEN** → 10 | `searchDocuments` reads only `section.body`; the placeholder and empty state never state that titles/section-titles/project-names are out of scope |

### F8 — bidi-safe strings everywhere

| C | What it was | Verdict | Evidence / where it goes |
| --- | --- | --- | --- |
| C-040 (toast) | Arabic zip filename rendered reversed in the Hand-off success toast | **ABSORBED** | F4 removed the raw filename from `handoffMessage()`; the filename is rendered through `<Bidi>`/`<bdi>` isolate |
| C-078 | RTL/bidi faults in generated **plain-text** strings and files | **OPEN** → 10 | The DOM `Bidi` seam predates the run and isolates on-screen text, but **non-DOM composed output** (toasts, generated filenames-in-messages, CSV/`.txt` lines) has no isolation seam — `deliverableExports.ts` writes no directional marks; `isolateNoticeText` covers only held-beat notices. This is F8's actual mandate and it is unbuilt |

### F9 — a package a recipient can use

| C | What it was | Verdict | Evidence / where it goes |
| --- | --- | --- | --- |
| C-069 (package) | Filenames start "project-"; "script" appears in all four folders | **DECISION** | By design ADR 0037 (N8): each document gets a distinctly-named, collision-disambiguated folder; the entry prefix is the real project slug; "project-" is only the honest empty-slug fallback for the run's Arabic-titled project (real name is in the ZIP name + index) |
| C-080 | Opt-in ticks silently held back brief/research/rights | **DECISION** | Default OFF for internal items; a per-item "held back — tick it to send it" report shipped (ADR 0027 preflight + N8), but the default itself (in vs out) is the unresolved owner call |
| C-081 | Editor-handoff template: blank lower-thirds, unused Name/Role, bad CSV | **OPEN** → 8 | On-screen CSV header and the lower-third Name/Role model unchanged since before the run; the template still prints unused fields; no per-view export control |
| C-082 | Derived text docs (Newsletter/Thread/Article) get full video paperwork | **OPEN** → 8 | The three text formats still declare `deliverableSetIds: ['publish.long-video']`; teleprompter/master/chapters/shot-list aren't empty-gated, so text docs still receive them. Format-true sets is a design decision |
| C-083.1–.4 | Runtime · roles · keyword · promise not stated inside the package | **DECISION** | The metadata-lines-in-the-recipient-package cluster FIX-PHASES parked as owner-decisions; not added |
| C-083.5 | Chapters and description ship uncross-referenced | **OPEN** → 8 | Two separate serializers, no cross-reference |
| C-083.7 | Plain-text quote card doubles quote marks | **OPEN** → 8 | `quoteCardsText` wraps unconditionally in `“…”`, doubling whenever the content already has quotes |
| C-083.11 | Captions carry four English instruction lines, even in a per-language file | **OPEN** → 8 | `captionFile` header is always English; the "Delete these first lines" note mitigates but the English-in-an-Arabic-file trap persists |
| C-083.12 | Index page is English-only | **OPEN** → 8 | `publishIndexHtml` is hard `<html lang="en">` |
| C-083.13 | Index undated / raw ISO stamp | **OPEN** → 8 | `generatedAt` printed raw as an ISO string |
| C-083.14 | 10 distinct descriptions across 42 files (index describes by repeated per-item note) | **OPEN** → 8 | Index repeats the per-item note across files and folders instead of a distinct per-file description |
| C-083.6 / .8 / .9 / .10 | Local path ships · pronunciation IPA empty · respelling Arabic-only · a pronunciation row is a source note | **OPEN (data-origin)** → 8 | The serializers reproduce the writer's own input faithfully; any "fix" is an optional UX warning or field-shape change, not a serializer correction |
| C-084 | Shorts have no in/out, no aspect/safe-area geometry; shot-list grain | **DECISION** | Deliberate pre-production posture (`deliverableSpecs.ts` states it holds no safe-area geometry); in/out + aspect is new capability (owner scope). The "one row per section" half is **ABSORBED** by the ADR 0025 addendum (one row per marked passage) |
| C-085 | Captions 42-char / dangling-word splitter rules | **OPEN (verify)** → 8 | The wrap rules already exist and **predate** the run (`captions.ts`, `balancePair`); ADR 0053 only refactored the wrapper. Residual is narrow: verify output, plus two by-design gaps (a single word >42 graphemes over-runs; a leftover single-line cue isn't balanced). The English-header half is handled |
| C-086 | Digit-to-words in derived docs vs ADR 0038's no-rewrite promise | **DECISION** | `copySection` copies the body verbatim; adding normalization would rewrite writer-visible text (an ADR 0008/0038 tension) — owner's call |
| C-087 | Pre-flight warnings should name their document | **ABSORBED** | `PublishView` prefixes "{title} — {message}" when many docs; job-scoped findings say so once (ADR 0037) |

### F10 — scroll and responsiveness triage

| C | What it was | Verdict | Evidence / where it goes |
| --- | --- | --- | --- |
| C-077 | Panel scroll freezes · Packaging won't scroll · Quote-cards Page-Up | **OPEN (partial)** → 10 (+13) | Packaging false-bottom **absorbed** by ADR 0050's scrollport (`.pk-view` is a scrollport citizen). The "unresponsive-renderer freezes" and "wheel dead on some panels" are **likely harness artifacts** (needs a real-browser repro at Phase 13); the Quote-cards mid-scroll Page-Up + the blank-band-with-duplicate-pinned-comment look like genuine Phase-10 defects |
| C-092 | Automation artifacts (scale offsets, misfiring edits, synthetic Enter) | **ARTIFACT** → 10 | Self-declared by the run; the scale-offset root was already fixed by F4 (HANDOFF constraint 7). Only a formal ledger closure is owed |

### F11 — the re-run

| C | What it was | Verdict | Evidence / where it goes |
| --- | --- | --- | --- |
| C-095 | Never-tested surfaces recorded for completeness | **OPEN** → 13 | The re-run's own job by nature; F11 never ran |
| C-097 | Process facts from handoffs a fixer must keep | **OPEN** → 13 | Same — belongs to the acceptance re-run |

### The genuine remaining list

- **Phase 8 (Hand off completeness) — F9 package defects, plus one F7 residual.** C-066 residual (literal "Untitled section" leaking into `shot-list.html` + chapter labels), C-081 (editor-handoff unused fields + CSV), C-082 (format-true deliverable sets so text docs stop getting video paperwork), C-083.5 (cross-reference chapters↔description), C-083.7 (unconditional quote-mark doubling), C-083.11 (English caption header in a per-language file), C-083.12 (index `lang="en"`), C-083.13 (index date format), C-083.14 (distinct per-file descriptions), C-085 (verify caption wrap output + the two by-design gaps). **Data-origin, optional UX warnings only:** C-083.6/.8/.9/.10. These fold into **Phase 8** alongside Theme-6 / Batch-B packet work — do the packet once.
- **Phase 10 (chrome & string honesty) — F7/F8/F10 debt.** C-060 (checks staleness + date false-positive), C-062 ("Chosen/Choose" grammar), C-063 ("Shelf" rename), C-064 (editor-side project-rename signposting), C-067 (version A/B raw-ISO label), C-070 residual (instrument Help doors + prompt-deck counter + pronunciation rows), C-094 (search states its excluded scope), **C-078 (the F8 non-DOM bidi-isolation seam — the single biggest F8 item)**, C-077 residual (Quote-cards Page-Up + blank-band), C-092 (formal artifact-ledger closure). Note **B7d** (File menu can't scroll past 720px, OPEN-QUESTIONS §B) is already routed to Phase 10 and is a distinct real scroll defect, not a C-077 sighting.
- **Phase 13 (acceptance re-run) — F11 + code-unverifiable.** C-061 (word-count-after-delete, likely artifact — confirm), C-095, C-097, and the C-077 "freeze/wheel-dead" sightings that need a real-browser repro before they can be closed or filed.

### Owner-decisions this pass surfaced (decide, don't build)

Not defects — each is a call only the owner can make; raised in **OPEN-QUESTIONS §A6** so they are not lost:
**C-059** (do craft beat-ticks mark the document dirty, or park their record / drop the ticks — coherent as shipped), **C-072** (a neutral "Chapter"/"Section" role so long-script middle sections aren't "No role" — relates to Phase 9 seed-structure), **C-080** (Hand-off default: include-in vs hold-back for brief/research/rights), **C-083.1–.4** (state runtime/roles/keyword/promise inside the recipient package, or not), **C-084** (Shorts in/out + aspect/safe-area — currently a deliberate pre-production exclusion), **C-086** (digit-to-words in derived docs vs the no-rewrite promise), and **C-069** (both halves are by-design ADR 0037/0038 output the QA disliked — reopen only if the owner wants the shared "Script —" prefix or the empty-slug "project-" filename changed). **C-088** carries an optional sub-decision (a *persistent* verbatim line vs the shipped transient toast).

### Net

Of the ~35 F7–F11 cuts: **~8 are cleanly closed** (C-058, C-065, C-068, C-071, C-079, C-087, C-088-substance, C-040-toast), **three more are partly closed with a real residual** (C-066, C-070, C-085), **~9 are owner-decisions** (above), and the genuine remaining defects are **~10 for Phase 8** (the package/index/format-true work) and **~10 for Phase 10** (checks, labels, the "Shelf" rename, the version-label format, and — the largest — F8's non-DOM bidi-isolation seam), with **~3–4 left for the Phase 13 re-run**. F7's "honest words" pass is mostly **absorbed** by ADR 0056/0049/0039/0052; F9's index/format-true correctness and F8's non-DOM bidi seam are the two largest genuine remainders. **Nothing here is built** — this is the triage that keeps Phases 8/10/13 from rebuilding done work.
