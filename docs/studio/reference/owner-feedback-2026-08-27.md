# Owner feedback — 2026-08-27 (live review pass)

_Banner, 2026-09-11 (ADR 0221): history for its closed rows only. The header says the session closed, which is true of the session and not of every row: 29, 32, 36, 38, 41, 44, 47, 49, 55, 58, 60, 63, 64 and 65 still carry an open stamp here, each to be checked against the ADR it names before it is trusted. What waits on the owner today is [`../open-questions/A-waiting-on-the-owner.md`](../open-questions/A-waiting-on-the-owner.md)._

**Date:** 2026-08-27
**Source:** owner live feedback, given verbatim in one message while using the app.
**Status:** the pass ran 2026-08-27 — eight units shipped on `main`, each full-gate
green, and every row below carries its own ► stamp (fixed, settled, grounded, or
waiting on the owner). This file is the durable record so nothing in the message is
lost. **Follow-ups are captured through the owner's latest message of 2026-08-27**
— every issue raised after the first sweep is a numbered row in "Follow-up issues"
below (rows 20–44), stamped where the build wave already acted.

**► THE SESSION CLOSED 2026-08-27.** The wave ran from this register's first sweep to
row 44's craft tail: **ADRs 0132–0145** plus addenda, each its own full-gate commit.
**This file stays the live work queue** — a row without a closing stamp is still open.
Where to pick up, how the session worked, how to brief an agent, and the owner's
standing directions are all in
[`continuation-playbook-2026-08-27.md`](continuation-playbook-2026-08-27.md); the
launcher prompt for the next session is
[`next-session-launcher-2026-08-27.md`](next-session-launcher-2026-08-27.md).

## The operating rules the owner stated for this pass

The owner set the rules for how ALL of this gets fixed, in the same message:

1. **Roots, not patches.** "no patching we deal with roots and patterns" — fix the
   pattern behind a problem, not each case one by one.
2. **No invented implementations.** "no invention of implementation" — every fix is
   transcribed from a real, named precedent, per the standing rules (ADR 0046 addendum).
3. **Grounded, conventional design only.** "we don't personalize we follow grounded and
   researched things" — the judge is the standard and the broad creator audience.
4. **Batched research.** "for research and ground a subagent should do it for multiple
   topics at once" — one grounding agent for many topics, not one per topic (matches the
   standing one-batched-agent rule in CLAUDE.md).
5. **The orchestrator orchestrates.** "you're an orchestrator" — and the first step was
   this sweep, so the issues are on disk before any work starts.
6. **Found issues join this list.** "any issue or inconvenience that arise while doing
   these things should be added to list based on priority" — see the closing section.
7. **The bar is near-perfect.** "we want an almost perfect product and we won't go for
   less, not in features, not in ui, not in smoothness not in capability not in anything."
8. **Read intent, not literal words.** "you need to understand the underlying intent of
   my requests rather than literal."

## Issue register

Priority key: **P1** = reported broken. **P2** = convention, naming, or redundancy on a
shipped surface. **P3** = missing feature that needs research first.

---

### 1. Teleprompter Play does nothing — P1 — BUG

**Owner's words:** "The teleprompter is not working when you press play"

**Intent:** pressing Play in the teleprompter must visibly start the scroll. Right now
it does not (reported from real use, so this is not the known harness blindness about
the browser pane's dead animation clock — it needs a real-browser reproduction and fix).

**Surface:** `apps/studio/src/pages/editor/TeleprompterLens.tsx` (`togglePlay` around
line 483, the Play effect around lines 356–500).

**Existing records:** ADR 0035/0036 (the lens), ADR 0083 (the options build, which was
browser-verified at the time), ADR 0084 (size stepper). OPEN-QUESTIONS §A8 tracks three
teleprompter follow-ups — none of them is "Play broken", so this is new.

**► DIAGNOSED 2026-08-27 (real-Chromium Playwright probes, four scenarios).** The
first hypothesis (a sub-pixel scroll stall in the play loop) is REFUTED: Play scrolls
at reading pace in real Chromium with a long script at DPR 1 AND DPR 2, with a
one-sentence script, and with an Arabic script. Nothing persists between sessions that
could wedge it (all view options are session-only), and mirror is a paint-only flip.
So "press Play, nothing scrolls" does not reproduce at HEAD in Chromium — a fresh-tab
retry in the owner's browser is needed (a hot tab can hold a stale service-worker
bundle), plus one detail: does the 3-2-1 countdown appear, and does the text move at
all after it? What IS confirmed broken, from the code and CSS, and plausibly what the
owner actually saw: **the prompter has no lead-in or lead-out** (`.tp-scroll` has only
token padding) — at start the cue line sits over MID-script text and the opening lines
can never be read at it, and the last screenful can never scroll up to it. That is
"not how a prompter behaves" for anyone who knows one. Fix lands with the transport
re-grounding unit (issues 2–4), grounded by T1(d) of the batched research pass.
`apps/studio/e2e/teleprompter.spec.ts` now pins that Play really scrolls, in the
real-browser suite where the pane's dead animation clock cannot lie about it.

**► FIXED 2026-08-27 (ADR 0132), with issues 2–4 and F1 as one transport unit.** The
reading-line padding (F1) — the confirmed structural defect that presents as "Play
does nothing" — is in: the feed starts on the cue line, the last line ends on it, and
even a one-line script has real scroll distance, all pinned in real Chromium.

**► SAFARI FOLLOW-UP 2026-08-27 (ADR 0132 addendum).** The owner then reported "the
prompter works in chrome but not in safari" — the retired sub-pixel hypothesis was
RIGHT, in the one browser the probes never ran: Safari rounds `scrollTop` to whole
pixels, so the loop's read-modify-write (`scrollTop += delta`, delta well under 1px at
reading pace) rounded back to its start every frame; Chrome keeps fractions, which is
why Chromium could never reproduce it. Fixed by keeping the play position as the
loop's own float and assigning it (the Cuevora/Eyevinn accumulated-delta shape,
corpus §7 of research/video-player-and-preview-patterns.md), unit- and e2e-pinned.
Honest limit: this harness cannot drive the real Safari app (Playwright WebKit is the
engine, not Safari — playwright.config.ts's own header), so the owner's next
real-Safari try is the closing verification.

---

### 2. Transport buttons are words, not icons — P2 — CONVENTION

**Owner's words:** "those buttons with long text i don't want, no one puts play every
uses icon this is the type of unconventional design i don't want"

**Intent:** the Play/Pause control should be the standard transport icon every media
tool uses, not a text button. This is a re-grounding of the control's FORM against the
convention, not just a label swap.

**Surface:** `apps/studio/src/pages/editor/TeleprompterLens.tsx:627-634` — the button
renders the text `'Starting…' / 'Pause' / 'Play'`.

**Existing records:** ADR 0083 grounded the teleprompter's option SET but the transport
button's icon-vs-text form was not re-grounded there. No OPEN-QUESTIONS row.

**► FIXED 2026-08-27 (ADR 0132).** Play/Pause is the icon pair the Preview lens
already transcribed from Plyr/Video.js (`PlayTriangleIcon`/`PauseIcon`), name on the
button. During the 3-2-1 the button face shows the countdown numeral with
`aria-pressed` on — corrected from the first-shipped pause glyph by the G4(i) audit
(ADR 0132 addendum 2: the "buffering" analogy pointed at a spinner, not a pause icon,
and the cited grounding's own options were the text or the numeral) — which also
makes the old silent press-during-countdown cancel visible (closes F2's visibility
half).

---

### 3. "Back to the top" should be the restart icon — P2 — CONVENTION

**Owner's words:** "also the back to top to be written on a button it can just be the
restart icon"

**Intent:** replace the text button with the standard restart / skip-to-start icon.
Same root as issue 2 — transport controls follow the universal icon convention. Fix
them together as one pattern, not separately.

**Surface:** `apps/studio/src/pages/editor/TeleprompterLens.tsx:635-637` — a text
button reading "Back to the top".

**Existing records:** none specific.

**► FIXED 2026-08-27 (ADR 0132).** One new `RestartIcon` (lucide `rotate-ccw` family —
Plyr's own separate "Restart" control), `aria-label="Restart"`.

---

### 4. The time readout under the transport is too wordy — P2 — CONVENTION

**Owner's words:** "the label below of those buttons about the time is too long"

**Intent:** the line under the controls should be a short, standard time readout, not a
sentence. What real prompter and player apps show is compact (elapsed/remaining, wpm).

**Surface:** `apps/studio/src/pages/editor/TeleprompterLens.tsx:614-622` — the
`readoutText` string ("N words · plays at N wpm (an estimate) · about N words a line
and N a screen, roughly Ns (measured here, an estimate) · scrolling at N× (~N wpm
equivalent)").

**Existing records:** the honest-labeled-values rule (ADR 0004) explains why the words
"an estimate" are there — the fix has to keep the honesty while losing the wordiness.

**► FIXED 2026-08-27 (ADR 0132).** The visible line is now `N words · N wpm` (plus the
speed step when ≠1×); the method and the estimate wording moved into the readout's
existing BasisCard body (ADR 0079's own disclosure surface) — relocated, not deleted.

---

### 5. "Shelf" and "Findings" — non-standard names on the bottom bar — P2 — NAMING

**Owner's words:** "the bottom bar has shelf and findings are redundant look for a
standard name"

**Intent:** the bottom container and its tab carry names no other tool uses. The owner
wants the standard industry name found by research — not another invented one.

**Surface:** `apps/studio/src/pages/editor/Shelf.tsx` (container `aria-label="Shelf"`,
line 129; tabs `Findings` and `Rhythm`, lines 30–33),
`apps/studio/src/pages/editor/FindingsPanel.tsx`.

**Existing records:** **OPEN-QUESTIONS §A11 is exactly this** — the Shelf → Panel
rename is BLOCKED on a real collision ("panel" already means any docked pane in
writer-facing prose, proven in ADR 0098, 19 offences). The three forks are written
there and it is an owner naming call. This feedback re-opens the question with a wider
scope: "Findings" needs a standard name too, which §A11 does not cover. ADR 0013 owns
the container; ADR 0039 (one word, one thing) governs any candidate name.

**► RESEARCHED 2026-08-27 — the landscape is in the grounding spec §T2; the pick is an
owner naming call.** OPEN-QUESTIONS §A11 is widened with the full candidate lists (for
the container: Panel — still blocked, Debug Area, Tool window, Bottom sheet, Status
bar, "Container"; for the checks panel: Problems / Issues / Suggestions, all three
checked collision-free against `vocabulary.test.ts` on 2026-08-27) and the second
fork — prose tools dock their checks RIGHT, not bottom, so the Findings surface's home
is arguably a right-dock question. Whichever word wins needs its `vocabulary.test.ts`
row before shipping (ADR 0039).

---

### 6. The Promise button — unclear or broken, no visible effect — P1 — BUG

**Owner's words:** "the promise button, it's either not working or doesn't show the
user exactly what it does, and it's else doesn't show anything on chrome or highlight
if it should"

**Intent:** pressing the promise control must do something the writer can SEE — a
highlight, a visible state change — and its label must say plainly what it does. Right
now the owner cannot tell whether it works at all (tested in Chrome).

**Surface:** two candidates, to be confirmed against what the owner pressed:
`apps/studio/src/pages/editor/InspectorTab.tsx:947-954` (the Promises group's "Mark as
setup" button, `markPromiseSetup`) and
`apps/studio/src/pages/editor/PromiseStrip.tsx` (the "Promise" strip in the project
bar, which is a readout, not a button).

**Existing records:** ADR 0015 (promises/payoffs model), ADR 0024 (the promise strip).
No OPEN-QUESTIONS row reports it broken.

**► FIXED (feedback half) 2026-08-27 (ADR 0133).** The marks worked all along — they
edited the document and showed nothing. Now `markPromiseSetup`/`markPromisePayoff`
confirm themselves with a plain fading notice at the provider seam, so every route
gets it: the Markers menu, the selection right-click, the command palette, and the
Properties card itself. The SECOND half — a persistent badge on the marked section's
heading, and the control's own pressed/count state — is deliberately deferred to
**OPEN-QUESTIONS §A17** (an owner naming call: "Promise" currently means two
different things, the strip's idea/title/hook and this marks feature, and ADR 0039
requires the split before the word goes on the canvas).

**► FIXED (canvas trace) 2026-08-27 (ADR 0133 addendum).** The second half ships
after the owner clarified they meant the Promises card and want the mark visible: a
marked section's heading now carries the word Setup and/or Payoff — the feature's own
collision-free button words, never the bare word — as a badge in the `.pc-marker`
family wearing its own accent (`--w-chart-2`; it first shipped in quiet ink, corrected
by the G4(iii) audit back to the accent the plan had recorded — ADR 0133 addendum),
clickable through to the Inspector's Promises card. The
bare-word "Promise" naming split (and the control's pressed/count state, which would
print it) stays open in §A17.

---

### 7. Some menus open over the menu bar and hide it — P2 — BUG/CONVENTION

**Owner's words:** "the some of the menus hide the menu bar"

**Intent:** a dropdown must open BELOW the menu bar, never on top of it — no real app's
menu covers its own trigger.

**Surface:** `apps/studio/src/pages/editor/MenuBar.tsx` and
`apps/studio/src/pages/editor/menubar.css` (the drop is clamped to the viewport with
`max-block-size: calc(100vh - 16px)` and scroll, per ADR 0096).

**Existing records:** OPEN-QUESTIONS §B7d recorded exactly this symptom ("clamped to
the top it covers the menu bar including its own trigger") and was closed by ADR 0096's
scroll fix — but the CLAMP direction may still put a tall menu over the bar. This
feedback says the symptom is still visible, so B7d's fix needs re-checking at real
viewport heights.

**► FIXED 2026-08-27.** Root cause confirmed in `useFloatStyle` (`MenuBar.tsx`): the
viewport position-clamp slid a taller-than-the-space drop UP over its own bar (top =
8px) — ADR 0096 bounded the height to the viewport but the bound was measured from
the wrong edge. Now a top-level drop's top stays below its anchor and the HEIGHT
takes the clamp (`--mb-max-block` = the space below the anchor), handing the excess
to the drop's own internal scroll — the way every OS menu handles it, ADR 0096's own
cited convention. Flyouts keep the slide-up clamp on purpose (submenus open upward
near the bottom edge on every platform). Pinned by `menubar.test.ts` (the CSS bound)
and `e2e/menus.spec.ts` (real-browser geometry: drop below the bar, bar still
hit-testable, last row reachable by internal scroll; the spec was proven against the
pre-fix code first and failed at exactly the covering assertion). Per the roots-and-
patterns rule, the SAME wrong-edge clamp was found and closed in the studio's second
positioner too (`useFloatingMenuStyle`, `shared/floatingMenu.ts` — the Keywords lane
picker), same seam, same bound, pinned in the same test file.

---

### 8. "Add document" vs "Add document from Script" — and should a project have extra documents at all? — P2 — REDUNDANCY + QUESTION

**Owner's words:** "in file menu it has things are probably redundant, like add
document and add document from script, why are they both there, shouldn't the project
be like a one unit and doesn't have extra documents, so do we need to add other
document"

**Intent:** two questions, and the second is the root. (a) Two "add" rows that read
almost the same is confusing — if both stay, their difference must be obvious. (b) More
fundamentally: the owner questions the multi-document model itself — if one project is
one video, why does it grow extra documents? This is a product-model question, not a
menu tidy-up, and must be answered first; the menu follows from the answer.

**Surface:** `apps/studio/src/app/commands.ts:487` ("Add document"), `:521-560` ("Add
document from Script" — the code's own comment explains the difference: Add makes a
BLANK document of any format, Add-from-Script derives one from the script).

**Existing records:** ADR 0029 (one project = one video's job, exactly ONE Script — the
model the owner is probing), ADR 0063 (keep the "Documents" group always), ADR 0037/0038
(the derived documents). No open row questions the multi-document model itself — this
is new and needs the owner's discussion before any build.

**► RECORDED 2026-08-27 (ADR 0134; OPEN-QUESTIONS §A18).** The naming half is settled:
the blank-vs-derived sibling pair IS the standard shape (Google Docs' own "Document" /
"Document from template", Notion, Word — none merges them), so the two rows stand as
worded. The model half — should a project carry companion documents at all — is now
§A18, an owner decision framed with the evidence and the load-bearing dependents
(Shorts promotion creates documents; Add-document-from-Script derives them).

**► FIXED 2026-08-27 (ADR 0135).** The owner ruled the model: a project holds the
script and the documents RELATED to it. The generic blank "Add document ▸" (any format)
is CUT; from-scratch creation is now per-Format pack data (`standaloneCreation`), which
only the Short declares — an original Short is related by production — so the menu
reads "Add a Short" · "Add document from Script ▸", and the two rows can no longer
blur. Existing projects with any document mix keep opening forever. **► Menu SHAPE
revised by follow-up issue 31** (one "Add document" entry holding both) — the model
ruling itself stands.

---

### 9. "Duplicate" does not belong inside the project — P2 — REDUNDANCY

**Owner's words:** "this duplicate is totally unecessary in the menu and should be done
from outside because you cannot have two projects open at once"

**Intent:** the owner read Duplicate as duplicating the PROJECT and says that belongs
in the library (outside), since only one project is open at a time. Note what the code
actually does: `file.duplicate` duplicates the open DOCUMENT, not the project — so
either the label fails to say that (a naming problem) or the action itself is
questionable under issue 8's one-unit model. Resolve together with issue 8 at the root.

**Surface:** `apps/studio/src/app/commands.ts:608-618` (label 'Duplicate'),
`apps/studio/src/app/contextMenus.ts:151-169` (also on the tree right-click).

**Existing records:** ADR 0029 addendum (A2f — Duplicate greys at the format limit),
the Save/Duplicate mis-pick history in `commands.ts:569-580` (C-049). No row questions
its existence.

**► RECORDED 2026-08-27 (ADR 0134; OPEN-QUESTIONS §A18).** The word is standard
(Notion/Apple's own "Duplicate", Docs' "Make a copy") and stays; the owner's real
objection is SCOPE, which is §A18's model question — decided there, not by renaming.

**► CUT 2026-08-27 (ADR 0135).** The owner's ruling landed on the act, not the word:
Duplicate is gone — the File row, ⌘D, the tree right-click, the palette and the
provider act all together. On the one document a writer lives in (the Script, capped at
one) it was permanently greyed anyway, and a same-format copy inside a one-job project
is the second Script the model forbids. The core data-layer copy function stays,
unreachable from any surface.

---

### 10. "Move to" is unnecessary — P2 — REDUNDANCY

**Owner's words:** "also move to is unnecessary"

**Intent:** moving a document between projects is not a thing the owner believes the
product needs — same root as issues 8 and 9: if a project is one unit, cross-project
document moves have no reason to exist. Decide at the model level.

**Surface:** `apps/studio/src/app/commands.ts:635-676` (the "Move to" submenu).

**Existing records:** ADR 0049 §2 (Move to deliberately kept ONE home, the File menu).
No row questions its existence.

**► RECORDED 2026-08-27 (ADR 0134; OPEN-QUESTIONS §A18).** "Move to" is the universal
verb and stays; whether the ACT belongs in a one-unit model is §A18, carrying the
survey's corroborating finding (Obsidian ships no built-in cross-vault move) beside
what the shipped act has that the precedent lacks (dependency checks, Undo).

**► CUT 2026-08-27 (ADR 0135).** The owner is right and the precedent agrees
(Obsidian: no built-in cross-vault move): a document that is part of one video's job
has nowhere else to belong, so the act is gone — the submenu, the palette rows, and
the provider function with its dependency check and Undo. Deleted on record in the
ADR, tests included.

---

### 11. "Copy this project to a file (.ktb)…" should say "download" — P2 — NAMING

**Owner's words:** "also copy this project is unnecessary, it's should be download
right!"

**Intent:** the action saves the project as a file — in the language every user knows,
that is a DOWNLOAD (or export). "Copy" reads like duplication. The label should use the
standard word for what it does.

**Surface:** `apps/studio/src/app/commands.ts:784` (label 'Copy this project to a file
(.ktb)…'; the comment at `:756` records it was "Save a Project Copy (.ktb)…" until F6 —
this label has already been reworded once without landing on the standard word).

**Existing records:** ADR 0012 addendum (.ktb export/import fixed at the rule),
ADR 0107. Label-only renames follow ADR 0039 (ids never move).

**► FIXED 2026-08-27 (ADR 0134).** The owner is right, and the survey names the exact
standard: `.ktb` is a fixed native format with no format choice, which is the trade's
"Download" case (Twilio Paste's Export-vs-Download rule; Excalidraw's own "Download as
.excalidraw file"). The row is now **"Download a copy (.ktb)…"**, and the same act
carries the same name on every surface (the Library row's button, both storage notices,
Help, the publish recipe's prose). Label-only; `file.exportProject` never moved.

---

### 12. "Add a Project Copy (.ktb)…" is mis-named too — P2 — NAMING

**Owner's words:** "and add a project copy should be copy instead right!"

**Intent:** the import action's name confuses the same way. Taken together with issue
11, the underlying intent is: this export/import PAIR should carry the standard pair of
words users already know (download/export and import/open — research decides which),
instead of two invented "copy" phrasings that blur into each other. Fix both as one
naming pass, grounded in what real apps call these two actions.

**Surface:** `apps/studio/src/app/commands.ts:803` (label 'Add a Project Copy (.ktb)…').

**Existing records:** same as issue 11.

**► SETTLED 2026-08-27 (ADR 0134) — no change, refuted by the survey.** No real app
surveyed uses "Copy" as the verb for an additive import; every one uses **Import** or
**Add** (Notion, Obsidian's import plugins, Excalidraw's own Open dialog). The shipped
"Add" already matches the standard — the confusion was the NEIGHBOUR's word, which
issue 11's Download rename fixes.

---

### 13. "Back up now" — redundant or unclear — P2 — QUESTION

**Owner's words:** "and what's this back up now! it's either redundant or doesn't make
sense"

**Intent:** the owner cannot tell what this row does or why it exists next to the
copy-to-file row — three neighbouring rows (11, 12, 13) all sound like "save my project
somewhere". The root fix is making the File menu's save/export/backup story read as ONE
clear set, not explaining each row separately.

**Surface:** `apps/studio/src/app/commands.ts:810-818` (label 'Back up now', Time
Machine's own menu-bar wording per the comment),
`apps/studio/src/shared/persistence/backupFolderStore.ts`.

**Existing records:** ADR 0115 (the automatic backup engine this row belongs to).

**► SETTLED 2026-08-27 (ADR 0134) — the word stands; the neighbour's fix resolves the
cluster.** "Back up now" is Time Machine's own menu-bar wording for the same act
(re-verified; Dropbox/Backblaze ship the same shape). The real gap was three
neighbouring rows all reading "save my project somewhere" — with Download / Add /
Back up as the three verbs after issue 11's rename, the rows differ by name, which is
how every surveyed app keeps them apart.

---

### 14. "Lock draft" — not working, or not needed — P1 — BUG/QUESTION

**Owner's words:** "and what's this lock draft, it's either not working or not
neccessary because how will you lock and why is it not really locking"

**Intent:** the owner pressed it and nothing visibly locked. Either the feature must
show its effect plainly (what got locked, where to find it, what "locked" protects),
or, if it earns no place, it should be questioned as a feature. First establish
whether it works and what it is FOR; then decide.

**Surface:** `apps/studio/src/app/commands.ts:860` (label 'Lock draft…') and the form
it opens.

**Existing records:** OPEN-QUESTIONS §B3 (CLOSED 2026-08-26, ADR 0126: Enter in the
Lock-draft field DOES submit in Chromium/Firefox/WebKit, pinned by
`apps/studio/e2e/keyboard.spec.ts`) — so the mechanism was proven working very
recently. That makes the visible-feedback half the likelier gap: it works but shows
the writer nothing they can recognize as "locked".

**► FIXED 2026-08-27 (ADR 0134) — renamed; the mechanism was already proven working
(ADR 0126).** The survey answers "why is it not really locking": it is not supposed
to — Google Docs' "Name current version" and Scrivener's "Take Snapshot" are the same
act, and neither locks anything either. The defect was the WORD, which promised a
protection the feature never had (ADR 0047). The row is now **"Name this draft…"** —
Docs' family, and the studio's own field already carried `aria-label="Name this
draft"` — with the whole feature's wording moved coherently (the submit button, the
empty-state line, the confirmation notice "Named {name}. It is in History, at the
end.", and the blank-name fallback "Untitled draft"). Label-only; `file.lockDraft`,
the `lockDraft` fields and the `.ed-versions-lock-*` classes never moved.

---

### 15. "Breath mark" — what is it, and why only in the menu? — P2 — QUESTION

**Owner's words:** "and what's breath mark, and why is it only available in the menu
and can't be anywhere else"

**Intent:** two things. (a) The feature does not explain itself — a writer meeting
"Add breath mark" in a menu cannot tell what it is. (b) A mark you place while writing
should be reachable where the writing happens (toolbar, context, shortcut), not only
through a menu row. Ground where real tools put this kind of insert action.

**Surface:** `apps/studio/src/app/commands.ts:1243` ('Add breath mark'),
`apps/studio/src/pages/editor/EditorPage.tsx:2527-2544` (placement + the explaining
toast), `packages/core/src/breathMarks.ts` (the model),
`apps/studio/src/pages/editor/TeleprompterLens.tsx:157-166` (how it renders in the
prompter), `apps/studio/src/pages/editor/canvas/ProseCanvas.tsx:146` (removal).

**Existing records:** ADR 0091 piece 2 (the build), OPEN-QUESTIONS §A9 (RESOLVED:
display-only, no clock time). Nothing records why the menu is its only entry point.

**► FIXED 2026-08-27 (ADR 0091 addendum).** The missing half ships: `edit.addBreathMark`
now carries **⌥⌘R** (`Mod+Alt+R`), printed automatically on the menu row, in the ⌘K
palette and on the Preferences ▸ Shortcuts page (one registry feeds all three). The
grounding (T5) confirmed the rest of the question was already answered correctly: the
Insert-menu + selection-right-click placement IS the convention (Word/Docs put insert
actions in the Insert menu with a Ctrl+Alt chord, never on the toolbar — so no toolbar
button, deliberately), and the "does not explain itself" half was already covered by
the explaining toast piece 2 shipped (`EditorPage.tsx`). B was skipped for the chord
(⌥⌘B is the Navigator, Scrivener's Binder key); R is bReath. The third route the owner
may also want later — an inline "/" insert menu at the caret — is a separate adoption
decision, tracked as register issue 18 / grounding T6, not folded in here.

---

### 16. NEW idea: a YouTube community-post style teaser — P3 — MISSING FEATURE

**Owner's words:** "i see creators make posts on youtube that has photo and caption,
and put the thumbnail and time for the episode, like a teaser"

**Intent:** creators announce an upcoming episode with a community post — an image plus
a caption, carrying the thumbnail and the premiere time. The owner wants the studio to
help prepare that teaser as part of the episode's packaging/deliverables. Needs an OPEN
discovery pass (what do real creators/tools actually ship for this?) before any design.

**Surface:** none yet. It would live at the pack/deliverables seam
(`packages/packs/`) as data per project type — never hardcoded (ADR 0002, the
feature-availability-is-data rule). The visuals rule applies: static template frames
with slots, never a finished image (ADR 0025 + owner directive). Also check it against
the pre-production boundary (the studio ends at Hand off) — a teaser is prepared BEFORE
publish, so it likely fits, but that check is part of the grounding.

**Existing records:** none — the idea atlas has no community-post/teaser row.

**► GROUNDED 2026-08-27** — the discovery is in the grounding spec §T8 plus the YouTube
episode coverage map (`reference/youtube-episode-coverage-map-2026-08-27.md`). The
Premiere-page fields are the structured sibling of this teaser — the same
announce-before-publish family.

**► FIXED 2026-08-27 (ADR 0144), gate green.** Built to §G7's spec, which split the
artifact the way the platform really splits it. **The writing half** is one new
deliverable, `deliverable.teaser` ("Teaser post"), declared as pack DATA on the
long-video profile like every other deliverable — a second project type that does not
announce its episodes simply does not carry it. It holds exactly two things, because a
YouTube community post IS exactly two things: the **picture** (which still goes in the
slot, in words — never a file, ADR 0025) and the **caption** (its own words; hashtags
and the premiere time both live in there, because the platform has no time field on a
post). **The structured half** — the Premiere page's scheduled date-time — joined
**Packaging** instead, beside the title and description it is the same kind of fact as,
declared per destination (`PackagingProfile.premiere`) so a destination with no premiere
mechanism shows no field; the teaser page reads it back and never keeps a second copy.
The frame is 16:9 from YouTube's own published 1280×720 spec, drawn by the SAME mock
plate the Shorts frame uses, and it still says it is a drawing. Nothing is derived: a
teaser announces the whole episode, so no line of the script is its natural source.
Found along the way and fixed: the `.ktb` validator builds its records from scratch, so
both new fields would have been silently DROPPED by a round trip — caught by the test on
its first run. Deliberately open in the ADR: the packet/hand-off question, and a human
look at the date-time control in Arabic.

---

### 17. The bottom bar is missing buttons — P2 — QUESTION (needs the owner to point)

**Owner's words:** "and the bottom bar doesn't have all the buttons"

**Intent:** somewhere along the bottom of the app, controls the owner expects are not
there. The message does not say WHICH bar or WHICH buttons — this needs one clarifying
look with the owner before work. Candidates: the Shelf (bottom container, two tabs
Findings/Rhythm — `apps/studio/src/pages/editor/Shelf.tsx`), the status bar (inside
`apps/studio/src/pages/editor/EditorPage.tsx`), or on mobile the tab bar
(`apps/studio/src/pages/editor/MobileTabBar.tsx`, four tabs).

**Existing records:** ADR 0013 (container budgets — any added control must respect
them), the RhythmTab placement follow-up in NOW.md's stop boundary.

**► WAITING ON THE OWNER 2026-08-27 — first candidate RESOLVED 2026-08-27 (ADR
0137).** The message doesn't say which bar or which buttons, and the diagnosis found
two candidates that would read as "missing buttons": the six lens toggles DIMMED on
project views, and the status bar CLIPS with no overflow handling under narrow
widths, so its rightmost items vanish. The first candidate no longer exists: the
view-rail unit (ADR 0137, the "all views on the bottom bar" directive above) retired
the dimming — the lens buttons are live from every view and the bar also gained
Brief/Packaging/Deliverables, which may itself be the "missing buttons" the owner
meant. The CLIPPING candidate remains open and unfixed (§G3 specs no overflow
handling; ADR 0137 records the deferral) — if buttons still read as missing after
the rail, that is the remaining suspect.

**► CLIPPING CANDIDATE FIXED 2026-08-27 (ADR 0137 addendum).** The second and last
suspect is closed: at narrow widths the bar's trailing cluster now tucks into a
"More actions" kebab instead of clipping off the window's edge — the same overflow
mechanism the formatting toolbar already shipped, extracted into one shared module
(`shared/overflowCollapse.ts`) and proven red-then-green in a real browser
(`e2e/statusBar.spec.ts`, three engines: before the fix, at 601px the Properties
button sat entirely outside the window with no way to reach it). Both candidates on
this row are now resolved; if buttons STILL read as missing, it is a new report,
not this one.

---

### 18. MISSING: inline slash commands like Notion — P3 — MISSING FEATURE

**Owner's words:** "and why don't we have inline commands like notion"

**Intent:** typing "/" in the editor should open an in-place command/insert menu, the
way Notion (and now many editors) do — so actions like inserting a breath mark (issue
15's "can't be anywhere else") are reachable without leaving the keyboard or the text.
Needs grounding against how real editors ship it before any build.

**Surface:** none yet. It would live at the canvas seam
(`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx`, ProseMirror) and would reuse
the command registry (ADR 0013's single wiring seam) — the command palette (⌘K) already
exists as the closest shipped relative.

**Existing records:** none — no roadmap row, no atlas row.

**► GROUNDED AND WIDENED 2026-08-27, awaiting owner adoption.** The discovery is in
the grounding spec §T6 plus the second pass §T6b, which widened the question to the
whole inline-affordance family: Google Docs ships "@" WITHOUT "/", so the members are
independent choices, not one bundle. The "@" route carries the documented RTL hazard
(a leading "@" in an RTL run — §T6b names it), which any adoption must face head-on.
No build until the owner adopts it (ADR 0006).

**► FIXED 2026-08-27 (ADR 0145, spec §G8).** The "@" menu ships; "/" does not, and
that is the evidence rather than a preference — every pure prose tool checked ships
NEITHER, and the one comparator that shares this studio's document shape, Google Docs,
ships "@" alone. Type "@" at the start of a word in the script and a menu opens at the
caret, filtering as you keep typing: **the sources this document has** (one row per
material, the same data-driven rows `Edit ▸ Link to source` already draws) and **the
marking acts** (the toolbar's own five, plus the breath mark — the one act that works
from a plain caret, which is exactly where a writer is when they type "@"). Enter
takes the typed characters back out and runs the row; Escape closes and leaves the
"@" exactly as typed, which is the route to a literal one; Tab is deliberately left
alone, because it is the manuscript's keyboard way out (WCAG 2.1.1). Greyed rows stay,
with their reasons — this is a bounded menu of nine, not a search over the registry.
**The RTL hazard was faced head-on and proved, not assumed:** the typed trigger lives
inside a real `<bdi>`, which HTML's own first-strong-character walk skips, and
`e2e/atMenu.spec.ts` builds a POSITIVE CONTROL in the same page — an identical
paragraph without the fix, which must flip — before asserting the real one does not.
Green in Chromium, Firefox and WebKit (14 passed, 1 known-skip: the Firefox
Arabic-after-a-space scatter, OPEN-QUESTIONS §B12, not an "@" defect). Deliberately
OPEN as owner calls, named in the ADR: whether "/" should join it despite the
evidence, and whether the silent input-rule half of the family (`**bold**` while
typing, `--` → em dash) is worth its own unit.
**► REOPENED 2026-08-27 by the second live-review batch (row 51):** the owner's
counter — weigh the studio's FEATURE shape, not only its document shape — reopens
the "/" call with direction. Decided and acted there.

---

### 19. MISSING: export the script to PDF and Word — P3 — MISSING FEATURE

**Owner's words:** "and why don't we have export to pdf and word for the script"

**Intent:** the script should export to the two formats the rest of the world reads —
PDF and Word (.docx) — not only the studio's own formats. This is a real adoption and
hand-off need, not a nice-to-have.

**Surface:** none yet. It would join the Deliverables/Hand off seam (ADR 0030/0086's
packet, `packages/packs/` recipes) as data.

**Existing records:** the roadmap already carries **"DOCX round-trip (the 'adoption
wedge')"** as a live, unscheduled row (docs/studio/roadmap.md, "Phase 3/4 rows never
built"). PDF export appears nowhere. This feedback is the owner pulling that thread
forward and widening it to PDF.

**► GROUNDED 2026-08-27, awaiting owner adoption.** The discovery is in the grounding
spec §T7: PDF + DOCX is the standard export pair the trade ships, the libraries have
real weight so the existing lazy-load seam (ADR 0130) carries the cost, and DOCX
IMPORT stays a separate, later row — export and import are different sizes of work
and must not be bundled.

**► FIXED 2026-08-27 (ADR 0143, spec §G6).** Both ship, as DATA at the one export seam
(`ExportPresetId` + `EXPORT_PRESETS` + a Format's `shipPresets`). **PDF** goes out
through the browser's own print dialog with a print stylesheet — the only zero-cost
mechanism found (every real client-side PDF library weighs a serious fraction of the
studio's whole 195 kB entry budget), and the page prints the MANUSCRIPT with each
block's direction stated and the script's own name offered as the filename. **Word**
is real OOXML from the `docx` package, loaded ONLY on the click through ADR 0130's
lazy seam: the encoder is a 99.59 kB gzip chunk of its own and the always-loaded entry
grew 0.92 kB. Arabic was checked rather than assumed — `w:bidi` paired with an
explicit right alignment, against the open upstream bug `dolanmiu/docx#3419`, pinned
by a test that unzips a real export and reads `word/document.xml`. Both routes are
green in all three real engines. Deliberately NOT built and named in the ADR: the
two-column AV-script shape, PDF/Word on the written Formats (a one-id data edit), and
DOCX IMPORT, which stays its own later roadmap row.

---

## Goal directives (2026-08-27, follow-up message) — the build wave's own rows

The owner followed the review with goal directives, recorded verbatim in the
build-wave grounding spec's owner-context head
([`build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md)). Each
gets its stamp here as its unit ships, the same way the numbered issues above do.

- **"All actions should be in the toolbar."** ► SHIPPED IN THE EVIDENCED FORM
  2026-08-27 (ADR 0136, spec §G2). No surveyed tool ships one button per command
  (seven corpus passes), so per the owner's own no-personalizing rule the directive's
  intent ships instead of its literal wording: the toolbar keeps formatting plus the
  Docs-shaped Link/Comment pair visible, and ONE "More actions" overflow control
  (PatternFly's Toolbar/Overflow-menu kebab) carries the rest of the
  manuscript-scoped selection actions — the same five registry rows the right-click
  menu resolves, greyed-with-reason intact. Section/marker commands and the breath
  mark stay in their own evidenced homes (the mapping, with reasons, is in the ADR).
  Menus, shortcuts and the palette are unchanged — the overflow is an accelerator,
  never the only route. **► REVISED by follow-up issue 30:** the owner has since
  ruled the kebab wrong here — the five actions become icon buttons on the bar, the
  kebab surviving only as the narrow-width responsive overflow.
- **"All views should be on the bottom bar."** ► SHIPPED IN THE EVIDENCED FORM
  2026-08-27 (ADR 0137, spec §G3). The status bar is the view rail: the six lens
  toggles go there from ANY view (one press from a Brief returns to the script with
  the lens applied — the Materials toggle's own shipped two-step, extended; the
  "Go back to the script first." grey is retired), and Brief / Packaging /
  Deliverables became real registry commands with their own bar buttons, View-menu
  rows and palette entries, gated on the same per-type pack data the tree reads.
  The evidenced split stands rather than the literal flat row: view switchers
  (never greyed by the current view — Resolve/Premiere's own rail contract) are one
  bounded family, panel toggles (Materials/Shelf/Findings/Navigator/Properties,
  which augment any view) stay the other. Hand off keeps its one standing home on
  the project bar (F6, C-044) rather than gaining a second.
- **The library front door: cards, press-anywhere-to-open, the ⋯ menu, Download as
  an icon, no menu bar on the launcher.** ► SHIPPED 2026-08-27 (ADR 0138, spec §G10).
  The project rows are text-only CARDS (Craft's form — no invented image slot, per
  the studio's own visuals rule); the whole card opens the project through the one
  control on its heading (Inclusive Components' Cards pattern, the Open button
  retired); Rename… / Download a copy (.ktb)… / Delete… live behind the card's ⋯
  menu — ADR 0136's own kebab + ContextMenu pair, no new menu implementation, the
  Delete row still greyed-with-reason (ADR 0047) and still two-click confirmed; the
  Download row keeps ADR 0134's exact words with Lucide's download glyph as
  decoration (the labelled text button was the §G10(f) root-cause finding: a menu-row
  precedent had been cited for a button's form); and the desktop launcher no longer
  renders the editor's menu bar (Figma's file-browser precedent; revises ADR 0049
  §3's reading) — "Import older writing (.txt, .md)…" got the on-page button that
  kept it reachable, the ⌘K palette covers Preferences/Help, and the compact shell
  keeps its Menu sheet (a phone has no ⌘K).
- **Annotated text edits like text: a plain click on a marked range places the caret
  and edits; the record opens only on the modifier click; text appended directly at a
  range's edge JOINS the range instead of sitting outside it.** ► SHIPPED 2026-08-27
  (ADR 0139, spec §G9). Plain click = caret only; **Cmd (Mac) / Ctrl (Windows) +
  click** opens the record — the Word/VS Code follow-the-link chord, REVERSING
  ADR 0054's plain-click half as the owner choosing the link convention over the
  comment convention (the reversal recorded in both ADRs). The owner's suggested
  "shift or option" was weighed and the Shift half refused on first-party evidence:
  Shift+click universally extends the selection, and colliding with that would break
  selecting inside marked words. Each mark wears the chord as a native tooltip
  ("⌘-click to open"), Word's own paired cue. Text typed at a range's END now grows
  the range (reversed 2026-09-26 by ADR 0245: text typed at a range's edge stays outside it) through the one core reanchor funnel — every anchored family (comments,
  source links, screen notes, shot passages, do-not-translate; pronunciation's
  first-mention marker deliberately excluded), English and Arabic, proven in real
  Chromium/Firefox/WebKit including the RTL edge (`e2e/marks.spec.ts`). The START
  edge deliberately does not grow — no engine checked gives a mark backward growth —
  and typing INSIDE a range still detaches, both stated in ADR 0139.

## Follow-up issues (2026-08-27, later messages)

The owner kept using the app after the first sweep and raised more issues across the
session's later messages. Per the owner's own rule — nothing lives only in chat, and
the owner never repeats themselves — every one of them is a numbered row here, in the
same format as rows 1–19, stamped where the build wave already acted. Row 42 is the
rule itself.

---

### 20. The prompter works in Chrome but not in Safari — P1 — BUG

**Owner's words:** "the prompter works in chrome but not in safari"

**Intent:** Play must scroll in every real browser, not just the one the harness tests.

**Surface:** `apps/studio/src/pages/editor/TeleprompterLens.tsx` (the play loop).

**Existing records:** issue 1 above already carries the full diagnosis as its
"SAFARI FOLLOW-UP" stamp; this row keeps the complaint itself on the follow-up list.

**► SHIPPED 2026-08-27 (ADR 0132 addendum, commit `fa86b99`).** Safari rounds
`scrollTop` to whole pixels, so the loop's tiny per-frame add rounded back to its
start every frame; the fix keeps the playhead as the loop's own float and assigns it
(the accumulated-delta shape, corpus-cited). Honest limit: the harness drives WebKit
the engine, not Safari the app — **the closing verification is the owner's next
real-Safari try.**

**► REOPENED 2026-08-28 (row 62):** the owner's real-Safari try failed — "still not
working." The sub-pixel theory fixed something real but not the whole story; a fresh
diagnosis is queued at row 62.

---

### 21. A good name does not justify a feature's existence — P2 — PRINCIPLE → CUTS

**Owner's words:** "justifying naming doesn't justify the existence of it"

**Intent:** the ADR 0134 pass answered issues 8–10 by proving the WORDS were standard.
The owner's point: proving the name is standard says nothing about whether the ROW
should exist at all — each act must earn its place in the one-project-one-video model.

**Surface:** the File menu rows in `apps/studio/src/app/commands.ts`.

**Existing records:** issues 8, 9, 10 above; ADR 0134 (the naming pass this corrects).

**► SHIPPED 2026-08-27 (ADR 0135).** The ruling became the cuts: the generic blank
"Add document" is cut, Duplicate is cut everywhere, "Move to" is cut everywhere. The
stamps live on issues 8–10.

---

### 22. The Promise controls the owner meant are the Inspector's — and the mark must be visible — P1 — CLARIFICATION OF ISSUE 6

**Owner's point (clarifying issue 6, paraphrased):** the "promise button" meant the
Promises card's controls in the Inspector, and marking must show something the writer
can see on the canvas.

**Surface:** `apps/studio/src/pages/editor/InspectorTab.tsx` (the Promises card),
the section heading badge in the canvas chrome.

**Existing records:** issue 6 above; ADR 0015; OPEN-QUESTIONS §A17 (the naming split).

**► SHIPPED 2026-08-27 (ADR 0133 + addendum).** The fading confirmation notice on
every marking route, then the persistent Setup/Payoff badge on the marked section's
heading, clickable through to the Promises card (badge colour corrected to the
recorded accent by the G4 audit, commit `804adb9`).

---

### 23. The toolbar and bottom bar must actually serve something — and the breath mark wants a visible button — P1 — DIRECTIVE

**Owner's words:** "the tool bar and bottom bar need to actually serve something" —
raised together with the ask that the breath mark be a visible button, not a
menu-only row (issue 15's second half, escalated).

**Intent:** the two bars must carry the real working controls, not sit half-empty.

**Existing records:** issue 15 and issue 17 above; the two Goal-directive bullets.

**► SHIPPED 2026-08-27 — toolbar ADR 0136, bottom bar ADR 0137** (the two
Goal-directive bullets above are the detail). One honest note: ADR 0136's survey kept
the breath mark itself OUT of the toolbar (its evidenced home is the Insert menu +
⌥⌘R, ADR 0091 addendum — no surveyed toolbar carries one). If the owner still wants
the dedicated breath-mark button despite the evidence, that is a new ruling to make,
and it becomes its own row.

---

### 24. The view buttons must work from everywhere — P1 — DIRECTIVE

**Owner's words:** "the deliverables and other views need there buttons like the
prompter and preview and those buttons need to be accessed from everywhere not only
when the script is the view"

**Intent:** every view gets a button, and no button is dead just because a different
view is open.

**Surface:** the status bar (`apps/studio/src/pages/editor/EditorPage.tsx`).

**Existing records:** issue 17 above; the "All views should be on the bottom bar"
Goal-directive bullet.

**► SHIPPED 2026-08-27 (ADR 0137).** The status bar is the view rail: the six lens
toggles work from ANY view, and Brief / Packaging / Deliverables became real commands
with their own bar buttons, gated per project type as pack data.

---

### 25. A blank Add-document contradicts the one-video project; Shorts are BOTH models — P2 — MODEL RULING

**Owner's point (paraphrased ruling on §A18/issue 8):** a project holds the script
and the documents related to it, so a from-scratch BLANK document of any format
contradicts the model; repurposing from the script is fine; and Shorts are BOTH —
derived by choosing a section, or written from scratch because an original Short is
shot with the video.

**Surface:** `apps/studio/src/app/commands.ts` (the File menu),
`packages/packs/` (`standaloneCreation`).

**Existing records:** issue 8 above; ADR 0029; OPEN-QUESTIONS §A18 (now ruled).

**► SHIPPED 2026-08-27 (ADR 0135).** From-scratch creation is per-Format pack DATA
(`standaloneCreation`), which only the Short declares — the menu reads "Add a Short" ·
"Add document from Script ▸". (The menu SHAPE is revised again by row 31 below.)

---

### 26. How do Save, Name-draft and Back-up differ? — P2 — QUESTION

**Owner's words:** "how is back and lock draft and save differ"

**Intent:** three acts that all sound like "keep my work safe" must read as clearly
different things, or be consolidated if real tools consolidate them.

**Surface:** `apps/studio/src/app/commands.ts` (the File menu's save/name/backup rows).

**Existing records:** issues 11–14 above; ADR 0134; ADR 0115.

**► RESEARCHED 2026-08-27 (grounding §G1) — no build.** No surveyed tool consolidates
the three: autosave, named versions and backup are three separate acts in Docs,
Scrivener and Time Machine alike. ADR 0134's relabels (Download / Name this draft /
Back up now) plus the existing menu groups already match the standard shape, so the
answer is the naming pass that already shipped, not a new build.

---

### 27. The no-invention rule applies to what we shipped TODAY too — P1 — AUDIT

**Owner's point (paraphrased):** the same no-invented-forms bar the owner holds old
surfaces to applies to the surfaces this very wave shipped — audit today's work
against its own cited evidence.

**Existing records:** the G4 audit; ADRs 0132/0133 addenda.

**► SHIPPED 2026-08-27 (commit `804adb9`).** The audit found two inventions in the
wave's own output and corrected both: the countdown shows the numeral (not an
invented pause glyph) and the Setup/Payoff badge wears the recorded accent (not
quiet ink).

---

### 28. Don't agree for the sake of agreeing — OPERATING RULE

**Owner's point (paraphrased):** do not simply do what the owner's literal words say
— the studio's recorded rules and the evidence outrank them; refine the owner's idea
against the standard, and never quietly change a core principle to please a message.

**Existing records:** the operating-rules list at the top of this file (rule 8 "read
intent, not literal words" is the same family); CLAUDE.md's de-personalization
directive ("the owner's own product suggestions are inputs to weigh, not commands").

**► RECORDED as this pass's operating rule.** Visible in practice in row 29 (the
owner's shift/option suggestion weighed and half-refused on evidence) and in the
toolbar directive shipping its intent, not its literal wording (ADR 0136).

---

### 29. Annotated text must edit like normal text — special only WITH a modifier — P1 — partly SHIPPED, one half QUEUED

**Owner's point (paraphrased):** clicking annotated text should just place the caret
and edit like any text; the annotation's record opens only with a modifier click. The
owner suggested shift or option as the modifier; the evidence chose **Cmd/Ctrl**
(Word's and VS Code's follow-the-link chord; Shift+click universally extends the
selection; Option+click is the browsers' download-link gesture) — the weigh-don't-obey
rule (row 28) applied.

**Surface:** `apps/studio/src/pages/editor/canvas/` (click handling),
`packages/core/src/textRange.ts` (the anchor model).

**Existing records:** ADR 0054 (the plain-click half now reversed), ADR 0139,
grounding §G9.

**► SHIPPED 2026-08-27 (ADR 0139, commit `1f3e276`).** Plain click places the caret;
Cmd/Ctrl+click opens the record; text typed at a range's END joins the range, across
every anchored family, proven in Chromium/Firefox/WebKit including RTL.

**► SUB-ISSUE FIXED 2026-08-27 (ADR 0139 addendum).** **Owner's words were:** "when
you modify it it becomes normal again" — an INTERIOR edit used to detach the
annotation. Now an edit made inside an attached range remaps the range through the
edit (`growOrRemapDurableTextRangeInterior` in `packages/core/src/textRange.ts`,
composed into the same funnel every anchored family shares), the Word/Docs standard
per §G22; only destroying the whole quoted run still detaches. Proven in
Chromium/Firefox/WebKit including RTL. Named limits (boundary-spanning replacements,
multi-edit diffs) are in the addendum.

**► REVERSED 2026-09-26 (ADR 0245).** The owner, 2026-09-25: "it's hard to stop [...] it just keeps appending [...] there needs to be a solution not patching". Their words behind this row, recovered verbatim by the annotation-edges pass, had asked for the growth: "as long it's directly appended to it, it should be a part of it". On 2026-09-26 they chose between the two: text typed at a record's edge stays outside it, and text typed inside still joins. The inside half above stands.

---

### 30. The toolbar's overflow kebab is wrong — the actions must be icons on the bar — P1 — FIXED

**Owner's words:** "noooo why you made the toolbar buttons as a threedoted menu,
that's just for the library or when it collapses due to view port... it actually
needs to be icons just like the other tools not this long labels"

**Intent:** the five actions ADR 0136 put behind the "More actions" kebab belong ON
the bar as icon buttons, like every other tool. The kebab is legitimate only in two
places: the library card's ⋯ menu, and as the responsive overflow when the viewport
gets too narrow for the icons.

**Surface:** `apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx` (the
overflow control and its ContextMenu).

**Existing records:** ADR 0136 (this revises its conservative reading of "all actions
in the toolbar" — the owner has now ruled the literal form: icons on the bar).

**► FIXED 2026-08-27 (ADR 0136 addendum).** The five actions are icon buttons on the
bar — Lucide-transcribed glyphs (`quote`, `clapperboard`, `lock`, `volume-2`, and
`captions` as the named honest reach for on-screen text; §G12 grounding), registry
labels and greyed-with-reason intact. The kebab renders ONLY when the bar's width
cannot hold its items (ResizeObserver + converging measure; Fluent CommandBar's
dynamic overflow), holding exactly the tucked rows. Proven in three engines at two
widths (`e2e/toolbar.spec.ts`, 9/9).

---

### 31. "Add a Short" belongs INSIDE one "Add document" entry — P2 — FIXED

**Owner's point (paraphrased):** the File menu should carry ONE "Add document" entry,
with "Add a Short" (and the from-Script derivations) inside it — not "Add a Short"
sitting beside a second add row at the top level.

**Surface:** `apps/studio/src/app/commands.ts` (the File menu's add rows).

**Existing records:** ADR 0135 (this revises its menu SHAPE, not its model — what can
be created and from what stays exactly as ruled in row 25).

**► FIXED 2026-08-27 (ADR 0135 addendum, §G13).** One "Add document ▸" submenu now
holds both routes: "Add a Short" as a direct leaf row, "Add document from Script ▸" as
a nested submenu beside it — two distinguishable acts under one entry point, per §G13's
evidence that no real tool merges create-from-scratch and derive-from-source into one
indistinguishable pick. `MenuBar.tsx` and `buildMenus` generalized to render a submenu
nested inside another; every declared standalone-creation Format is a plain leaf row at
any count, with the old ≥3-format further-nesting collapse retired (it would have
repeated the new parent's own label two levels deep). Full record: ADR 0135's
2026-08-27 addendum.

---

### 32. Repurposing must LINK, not copy — P1 — DISCOVERY RESEARCH DISPATCHED

**Owner's words:** "it now just copies the whole script... as good as a google doc...
when the main text changes the other documents should necessarily change... they
should be linked somehow, because they are one project... maybe my idea is not good
or too tight, then we should think of 20 things... let one sonnet agent research how
do we make the repurposing actually useful"

**Intent:** deriving a document from the script currently snapshots the text, so the
derived documents go stale the moment the script moves — a copy is no better than
pasting into a Google Doc. The owner wants the project to behave as ONE linked unit —
and explicitly says their own mechanism idea may be wrong, so the question is OPEN:
find how real tools make derived/repurposed content stay useful, wide, not a
confirmation of "linking".

**Surface:** the derivation seam (`apps/studio/src/app/commands.ts`'s
add-from-Script, `packages/core/` derivation functions).

**Existing records:** ADR 0037/0038 (the derived documents), ADR 0029 (one project =
one video's job).

**► DISCOVERY RESEARCH DISPATCHED 2026-08-27 — P1 product question.** Per the
discovery rule, the brief carries the open question and the quality bar, NOT a
candidate answer list. Build waits for the findings and the owner's read of them.

**► RESEARCHED 2026-08-27 — the findings are in; the pick is an OWNER DECISION.** The
landscape is [`research/derived-content-sync-models.md`](../research/derived-content-sync-models.md)
(23 real mechanisms in one table) and its condensed read is
[`build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md) §G11. Two
**fit picks** are flagged and NEITHER is built, because neither is this pass's to pick:
**(1) section-grain, opt-in pull, protected by a local-edit flag** — keep the
source→target section correspondence `derivedDocument.ts` already computes and throws
away, and add ONE per-section "Pull latest from Script" action that appears only on a
section the writer has not edited since it was derived (Google Docs' own linked-object
Update button, moved from whole-document grain down to section grain; no AI, no merge,
nothing automatic). **(2) lift `MaterialPassageLink` (ADR 0020) cross-document, for
FACTS not whole sections** — a specific stat or quote in the newsletter carries an exact
link back to the words in the Script it came from, going visibly stale rather than
silently wrong (Zotero and NLE relink both show the shape working in production; ADR
0038 §3(c) already named this "real, valuable, later"). **Set aside with reasons
stated, not silently dropped:** full live transclusion (refused on the pass's own
against-the-grain finding), single-sourcing / conditional text (the biggest pivot found
and worth the owner's own look, but it would make the derived documents VIEWS rather
than documents the writer owns — contradicting ADR 0038's opening promise), and
derive-at-export (wrong axis: this studio's point is the writer REWRITING over time).
No app code was touched.

**► SUPERSEDED IN DIRECTION 2026-08-27 (second live-review batch, row 50):** the
owner judged both fit picks too weak ("as good as a google doc") and directed a
superior model designed for THIS studio — likely on paragraph identity. The
landscape above stays valid as evidence; the design work moves to row 50.

---

### 33. Navigator: a unique document's name is its TYPE, and documents sit as siblings — P2 — FIXED

**Owner's point (paraphrased):** in the Navigator, a document that is the only one of
its kind should be NAMED by its type (Script, Brief…), not by the first words of its
first section; and the project's documents should read as SIBLINGS at one level, not
nested as if one belonged to another.

**Surface:** `apps/studio/src/pages/editor/ProjectTree.tsx` (row labels and nesting).

**Existing records:** ADR 0013 (Navigator container), ADR 0029 (the document model).

**► FIXED 2026-08-27 (ADR 0063 addendum, §G14).** Siblings were already correct
(`projectTreeModel.ts`'s `Documents` group, re-confirmed). The naming half had two real
leaks, both traced to creation-time fallback chains reaching for content instead of the
Format's own label: `promoteShortToDocument` (`packages/core/src/shortDocument.ts`) fell
back to the marked section's own title; `derivedTitle`
(`packages/core/src/derivedDocument.ts`) led with the source document's own title. Both
now default to the plain type label, matching `createDocument`'s own already-correct
convention. A second document of the same type made before either is renamed gets a
numeral suffix (`disambiguateDocumentTitle`, Scrivener's own convention) rather than
colliding. The tree's own format badge (ADR 0063) now skips repeating the type when the
title already says it. Full record: ADR 0063's 2026-08-27 addendum.

---

### 34. Deleted projects live in ONE Trash card that opens its own page — P2 — FIXED

**Owner's words:** "don't invent things" — said of the current form, where deleted
projects appear as their own rows in a Trash section on the landing page.

**Intent:** the landing page shows ONE Trash card that LOOKS like the trash; opening
it opens its own page of deleted-project cards — the way every OS and every real tool
ships trash (a container you enter, not rows leaking onto the front door).

**Surface:** `apps/studio/src/pages/library/LibraryPage.tsx:413-418` (the Trash
section) and `apps/studio/src/pages/library/TrashCard.tsx`.

**Existing records:** ADR 0138 (the front-door card pass — it did not touch Trash's
structure), the durable-Trash records behind `trashStore`.

**► FIXED 2026-08-27 (ADR 0141, §G15).** The landing page now carries ONE fixed Trash
card below the project grid — the shipped `TrashIcon`, the word Trash, and a plain count
that reads "Empty" rather than "0" — opening `TrashPage.tsx`, a flat list of everything
deleted with Restore and Erase permanently on each row. The inline `trash-heading`
section is gone. Restore/erase semantics are unchanged, including the two-step confirm.
The form is transcribed from three real trash surfaces checked this pass (Notion's Trash,
Figma's Deleted files, Google Drive's Trash), which agree on all four points: one fixed
named entry, a flat list, Restore plus a permanent delete per row, and a retention policy
stated only where one exists — this studio purges nothing, so the page says nothing about
expiry (ADR 0004).

**Found while fixing it — a real defect, now closed (§G15).** A project holding documents
could not be deleted AT ALL. Delete meant a permanent `projectsRepo.delete`, so the act
was guarded to refuse whenever the project still held live documents or documents in
Trash, and the card's Delete… row greyed with "move them out first" — a chore, not an
act. Precisely: it was not a silent no-op (the row greyed with a reason, and the provider
refused out loud), but there was no gesture in the studio that removed a real project.
Projects now have their own soft-delete (`projectTrashStore.ts`, a real data-model
addition mirroring the document Trash's shape): Delete moves the project AND its work to
the same Trash, with Undo; Restore brings back the project and the documents that went
with it, leaving the ones the writer had deleted themselves exactly where they put them;
Erase — the one confirmed, irreversible act — takes both, so no document is ever stranded
in Trash naming a project that can never come back.

---

### 35. The "New video" long row is invented UI — P1 — FIXED

**Owner's words:** "i don't want these rows... nothing looks like this"

**Intent:** the wide full-row "New video" button is a form no surveyed launcher
ships. The new-project control must take the form the launcher survey actually found
(the front-door pass grounded the project CARDS but never re-grounded this control).

**Surface:** `apps/studio/src/pages/library/LibraryPage.tsx:336-351` (the
`.new-start__primary` row buttons) and `library.css`.

**Existing records:** ADR 0138 explicitly did not cover it (its scope was the project
rows, the ⋯ menu and the menu bar).

**► FIXED 2026-08-27 (ADR 0138 addendum).** The row took the surveyed corner form
(§G16: Figma/Canva/Notion/Craft — "new" is a fixed corner/header control, the type
choice a second step, never a type name baked into the label): a "+ New project"
button in the header's own corner cluster, creating the one offered kind directly
(the G5 collapse rule) and opening a type menu the day pack data offers a second
kind. The long row, its section heading and its blurb caption are gone; the two
import buttons joined the same corner cluster.

---

### 36. Keywords: what ARE they, and why that burger menu? — P1 — QUEUED (identity research)

**Owner's words:** "what are they actually and why are they very weird and when you
add them you have to select them from a burger menu on top of the script" — and,
deeper: "the keywords concept itself, where did you get this idea"

**Intent:** both the feature's IDENTITY and its UI are questioned. The owner cannot
say what a Keyword is for, and the add flow (a picker menu at the top of the script)
feels alien. Before any UI fix, establish what this feature IS against real craft and
real tools — and if it has no grounded identity, cutting it is on the table.

**Surface:** `apps/studio/src/pages/editor/ManuscriptMasthead.tsx` (the picker),
`apps/studio/src/pages/editor/TimelineLanes.tsx`,
`apps/studio/src/pages/editor/canvas/FormatMarkControls.tsx`, the lanes data in
`packages/`.

**Existing records:** the lanes/keywords ADRs behind the masthead (the head comments
name them); no record answers "where did this idea come from" in craft terms.

**► QUEUED, P1.** Feature-identity discovery research (open question, wide), then
re-ground or cut — never keep a feature that cannot say what it is.

**► RESEARCHED 2026-08-27 — two options, and the pick is an OWNER DECISION.** The
landscape is [`research/keyword-and-tag-systems-in-writing-tools.md`](../research/keyword-and-tag-systems-in-writing-tools.md)
and the read is [`build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md)
§G17. The research deliberately does not pick. **Option 1 — re-frame it as a FILTER.**
The MODEL is correct and Scrivener's own precedent backs it; what confuses is the
masthead control not reading as "filter by", so it is conflatable with "assign here".
That path is a labelling/interaction fix to `ManuscriptMasthead.tsx`'s own control with
no data change, plus a `precedents.test.ts` citation to the new corpus entry. **Option
2 — CUT it**, per `FR-U173`'s own already-recorded gap, if the Reels/Shorts single-flag
pattern already covers what a lightweight tag needs to do and Keywords is not earning
its complexity. A cut takes `Section.threads`, its Inspector card AND the masthead
control together in ONE ADR — the standing "cut with an ADR, never half-drop" rule.

---

### 37. Takes: the list grows forever, the labels are copied text, the scope is fixed, and the same pattern afflicts every Inspector list — P1 — FIXED (three of four; the finer grain stays flagged)

**Owner's words:** "why not more, why not whole?" — asked of takes being per-section
only, inside a complaint naming four defects: take rows ACCUMULATE forever instead of
sitting in a tucked dropdown; take labels copy the section's whole text instead of
decent names; takes exist only per-section (why not a paragraph, why not the whole
script?); and switching takes LOSES the section focus.

**Intent:** redesign the concept and its UI — and the grows-forever list is a PATTERN
(the owner says every Inspector list does it), so the fix is pattern-level per the
roots-not-patches rule, not a Takes-only patch.

**Surface:** `apps/studio/src/pages/editor/InspectorTab.tsx:699` (`TakesGroup`),
`apps/studio/src/pages/editor/takes.css`, `packages/core` (`cutTakesFor`,
`lostTakes`), and every other Inspector list group for the pattern half.

**Existing records:** the takes ADRs behind `TakesGroup`; ADR 0046 (one pattern, one
implementation — the fixed pattern must land as ONE implementation).

**► FIXED 2026-08-27 (ADR 0140).** Grounded first (§G18 +
`research/alternate-versions-and-takes-across-tools.md`: Scrivener Snapshots, Ulysses
versions, Final Draft Alternate Dialogue), then built once at the pattern level.

- **The list.** The stacked rows became Final Draft's own tucked form: one compact
  "1 of 4" control that opens a `ContextMenu` listing every version, the live one
  ticked, with Remove rows behind a separator so nothing shipped was dropped. Final
  Draft's Previous/Next arrows were deliberately NOT copied — choosing a take re-files
  the outgoing body as a new take, so there is no stable ordinal to step through, and
  the ADR says so plainly.
- **The labels.** Every version now reads "{how long ago} · {first line, capped}" —
  Scrivener's timestamp-first convention. The card no longer prints the live version's
  text back at a writer who can read it on the page.
- **The focus.** A real bug with an exact mechanism: replacing a section's whole body
  from outside mapped the caret onto the end of the replaced range, and
  `Selection.near` searched FORWARD into the NEXT section's heading — the Inspector's
  selection follows the caret, so the card jumped. Fixed at its seam in
  `canvas/patch.ts` (`caretStaysInSection`): the exact offset is still given up, the
  SECTION never is. It fixes the same escape for any outside body rewrite.
- **The pattern.** `pages/editor/BoundedList.tsx` is the one bound on an accumulating
  Inspector list — five rows, then "Show N more"/"Show fewer" with `aria-expanded` —
  taken by Comments, Sources, Promises (open and paid off) and the Takes card's own
  Removed and Lost-their-place lists, and guarded by a new `patterns.test.ts` row.
  Held beats (already a `<details>`, and its rows edit in place) and Keywords (a
  wrapping chip flow, not a stack) are named carve-outs, not oversights. **The
  Held-beats carve-out was REVOKED by the owner on 2026-08-27 (second live-review
  batch, row 49) — the card's list gets the same bound as everything else.**
- **The grain — reported, not invented.** The survey answers "why not whole": no tool
  checked ships whole-document alternates as a mechanism separate from version history,
  and this studio already has that separately (`VersionsTab`/History), so the two stay
  apart. A FINER-than-section grain (Final Draft's own line level) has no Katib
  equivalent and no evidence creators need one — **still open, still flagged**, which
  is why this row is stamped three-of-four rather than closed outright.

---

### 38. Comments: no way to ADD one from the Inspector, and no view to read them properly — P2 — QUEUED

**Owner's point (paraphrased):** the Inspector's Comments card shows comments but
offers no way to ADD one from there; and reading or writing a LONG comment needs a
dedicated comments view, not a cramped card.

**Surface:** `apps/studio/src/pages/editor/InspectorTab.tsx:420` (`CommentsGroup`),
`apps/studio/src/pages/editor/FindingsPanel.tsx` (the comments listing).

**Existing records:** ADR 0054 (marked text answers the click), the range-comments
records in `packages/core/src/rangeComments.*`.

**► FIXED-IN-PART 2026-08-27 (ADR 0054 extended, §G19).** Grounded first
(`research/comment-review-surfaces-and-add-flow.md`) against Google Docs and Word, as
this row asked.

- **The add flow.** The research found it already matches the real convention — Docs
  itself has no way to start a comment from its own sidebar either, selection-first
  (toolbar/context menu/shortcut) is the standard, and this studio already does that.
  So the gap was legibility, not a missing entry point: the Comments card's own
  compose form now scrolls-then-pulses itself — this ADR's own reveal voice,
  `startPulse` — the instant a selection lands, so the writer sees where to finish the
  act they just started.
- **Reading and writing a long comment.** Both fields — an existing comment's own
  textarea and the compose form's — used to be a fixed ~4rem well needing a manual
  drag to see a long note. They now grow to their real content height (`useAutoGrow`,
  the same mechanism `MaterialReader.tsx`'s reading body already uses), so a long
  comment reads and edits at full length, not through a scrollbar.
- **The dedicated whole-document view — PARKED, not built.** Docs' "Open all
  comments" sidebar and Word's Review-pane List view are real, right-docked
  precedents for exactly the surface the owner asked for — but building one means
  picking its HOME, and that sits on two open records questions already awaiting the
  owner directly: §A11 (the Shelf/Findings naming and its own dock-right-not-bottom
  fork) and §A13 (the Inspector dock itself, "I'm questioning it," 2026-08-24).
  Building ahead of those would mean guessing an answer the owner is about to give.
  Found along the way: `FindingsPanel.tsx` (in `Shelf.tsx`) already renders every OPEN
  comment across the whole document today — real, existing reach, but bottom-docked,
  mixed with other finding kinds, and missing Resolved comments, so it is not the
  precedent-matched surface this row asked for either. Left for whoever resolves
  §A11/§A13, evidence attached, not decided here.

---

### 39. Redundant state labels — and the GLOBAL rule: no AI-over-explaining anywhere — P2 — FIXED

**Owner's words:** the "marked and not marked" label beside a toggle whose state is
already obvious.

**Intent:** remove the redundant readout — and the owner made it a GLOBAL rule: no
AI-style over-explaining labels anywhere in the studio, for any task type. That makes
this a studio-wide hunt pass, not a one-label fix.

**Surface:** `apps/studio/src/pages/editor/InspectorTab.tsx:883` (`{marked ? 'Marked'
: 'Not marked'}`) is the named instance; the hunt covers every surface.

**Existing records:** ADR 0004 (honest labeled values — the hunt must distinguish an
HONEST value from a redundant echo of visible state, dated addendum added in this
commit); the rule is saved to standing memory.

**► FIXED, 2026-08-27 (G12b, `reference/build-wave-grounding-2026-08-27.md` §G12b).**
The whole-studio hunt the row asked for ran as a systematic grep census — every
`aria-pressed` site plus every `condition ? 'X' : 'Y'` state-word ternary across
`apps/studio/src` (`research/view-headers-and-standing-explainers.md`, G12b addendum) —
and found the pattern was already the exception, not the norm: every other toggle
(status bar, Preview/Teleprompter lenses, Find/Replace, the masthead, mobile menu,
Findings panel, Packaging, `FormatMarkControls.tsx`) already carries its state through
`aria-pressed` plus its own label or a tooltip alone. Two candidates surfaced, and both
are now resolved: the named instance (`ReelRow`'s `Marked`/`Not marked` span) is removed
outright — the "Mark as a Short"/"Remove mark" button carries its own state. The
per-comment status line (`CommentCard`) was mixed: its `Open`/`Resolved` half echoed the
Resolve/Reopen button pair beneath it and is removed; its `Attached`/`Detached` half is
the only on-screen representation of that fact and stays, per ADR 0004's honest-value
line. **Remaining watch:** this census covered `apps/studio/src/pages/editor` and
`apps/studio/src/app` — a later surface added outside that sweep should still be checked
against the same rule by eye; no guard makes this pattern mechanically detectable.

---

### 40. The restore/dismiss recovery bar covers the toolbar and looks invented — P2 — FIXED

**Owner's point (paraphrased):** the session-recovery bar (Restore / Dismiss) draws
OVER the formatting toolbar and does not look like anything a real app ships.

**Surface:** `apps/studio/src/pages/editor/EditorPage.tsx` (`.ed-banner` built as
`crashBanner`, handed to `ProseCanvas` as its `banner` prop),
`apps/studio/src/pages/editor/canvas/ProseCanvas.tsx` (renders it below
`FormattingToolbar`), `editor.css` (`.ed-banner`, now normal flow).

**Existing records:** **OPEN-QUESTIONS §B7c is exactly this** — recorded at F5 as "a
notice that hides a control surface it is not about needs its own small design
decision (push-down versus overlay)", deliberately not decided then. Now
owner-confirmed (a dated line added to §B7c in this commit).

**► FIXED, 2026-08-27 (G20,
`reference/build-wave-grounding-2026-08-27.md` §G20).** Grounded against Word/Excel's
AutoRecover yellow bar and Chrome's restore infobar — both reserve the banner its own
slot BELOW the toolbar in normal flow, never an overlay. `.ed-banner` now renders as a
normal-flow row directly below the formatting toolbar and above the find bar/manuscript
body — the toolbar never moves and is never covered, only the writing below it shifts.
Does not reopen C-021 (ADR 0041 rule 7, the original push-down bug, where the whole body
shifted). Pinned by `editorBanner.test.ts` (CSS mechanism) and a new
`e2e/recoveryBanner.spec.ts` (real-Chromium proof, confirmed to fail against the pre-fix
overlay as a positive control). OPEN-QUESTIONS §B7c closed; ADR 0041 carries the dated
addendum.

---

### 41. Promises: the feature's MODEL was never grounded in craft — P1 — QUEUED (discovery research)

**Owner's words:** "you didn't even go research what are promises and how do they use
and what level of text do they operate on, words or sentences or paragraphs or
sections, and what if there's more than one promise"

**Intent:** the promises/payoffs feature (ADR 0015) fixed its GRAIN (per-section) and
its multiplicity without ever researching the craft: what is an open loop / promise
in video scripting, what unit of text does it live on, and how many can be in play.
The model itself needs grounding, not just the marks' visibility (issue 6/row 22,
which fixed the surface, not the model).

**Surface:** ADR 0015 (the model), `apps/studio/src/pages/editor/PromiseStrip.tsx`,
the Inspector's Promises card, `packages/core` promise fields.

**Existing records:** ADR 0015, ADR 0024, ADR 0133 + addendum, OPEN-QUESTIONS §A17
(the naming split — likely resolved together with whatever the research finds).

**► QUEUED, P1.** Discovery research into open-loop/promise craft in video scripting
(open question, wide — per the discovery rule, no pre-loaded answer), then re-ground
ADR 0015's grain and multiplicity against the findings.

**► RESEARCHED 2026-08-27 — the craft answer is in; the design call is an OWNER
DECISION.** The findings are
[`research/promises-open-loops-and-story-craft.md`](../research/promises-open-loops-and-story-craft.md),
read into [`build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md)
§G21, which answers exactly what the owner asked — what an open loop is, what unit of
text it lives on, and how many can be in play — and then flags the one thing research
cannot settle: **does a PRE-PRODUCTION planning tool need to model the spine/nested
hierarchy that real FINISHED scripts exhibit, or is a flat list an honest simplification
for a tool that helps DECIDE structure rather than measure a finished cut's pacing?**
§G21 proposes no data change: a hierarchy rebuild, if adopted, would need a new field on
`StoryPromise` (a `spine` flag or a `parentPromiseId`), named as the shape a future build
would take, not specified further. It also flags the ordering: this sits beside
OPEN-QUESTIONS §A17 (the "Promise" naming split), and any hierarchy rework should land
after or alongside that naming decision, since both touch the same surface.

---

### 42. PROCESS: every complaint is captured durably the moment it is made — RULE, and this section is its record

**Owner's words:** "i wrote a lot of issues since the beginning of the session and i
think you didn't add them all... i don't like to repeat myself... when i change
sessions i expect it to be there."

**Intent:** the owner should never have to repeat an issue. Every complaint, the
moment it is made, goes into this durable register — mid-session, not at the end — so
a new session finds it on disk.

**► THIS SECTION IS THE FIX'S OWN RECORD.** Rows 20–41 are the backfill; from here
on, capture is immediate, in the register, in the same commit as (or before) the work
it drives.

---

### 43. Visual identity — the icon/logo and the studio's identity end to end — RESEARCHED — OWNER DECISION

**Owner's words:** "get us the concept of the icon or logo of katib studio, should it
be like only have the letters ktb or should it be like a logo design symbol or
drawing or something, and in general think of the visual identity of this studio end
to end... it should cover everything, in the app and outside because this studio
will be there in github and google and linkedin and youtube and all social media, and
it needs a visual identity."

**Intent:** the shipped app icon (ADR 0113) is an explicit placeholder — a "K" in
Fraunces 600 — and OPEN-QUESTIONS §A14 already named the real mark as an owner
decision. This request widens the scope from "the app icon" to the full identity
system across every surface the studio will have a presence on.

**► RESEARCHED, DISCOVERY pass, 2026-08-27.** Landscape, genre survey (iA Writer,
Notion, Obsidian, Figma, Linear, Descript, CapCut), the bilingual/Arabic-mark
practice (Al Jazeera, Careem, Anghami), the real surface-spec inventory (PWA/favicon/
GitHub/LinkedIn/YouTube/X/OG image), and five honestly-reasoned concept directions
with one flagged recommendation are written up in:
- [`docs/studio/research/visual-identity-and-brand-marks.md`](../research/visual-identity-and-brand-marks.md)
  — the corpus entry (sources, dates, verdicts).
- [`docs/studio/reference/visual-identity-concepts-2026-08-27.md`](visual-identity-concepts-2026-08-27.md)
  — the concept document (landscape summary, surface inventory, the five directions,
  the recommendation and its reasoning chain, name-collision flags per direction, and
  the honest scope note that this pass produces CONCEPTS, not finished artwork).

**Name-dependence flagged directly, tying back to §A15:** most directions (the "K"
letterform matured, the k-t-b root, an Arabic-calligraphic كاتب/ك mark) carry some
dependency on the current name; OPEN-QUESTIONS §A15's still-open trademark/rename
question should probably be narrowed before real design hours go into a name-literal
mark. One direction (a domain symbol, unattached to any precedent) is flagged as the
most rename-proof but the least grounded in a real precedent.

**OWNER DECISION NEEDED:** which of the five directions (or a blend, or none of
them) to take forward into an actual design pass. This row and its deliverables do
not choose for the owner — the concept document's own recommendation is stated as
reasoning to weigh, not a decision made.

---

### 44. The interaction/visual craft that separates a shipped product from a generic webpage — RESEARCHED — LIST DELIVERED, GROUNDING NEXT

**Owner's words:** "research the animation and hover and other css that actually make
this a professional app and not this generic webpage that feels vibecoded, i want what
real products do. listen clearly, i mentioned two things animation and hover, and i
mean EVERYTHING that has to be done that is not done well or not done or not
implemented right, i swear if you only look for those two things and not the other
things professional developers do we are going to have a problem, first you'll see
what completes this list and then we will research based on that and ground."

**Intent:** animation and hover were two EXAMPLES, not the scope. The ask is the full
dimension landscape of interaction/visual craft — everything a real, professional
product does that a generic webpage doesn't — with an honest audit of where the
studio stands on each, before any deep grounding or building happens.

**► RESEARCHED — LIST DELIVERED, GROUNDING NEXT, DISCOVERY pass, 2026-08-27.** 31
craft dimensions across seven families (feedback states, motion/timing/restraint,
perceived performance, scroll/viewport, text/selection, transient UI/overlays,
structural polish, plus one dimension specific to this studio's own bilingual EN/AR
audience), each cited to a real, dated source or honestly marked as practitioner-lore
where no design system states it as a rule — written up in:
- [`docs/studio/research/interaction-craft-and-polish.md`](../research/interaction-craft-and-polish.md)
  — the corpus entry (the full list, citations, confidence marks, and a per-dimension
  audit of the real CSS/components with file:line evidence).
- [`docs/studio/reference/build-wave-grounding-2026-08-27.md`](build-wave-grounding-2026-08-27.md)
  §G23 — the condensed audit table, the five worst findings, and a proposed (not
  decided) grounding order for the next pass.

**The headline, both directions.** The studio is UNEVEN, not uniformly behind: real,
concrete gaps exist (no tooltip system — 76 native `title=` call sites; the shared
toast has zero motion; one real accessibility regression — `teleprompter.css` bypasses
the app's own reduced-motion token mechanism; no text-selection styling anywhere in a
writing app; no mobile tap-highlight suppression) — but sit alongside CSS this pass
found more deeply reasoned than most of the published canon it surveyed (the
scrollbar treatment, the centralized reduced-motion token mechanism, the deliberate
no-spinner policy, ADR 0090's motion-restraint carve-out).

**OWNER DECISION NEEDED:** which dimensions to ground and build next. This row does
not choose — §G23's proposed order (tooltips, the reduced-motion fix, toast motion,
tap highlight, text selection, then pattern-level press-state/drag-cursor fixes) is
reasoning to weigh, ranked by owner-visible impact and cost to close, not a decision
made.

**► FIRST FIXES SHIPPED, 2026-08-27.** The three cheapest items from §G23's own
proposed order — B5, F2, A6 — are built, tested and committed, per the audit's own
"cheap enough to close without a separate grounding pass" framing for these three:

- **B5, the reduced-motion bypass (the one real accessibility regression).**
  `teleprompter.css:179,335`'s two hardcoded `150ms`/`200ms` transitions now read
  `var(--w-motion-overlay)`/`var(--w-motion-easing)`, the same shape every other
  compliant transition already uses, so `prefers-reduced-motion` zeroes them via
  the ONE central mechanism (`packages/ui/src/tokens/warraq.css:324-331`) instead
  of sitting outside it. Recorded as ADR 0132's Addendum 3.
- **F2, the toast has zero motion.** `apps/studio/src/shared/noticeToast.css`'s
  `.toast` now plays a calm rise-and-fade entrance (`@keyframes toast-enter`,
  opacity + an 8px `translateY`, no bounce/scale) timed off the SAME
  `--w-motion-overlay`/`--w-motion-easing` tokens, so reduced motion zeroes it the
  same central way.
- **A6, no mobile tap-highlight suppression.** `apps/studio/src/app/mobile.css`
  gains `-webkit-tap-highlight-color: transparent`, added inside the file's
  existing `@media (pointer: coarse)` block (ADR 0110) beside the overscroll
  guard it already gates the same way — desktop stays untouched by construction.

Tests: `apps/studio/src/pages/editor/teleprompterReducedMotion.test.ts` (new),
`apps/studio/src/shared/noticeToastMotion.test.ts` (new), and a new case in
`apps/studio/src/app/mobile.test.ts` — all read the shipped CSS directly, the
`menubar.test.ts` style. The remaining §G23 items (tooltips, text selection, the
pattern-level press-state/drag-cursor sweep, and everything flagged "not audited
this pass") are still open and still need the owner's pick of what grounds next.

**► E1 (text selection) SHIPPED, 2026-08-27.** The fourth item from §G23's own
proposed order — "needs a real per-theme colour decision more than deep research; a
short grounding pass, not a long one" — is built, tested and committed:

- **The app-wide default.** `packages/ui/src/base.css` gains
  `::selection { background-color: var(--w-accent-nile-tint); }` — no new colour, no
  new token: the SAME accent-tint wash this app already uses for hover/pressed
  backgrounds everywhere else, already per-theme, and already covered by
  `colorContrast.test.ts`'s real-pairs guard (ink roles against every TINT). `color`
  is left untouched — the existing ink tokens already clear contrast against the tint
  by a wide margin (9.5:1+ in both themes), so a text-colour override would fix
  nothing real. Recorded as ADR 0043's 2026-08-27 addendum.
- **The teleprompter carve-out.** The reading theme (ADR 0083, item 11) is fixed and
  independent of the app theme — left alone, the default rule above would paint the
  wrong wash inside the stage (worst case: a pale accent wash under near-white text,
  close to unreadable). Two new tokens, `--w-tp-dark-selection-bg` /
  `--w-tp-light-selection-bg` (`base.css`, beside the reading-theme tokens), each the
  reading theme's own ink mixed 20% into its own surface — the same shape every other
  `data-tp-theme`-scoped rule already uses. `teleprompter.css` gains two matching
  `.tp-stage[data-tp-theme='…'] .tp-scroll::selection` rules. Both pairs clear 4.5:1
  by a wide margin (11.9:1 dark, 10.5:1 light). Recorded as ADR 0083's 2026-08-27
  addendum.
- **ProseMirror's own selection path verified, unchanged.** The canvas uses the
  browser's NATIVE text selection (confirmed: `canvas.css`'s only prior
  `::selection` match, line 29, HIDES it during a node-selection — `.ProseMirror-
  hideselection *::selection { background: transparent; }` — it never restyles the
  ordinary text case). That rule's higher specificity still wins during a node
  selection; nothing here changes it.

Tests: `apps/studio/src/app/selection.test.ts` (new, reads the shipped CSS directly,
the `menubar.test.ts` style) and two new pairs in `apps/studio/src/shared/
colorContrast.test.ts`.

**► F1 (TOOLTIPS) SHIPPED, 2026-08-27 — the audit's own worst finding, closed.**
Recorded as [ADR 0142](../decisions/0142-the-tooltip.md).

- **One primitive**, `apps/studio/src/shared/Tooltip.tsx`, transcribed rather than
  composed: the WAI-ARIA APG Tooltip pattern for the accessibility half
  (`role="tooltip"`, `aria-describedby`, shown on focus as well as hover, Escape
  dismisses, never focusable, never holding a control) and NN/g's own timing band plus
  Radix UI's shipped skip-delay for the behaviour half. Every number carries its source
  in the component's header: **400ms** to open on hover (NN/g's 0.3–0.5s middle),
  **none** on keyboard focus, **150ms** to hide, and a **300ms** warm window (Radix's
  `skipDelayDuration` default) inside which the NEXT control along a row shows at once —
  which is what makes a toolbar feel answerable instead of sticky. Radix's own 700ms open
  delay was weighed and NOT taken: it sits outside NN/g's band.
- **It looks like the studio, not like a new thing.** The already-shipped overlay
  surface (overlay ground, hairline, `--w-shadow-popover`), a plain fade on the shared
  motion tokens so reduced motion zeroes it through the one central mechanism, and
  positioning through the SAME `shared/floatingMenu.ts` machinery the menus use —
  centred and flipping above where a menu would end-align and shrink, but keeping the
  same hard promise: the bubble never covers its own trigger.
- **The count, honestly restated.** The audit said 76; that was a raw grep, and two
  thirds of `title=` in a React codebase is a component prop named `title` (a heading).
  The real number of native HTML `title` attributes on DOM elements was **52**. Of those,
  **40 migrated** — every control whose name, hint or greyed reason lived in the tooltip:
  the status bar's toggles, Find and Replace, the prompter transport, the formatting
  toolbar and mark controls, the library kebab, the toast's ✕, both Hand off buttons, and
  every menu row's greyed reason in `MenuBar`, `ContextMenu` and `MobileMenu`. **That
  last group is the real accessibility gain**: a menu row's disabled reason has never once
  been readable by keyboard in this app, because a native `title` only ever appears on
  hover.
- **12 kept, each with its reason in a census table** — all inert furniture rather than
  controls (the breath glyph, the pronunciation chip, the ruler and rhythm bars inside
  their own named graphics, the clipped project name), plus four kept as an honest
  DEFERRAL: the derived-value stamps carry a method sentence, and a method sentence
  belongs in a `BasisCard` disclosure (ADR 0079) — moving them to a nicer hover would
  re-bless the shape that ADR rejected.
- **Two guards.** `patterns.test.ts` gains a tooltip row (a second hand-rolled hint fails
  the build); `app/titleAttribute.test.ts` is new — the `title=` census, same table shape
  as the vocabulary/pattern/precedent guards, so a native `title` cannot creep back onto
  a control and a stale excuse cannot outlive its code.

Tests: `shared/Tooltip.test.tsx` (14 jsdom cases, fake timers), `e2e/tooltip.spec.ts`
(6 cases, real Chromium — the delay, the crossing pointer, the warm move between
neighbours, Escape, press-vs-Tab, and the measured never-covers-its-trigger promise), and
`src/testTooltip.ts`, the one probe that replaced `getAttribute('title')` across seven
existing test files.

The remaining §G23 items (the pattern-level press-state/drag-cursor sweep, view
transitions, print styles, and everything flagged "not audited this pass") are still open
and still need the owner's pick of what grounds next.

**► THE SEVEN "NOT AUDITED" DIMENSIONS ARE NOW AUDITED, 2026-08-27 (docs-only).** The
audit that completes the list the owner asked for ("first you'll see what completes this
list") ran over B3, C2, C3, D3, E2, G3 and G6, corpus-first, with file:line evidence —
the full write-up is the dated "Audit completed 2026-08-27" section of
`research/interaction-craft-and-polish.md`, and §G23's table now carries the real
verdicts. The short version: the studio is mostly FINE here — C2 (optimistic UI), C3
(debounce discipline), D3 (scroll anchoring) and E2 (native editing feel) are DONE WELL;
B3 folds into A2/F5 as a diagnostic, not a surface; G6 has nothing to mirror today. Two
things moved: **G4 (print styles) is re-scored NOT DONE → DONE WELL**, because ADR 0143
shipped a real print stylesheet the same day the old verdict was written; and **G3 is
confirmed DONE PARTIALLY with one real gap — the first-paint theme flash** (found item
F6 below). What still needs the owner: only B6 (view transitions — plausibly out of
scope) and whether F6's small fix goes ahead; everything else in the lower-impact family
audited clean, so no grounding money is owed on it.

**► A2/F5 (PRESS STATES + DRAG CURSORS) SHIPPED, 2026-08-27 — the craft tail's item 1,
closed pattern-level.** Recorded as
[ADR 0146](../decisions/0146-press-states-and-drag-cursors.md), built from the
continuation grounding's §Q1 with no re-research. Pressed is now its own state,
distinct from hover, through a three-token `--w-press-*` family in `warraq.css` (the
`--w-motion-*` shape): the 1px down-stroke `library.css` already shipped, promoted to
a token and spread to every discrete control; the accent tint the app's `aria-pressed`
idiom already wears, as the pressed ground for rows (never the hover sunken — the
audit's exact complaint); and the accent's own deeper step for the splitter's held
seam. 19 stylesheets swept, the three disagreeing `:active` rules rewritten, greyed
controls excluded everywhere; text inputs, inline text actions, in-canvas annotations
and chart marks left un-pressed on purpose, each with its reason in the ADR. Drag
cursors: a reorderable tree row now wears `cursor: grab` at rest (scoped to
`[draggable='true']`, so plain rows keep their click affordance — the cursor option
was chosen over a new grip element, weighing in the ADR), and both `.is-dragging`
rules declare `grabbing` with a comment recording the platform ceiling (browsers
largely ignore cursor overrides during a native HTML5 drag). Guards:
`app/pressStates.test.ts` walks EVERY stylesheet and fails any future hand-rolled
press recipe; no `patterns.test.ts` row, honestly — it cannot read CSS. Proven red
first, both halves: the e2e rest-state cursor check failed on all three engines
against the pre-fix bundle (`pointer`, not `grab`), and the census failed against the
pre-fix `mobileMenu.css`. Full gate green; studio tests 1974.

---

## Second live-review batch (2026-08-27, later message)

The owner came back with a second batch after the continuation wave shipped. Per row
42's rule, every item is captured here verbatim the moment it landed — including the
pushbacks against this pass's own earlier work. Nothing below lives only in chat.

---

### 45. Explainer and disclaimer prose on shipped surfaces — CUT, studio-wide — P1 — DIRECTIVE

**Owner's words:** "Premiere time: not set · set on the Packaging page / A drawing,
not the real thing — and never a file. find those fucking labels and remove them and
don't write to me any of this disclaimer or explanatory shit anywhere on the studio"

**Intent:** no surface carries standing explainer or disclaimer sentences. Not the
teaser page's premiere pointer, not the "a drawing…" captions, not their siblings
anywhere. This OVERRULES the visible-caption half of ADR 0024/0025 ("the frame SAYS
it is a drawing") — the owner's live decision outranks the record, so the record
moves, not the app back. What stays: the never-a-file DATA rule itself (nothing
becomes a file), honest VALUES (a real number, a real date — ADR 0004), and the facts
those sentences carried keep quieter homes where one is genuinely needed (Help; a
hover tooltip, the row-39 convention). What goes: the on-page sentence.

**Surface:** `DeliverablesView.tsx:1562` (the premiere pointer line), `:1471` and the
Shorts frame caption (the drawing captions), `PreviewLens.tsx:434/441/449` (three
more), and `standingProse.test.ts` — the census that lists every kept explainer with
its excuse; each excuse gets re-judged under this ruling, and the census table is the
sweep's own map.

**Existing records:** row 39 (the state-echo hunt — this widens it to standing
prose), ADR 0004 (honest values — VALUES stay), ADR 0024/0025 (caption half
overruled; a dated owner-decision note lands in the owning ADR).

**► GROUNDED 2026-08-27 (`reference/second-batch-grounding-2026-08-27.md` §P4)** —
the row-by-row verdict table over every standing sentence: nine CUT, one SPLIT, two
MOVE, 26 KEEP, including two `<figcaption>`s the census guard cannot see and the
reversal of the drawing-caption's own prior "load-bearing" verdict. **Build handed
to the next session** (launcher `next-session-launcher-2026-08-27b.md`, queue #1).

**► FIXED 2026-08-28 (ADR 0024/0025 addenda).** Built exactly from §P4's table, plus
one honest divergence found while building it (below). **CUT (nine, as spec'd, plus
one found alongside):** `DeliverablesView.tsx`'s Shorts-frame drawing caption;
`PackagingView.tsx`'s preview disclaimer (the reversal, addended into ADR 0024 §5);
`PreviewLens.tsx`'s three overlay notes (`pv-camera__note`, two `pv-overlay__note`);
`ScreenNotesView.tsx`'s two `<figcaption>`s (`LowerThirdFrame`, `QuoteCardFrame` —
the census-blind sites, confirmed genuinely invisible to `standingProse.test.ts`
because the tag is `figcaption`, not `p`/`span`); `CraftTab.tsx`'s scene-card lede;
`PublishView.tsx`'s checklist-legend sentence. **Divergence, said plainly:** the spec
named only the Shorts frame's caption at `DeliverablesView.tsx:1470-1472`; the SAME
sentence also sat, word for word, on the Teaser frame's own preview aside
(`:1568-1570` at grounding time) — guarded by `{profile.teaserFrame && …}` the same
way the Shorts instance was guarded by `{current && …}`, so the standing-prose census
was blind to both for the identical reason and neither ever carried a TABLE row. Not
named in the spec's own CUT list, but the same verdict class as the one that was
(same text, same role, same guard-blindness) — cut alongside it rather than left as
an inconsistent survivor of the sweep; recorded here rather than silently folded in.
**SPLIT (one, as spec'd):** `DeliverablesView.tsx`'s Teaser premiere line keeps
`{label}: {value}` (or "not set"), the "· set on the Packaging page" pointer clause
cut. **MOVE (one built as spec'd; one left as CUT, per the spec's own stated
default):** `PublishView.tsx`'s header blurb folded into the existing
`HelpLink topic="handoff"` — the paragraph is gone, the quiet link stays, in the same
`w-meta` shape `DeliverablesView.tsx`'s own `Head` component already uses; the Help
page already carried both facts ("makes one .zip…", "nothing here uploads anything"),
so no Help-content edit was needed. The checklist-legend MOVE fallback was not built —
the spec's own words made CUT the default and MOVE only "if the checklist legend is
judged genuinely needed for a first-time user" (not both) — the rows beneath it
already self-describe, so it was cut outright, matching the spec's default rather
than its fallback. **KEEP (26 TABLE rows, unchanged, plus the four named
already-KEEP sites).** Guards: `standingProse.test.ts`'s `PackagingView.tsx:641` row
deleted (stale otherwise); five more TABLE rows renumbered to their post-cut line
numbers (`PackagingView.tsx`'s estimate note, `CraftTab.tsx`'s beat instruction, four
`PublishView.tsx` rows, `PreviewLens.tsx`'s clock note) — same text, same class, new
line, all three `standingProse.test.ts` checks green. Test files updated to stop
asserting text that no longer renders, asserting its absence where that reads better
— `DeliverablesView.test.tsx` (4 tests), `PackagingView.test.tsx` (1),
`PublishView.test.tsx` (1) — plus dead CSS removed for every cut class
(`pk-preview__disclaimer`, `dl-preview__note`, `pv-camera__note`, `pv-overlay__note`,
`dl-frame__caption`, `ed-craft-lede`, `pb-head__blurb`). Full gate green: 1179 core +
1986 studio tests, lint, build, size budget, Feature Register, `studio:a11y`,
`git diff --check`.

---

### 46. Right-click on a selection jumps the page to the top — P1 — BUG

**Owner's words:** "when you try to highlight and annotate a text by pressing right
click the page jumps and the cursor goes back to the top of the page, when you try
again it works, but this is so annoying, find this bug"

**Intent:** right-click on selected text opens the menu in place, first time, every
time — the page never scrolls, the caret never moves.

**Surface:** `EditorPage.tsx:3159-3224` (the one delegated `onContextMenu` handler),
the ContextMenu component's portal/measure/focus sequence. The first-open-only
symptom smells of the hidden-until-measured-frame family (ADR 0044 addendum): a menu
mounting unmeasured at the top of the page and taking focus there would scroll the
scroller to the top; the second open finds a measured menu.

**Existing records:** ADR 0044 addendum, the patterns guard's shared floating-menu
hazard row.

**► FIXED 2026-08-27 (ADR 0033 addendum).** Reproduced in real Chromium first, and the
hidden-until-measured suspicion above was checked and CLEARED — the menu's placement
and its placed-then-focus gate both held; the first open never scrolled at all
(scrollTop 1483 → 1483, menu at the pointer). The jump lives one step later, on the
first ANNOTATE: activating Add comment moved the manuscript scroller 1483 → 48 and the
caret to the document title. The mechanism, pinned by a focus timeline: `onClose()`
only queues the state update, so the menu's unmount and the composer's mount share ONE
React commit — the composer textarea's `autoFocus` fires during the commit, then the
menu's close-time focus RESTORE (a passive-effect cleanup, which runs after) stole the
keyboard back into the contenteditable; with the document selection now in the
textarea, Chromium answers that re-focus by dropping the caret at the editor's START
and scrolling to the top. Second try works because the composer is already mounted and
`autoFocus` fires only on mount — which is exactly why it read as intermittent. The
fix is at the shared seam (`ContextMenu.tsx`, every consumer): the restore now runs
ONLY when the keyboard would otherwise be stranded on `<body>`, and restores with
`preventScroll` and no reveal, so closing a menu can never move the page. Proven red
first in `e2e/selectionContextMenu.spec.ts` on all three engines (Chromium 1750 → 48,
WebKit 1750 → 48, Firefox 1751 → 1684 — its own flavour of the same steal), green on
all three after; a jsdom pair in `ContextMenu.test.tsx` pins both directions of the
restore (the yield case fails against the pre-fix component).

---

### 47. The takes switcher is invented — make it the conventional control — P1 — RE-GROUND

**Owner's words:** "the takes menu you did is just fucking made up, no conventional
ui does it like that, and this fucking two word labeled button is just fucking
disgusting, it's a take card, people moved past writing everything explicitly and not
even writing at all you know why? because people follow pattern and conventions, and
software is similar to each other, you know what's not similar? the fucking weird
things you do"

**Intent:** the takes card must look like the version controls people already know —
compact, iconic, hover-named. ADR 0140's own deliberate deviation (dropping Final
Draft's Previous/Next arrows because choosing a take re-files the outgoing body and
breaks stable ordinals) is precisely where the control became unfamiliar: the
deviation was the invention. The conventional form wins; if the ordinal semantics
fight it, the semantics get rethought, not the convention.

**Surface:** `InspectorTab.tsx` ~825–1047 (`TakesGroup`, the "1 of 4" opener, its
worded buttons), `takes.css`.

**Existing records:** ADR 0140,
`research/alternate-versions-and-takes-across-tools.md` (Final Draft's real control
is transcribed there — including the arrows ADR 0140 chose to drop).

**► GROUNDED 2026-08-27 (§P2 + the corpus extension)** — Final Draft's real anatomy
transcribed from two first-party sources: arrows left, a counter between them that
opens the list, add/remove right; the studio's own `FindReplaceBar` stepper is the
near-identical shipped control to reuse. The real blocker is DATA, not UI:
`chooseTakeForSection` re-files on every swap, so the arrows first need a stable
ordered take list with a pointer (spec'd, migration included). **Build handed to
the next session** (launcher b, queue #3 — data change first).

**► FIXED 2026-08-28 (ADR 0140 addendum).** Data first, exactly as spec'd: stable
slots in creation order + a `currentId` pointer; stepping moves the pointer only,
with live edits written back into the slot being left (nothing lost, no id minted);
`migrateDocTakes` brings pre-rebuild saves forward idempotently and the `.ktb`
reader tolerant-reads old archives. UI: the chevron pair either side of the "x of y"
opener, `FindReplaceBar`'s own stepper shape, hover-named, greyed at the ends. Red
proven at both layers (the old model failed the stepping-stability probe by minting
an id, as predicted; the switcher pins moved to stable order). Row 53's silent
Add-take closes with it — the first press now visibly produces the counter. One
recorded divergence: the RTL chevron mirror follows §B15/ADR 0147's wait-for-a-real-
RTL-chrome posture rather than §P2's ship-with-it wording; the pair joined §B15's
flip list. Built by the main session (salvaged from the stopped Sonnet agent per the
owner's quota directive, finished, gated).

---

### 48. Highlights are barely visible in dark mode — P1 — BUG

**Owner's words:** "highlight of text is not visible in dark mode, it's so bad, who
makes a highlighted color like that, use the common conventional things"

**Intent:** a highlight must read like a real highlighter in BOTH themes, the way
Docs and Word dark modes ship it.

**Surface:** `marks.css:389-416` — the highlight washes are 26–30% translucent mixes
of the `--w-mark-*` colours over the surface, which nearly vanishes on the dark
ground; ink-theme `--w-mark-*` values sit at `warraq.css` ~:244-259.

**Existing records:** ADR 0087 (rung-6 mark tokens), ADR 0048 (the colour grid),
`colorContrast.test.ts` (the guard any new pair joins).

**► FIXED 2026-08-27 (ADR 0087 addendum).** The wash was the text-tuned `--w-mark-*`
token at 26–30% over a near-black ground — the ground dominated (1.56–2.07:1 against
the manuscript card, measured). The dark theme's highlight backgrounds are now six
independently AUTHORED dark tints (`--w-mark-*-wash`, Notion's own dark-swatch
practice): every wash stands 2.63–2.71:1 off the ground and body ink reads 5.0–5.2:1
on top of it; Paper's rendering is unchanged to the byte (its formula moved into the
same tokens). Proven red first: the new `colorContrast.test.ts` distinctness floor
(2.4:1, Ink only) failed all six shipped values with those exact numbers before any
value changed. One honest note against the grounding spec: §P1(e)'s expected red
control (ink-primary text pairs on the washes) was GREEN against the shipped bug
(6.6–8.7:1 — a wash that is nearly the page carries text perfectly); the pairs
shipped anyway as the forward guard, and the distinctness floor is what catches this
row's failure shape.

---

### 49. Held beats: invisible on the canvas, stacking rows, five worded buttons — P1 — RE-GROUND

**Owner's words:** "this held beat card is so fucking weird, you don't know where it's
added, you can't tell from the ui of the canvas if there's a fucking held beat or not,
when you add they keep stacking like rows forever they're not tucked in, when you add
one you see five fucking labelled buttons, ever heard of control buttons, why do you
fucking write words on buttons... imagine if photoshop had his buttons labelled,
there's something called hover ever heard of it? just fucking follow the conventions"

**Intent, three parts:** (a) a held beat must be VISIBLE on the canvas at the place
it holds — the writer can tell at a glance whether a section carries one; (b) the
card's list is bounded/tucked like every other Inspector list — row 37's named
carve-out for Held beats ("already a `<details>`") is REVOKED by the owner's own
words; (c) card controls are ICON buttons named on hover (the studio ships the
Tooltip primitive, ADR 0142), never worded rows — and this is pattern-level: any
other card still wearing worded control buttons follows the same rule.

**Surface:** `InspectorTab.tsx` ~1256+ (`HeldBeatForm`, `HeldBeatsGroup`), the canvas
chrome (no held-beat trace exists today), `BoundedList.tsx` (row 37's pattern, to
adopt).

**Existing records:** the held-beats records in core/craft, row 37 (carve-out
revoked), ADR 0142 (Tooltip), ADR 0133 addendum (the Setup/Payoff badge — the shipped
precedent for a canvas trace that clicks through to its card).

**► GROUNDED 2026-08-27 (§P3)** — all three halves: the canvas badge extends the
shipped `.pc-marker`/`.pc-promise` heading-badge family (one open pick flagged
honestly: no free accent token remains — the build's ADR resolves it); the list
takes `BoundedList` exactly as ADR 0140 applied it elsewhere; the five worded
buttons become already-shipped icons named on hover (full census in the spec).
Found gap: "Held beat" has no `vocabulary.test.ts` row — the build adds it. **Build
handed to the next session** (launcher b, queue #2).

**► FIXED 2026-08-28 (ADR 0017 addendum, ADR 0140 §4 revoked).** All three parts
built exactly to the grounded spec. (a) A section carrying one or more Held Beats
now says so on its own heading — a count-bearing `.pc-held-beat` badge in the
`.pc-marker`/`.pc-promise` family, clicking through to the Inspector's Held Beats
card; the open colour pick is resolved (`--w-chart-3`, reasoned rather than
invented — no token left unclaimed, so an existing one is reused where its only
other job never shares a screen with this one). (b) The list wraps `BoundedList`
(five rows, "Show N more"), and ADR 0140 §4's carve-out is formally revoked in
that ADR. (c) Earlier/Later/Edit/Remove/Add are icon buttons named on hover by the
shared Tooltip, every glyph already shipped (`ChevronUpIcon`/`ChevronDownIcon`/
`PencilIcon`/`TrashIcon`/`PlusIcon`, table in the ADR addendum). Found and fixed
along the way: the `vocabulary.test.ts` gap the grounding spec named, PLUS a
previously-invisible third sense of "beat" the new guard surfaced on its own
first run — a purely technical CSS class in the hand-off export HTML
(`deliverableExports.ts`'s `<section class="beat">`, renamed `handoff-section`)
and one ordinary-English false positive in `HelpWindow.tsx` ("...beats reading
about a studio"), both fixed rather than exempted. Proven red first throughout:
four canvas tests, a bounded-list pair, an icon-controls test and a reveal test,
each confirmed failing against HEAD before the fix. Gate green, studio and core
tests both up.

---

### 50. Repurposing: aim higher — a link model designed for THIS studio, likely on paragraph identity — P1 — DESIGN DIRECTIVE

**Owner's words:** "doesn't each paragraph in the studio has an id, like are
paragraphs objects? if so, why not making the paragraphs the ways to link the texts
through repurposing? and the repurposing discovery recommended the weakest model
possible, what's the fucking point of a studio if it's only [that]... if a superior
model that fits the studio doesn't exist on other platform that doesn't mean it
can't, you have to believe in yourself and find a superior solution, you have all the
info needed and you can do it."

**Intent:** row 32's two fit picks are judged too weak — a per-section pull button is
"as good as a google doc." The direction: design the studio's OWN linking model,
starting from what the data model really has (are paragraphs stable objects with
identity? if not, can they be?), so derived documents stay genuinely connected to the
script. **This refines the no-invention rule's scope, on the owner's word:** product
MECHANISMS may go beyond found precedent when designed from the studio's own data
model and the full research landscape; UI FORM still follows conventions. The
deliverable is a real design the owner can read from the user's side, then adopt.

**Surface:** `packages/core` (the section/paragraph model, the durable text-range
anchors, `derivedDocument.ts`'s thrown-away correspondence), then whatever the design
names.

**Existing records:** row 32 (its two fit picks now judged insufficient — stamp
updated there), `research/derived-content-sync-models.md` (the landscape stays valid
as EVIDENCE), §G11, ADR 0029/0037/0038.

**► DESIGN DELIVERED 2026-08-27:**
[`reference/repurposing-link-model-2026-08-27.md`](repurposing-link-model-2026-08-27.md)
— written user-side-first per rule 52. The short version: paragraphs have NO ids today
(a section's body is one plain string); the design keeps ownership at the SECTION —
an identity the studio already keeps stable from birth — and every derived section
keeps a small birth record: which script section it came from plus the exact words it
was cut from. Staleness becomes a real then-vs-now text comparison shown quietly at
the exact derived section, reconciled only by the writer's own gestures (Mark as
caught up · Use the script's current text, offered only while provably lossless ·
Show in Script), and the link survives rewriting forever — the fatal flaw of the
pull-button model. The script side shows "Used in: …" per section. Full .ktb
round-trip and six committable build phases are in the doc. §7 records why paragraph
ids themselves were weighed and not taken (a rewrite splits one paragraph into three —
an id must lie or die; the kept words localise change finer than an id could).

**► ROW 55'S CONDITIONS FOLDED AND PHASE 1 BUILT, 2026-08-29 (ADR 0149).** The
design doc gained §8: the three approval conditions join the phase list as their own
phases (format capability gating right after portability, the Short's own preview,
per-written-format instrument sets as a later ADR), and a read-only leakage audit was
dispatched to ground the gating. **Phase 1 shipped, red-first (10 failed/1192 passed
at HEAD; core 1202 after):** `sectionLinks` birth records on `StudioDocument`;
capture inside `deriveDocumentFromSource`'s own placement loop (role-match,
body-slot, tail — placeholders excluded) and in `promoteShortToDocument` (the copied
section, never the typed hook); the pure two-axis `linkedSectionState`; the
residue-free `removeSectionLink` sweep wired into the provider's removal chain. The
phase's stated limits (no `.ktb` carry yet, duplicates drop the field, the Cuts tray
does not carry a link) are in the ADR; phase 2 is next.

**► PHASE 2 (PORTABILITY) BUILT, 2026-08-29 (ADR 0149 phase 2).** `.ktb`/duplicate/
import now carry the birth records, closing phase 1's stated limits 1 and 2. Strict
parse in `parseSectionLinks` (the strict whitelist replaces every document on load, so
an unparsed field silently drops); import re-keys BOTH ends — keys through `mapSectionId`
in `rekeyDoc`, source pointers through the source document's own map in the
cross-document pass, verbatim when the script section is gone (the `ac2ec38` orphaned-
keys pattern); the `duplicateDocument` remap. Red-first (5 core + 3 studio failed at
HEAD); core 1209, studio 2042. Limits 3 (Cuts tray) and 4 (no surface — phases 3/4)
stand; phases 2b (gating) and 3 (the surface) are next.

**► PHASE 2b STARTED (capability follows the format), 2026-08-29.** Piece 1 —
Promises/Threads gate on the Format's declared lanes (leak #15 + the ThreadsGroup
incidental from the committed audit): the Marker commands greyed-with-reason on a Thread,
the Inspector Promises/Threads groups hidden on the undeclared lane, via two new
`heldBeatsDeclared`-shaped bridge flags. Red-first (the audit's own Thread guard-test +
a positive-control for the group hiding); studio 2046.

**► PHASE 2b PIECE 2 (Shorts), 2026-08-29.** Leaks #1/#1b/#2 from the audit: a new
per-Format `reelCapable` capability (pack DATA, only the Video script declares it — a
Short is already a short, text formats have none), NOT a resurrected `'reels'` lane.
"Mark as a Short" and Promote-to-Short grey with "This format does not use Shorts."; the
Inspector Short row hides on non-reel-capable formats; Promote checks `reelCapable`
directly so a stale imported `reel` cannot promote. Red-first, positive-control on the
ReelRow hide; studio 2049. Remaining audit leaks (the spoken clocks + four lenses +
Pronunciation, and the Packaging/Deliverables tree rows) are the next pieces.

---

### 51. "/" reopened: we are a studio, not a prose doc — adapt, don't copy — P2 — DIRECTIVE

**Owner's words:** "as for the / and @ just think about it, are we more like google
docs or are we studio that has alot of features and tools and multiple documents
linked together and more? your job isn't just copying it's adapting and extending and
finding solutions not just be passive."

**Intent:** ADR 0145 weighed "/" by DOCUMENT shape (a continuous prose doc → Docs →
"@" only). The owner's counter keys on FEATURE shape: a command-rich, multi-document,
linked studio sits on Notion's side of that split. Think it through honestly and act
on the conclusion. §B14 already scoped the build if the answer is yes: the same
caret plugin, a second trigger, the command registry as its contents.

**Existing records:** ADR 0145, OPEN-QUESTIONS §B14, §T6/§T6b.

**► DECIDED 2026-08-27 — "/" BUILDS; the build is handed to the next session
(launcher b, queue #4).** The reasoning, recorded so it is never re-litigated:
ADR 0145 weighed the DOCUMENT shape (a continuous prose page → Google Docs → "@"
only), and that axis was real but incomplete. The owner's counter weighs the
FEATURE shape — and on features this studio sits with Notion, not with a plain
prose doc: a large command registry, six views, multiple linked documents, inline
acts. "/" serves command access, the thing Docs lacks and this studio has in
abundance — so the evidence, weighed on the right axis, lands where the owner
pointed. Scope is §B14's own: the same caret plugin, a second trigger, the command
registry as contents. ADR 0145 gets a dated addendum recording the axis correction
when the build lands.

**► BUILT 2026-08-28 (ADR 0145 addendum).** One plugin, two triggers: the trigger
state now knows which character opened it; "/" builds its rows from the whole
registry in menu order via the same `toAction` the menu bar draws, greyed-with-reason
intact per this row's own spec (the palette-contrast tension recorded in the ADR, not
smoothed over). Red first (4 failing trigger tests against the single-trigger
plugin), then green; three engines prove open → filter → Enter-runs, Escape keeps a
literal "/", and "1/2" mid-word types normally. Built by the main session per the
quota directive.

---

### 52. PROCESS: pushbacks are documented the moment they land, and decisions are written from the user's seat — RULE

**Owner's words:** "all i said has to be documented don't ignore my pushbacks or i
find next sessions not aware of [it]" — and — "anything you mentioned i haven't
answered it automatically means that it's written in a jargon that i haven't read or
know about or doesn't picture it from the user side or how it effects the user or
integrate with the studio"

**Intent, two rules:** (a) every pushback — including pushback against this pass's
own work — becomes a register row immediately; this section is that record for this
batch. (b) Every decision put to the owner must be written in plain language FROM THE
USER'S SIDE — what they would see on screen, what changes, how it fits the studio —
never internal shorthand. **An unanswered decision item is evidence it was presented
badly, and gets re-presented properly — never re-sent as-is and never treated as
declined.**

**► THIS SECTION IS THE RECORD FOR (a).** For (b): the open decision list gets
re-presented from the user's side as this session's closing deliverable, and the rule
joins the standing directions in the continuation playbook.

---

## Issues found along the way

Anything discovered while working through the register above gets appended here, with
a priority, in the same commit as the work that found it (per the owner's rule 6).

- **F1. The prompter has no lead-in/lead-out padding — P2 (likely the real face of
  issue 1).** Confirmed from `teleprompter.css:89-106`: the text starts at the top of
  the scroll box instead of below the reading line, so the cue line shows mid-script
  text at scroll 0, the opening lines never pass the cue position, and the final
  screenful never reaches it. Real prompters pad both ends. Found 2026-08-27 by the
  issue-1 diagnosis; grounding requested as T1(d); fix belongs to the transport unit.
  **► FIXED 2026-08-27 (ADR 0132)** — asymmetric reading-line padding derived from
  `READING_POSITION`, per Cuevora/Eyevinn.
- **F2. A second press during the 3-2-1 countdown silently cancels it — P3.** By
  design in `togglePlay` (`TeleprompterLens.tsx:483-497`), but nothing tells the
  writer their impatient second click killed the start. Decide with the transport
  unit (what real apps do is part of T1). **► CLOSED 2026-08-27 (ADR 0132):** the
  button goes pressed through the countdown with the countdown numeral on its face
  (the numeral corrected in by the G4(i) audit, ADR 0132 addendum 2 — the pause glyph
  it first shipped was an invented third form), so the second press reads as what it
  is — stopping the start.
- **F3. Play stops silently when there is no distance to cover — P3.** Lines 448-451:
  `distance <= 0` flips playing off with no message (rare in practice — the feed's own
  headers give even one sentence some scroll room — but it is the exact
  control-does-nothing family F4/F6 exist to close). Same home as F2.
  **► CLOSED 2026-08-27 (ADR 0132 addendum 4), both halves of the grounding's §Q3
  fork.** The arithmetic settled that the branch survives only for a zero-word script;
  the narrow "record + defensive test" verdict was weighed and the shipped convention
  won on recorded policy (this family's own purpose; no silent no-ops, ADR 0047): the
  transport now renders for an empty script with Play `aria-disabled` — focusable, its
  reason "Nothing to read." in the shared Tooltip — and a press starts nothing; the
  loop's bail stays as commented belt-and-braces, and `teleprompterView.test.ts` pins
  the zero-word arithmetic. The build also found the pre-fix truth was worse than
  described: the whole transport was hidden behind the empty-state message, and the
  still-mounted Space shortcut could leave `playing` invisibly stuck on. Red first on
  all three engines (no Play button existed for an empty script), then 12/12 green.
  **Audited per row 27 on 2026-08-27; one divergence and two nits corrected — the
  counter claim (the "Section 0 of 0" clamp covers only the all-cues-stripped case,
  not a fresh seeded project, which honestly reads "Section 1 of 4"; ADR 0132
  addendum 5), the press-idiom record (two pressed idioms ship, not one; ADR 0146
  correction note), and the verbatim reason (the tooltip now really says "Nothing to
  read yet.", the empty state's own opening words).**
- **F4. The back arrow does not mirror for an RTL UI — P3, and it is a STUDIO-WIDE
  CONVENTION call, not one file.** `ProjectBar.tsx:190` renders a literal `←` inside an
  `aria-hidden` span. Unlike `>`, which UAX #9 mirrors by itself (already proved by the
  corpus for the path separator, OPEN-QUESTIONS §B7e), **Unicode does NOT auto-mirror
  arrow characters** — so an Arabic UI would show a back control pointing the wrong way.
  Nothing is wrong today, because the studio's UI is English (§B8 makes the same point
  about the B/I/U letterforms). **What this needs is one decision applied everywhere:**
  how directional glyphs behave in an RTL UI — mirrored by CSS transform, swapped by
  character, or replaced with an icon that flips with `dir`. Two neighbours belong in
  the same pass: `publishRecipeVocab.ts:176`'s hand-mirrored `◀`, which solves by hand
  what `>` already does alone (§B7e, research done 2026-08-24), and §B7e's still-unbuilt
  accessible `>` form (`aria-label="and then"`). Found 2026-08-27 by the closing records
  pass. **► GROUNDED 2026-08-27 (`reference/continuation-grounding-2026-08-27.md` §Q4).**
  Material and Apple state the same first-party rule — direction-of-movement icons
  mirror in RTL; clocks, physical objects and media transport do not — and `←`/`→` are
  NOT Bidi_Mirrored characters, so nothing free happens. The grounding also found a
  SECOND instance of the identical literal `←` at `TrashPage.tsx:120`, whose own comment
  claims "never a second implementation" while being one. The honest scope: the studio
  has no RTL UI chrome today (confirmed — no `document.dir` toggle exists), so the
  mirror RULE is recorded, not built; the buildable pieces now are the `◀` → `>` string
  fix, the §B7e accessible separator form, and unifying the two hand-rolled back
  controls into one (ADR 0046).
  **► SHIPPED 2026-08-27 (ADR 0147) — the two buildable neighbours plus the shared
  control; the arrow flip itself deliberately waits for an RTL UI chrome.** The `◀`
  is now the plain self-mirroring `>` (test-pinned); Google's accessible separator
  form is built once in `shared/PathSeparator.tsx` and adopted at 49 of ADR 0108's
  62 occurrences (the exclusions named in the ADR with reasons — including one found
  by measurement: a named span inside the palette's `role="listbox"` is an
  axe-critical invalid child), with a new `patterns.test.ts` row and a three-engine
  e2e proof carrying its own raw-`>` positive control; and both back arrows now come
  from ONE `shared/BackControl.tsx`, whose head comment is the recorded home for the
  mirror convention. OPEN-QUESTIONS §B15 keeps the deliberately-unbuilt flip from
  dropping; the Arabic string's stale wording stays with F8/§A12.
- **F5. The recovery banner cannot be seen from a project view — P3, flagged not
  diagnosed.** ADR 0041's addendum correctly gave `.ed-banner` its own normal-flow slot
  below the formatting toolbar (row 40). But the banner is handed to `ProseCanvas` as its
  `banner` prop (`EditorPage.tsx:3803`), and the canvas does not render while a project
  view — Brief, Packaging, Deliverables — is up. So a writer sitting on a project view is
  never told there is work to restore, and Restore/Dismiss are unreachable until they go
  back to the script. Whether that is a real defect or the correct scope (the banner is
  about the MANUSCRIPT, and the manuscript is not on screen) is a small design call, not
  a bug fix — recorded here rather than decided. Found 2026-08-27 by the closing records
  pass.
  **► FIXED 2026-08-27 (ADR 0041, second addendum).** The design call went against the
  scope reading: Word's Document Recovery pane, Word/Excel's AutoRecover bar and VS
  Code's session restore are all window-level, never scoped to one content view, and
  the banner's own words state a project-wide fact
  (`reference/continuation-grounding-2026-08-27.md` §Q5). The same `crashBanner` value
  now also renders as the first row inside `.ed-project-stage`, so one insertion covers
  Brief, Packaging and Deliverables; the manuscript slot is unchanged, and the chrome
  around the stage provably holds still (the C-021 discipline). Red first on all three
  engines, then green: `e2e/recoveryBanner.spec.ts`, plus the structural pins in
  `editorBanner.test.tsx`.
- **F6. The first paint flashes the wrong theme — P3, confirmed by the completed craft
  audit (G3).** `apps/studio/index.html` hardcodes `data-theme="paper"` on the root, and
  the persisted theme preference is applied only in a post-mount `useEffect` — so a
  writer using the dark theme sees a paper-coloured flash on every load before React
  mounts. The toggle-time half of G3 is fine (an instant snap is the convention). The
  standard fix is small and well-precedented: a tiny inline script in `<head>` that reads
  the persisted preference and stamps the attribute BEFORE first paint. Sits in the
  lower-impact family §G23 item 7 reserved for an owner scope call, so it waits for that
  one-line confirmation rather than shipping unasked. Found 2026-08-27 by the
  audit-completion pass. **► GO given 2026-08-28 (row 59) — built with F7 by the main
  session.**
- **F7. `index.html`'s head comment promises a pre-paint dir/lang script that does not
  exist — P3, records/code mismatch.** The comment says the app "will set them from a
  persisted preference before first paint, as the Deewan app does," but no such pre-paint
  script exists for `dir`/`lang` — the same shape as F6, found beside it. Nothing is
  wrong for a writer today (the UI is English/LTR), but the comment claims a mechanism
  the code does not ship; whichever unit answers F6 should either build the dir/lang half
  too or correct the comment. Found 2026-08-27 by the audit-completion pass.
- **F9. Right-clicking while a menu is already open nudges the scroll and the second
  menu closes itself — P3.** Found by row 46's diagnosis probes (probe V3): with a
  context menu open, a second right-click elsewhere scrolled the manuscript ~90px and
  the newly opened menu dismissed itself on that scroll (menus close on any scroll by
  design). Not row 46's symptom and not fixed by its restore fix — the scroll's own
  source needs its own small diagnosis. Found 2026-08-27.
  **► CLOSED 2026-08-28 (ADR 0033 §2 addendum): cannot reproduce at HEAD — and now
  pinned.** The faithful gesture (menu open on a below-the-fold selection, second
  right-click on another visible paragraph) holds the page still and keeps the new
  menu open in all three engines. Probe V3's sighting predated row 46's FINAL fix
  shape; the same mechanism (a focus restore that could scroll) was the source. The
  gesture stays guarded by a new regression test in
  `e2e/selectionContextMenu.spec.ts`, so a return cannot be quiet.
- **F8. The Arabic recipe string at `publishRecipeVocab.ts:176` is stale against its
  English sibling — P3, for the §A12 sitting.** Its wording still says "نسخ هذا المشروع
  إلى ملف" ("copying this project to a file"), but the English label it mirrors was
  renamed to "Download a copy (.ktb)…" by ADR 0134. A translation-currency fix, not a
  glyph fix — it belongs to the §A12 Arabic-strings review, flagged here so the sitting
  catches it. Found 2026-08-27 by the continuation-grounding pass (§Q4b), alongside the
  separate `◀` separator fix that IS building now.

---

## Third batch — the owner's decision replies (2026-08-28)

The owner answered the re-presented decision list (launcher
`next-session-launcher-2026-08-27b.md`, "Decisions waiting on the owner") in one
message, with a screenshot of the Word export open on an iPhone. Every reply is a row
here; the new operating directives are playbook §(d) directions 19–21. Decisions 10
(the product name) and 11 (the Arabic sitting) got no reply — per direction 18 they
are re-presented, never treated as answered.

**► The dispatched research LANDED the same day** (three Sonnet passes, nine topics,
indexed in `../research/INDEX.md`): `color-palettes-for-professional-creative-tools`
(row 65), `docx-export-typography-standards` (row 63 — the load-bearing find: the
export sets NO font, NO Normal style, NO spacing and silently defaults to A4, because
`exportDocx.ts` never passes a `styles` option), `creator-vocabulary-video-promise`
(row 57 — "Promise" is the field's own convergent term across five trades),
`keyword-filtering-presentation` (row 56), `newsletter-and-thread-tools` (row 55),
plus dated extensions to the teaser entry (row 58 — the shipped 16:9 frame is a
sourced mismatch: the Community post it models wants 1:1), the export-menus entry
(row 64 — no real app ships a three-level Export chain; Apple's HIG says one level),
and the interaction-craft entry (row 60 — native-desktop motion numbers).

### 53. Takes, and the Document card: every button must say its purpose and its journey — P1 — QUESTION + AUDIT

**Owner's words:** "i need to know what was decided regarding takes, in document those
dead buttons what was their purpose, right now they don't have anything meaning or just
redundant with something else or their functionality is not yet implemented or just
fucking improvised, all the buttons in the document card and their journeys"

Answered in-session with the full map. The Takes ruling stands as recorded: ADR 0140
bounded the list and dropped the arrows because the data model could not hold a stable
order; row 47 then ruled the surviving control invented, and the Final-Draft rebuild
(arrows either side of a clickable "x of y" counter, on a reworked stable-slot data
model) is grounded (§P2) and queued as build #3. The audit behind the answer found two
controls that genuinely cannot say their journey today:

- **The Status chips (Document card) go nowhere.** A writer can set Draft / Revised /
  Final (`DOC_STATUSES`, core `document.ts:103`); the value is saved and travels in the
  `.ktb` and the deliverables snapshot — and NO other surface shows or reacts to it:
  not the library row, not the tree, not Hand off. Direction 13 applies (a name does
  not justify existence): **owner decision — give status a real journey or cut it.**
- **"Add take" answers with silence.** Pressing it files the current text as a version,
  but nothing confirms it, and the "1 of N" switcher only exists after the first take —
  so the very first press changes nothing visible. Same family as row 6 (the promise
  marks' silent no-op). The fix belongs to the row-47 rebuild; recorded there so it
  cannot be lost. **► CLOSED 2026-08-28 with the row-47 rebuild (ADR 0140 addendum):
  the first press now visibly produces the "1 of 2" counter-and-arrows control, and
  every later press increments it.**

The rest of the two cards' controls have real journeys, stated in the session answer.

### 54. The status bar's Shelf and Findings buttons do the same thing — make them ONE — P1 — DIRECTIVE

**Owner's words:** "the bottom bar has two buttons that do the same thing, they need to
be one"

Confirmed in the code: the trailing cluster (`EditorPage.tsx`, ADR 0137) ships BOTH a
"Shelf" toggle (show/hide the bottom panel) and a "Findings" toggle (raise the bottom
panel on Findings — hide it when already there). With only two shelf tabs and Findings
the everyday one, the two are indistinguishable from the user's seat — and both are
worded buttons besides (direction 11). **The merge: the cluster's panel section toggles
PANELS (Materials · Shelf · Properties); the tab is chosen inside the panel.** The
Findings toggle goes; Findings stays one press away via the shelf's own tabs, View ▸
Review writing, and the palette. The §A11 naming/placement question (what "Shelf" and
"Findings" are ultimately called, bottom vs right) is untouched and still open.

**► FIXED 2026-08-28 (ADR 0137 addendum).** One toggle per panel: the Findings toggle
is removed; Shelf keeps its label, ⌘J tooltip and press, and joins the cluster's icon
family wearing the new `PanelBottomIcon` (VS Code's own Panel glyph, the
`PanelLeftIcon`/`PanelRightIcon` family's citation). Proven red first — the order pins
in `ReadAndRecord`/`ViewRail` failed against the two-button bar (3 assertions), green
after. Measured bonus, three engines: the twelve-toggle bar now FITS at 601px (the
narrowest width the bar exists at), so the overflow kebab has nothing to hold on any
desktop width — it stays armed for future growth.

### 55. The link model is approved — with three feature-availability conditions — P1 — MODEL RULING, GROUNDING QUEUED

**Owner's words:** "i agree with your direction, however, now the newsletter have the
full features of the script, like deriving shorts from it or packaging or etc those
things were optimized for the script not the newsletter, and should be disabled or
hidden for other repurposed content, also shorts need their own preview, because they
are just a slice of the script, or if it's from scratch then it can have script-like
features because it's just a smaller one. and we need to think what are the specific
features about newsletters or threads needs to be there, and which should be disabled
or hidden."

The ruling, in the model's terms: **(a) capability follows the format, as pack DATA**
(ADR 0002 + direction 14) — a Newsletter document must not carry script-only
instruments (Shorts derivation, video Packaging, the spoken-clock surfaces…) just
because the shared shell has them; **(b) a Short gets its OWN preview** — it is a slice
of the script; a from-scratch Short is a small script and may keep script-shaped
features; **(c) each written format (Newsletter, Thread…) needs its own declared
feature set** — what it has, what is hidden, what is greyed with a reason. Discovery
research dispatched (what real newsletter/thread tools actually give a writer); the
row-50 build now waits on that grounding and proceeds from the owner-approved
link-model doc.

### 56. Keywords: keep it, as highlight-and-dim in place — and the semantic question answered honestly — P2 — DIRECTION + PUSHBACK RECORDED

**Owner's words:** "can we make it semantic? how costly is that? and does it go with
the studio? or we make it to highlight the pharagraphs they're in, and dim the other
paragraphs, but it shouldn't be stacked over the script like that, we need to think of
an appropriate studio style solution"

Decision recorded: **the feature lives, as a filter the writer can SEE — the sections
about X stay full, the rest dim, in place, never a panel stacked over the script.** The
presentation gets grounded before building (how real writing tools show "only the
parts about X" in a long document). **On semantic, the honest answer is not now, and
the reason is the Charter, not the difficulty:** "semantic" means the studio judging
that a passage is about X without the word X — that is an AI model (embeddings or a
language model), and the Charter holds all judgment/AI far-later and pull-only. It
also costs real weight: an on-device model is tens of megabytes against the per-commit
bundle budget (ADR 0129), and a cloud call breaks local-first. The mechanical
approximations (stemming, synonym lists) are weak in English and genuinely poor
against Arabic morphology — half-semantic would be a fake score by another name (ADR
0004). **Pushback filed, not dropped: semantic keyword matching is recorded here and
in the idea atlas as an AI-era candidate**, to be picked up when the Charter opens
that door.

**► GROUNDED AND BUILT 2026-08-29 (ADR 0079 addendum;
`row56-keywords-implementation-spec-2026-08-29.md`).** The grounding's load-bearing
find: the dim HALF already ships — the solo-lane mechanism dims non-matching
sections to 20% opacity in place (a dim, not the hide one corpus entry claimed —
corrected), keeps the caret's section lit, and matches the Miro/iA Writer family
where "highlighted" means "left at full strength." Built: the missing half — the
filter's reach STATED beside the picker ("N of M sections", Excel AutoFilter's
shown-and-total precedent in `CoverageView`'s own wording), computed from the same
data the dim reads. Three recommendations recorded in the addendum for the owner to
override: highlight = not-dimmed (no extra paint), section grain stands, single-select
stands. Red-first; studio 2039.

### 57. Promises: NESTED, and the top-bar word likely moves to the field's own term — P2 — MODEL RULING + NAMING RESEARCH

**Owner's words:** "nested makes more sense, and programmatic and logical right? as
for the name, the one time promise is less significant i guess we won't be using it
alot, so we can't rename it based on the conventions of the field?"

Two rulings: **(a) the promise ledger is nested** — a big promise can hold smaller
ones; row 41's model research proceeds from this shape. **(b) The naming split flips
§A17's framing:** instead of renaming the marks feature, the TOP BAR's one-time video
promise — the less-used surface, by the owner's own read — renames to whatever the
craft actually calls that thing. Discovery research dispatched with the question OPEN
(no candidate list, per the discovery rule). The marks feature is then the natural
holder of the bare word; the `vocabulary.test.ts` `word: 'promise'` row lands with the
ruling. §A17 updated.

### 58. The teaser goes INTO the hand-off packet — and the feature itself gets re-grounded — P1 — DECISION + RE-GROUND

**Owner's words:** "yes it should! what's the point of it then??? if you did your
fucking research you wouldn't have asked, it seems that you just improvised this one,
and as an evidence for that you used the same word i called it and developed it as i
described instead of grounding what is it and how it should be made."

§A19 is ruled: **the teaser ships in the hand-off `.zip`.** And the criticism is
captured as its own obligation, because the owner is naming a process failure: ADR
0144's teaser was developed from the owner's own word and description rather than from
grounded evidence of what a teaser IS and how real creators make one. **Discovery
research dispatched (open question, no preloaded shape); the shipped teaser is then
audited against the findings and corrected where it diverges — and the packet
inclusion ships in that same unit** (one item in `publishRecipes.ts` + the core
serializer id + the packet round-trip test, per §A19's own sizing).

**► BUILT 2026-08-28 (ADR 0144 addendum).** The discovery pass's second pass found
the real, sourced mismatch the criticism predicted: the ADR correctly modelled the
Community post, but its frame was drawn to the Premiere page's 16:9 spec — the
mechanism it deliberately did NOT model. YouTube's own Community-post Help page wants
1:1 ("that's how images are shown in the feed"), corrected at the drawing site, red
first. The packet inclusion shipped in the same unit, exactly at §A19's own sizing:
one item in `publishRecipes.ts` (`02-packaging`, `teaser-post.txt`), one core
serializer (`publish.deliverables.teaser`), and the packet round-trip test extended
— red first throughout.

### 59. The first-paint theme flash — GO — P3 — FIXED

**Owner's words:** "go". F6 + F7 built the same day, by the main session (direction
19): a pre-paint script stamps the persisted theme before first paint, and
`index.html`'s false dir/lang head comment is corrected in the same unit.

**► FIXED 2026-08-28 (ADR 0034 addendum).** The inline head script reads
`katib.preferences`, resolves `system` via the same media query `resolveTheme` uses,
and stamps `data-theme` before first paint; storage failure paints the shipped
default. `firstPaintTheme.test.ts` pins the script to `preferences.ts`'s own key so
the two files cannot drift apart silently, and pins F7's false comment as gone.

### 60. Hover, motion and press polish: wanted everywhere it earns its place — from conventions only — P2 — DIRECTIVE, GROUNDING QUEUED

**Owner's words:** "every component that is useful to have a hover or animation or
will make this studio look professional we should do it following the conventions and
not making fucking shit up."

This generalizes the view-transitions question into a standing bar: motion and hover
are IN wherever they make the studio read professional, and every value is transcribed
from real conventions (durations, easings, what moves, what never moves). Extends row
44's craft list; grounding dispatched; the build lands as its own pattern-level unit —
the `--w-motion-*` and `--w-press-*` token families (ADR 0146) are the shipped seams
to extend.

**► RE-CHECKED AT HEAD AND CLOSED AS SUBSTANTIALLY SHIPPED, 2026-08-29.** A read-only
verification pass walked every recommendation in
`../research/interaction-craft-and-polish.md` (34 dimensions + the 2026-08-28
native-desktop extension) against the code, and the launcher's gap list was stale in
this row's favour: everything it named is BUILT and guarded — F1 tooltip (ADR 0142,
400/150/300ms, the shared `Tooltip` + its patterns-table row), F2 toast motion
(`noticeToast.css` rise-and-fade on the motion tokens), E1 `::selection` (app-wide
accent tint + per-theme teleprompter carve-outs, `selection.test.ts`), A2/F5 press
states and drag cursors (ADR 0146, `--w-press-*`, the `pressStates.test.ts` census),
A6 tap-highlight (`mobile.css`), the two teleprompter literal transitions (now on the
central tokens, centrally zeroed under reduced motion), and G3(a) first-paint theme
(ADR 0034 addendum, `firstPaintTheme.test.ts`). **One hygiene fix landed with this
stamp:** the dead `--w-motion-pulse` token (foundation-commit scaffolding, 2400ms,
zeroed under reduced motion, consumed by nothing — the real jump-pulse is `pulse.ts`'s
own deliberate WAAPI values) is removed, so the token family only names things that
exist. **Deliberately left open, recorded as §B18:** the enter/exit easing-curve
split (Fluent/Material's two-curves convention — the app's only animations today are
entrances, already on a decelerate curve; an exit token minted now would have zero
consumers, the same dead-token defect this stamp just removed) and View Transitions
(a new mechanism, not a token extension — its own adoption decision). The census's
one blind spot (it catches a wrong `:active`, not a missing one on a brand-new
control) is named there too.

### 61. The crash "wipe everything" button: NO — CLOSED

**Owner's words:** "no". §A16 closed as ruled: not built. The plain Reload, the
durable save and the per-edit crash backup remain the whole story; revisit only if a
real crash-loop is ever actually hit.

### 62. The prompter STILL fails in real Safari — row 20 REOPENED — P1 — BUG

**Owner's words:** "still not working."

Row 20's fix (`fa86b99`, Safari's whole-pixel `scrollTop` rounding) was verified in
WebKit-the-engine; the closing check was always the owner's real-Safari try — the
honest limit named at the time — and it failed. Needs a fresh diagnosis with no
attachment to the first theory. Known: engine-WebKit passes the e2e; real Safari does
not play. Diagnosis and findings get their own stamp here.

### 63. The Word export's formatting is wrong — ground the real standards, both languages — P1 — RE-GROUND

**Owner's words:** "word export looks terrible i zoomed out so you could see it all,
the text formatting needs to follow the standards for both langauges and not just some
made up shit" (screenshot: the tutorial project's `.docx` on an iPhone). **The PDF is
accepted: "pdf looks great."**

Grounding dispatched: what a professionally formatted exported document actually
carries — style hierarchy, faces, sizes, spacing, margins — for English AND Arabic
(RTL paragraph properties included), transcribed from real exporters and published
specifications, never invented. The `.docx` builder (ADR 0143) is then corrected
against the findings.

**► GROUNDED 2026-08-28** (`../research/docx-export-typography-standards.md`): the
load-bearing find — the generated file's `docDefaults` is completely EMPTY, no
`Normal` style, no `w:rFonts` anywhere; every visual property was reader-supplied.
**► FIXED 2026-08-28 (ADR 0143 addendum), red-first on the emitted XML.** The export
now defines its typography: Aptos 11pt body / Aptos Display headings (Word's own
current defaults), Sakkal Majalla in the `w:cs` slot with a deliberate `w:szCs`
(Microsoft's own named Arabic body face), Word's 1.08/8pt-after paragraph rhythm, a
real named `Normal` style on every body paragraph, Word's own heading sizes/accent
kept and given the missing faces, and the A4/1in geometry made deliberate and
test-pinned. `exportDocx.test.ts` +5. The PDF untouched, as accepted.

### 64. Export grows a proper submenu: every document, then its file types — P2 — DIRECTIVE, GROUNDING QUEUED

**Owner's words:** "we should have a way to export the other things, so there should
be a submenu, like export -> script, newletter,thread,etc -> subdocuments -> target
file types"

The intent: any document a project holds — the script, a newsletter, a thread, a
derived subdocument — can leave as a file from one File ▸ Export path: pick the
document, then the file type. Which types each format offers stays pack DATA (ADR
0002; §B13 item 2's `shipPresets` seam is exactly this). The menu FORM gets grounded
against real apps' export menus before building.

### 65. The studio's colour reads pale and dull — the whole theme is reopened — P1 — 3× REJECTED, GROUNDED PASS PENDING

**Owner's words:** "now i want to talk about the theme or color of the whole studio,
it doesn't and looks pale or dull, have you actually seen the color palettes that are
suitable and do you think apple developer guide for color is the best here?"

The direct answer, recorded: **no — Apple's HIG is a rules layer (contrast, dark mode,
semantic roles), not a palette source; no product derives its look from it.** The
studio's current skin is the vendored Warraq paper/ink set with the 2026-08-12 accent —
and every design lock on it is already revoked (the ruthless-bar ruling,
`reference/ui-craft-audit-2026-08-12.md`). Discovery research dispatched, question
open: the real palette landscape of professional creative tools, what separates a rich
surface from a pale one in measurable terms, and where the strongest authorities
actually are. The findings come back as candidate directions presented from the
user's seat — swatches and screens, not token names.

**► Research landed the same day** (`../research/color-palettes-for-professional-
creative-tools.md`) **and the dark-mode mockup is with the owner**
(`color-directions-mockup-2026-08-28.html`, commit `32b0f80`): today's exact values
beside two sketched directions — warm near-black (recommended) and the cold big
swing. Waiting on the owner's pick.

**► RECOMMENDED AND BUILT 2026-08-28 (ADR 0148), on the owner's delegation** ("you
recommend the colors based on what was discovered, and also not only for dark also
for light"): direction 2 shipped — warm near-black Ink (tinted neutrals, stacked
layers, the accent deepened AND saturated per Superhuman's own dark rule) and Paper's
two lower layers pulled apart with a one-step-deeper accent. Every value authored
against `colorContrast.test.ts`'s full pair set before the files changed (one
candidate failed and flipped the hover lighter); the ADR 0087 washes hold with
BETTER distinctness on the new card. Looked at live in both themes before
committing. Token values only — no name, class or id moved.

**► REWORKED 2026-08-28 (ADR 0148 addendum), same day, on the owner's rejection.**
Owner's verbatim rejection: "the dark theme is basically claude with its orange,
this doesn't feel good, and the dark is more like brown than grey or black, i don't
feel good about it, return to your research and see if you can get something
better, maybe we have this red orange thing based on an old decision that we don't
have to stick to, we can see what studios do and relevant software regarding the
colors." Outcome: Ink's surfaces moved from the warm near-black family just shipped
to a NEUTRAL COOL near-black (`#101114` / `#1D1F25` / `#0C0D10` / `#262933`), the
family Linear/Vercel Geist and GitHub Primer actually wear and the genre the
research pass compared against (video-editing/creative tools); the terracotta
accent override (2026-08-12) was dropped entirely in both themes, restoring the
studio's own vendored Nile teal that `warraq.css` had carried underneath it the
whole time (`#0E5F63`/`#0B4E51` Paper, `#4FB3B8`/`#6BC4C8` Ink) — a restoration of
the pre-terracotta identity, not a new invention, per the owner's own framing.
Paper's widened N5 layer steps from the ship above stand unchanged. Every value
recomputed against `colorContrast.test.ts`'s full pair set before committing: zero
failing pairs either theme; full detail in the ADR 0148 addendum.

**► ACCENT DERIVED AND APPLIED 2026-08-28 (ADR 0148 addendum 2), on the owner's
method correction.** Owner's verbatim: "why does ai default to specific colors,
you don't choose based on your preference, you choose based on grounded reserach
for the most suitable palette and not a 'color'." The teal restored above was an
explicit stopgap, not a fresh pick; this pass derived the real accent
(`research/accent-derivation-for-katib.md`) against the studio's own hue map —
five of six hue families already carry a status/chart meaning, orange is closed
— leaving one open lane (225°–245°) that Stripe's own dashboard accent and
Linear's own primary both occupy. Shipped: indigo/blue-violet, `#4A46B0` /
`#3E3B9E` hover Paper, `#8B8BF0` / `#A5A5F4` hover Ink. Closes the accent/chart-1
collision the teal carried; contrast measured before committing (on-accent
7.27:1 Paper, 6.35:1 Ink; focus ring 5.94–7.27:1 Paper, 4.87–6.52:1 Ink); zero
failing pairs, zero entries added to `KNOWN_UNFIXED_TEXT_FAILURES`. Full
reasoning and runner-up costs in the ADR 0148 addendum 2.

**► THE WHOLE DIRECTION REJECTED AGAIN 2026-08-29 — the owner's THIRD colour
rejection.** Shown the shipped look live (indigo accent, Library and editor), the owner
rejected it on all four axes at once: too light / low-contrast, the indigo accent is
wrong, the cream/paper base is wrong, and it does not read serious/premium enough. Ruled
**keep building, settle colour later** — a deferred, owner-directed pass, not abandoned.
The pattern across warm → neutral-cool+teal → indigo is on record: each was a Claude-
recommended palette and each read "dull." **The next pass does not pick a fourth colour
from taste or a single reasoned accent** — it starts from concrete owner direction
(references / admired apps / tones), grounds it in the existing
`color-palettes-for-professional-creative-tools` corpus, and presents swatches from the
user's seat before any `base.css` value moves. Captured durably in Claude's memory
(`owner-color-thrice-rejected`); recorded in the ADR 0148 rejection addendum.

### 66. Toolbar actions sat in the kebab with room to spare — tuck ONLY when squeezed — P1 — BUG, FIXED

**Owner's words** (selecting the toolbar's ⋯ button): "they should be tucked in only
when they are squeezed by the viewport size and not when it's full and there's a
space."

Reproduced live before fixing: at a 1327px window, zero actual overflow, four of the
five actions stuck in the kebab. The mechanism (`shared/overflowCollapse.ts`) only
ever re-expanded on a WIDTH CHANGE — so anything that over-tucked at a width that
never changes again (mount-time layout before fonts settle, sibling content that
later leaves) stuck forever; no resize, no recovery.

**► FIXED 2026-08-28 (ADR 0136 addendum).** The shared collapse now walks both ways:
room on the bar grows one tucked item back per pass, pre-paint; a grow that would
re-overflow backs off once and records the failed boundary so it is never oscillated
over; width changes and fresh squeezes clear the record. Proven red first at the
mocked seam (the same-width recovery case fails against the shipped code), live
in the pane (all sixteen toolbar controls on the bar, no kebab), and 15/15 e2e green
across three engines for both consumers — the toolbar AND the status bar inherit the
fix, narrow tuck-and-return intact.

### 67. "@" and "/" as shipped are not usable — design an inline SYNTAX layer, properly — P1 — DESIGN DIRECTIVE

**Owner's words (2026-08-28, verbatim, the load-bearing parts):** "the / can't just
show all the commands it has to make sense and actually usuable from that point, you
need to think here, this needs a solution and thinking not just direct say from me...
also the @ it doesn't do anything, it's basically useless, because you need a text to
be highlighted for those to be used and if you write @ you lose the highlighted text,
you need to think creatively... i'll give you a hint, think of how ides format text,
think of syntax, this can be some language, ktb language, don't take this literally
it's just a thought of an idea of syntax... imagine this scenario, when you type @
it's written on the screen but not as a letter it will be more like a symbol or a
special character maybe a character with less opacity than usual, and then when you
write @ again it turns into the real @, so when you first type @ you get the commands
you search through them like now then with a tab, then it either opens a ( and then
the annotation stops by closing it or you just start writing the annotated text
directly and then it stops when you hit enter or tab then it continues, i'm also
thinking we can extend the syntax and do alot of things not only annotation... don't
follow what i say literally you need to find something very coherent consistent and
superior and if you did some research it will be better... of course all of this has
to be feasible and i think it is."

**The two defects underneath, named:** (a) the marking acts need a SELECTION, and
typing "@" with one selected REPLACES the text — the keyboard route destroys the very
thing it would act on; (b) "/" holding the entire registry is a directory, not a
tool — what opens at the caret must be usable FROM that point. (b) supersedes row
51's whole-registry contents choice — shipped hours before this reply and reviewed
by the owner as unusable; the trigger plumbing stands, the CONTENTS are re-decided
by this row's design.

**What this row produces:** a researched DESIGN, written from the user's seat, before
any further build — grounded in real precedents (the owner's own pointer: how IDEs
and syntax-bearing editors treat typed markers), presented for the owner's read like
the link-model doc. The design must answer: the selection problem, the "/"'s scoped
contents, the ghost-character and literal-escape behaviour, the inline annotation
entry flow, and how the family extends coherently. Feasibility on the studio's own
ProseMirror machinery is part of the bar.

**► DESIGN DELIVERED 2026-08-28, awaiting the owner's read:**
[`inline-syntax-design-2026-08-28.md`](inline-syntax-design-2026-08-28.md), grounded
in `../research/inline-syntax-and-ghosted-markers.md` (five first-party precedents,
fetched directly). The load-bearing assemblies: VS Code's auto-surround (typing a
meaningful character over a selection WRAPS it — the fix for "@ loses the highlighted
text"); Fountain's `[[note]]` (the studio's own genre types annotations inline that
never reach the output) + VS Code snippet tab-stops (Tab-through entry, exit back to
typing) for the type-the-annotation-in-the-line flow; Obsidian Live Preview for the
ghosted-syntax look; Notion's own slash scoping (insertable-at-the-caret only, in
groups) for "/"'s corrected contents; double-tap for a literal character, kin to
Fountain's own `\*` escape. Build order proposed as three gated units; the syntax is
INPUT only — `.ktb` and the records unchanged. Waiting on the owner's read before
any build.

**► UNIT 1 BUILT 2026-08-28** (ADR 0145 addendum 2). The design's first unit — the two
defects this row named, closed:

- **The selection survives its trigger.** Pick words, type `@` or `/`, and the words
  STAY: they are held and painted, the writer's own selection is untouched, and the
  dim trigger plus whatever you type to filter hangs at the range's end without ever
  entering the script. Choosing a row deletes nothing and runs the act on those exact
  words — so the selection-gated acts are armed, which is what makes the keyboard
  route equal to the toolbar for the first time. Escape leaves the writing exactly as
  it was, with no stray character to clean up.
- **A literal character by double-tap.** With a menu open at a caret and nothing typed
  yet, the same character again gives you ONE plain `@` (or `/`) and closes the menu.
  Escape still works; this is the faster route the owner described.
- **"/" is scoped.** Four groups — Format, Attach, Insert, This section — of the acts
  that work from where the caret is, instead of all 82 registry rows. Everything cut
  from it still lives in the menu bar and in ⌘K, which searches the whole studio.
- **One row added to "@"**: Add comment, which the design's own held-`@` list names
  first and which the shipped menu was missing.

What the design leaves for later units, unchanged: the inline annotation ENTRY flow
(Tab, then type the comment's words in the line — unit 2) and the silent input rules
(`**bold**`, `--` → em dash — unit 3).

**► UNIT 2 BUILT 2026-08-28** (ADR 0145 addendum 3; §B17 item 1 closed). The design's
part 1.2, whole: filter to a text-carrying act — Comment, On-screen text,
Pronunciation, Held Beat, as DATA (`ENTRY_ACT_IDS`) — press Tab, and a dim `(` opens
in the line; the annotation is typed there, accumulating in plugin state and never in
the script; Enter (or Tab) lifts it out into the record through the same starters and
provider calls every other route uses, in one undoable step; Escape or an empty Enter
abandons. Red-first (10 failed/32 passed at HEAD in the plugin's own suite), studio
2034, three engines green. Honest limits in the addendum: screen-reader silence while
the annotation is typed (the acts keep their fully accessible routes; the outcome is
announced), IME unproven, the held beat's duration stays the composer's 1s default —
the typed text is the intention, whole. Unit 3 (silent input rules) remains.
