# Owner-feedback grounding — 2026-08-27

One batched grounding pass over `reference/owner-feedback-2026-08-27.md` (read first —
this file assumes it). Per the standing rules: one agent, all topics, corpus-first,
findings written to the corpus as each topic landed (see the per-topic "corpus entry"
line below; every citation lives there in full, with sources and dates — this file is
the spec, not a duplicate of the research). GROUNDING topics name the real source AND
the exact shipped control to reuse; DISCOVERY topics report the whole landscape with NO
winner picked where an owner decision is flagged. Nothing here is app code — no file
under `apps/studio/` or `packages/` was touched by this pass.

---

## T1 — Teleprompter transport control form (GROUNDING)

**Corpus:** `research/teleprompter-apps-and-view-controls.md`, "Seventh pass,
2026-08-27" (extends the existing entry; also draws on
`research/video-player-and-preview-patterns.md` §"second pass" and
`research/icon-systems.md`).

**One-line verdict:** the studio already drew the icons this needs, one lens over; the
compact readout it needs is already shipped beside the wordy one; and the reported
"Play does nothing" bug is a real, confirmed missing-padding defect, not the harness.

### (a) Play/Pause — reuse, don't redraw

- **Real source:** Plyr's `CONTROLS.md` and Video.js's `PlayToggle` — both real players
  swap an icon (never visible text) for Play/Pause; the studio's own Preview-lens
  transport was already transcribed from exactly these two ([Plyr
  CONTROLS.md](https://github.com/sampotts/plyr/blob/master/CONTROLS.md), [Video.js
  play-toggle.js](https://docs.videojs.com/control-bar_play-toggle.js.html), both
  re-fetched 2026-08-27).
- **Shipped control to reuse:** `PlayTriangleIcon` / `PauseIcon`,
  `apps/studio/src/shared/icons.tsx:254-268` — built for the Preview lens's transport
  (ADR 0074 addendum) from the same two real players. **Do not reuse `PlayIcon`**
  (`icons.tsx:234-241`) — a different, framed "enter the lens" glyph per its own doc
  comment.
- **Data/code change:** `TeleprompterLens.tsx:627-634` — swap the `{countdown !== null
  ? 'Starting…' : playing ? 'Pause' : 'Play'}` text child for the two icons, toggled by
  `playing`, `aria-label="Play"/"Pause"` on the button (already has `aria-pressed`).
  Keep "Starting…" as the one legitimate text state (no icon precedent found for a
  countdown in any player checked) — or show the countdown numeral itself, matching the
  on-stage countdown (ADR 0083 §4).
- **Guard obligation:** `patterns.test.ts`'s `elements: ['svg']` rule already requires
  every glyph to live in `shared/icons.tsx` — reusing existing exports needs no new
  guard entry. `precedents.test.ts`'s census row for `TeleprompterLens.tsx` already
  exists (it cites the teleprompter corpus entries) — this change stays inside that
  existing citation, no new `Precedent:` line needed since it points at the same file.

### (b) "Back to the top" — a real, distinct "Restart" icon

- **Real source:** Plyr ships `restart` (`#plyr-restart`, tooltip "Restart") as a
  control SEPARATE from `rewind` (`#plyr-rewind`, "Rewind N secs") — confirmed directly
  from Plyr's own `CONTROLS.md`, fetched 2026-08-27. The conventional shape: restart =
  circular/counter-clockwise-arrow (lucide/Feather's `rotate-ccw` family); rewind/skip-
  to-start = a double-triangle-against-a-bar transport glyph (not needed here — no track
  list).
- **Shipped control to reuse:** none exists — `shared/icons.tsx` has no restart/undo/
  loop glyph today (checked directly against the file's full icon list).
- **Data/code change:** add ONE new export, `RestartIcon`, to `shared/icons.tsx`
  (24×24 viewBox, `currentColor` stroke, the file's own `STROKE`/`DEFAULT_ICON_SIZE`
  conventions — a circular arrow, matching Plyr's own glyph family). Replace the "Back
  to the top" text button (`TeleprompterLens.tsx:635-637`) with this icon,
  `aria-label="Restart"` (Plyr's own tooltip word).
- **Guard obligation:** the new `RestartIcon` must live in `shared/icons.tsx`
  (`patterns.test.ts`'s all-`<svg>`-in-one-file rule) — adding it there and nowhere else
  satisfies the guard automatically; no exception table entry needed.

### (c) The compact readout — demote, don't invent

- **Real source:** the wide 2026-08-23 pass (already in the corpus) found "elapsed +
  remaining clocks" a real convention (Teleprompter Pro's "Show Clocks").
- **Shipped control to reuse:** `TeleprompterLens.tsx:693-695`, the `.tp-clock` span
  (`{elapsed} elapsed · {remaining} left`) — **already built, already on screen, right
  beside the wordy `readoutText`.** And `BasisCard` (`:816-822`), already wrapping
  `readoutText` for exactly the "make the estimate's method reachable without cluttering
  the always-visible line" job (its own doc comment: "Promoted from a hover-only tooltip
  to a basis card... the method was previously invisible on touch").
- **Data/code change:** shorten the always-visible line to `"{words} words ·
  {tempo} wpm"` plus the existing clock; move the per-line/per-screen breakdown and the
  "(an estimate)"/"(measured here, an estimate)" wording into the `BasisCard` body (a
  string change in `TeleprompterLens.tsx:614-622`, not a new component).
- **Guard obligation:** ADR 0004 (no invented values, honest labels) is satisfied
  because the estimate wording is not deleted, only relocated to its own sanctioned
  disclosure surface (the same one ADR 0079 built for this exact purpose).

### (d) What pressing Play at the end does

- **Real source:** MIXED — YouTube swaps to a distinct "replay" state and seeks to 0;
  the HTML5 spec itself does not auto-flip `paused` at `ended` (multiple player-issue
  trackers confirm real players hand-roll this differently). Search-aggregated,
  2026-08-27.
- **Studio-side:** the Play effect already sets `playing = false` at the end
  (`TeleprompterLens.tsx:458-460`), so Play reappears correctly — `scrollTop` is left at
  the end, so a second press is a near no-op today.
- **Recommendation:** no new mechanism needed — (b)'s Restart button already gives the
  one-press "go again" affordance every real player provides one way or another. No
  code change beyond (b).

### (e) Lead-in/lead-out scroll padding — the confirmed root cause

- **Real source, two named open-source teleprompters, both already this corpus's own
  scroll-engine precedent:**
  - **Cuevora** (`iclectic/Cuevora`, `src/pages/Player.tsx`, fetched 2026-08-27):
    asymmetric padding — small top (`clamp(1rem, 4vh, 2.5rem)`), large bottom
    (`60vh`) — around a reading/focus line fixed at `top: 40%`, independently matching
    the studio's own `READING_POSITION = 0.4` (`teleprompterView.ts:26`) exactly.
  - **Eyevinn/teleprompter** (`Eyevinn/teleprompter`, `display.css`/`display.js`,
    fetched 2026-08-27): a second, structurally different mechanism for the same
    guarantee — text starts at `top: 80%` (low, off/below the reading line) and rises
    via `translateY`.
  - Both already cited in `research/video-player-and-preview-patterns.md` §8 for their
    rAF-plus-delta-time SCROLL TIMING; this pass re-fetched them specifically for their
    PADDING, a genuinely new finding.
- **The arithmetic** (read off Cuevora's real numbers): with the reading line at
  fraction `f` down the box, `padding-block-start ≈ f × box-height` (small),
  `padding-block-end ≈ (1 − f) × box-height` (large — the last line has farthest to
  travel).
- **Shipped control to fix:** `.tp-scroll`,
  `apps/studio/src/pages/editor/teleprompter.css:89-106` — currently a flat, symmetric
  `padding-block: var(--w-space-6)`, no reading-line-anchored asymmetry at all.
- **Root cause, confirmed in the studio's own code:** the Play effect
  (`TeleprompterLens.tsx:442-466`) computes `distance = scroller.scrollHeight -
  scroller.clientHeight` and bails with `setPlaying(false)` whenever `distance <= 0`
  (around line 448) — any script/section short enough that its rendered height plus the
  small token padding doesn't exceed the box's client height produces exactly the
  silent "Play does nothing" the owner reported. Independently, even a long script's
  last screenful can never reach the reading line today, because there is no bottom
  padding to scroll into.
- **Data/code change:** replace `.tp-scroll`'s flat `padding-block` with an asymmetric
  pair derived from the box's own live height (read in `measure()`,
  `TeleprompterLens.tsx`) and the already-exported `READING_POSITION` constant — e.g.
  `padding-block-start: <boxHeight> * READING_POSITION`, `padding-block-end:
  <boxHeight> * (1 - READING_POSITION)` — computed at measure-time since the box's own
  `block-size: min(60vh, 32rem)` is itself responsive. **One change fixes both the
  short-script "Play does nothing" bug and the "last line never reaches the cue line"
  defect — they are the same missing padding, not two bugs.**
- **Honest gap:** neither fetched app documents the padding numbers algebraically —
  treat "60vh" as evidence for the SHAPE, not a constant to copy; derive the studio's
  own from `READING_POSITION`, which is more self-consistent.
- **Guard obligation:** a CSS/measurement change at an existing seam, no new pattern,
  no new vocabulary word, no new precedent citation needed (the file's existing
  `precedents.test.ts` census entry already covers `TeleprompterLens.tsx`).

---

## T2 — Naming the bottom dock and a findings/checks panel (DISCOVERY)

**Corpus:** `research/bottom-panels-across-studios.md`, "Eighth pass, 2026-08-27"
(extends the entry that already carries OPEN-QUESTIONS §A11's full "Panel collides"
evidence).

**One-line verdict:** "Panel" is proven blocked (§A11, unchanged); this pass reports the
WIDER open landscape for both the container's name and a checks-panel's name, with NO
winner picked — an owner naming decision.

**(a) Names found for the bottom container itself:** Panel (VS Code — blocked, §A11);
Debug Area (Xcode — carries a live-debugger meaning this container doesn't have); Tool
window (JetBrains — no fixed "bottom" sense, tool windows move); Bottom sheet (Material
Design 3's own component name — explicitly NOT "drawer" or "tray," both reserved for a
side panel in Material's own glossary); Status bar (every prose tool surveyed — the
honest name for what a non-timeline tool earns at its own bottom edge, per this entry's
own unchanged Family-3 verdict). "Container" — the studio's own internal architecture
term (already in code comments, never writer-facing) — remains on the table per §A11's
own fork 3, at the cost of a bigger multi-file pass.

**(b) Names found for a checks/findings panel:** Problems (VS Code/JetBrains); Issue
Navigator/Issues (Xcode/GitHub); Error List (Visual Studio); **Editor**, literally, the
Editor pane (Microsoft Word/365's own shipped name — but it collides hard with this
studio's own already-load-bearing sense of "the editor," the manuscript canvas itself);
Suggestions (Ulysses' own Dashboard tab); an unnamed right margin (Google Docs — a real
negative result, not every tool names this); Style Report/Sentence Length Report
(ProWritingAid — already this studio's own cited precedent for the Rhythm strip's
FORM). Vocabulary check (`vocabulary.test.ts`, 2026-08-27): "Problems," "Issues," and
"Suggestions" collide with nothing found as a live writer-facing sense elsewhere in the
studio; "Editor" and "Panel" both collide with an existing sense.

**Guard obligation, whichever name is picked:** a new `vocabulary.test.ts` row
(`word: '<the chosen word>'`) is required before the rename ships, in the exact shape
`emphasis`/`backup` already use (a `banned` regex plus a small `homes` allow-list) —
per ADR 0039, and per §A11's own proof that skipping this step is how the "Panel"
rename nearly shipped broken. **A second, independent fork the owner may want to
resolve alongside the word**: per this entry's own unchanged Synthesis section, the
studio's only real claim to a BOTTOM panel is its derived-runtime Timeline; a checks/
findings surface is, by the prose-tool convention (Word/Ulysses both dock checks
RIGHT), arguably better argued as a right-dock citizen than a renamed bottom one.

---

## T3 — File menu's save/copy/backup/version/import/export story (GROUNDING + survey)

**Corpus:** `research/menu-ordering-and-command-names.md`, "Second pass, 2026-08-27"
(extends the entry that already carries the F6 renames and their rules).

**One-line verdict:** per-row, the survey either confirms the shipped label already
matches the standard (Duplicate, Move to, the blank-vs-derived pair, "Back up now") or
names the real standard word the shipped label diverges from (Copy→Download,
Lock→Name/Snapshot); it does not recommend cutting any feature.

| Row (file:line) | Owner's read | Survey verdict | Standard word/shape, and source |
|---|---|---|---|
| `file.exportProject`, `commands.ts:753-796`, "Copy this project to a file (.ktb)…" | should say "download" | **CONFIRMED, the owner is right** — `.ktb` is a fixed native format with no format choice, matching the "Download" case exactly (Twilio Paste's own Export-vs-Download rule; Excalidraw's own "Download as .excalidraw file" for its own native format is the closest precedent) | **Download** (or lighter: keep "Export… to a file") |
| `file.importProject`, `commands.ts:797-807`, "Add a Project Copy (.ktb)…" | should say "copy" | **REFUTED** — no real app surveyed uses "Copy" for an additive-import act; every one uses **Import** or **Add** (Notion, Obsidian's import plugins, Excalidraw's own Open-file dialog) — the shipped label ("Add") already matches the standard; only its NEIGHBOUR (the row above) was wrong | Keep "Add" (or "Import"), unchanged |
| `file.backupNow`, `commands.ts:808-823`, "Back up now" | redundant/unclear | **CONFIRMED the word is right** (Time Machine's own label, re-verified) — the gap is legibility BETWEEN neighbours (three rows in a row read "save my project somewhere"), which (row 1)'s fix already improves | No label change to this row; fixed by fixing its neighbour |
| `file.lockDraft`, `commands.ts:856-865`, "Lock draft…" | not working / not needed | **CONFIRMED the WORD is the defect, not the mechanism** — Google Docs' "Name current version," Scrivener's "Take Snapshot" — **neither locks anything either**, and neither uses "Lock"; the shipped feature already matches the real convention's BEHAVIOUR, just not its wording | **"Name this draft…"** (matches Docs' word and the field's own `aria-label="Name this draft"`) or **"Save a version…"/"Take a snapshot…"** (Scrivener's word) |
| `file.duplicate`, `commands.ts:606-628` | unnecessary, belongs outside | **MIXED** — "Duplicate" IS the standard word (Notion/Docs/Apple all use it or "Make a copy") for a DOCUMENT-level act; the owner's real objection is SCOPE (they read it as project-level), which is ADR 0029's own open model question, not a naming defect | No word change; the ACT's place in the one-project model is an owner decision (see item 8/9 below) |
| `file.moveTo`, `commands.ts:635-676` | unnecessary | **CONFIRMED the word matches** ("Move to" is the universal verb, Notion's own); real, corroborating (not conclusive) evidence for the owner's instinct that the ACT itself is rare in closed-unit tools — Obsidian ships NO built-in cross-vault move at all | No word change; whether the ACT belongs is an owner decision |
| `file.addDocument`/`file.newFromScript`, `commands.ts:483-565` | redundant with each other; should a project have extra documents at all | **CONFIRMED the blank-vs-derived PAIR is the standard shape** (Google Docs' own "Document" vs. "Document from template," Notion's "New page" vs. "from template") — the shipped modifier fix ("Add document" / "Add document from Script") already matches it | No further naming change; the deeper "should projects have extra documents" question is a product-model call on ADR 0029, outside a naming survey |

**Guard obligation:** every relabel above is label-only under ADR 0039 (ids, fields and
classes never move) — `fileMenuNamesAndGroups.test.ts` (the existing File-menu guard,
already cited in the corpus entry) needs its expected-label strings updated in lockstep
with any label that ships from this table, the same way it already pins the F6 renames.

---

## T4 — Visible feedback for the Promise mark (GROUNDING)

**Corpus:** `research/annotated-text-interaction.md`, "Extended 2026-08-27" (extends the
2026-08-21 click/hover/overlap entry with this section-grain case).

**One-line verdict:** the Promise mark is a SECTION-level fact, not a text range — the
studio's own role marker (`.pc-marker`) is the shipped precedent to extend, and the
breath mark's own toast is the shipped confirmation shape to copy; a real "Promise" word
collision needs a `vocabulary.test.ts` row.

- **Real source:** this studio's own two closest analogues, both already shipped.
- **Shipped control to reuse (the confirmation half):** `showNotice`, as already called
  from `startBreathMark` (`EditorPage.tsx:2534-2547`, `{kind:'info', text:'Breath mark
  added…', sticky:true}`) and from the screen-note/shot-row marking path
  (`EditorPage.tsx:2164-2205`, the "Added under Deliverables ▸ {name}… Open it" F6/C-046
  shape). `markPromiseSetup`/`markPromisePayoff` (called from `InspectorTab.tsx:947-999`)
  fire NEITHER today — grepped directly, confirmed.
- **Shipped control to reuse (the persistent-trace half):** `.pc-marker`
  (`canvas.css:109-145`) — a real `<button>` inside the section heading, small-caps
  accent styling, click-through to the field that set it, AND a second visible change on
  the same heading (`.pc-heading:has(.pc-marker)::before` recolours the leading hairline,
  `canvas.css:105-107`). This is the SECTION-grain precedent, not the range-level
  comment/screen-note/source-link marks (Part A/B of the entry's 2026-08-21 pass) —
  `markPromiseSetup(section.id)` operates on a whole section, the same grain as the role
  marker, not a text selection.
- **Data/code change:** (1) call `showNotice` from `markPromiseSetup`/
  `markPromisePayoff`'s handlers, plain honest wording ("Marked as a setup. It's open
  until a later section pays it off."), no score (ADR 0004); (2) a new small-caps accent
  badge beside the section heading, in the `.pc-marker` family but its own accent colour
  (`--w-accent-nile` is already claimed by the role marker), clickable to reveal the
  Inspector's Promises card — new CSS in `canvas.css` near the existing `.pc-marker`
  rules, new decoration logic in `chrome.ts` alongside the existing role-marker
  `mousedown` handler (`chrome.ts:176-196`).
- **Guard obligation, a real word collision found:** `PromiseStrip.tsx`
  (`aria-label="Promise"`, the video's title/idea/hook) and the Promises/setup-payoff
  feature (ADR 0015) share the bare word "Promise" for two different meanings — the
  exact shape `vocabulary.test.ts`'s existing `emphasis` and `backup` rows were added to
  police. **A new `word: 'promise'` row is required** before or alongside this build,
  naming which sense keeps the bare word and what the other is renamed to (candidates
  from the corpus entry: keep "Promise" for the pinned strip, rename the setup/payoff
  feature to "Setup"/"Payoff" alone — already the button labels — or "Story thread,"
  Scrivener's own term reused sense-for-sense) — an owner naming call, not resolved
  here.

---

## T5 — Where an insert-a-mark action is reachable (quick-confirm)

**Corpus:** `research/toolbars-and-formatting-controls.md`, "Sixth pass, 2026-08-27."

**One-line verdict:** a toolbar is the wrong surface for a low-frequency point-insert
action — the real convention is menu + keyboard shortcut, and the studio is missing only
the shortcut half.

- **Real source:** Word's Insert ▸ Footnote (Ctrl+Alt+F) and Insert ▸ Comment
  (Ctrl+Alt+M); Google Docs' identical pair (Insert ▸ Footnote, Ctrl+Alt+F; Insert ▸
  Comment, Ctrl+Alt+M) — both from Microsoft's and Google's own shortcut help pages,
  checked 2026-08-27. Reuses this file's own first/third/fifth passes (already in the
  corpus): the toolbar's real common core is bold/italic/underline/lists/link;
  object-creation stays out of an unprompted bar almost everywhere.
- **Shipped control:** `commands.ts:1243` ("Add breath mark") already lives in the
  Insert menu and the selection right-click (`contextMenus.ts:139`) — the menu+context
  half of the convention is already correct.
- **Data/code change:** add a `shortcut` field to the `edit.addBreathMark` command in
  `commands.ts` — no toolbar button (the evidence argues against one).
- **Guard obligation:** none beyond the shortcut-collision check already documented in
  `keyboard-and-popover-contracts.md` (no standard forbids duplicate shortcuts, but the
  studio's own convention checks for one before assigning a new chord).

---

## T6 — Inline "/" command menus (DISCOVERY)

**Corpus:** `research/inline-slash-commands.md` (new entry).

**One-line verdict:** slash menus are a docs-tool/block-editor convention, not a
universal writing-tool one — real, but genre-specific — with a genuinely solved core
mechanism and one honestly-unresolved RTL question.

**Landscape, no winner picked:** Notion/Coda/Craft/Confluence ship `/` menus; Scrivener/
Ulysses/iA Writer/Final Draft show no evidence of one — each already has its own
insertion route (menus, a Markup Bar). Trigger/filter/dismiss conventions are real and
consistent (Escape leaves the literal `/` as typed text — the owner's "what about typing
a literal slash" answer). **The ProseMirror-specific library landscape**: Tiptap's own
bundled slash-command example is explicitly "an experiment and not yet supported or
maintained" per Tiptap's own docs; the underlying `@tiptap/suggestion` utility IS
actively maintained; `prosemirror-slash-menu` is a smaller independent option; the
studio uses neither Tiptap nor any of these — it drives ProseMirror directly (no
`@tiptap/*` dependency in `apps/studio/package.json`), so any of the three would be read
as a REFERENCE IMPLEMENTATION (trigger detection + a caret-positioned popup + a commit
transaction), not installed.

- **Shipped control to reuse (data layer only):** `apps/studio/src/app/CommandPalette.tsx`
  — "the ⌘K command palette... runs on the SAME registry as the menu bar (`commands.ts`)"
  (its own header comment) — the right reuse target for a slash menu's COMMAND DATA
  (`resolveCommands`, ADR 0013's single wiring seam). It is architecturally the wrong
  shape for the POPUP itself (a global centred ⌘K overlay, not a caret-anchored one) — a
  slash menu needs a new ProseMirror-plugin-shaped rendering surface reading the same
  data, per the library landscape above.
- **Honest gap, flagged for a build brief to TEST, not assume:** no source anywhere
  (vendor, accessibility guide, or implementer write-up) documents `/`-menu behaviour in
  RTL/Arabic text. `/` is not a Bidi_Mirrored character and an Arabic keyboard layout
  does not remap ASCII punctuation (reasoned from this corpus's own already-verified
  Unicode facts, `rtl-path-separator-conventions.md`), so the trigger SHOULD fire — but
  this is unconfirmed against any real editor's actual RTL behaviour and must be tested
  directly (type `/` in a `dir="rtl"` ProseMirror doc, confirm trigger + sane popup
  positioning) before shipping.
- **Guard obligation:** none yet — no code exists. When built: a caret-anchored popup is
  a new interactive pattern (`patterns.test.ts`), and its command LABELS (not the `/`
  trigger itself) go through the usual `vocabulary.test.ts` check.

---

## T6b — the wider inline-affordance family (2026-08-27, second pass)

**Corpus:** `research/inline-slash-commands.md` §7 "The wider family" (extended, not
duplicated — filename kept per ADR 0039, scope note added at the top).

**Why this second pass exists:** the owner's own correction after T6 landed — "inline
commands, not only slash but also there are other things maybe @ i don't know what else,
you took it literal." T6 answered the literal `/` question; it did not answer the CLASS
question. Per the discovery-not-conclusions rule, "@" is context for intent here, not a
second confirmed target — this pass goes wide and reports the landscape, with NO member
picked as a recommendation.

**One-line verdict:** the family splits into two structurally different mechanisms — a
popup-menu trigger (`/`, `@`, `[[`, `:`) and a silent input-rule/autoformat transform
(`# ` → heading, `--` → em dash, already ProseMirror's own separate, first-party
mechanism) — and the single most load-bearing finding is that Google Docs, a TRADITIONAL
prose tool in this studio's own genre, ships `@` and never shipped `/`, which is
first-party proof the family's members are independent choices, not a package deal.

- **The two mechanisms, real and distinct:** Type 1 (popup, needs navigation + dismiss)
  is what `/` already is; Type 2 (silent transform, nothing to dismiss because the
  rewrite already happened) is a SEPARATE, older, already-solved ProseMirror problem —
  `prosemirror-inputrules` is a real, named, first-party package distinct from any
  slash-menu plugin (prosemirror.net's own basic/markdown examples, checked 2026-08-27).
- **`@` — mention/reference menu, three genres, one load-bearing case:** Notion (people
  notify, pages link, `@remind` fires a real reminder — one menu, several unrelated
  target kinds); Slack/Discord/GitHub (near-universal for people, GitHub also `#` for
  issues); and **Google Docs's own smart chips** (`support.google.com/docs/answer/
  11276813`, `/10710316`, checked 2026-08-27) — People/Date/Files/Meetings/Tasks — which
  matters because Docs is exactly this studio's own non-block-editor genre and shipped
  `@` alone.
- **`@` carries a REAL, dated RTL hazard `/` does not.** Pachli (a Mastodon Android
  client), GitHub issue #870, "@usernames should not determine bidi direction" (checked
  2026-08-27): an `@mention` at the START of a reply flips the WHOLE paragraph's
  rendering direction; the documented fix is a `bdi`/CSS bidi-isolation wrap. This is a
  materially different risk profile from `/`'s honest "nobody has documented this" gap —
  `@` has a confirmed failure mode to design against, not just an absence of evidence.
- **`[[` — wiki-link menu**, PKM genre only (Obsidian/Roam/Notion/TiddlyWiki); a real,
  documented behavioural split (Roam creates the target page on typing it, Obsidian
  defers creation until clicked, an anti-typo choice). This is the family member with
  the LEAST mapping onto the studio's own model — ADR 0029 makes a project one Script
  plus derived copies, not a network of cross-linked notes, which is the assumption the
  whole PKM genre this trigger comes from is built on.
- **`:` — emoji shortcode**, chat/dev genre (Slack/Discord/GitHub), sets overlap but are
  not identical across the three. No writing-tool precedent found, and no existing
  studio capability to map it onto.
- **Genres that ship NONE of this** (Scrivener/Ulysses/iA Writer/Final Draft) — same
  honest-absence caveat as T6's own `/` finding, now extended to `@`/`[[`/`:` too. A
  REASONED (not vendor-stated) account: iA Writer's and Ulysses' own stated minimalism
  philosophy plausibly explains the omission, but no source states it as a deliberate
  rejection in those words — flagged as inference, not a confirmed anti-pattern.
- **Mapping note, not a recommendation (per the brief):** `/` → the existing
  `commands.ts` registry (unchanged from T6); `@` → no existing studio object has a
  stable typeable short name today (Materials/sources/comments/keywords are the nearest
  candidates, none indexed for this); `[[` → nothing to map onto, by design (ADR 0029);
  `:` → nothing to map onto; input-rule autoformatting → maps CLEANLY onto the studio's
  existing five inline marks (ADR 0035's bold/italic/etc.) as a pure convenience layer,
  no new data model needed — the one family member that adds UI convenience without
  adding a single new concept.
- **Guard obligation:** none yet — no code exists for any family member beyond `/`'s
  existing T6 note.

---

## T7 — Script export to PDF and Word (DISCOVERY + implementation landscape)

**Corpus:** `research/script-export-pdf-word.md` (new entry); reuses
`research/shot-lists-av-scripts-and-paper-edits.md` (AV script anatomy) and
`research/code-splitting-and-bundle-budgets.md` (the lazy-load seam and budget numbers).

**One-line verdict:** PDF+Word is the real standard pair; the honest bundle cost is real
but non-blocking because the studio already has a lazy-load seam for exactly this shape
of feature; DOCX round-trip IMPORT is a separately, much bigger problem the roadmap is
right to leave unscheduled.

- **Real source (what real tools export):** Final Draft (PDF + RTF, not native `.docx`),
  Scrivener (PDF + native `.docx` via Compile), Docs/Word (both natively) — all
  vendor-confirmed, checked 2026-08-27.
- **Real source (browser PDF cost, an honest range kept, not resolved):** jsPDF's own
  min+gzip size is reported as ~95 kB by one source (a GitHub PR thread) and 229.8 kB by
  another (Nutrient's 2026 comparison) — Bundlephobia's own live numbers could not be
  fetched this pass (a JS SPA); EITHER figure is a serious fraction of the studio's own
  195 kB gzip entry / 400 kB all-JS hard budget (ADR 0129). pdfmake has a real, named
  GitHub issue titled "pdfmake makes my bundle size huge" (`bpampuch/pdfmake#1181`).
  The zero-cost alternative — `window.print()` + `@media print`/`@page`/
  `print-color-adjust: exact` CSS (MDN, fetched 2026-08-27) — trades bundle weight for
  giving up direct control of the final Save-as-PDF UX (the OS print dialog owns it) and
  weaker mobile support.
- **Real source (DOCX generation):** the `docx` npm package — actively maintained
  (v9.7.1, 752 dependents), works in-browser per its own npm page; its reported "4.7 MB
  install size" is the UNPACKED package size, not a bundle/gzip figure, and could not be
  independently confirmed — flagged as a real unknown to measure directly (`pnpm
  --filter @katib/studio run size` after a trial lazy import), not assumed either way.
- **Shipped control/seam to reuse:** `packages/core/src/export.ts` — the
  `ExportPresetId` union, `EXPORT_PRESETS` registry (`:605-636`), and
  `Format.shipPresets` pack data (ADR 0002) — the exact mechanism every existing export
  (`.txt`/`.md`/email `.html`/autocue `.txt`) already goes through. A `.pdf`/`.docx`
  addition is DATA at this same seam: a new `ExportPresetId`, a new `EXPORT_PRESETS`
  row, and the Video Script Format's `shipPresets` array gaining the ids.
- **The honest-cost answer, already shipped:** `code-splitting-and-bundle-budgets.md`
  (ADR 0130's own basis) — the `React.lazy` code-split seam is real and already used
  (`EditorPage`/`LibraryPage`). A heavy export library loads via a dynamic `import()`
  inside the new export command's `run` handler, ONLY when the writer clicks Export ▸
  PDF/Word — never touching the always-loaded entry/all-JS budgets. The remaining honest
  cost is a one-time felt latency on first click, which the studio's own "300ms
  delay-before-spinner" precedent (Excalidraw's shipped constant, already cited in
  `code-splitting-and-bundle-budgets.md`) already covers the UX for.
- **Data change, script SHAPE:** `shot-lists-av-scripts-and-paper-edits.md` (reused, not
  re-derived) already establishes the real two-column AV-script layout (one row per
  synchronized moment, Celtx's own words) as distinct from the manuscript's plain
  single-column shape (`toPlainText`/`toMarkdown`, `export.ts:59-107`) — a PDF/DOCX
  export of the Video Script Format could offer either layout as a destination option; a
  build brief should decide this on purpose (flagged, not resolved).
- **Guard obligation:** the round-trip IMPORT half (parsing an arbitrary incoming
  `.docx` back into editable structure) is confirmed, not assumed, to be a materially
  larger, separately-scoped problem — no library found this pass claims to solve it
  robustly — so it should stay a separate, later roadmap row, not folded into an
  export-only build.

---

## T8 — The episode teaser / announcement post (DISCOVERY)

**Corpus:** `research/episode-teaser-and-announcement-assets.md` (new entry).

**One-line verdict:** two structurally different YouTube mechanisms exist (an
unstructured Community post vs. a structured Premiere page); no creator tool anywhere
was found that PREPARES either as a pre-production step; the feature fits the studio's
own pre-production and static-frame rules cleanly if built, at the existing per-project-
type pack-data seam.

- **Real source:** YouTube's own Help pages ("Premiere a new video," "Customise your
  Premiere," fetched 2026-08-27) confirm the Premiere page carries REAL structured
  fields — a required 1280×720 (16:9) thumbnail (explicitly framed by YouTube's own
  help text as "a promotional asset"), a scheduled date-time, a 1–5-minute countdown
  length. The Community post, by contrast, is confirmed UNSTRUCTURED — an image plus
  free caption text, with "premiere time" only ever typed into the caption, never a
  platform field (search-aggregated creator-education sources, 2026-08-27). CapCut ships
  ready-made "coming soon" teaser-VIDEO templates for the wider Instagram/TikTok genre —
  a real precedent for downstream PRODUCTION tooling, not for a pre-production planning
  step.
- **Honest landscape gap:** no creator tool of any kind was found this pass that helps
  DRAFT a teaser/announcement ahead of the shoot — every source addresses either the
  platform mechanism itself or downstream video-editing templates. Reported as a genuine
  absence, not proof none exists.
- **Fits the studio's constraints, if built:** pre-production boundary — every source
  confirms the artifact is prepared before/at publish, squarely inside "ends at Hand
  off." Static-template-frame visuals — the image half is always a THUMBNAIL/STILL
  reference or a caption-writing task, never a finished rendered graphic, matching ADR
  0025 without adaptation.
- **Shipped control/data to reuse:** `ShortPlan`
  (`packages/core/src/documentDeliverables.ts:253-264`) — its existing
  `title`/`coverLine`/`caption` PACKAGING fields (ADR 0024's scoped-down model, already
  found by this corpus's own prior per-short-metadata pass) are structurally the closest
  precedent: a caption-writing field plus a title/cover-line-shaped field, the same split
  a teaser's caption (marketing copy) vs. any premiere date-time (a plain fact) would
  want.
- **Data change, the real seam:** `packages/packs/src/deliverableSpecs.ts`'s
  `DeliverablesProfile.nodes` array (`:187-365`, e.g. the existing `deliverable.shorts`
  node at `:356-365`) — the exact DATA mechanism every existing deliverable already
  joins, keyed to a project type's own profile (`LONG_VIDEO_DELIVERABLES_PROFILE`). A
  new `deliverable.teaser` node would join this array the same way, satisfying the
  feature-availability-is-data rule (ADR 0002; a second project type that does not
  premiere episodes the same way simply would not carry the node) without a new
  mechanism.
- **Guard obligation:** none yet — no design exists; when one does, it goes through
  `precedents.test.ts` (a `Precedent:` line citing this corpus entry) like every other
  writer-facing surface, and any new writer-facing noun (e.g. "Teaser," "Premiere")
  needs a `vocabulary.test.ts` check before it ships, per the standard process.

---

## T6b/T8b addendum — second pass, same date

A second batched pass added **T6b** (above) and a widened version of T8's own territory:

- **T6b** extended `research/inline-slash-commands.md` with a dated §7 "The wider
  family" section, per the owner's "you took it literal" correction. No new corpus file
  — the existing entry's scope widened, its filename kept (ADR 0039).
- **T8's own territory widened** into a full landscape pass, per the owner's "what else
  on YouTube... is missing or unmapped" — a NEW corpus entry,
  `research/youtube-platform-artifacts-and-upload-surface.md` (YouTube's own
  upload/publish field list, Cards, End screens, description conventions, hashtags,
  A/B testing, channel-level artifacts, and the wider pre-production checklist), plus
  the landscape-vs-studio-code mapping in
  `reference/youtube-episode-coverage-map-2026-08-27.md` (new file, this directory) —
  a coverage table and a plainly-flagged owner-decisions list, exactly as the T8 entry's
  own "reported, not resolved" posture promised.

## Summary of every corpus file touched

- Extended: `research/teleprompter-apps-and-view-controls.md`,
  `research/bottom-panels-across-studios.md`,
  `research/menu-ordering-and-command-names.md`,
  `research/annotated-text-interaction.md`,
  `research/toolbars-and-formatting-controls.md`,
  `research/inline-slash-commands.md` (second pass, §7).
- New: `research/inline-slash-commands.md` (first pass), `research/script-export-pdf-word.md`,
  `research/episode-teaser-and-announcement-assets.md`,
  `research/youtube-platform-artifacts-and-upload-surface.md` (second pass).
- `research/INDEX.md` updated with a pointer sentence on each extended entry, three
  bullet rows under the "Owner live-review pass, 2026-08-27" heading from the first
  pass, plus a fourth new bullet row and an extended `inline-slash-commands.md` pointer
  from the second pass.
- New reference file: `reference/youtube-episode-coverage-map-2026-08-27.md` (the
  landscape-vs-studio coverage table and owner-decisions list for T8's widened scope).

No app code, ADR, roadmap, NOW.md, or HANDOFF.md was touched by this pass — it is
grounding only, for the orchestrator's next planning step.
